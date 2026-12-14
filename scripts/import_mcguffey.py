import argparse
import json
import os
import re
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import fitz  # PyMuPDF
import pronouncing
from google import genai
from google.genai import types
from pydantic import BaseModel

try:
    import config  # type: ignore
    API_KEY = getattr(config, "GEMINI_API_KEY", None) or os.environ.get("GEMINI_API_KEY")
    MODEL_ID = getattr(config, "GEMINI_MODEL_ID", "gemini-3.8-flash")
except ImportError:
    API_KEY = os.environ.get("GEMINI_API_KEY")
    MODEL_ID = "gemini-3.8-flash"


class ExtractedWord(BaseModel):
    word: str
    sentence: str


class ExtractedLesson(BaseModel):
    lesson_number: int
    subtitle: str
    is_prose_or_dictation: bool
    words: list[ExtractedWord]


class PageExtraction(BaseModel):
    lessons: list[ExtractedLesson]


ARPABET_TO_PHONEME = {
    "AA": ("short_o", "/ŏ/"),
    "AE": ("short_a", "/ă/"),
    "AH0": ("schwa", "/ə/"),
    "AH1": ("short_u", "/ŭ/"),
    "AH2": ("short_u", "/ŭ/"),
    "AO": ("aw", "/aw/"),
    "AW": ("ou", "/ou/"),
    "AY": ("long_i", "/ī/"),
    "B": ("b", "/b/"),
    "CH": ("ch", "/ch/"),
    "D": ("d", "/d/"),
    "DH": ("th_voiced", "/th/"),
    "EH": ("short_e", "/ĕ/"),
    "ER": ("er", "/er/"),
    "EY": ("long_a", "/ā/"),
    "F": ("f", "/f/"),
    "G": ("g", "/g/"),
    "HH": ("h", "/h/"),
    "IH": ("short_i", "/ĭ/"),
    "IY": ("long_e", "/ē/"),
    "JH": ("j", "/j/"),
    "K": ("k", "/k/"),
    "L": ("l", "/l/"),
    "M": ("m", "/m/"),
    "N": ("n", "/n/"),
    "NG": ("ng", "/ng/"),
    "OW": ("long_o", "/ō/"),
    "OY": ("oi", "/oi/"),
    "P": ("p", "/p/"),
    "R": ("r", "/r/"),
    "S": ("s", "/s/"),
    "SH": ("sh", "/sh/"),
    "T": ("t", "/t/"),
    "TH": ("th_unvoiced", "/th/"),
    "UH": ("short_u", "/oo/"),
    "UW": ("long_u", "/ū/"),
    "V": ("v", "/v/"),
    "W": ("w", "/w/"),
    "Y": ("y", "/y/"),
    "Z": ("z", "/z/"),
    "ZH": ("zh", "/zh/"),
}

DISTRACTOR_MAP = {
    "c": ["k"], "k": ["c"], "ck": ["k", "c"],
    "ff": ["f"], "ll": ["l"], "ss": ["s"], "zz": ["z", "s"],
    "sh": ["ch", "s"], "ch": ["sh", "tch"], "tch": ["ch"],
    "th": ["f", "s"], "ng": ["n", "nk"],
    "dge": ["ge", "j"], "ge": ["dge", "j"], "ve": ["v", "f"],
    "ai": ["ay", "a"], "ay": ["ai", "a"],
    "ee": ["ea", "e"], "ea": ["ee", "e"],
    "oa": ["ow", "o"], "ow": ["oa", "ou"],
    "igh": ["i", "ie"], "oi": ["oy"], "oy": ["oi"],
    "ou": ["ow"], "au": ["aw", "o"], "aw": ["au", "o"],
    "ar": ["or", "er"], "or": ["ar", "er"],
    "er": ["ir", "ur"], "ir": ["er", "ur"], "ur": ["er", "ir"],
    "a": ["o", "e"], "e": ["i", "a"], "i": ["e", "a"], "o": ["a", "u"], "u": ["o", "a"],
}

GRAPHEMES = [
    "igh", "tch", "dge",
    "ai", "ay", "ee", "ea", "oa", "ow", "oi", "oy", "ou", "au", "aw",
    "ar", "or", "er", "ir", "ur",
    "sh", "ch", "th", "wh", "ng", "qu", "ck",
    "ff", "ll", "ss", "zz", "ve", "ce", "ge", "le", "kn", "wr",
    "bb", "dd", "gg", "mm", "nn", "pp", "rr", "tt",
]

EXTRACTION_PROMPT = """
You are digitizing a page from McGuffey's Eclectic Spelling Book (1879 Revised Edition).
Look carefully at the page image and extract every numbered Lesson shown on this page:
1. Reconstruct each spelling word as a standard modern English word:
   - Join syllables separated by spaces or stress marks (e.g. "be rāte'" -> "berate", "a lōnɇ'" -> "alone", "de fāçɇ'" -> "deface").
   - Include canceled/slashed silent letters (such as slashed final 'e' or silent 'b'/'k'/'w').
   - Strip all diacritical marks and accent marks.
2. If a lesson is purely dictation sentences, homophone definitions, abbreviations, or punctuation/capitalization rules (such as Lesson 248), set is_prose_or_dictation = true and leave words empty.
3. For each extracted word, write one short, clear, wholesome sentence (for a 7-year-old 2nd grader) using that exact word.
"""


def infer_hint_key(word: str, grapheme: str, idx: int, all_graphemes: list[str]) -> str | None:
    is_first = idx == 0
    is_last = idx == len(all_graphemes) - 1
    next_g = all_graphemes[idx + 1] if not is_last else ""
    prev_g = all_graphemes[idx - 1] if not is_first else ""

    if is_first and grapheme == "k" and next_g[:1] in {"e", "i", "y"}:
        return "k_before_eiy"
    if is_first and grapheme == "c" and next_g[:1] in {"a", "o", "u", "l", "r"}:
        return "c_before_aou"
    if is_last and grapheme == "ck":
        return "ck_after_short"
    if is_last and grapheme == "k" and prev_g not in {"a", "e", "i", "o", "u"}:
        return "k_after_consonant"
    if is_last and grapheme in {"ff", "ll", "ss", "zz"}:
        return "floss_double"
    if grapheme in {"sh", "ch"} and not is_last:
        return "digraph_sh_vs_ch"
    if grapheme == "th":
        return "digraph_th"
    if grapheme == "ng":
        return "digraph_ng"
    if is_last and grapheme == "tch":
        return "tch_after_short"
    if is_last and grapheme == "ch":
        return "ch_after_consonant_or_team"
    if is_last and grapheme == "dge":
        return "dge_after_short"
    if is_last and grapheme == "ge":
        return "ge_after_long_or_consonant"
    if is_last and grapheme == "ve":
        return "never_end_in_v"
    if grapheme.endswith("-e"):
        return "vce_long_vowel"
    if grapheme == "ai" or (is_last and grapheme == "ay"):
        return "ai_middle_ay_end"
    if grapheme == "oa" or (is_last and grapheme == "ow"):
        return "oa_middle_ow_end"
    if grapheme in {"ee", "ea"}:
        return "vowel_team_long_e"
    if grapheme == "igh":
        return "igh_long_i"
    if grapheme in {"oi", "oy"}:
        return "oi_middle_oy_end"
    if grapheme == "ou":
        return "ou_middle_ow_end_or_nl"
    if grapheme in {"au", "aw"}:
        return "au_middle_aw_end"
    if grapheme in {"ar", "or"}:
        return "r_controlled_ar_or"
    if grapheme in {"er", "ir", "ur"}:
        return "r_controlled_er"
    if grapheme in {"c", "ce"} and next_g[:1] in {"e", "i", "y"}:
        return "soft_c_before_eiy"
    if grapheme == "g" and next_g[:1] in {"e", "i", "y"}:
        return "soft_g_before_eiy"
    return None


def split_word_to_graphemes(word: str) -> list[tuple[str, bool]]:
    """
    Returns list of (grapheme, is_silent) tuples in strict left-to-right order.
    Example: 'rebate' -> [('r', False), ('e', False), ('b', False), ('a', False), ('t', False), ('e', True)]
    """
    # Handle final silent-e VCe (e.g. cake, rebate, alone)
    if len(word) >= 4 and word.endswith("e") and word[-2] not in "aeiouy" and word[-3] in "aeiou":
        if not word.endswith(("ve", "ce", "ge", "le")):
            stem = word[:-3]
            vowel = word[-3]
            last_c = word[-2]
            return split_word_to_graphemes(stem) + [(vowel, False), (last_c, False), ("e", True)]

    out = []
    i = 0
    while i < len(word):
        matched = None
        for g in GRAPHEMES:
            if word.startswith(g, i):
                matched = g
                break
        if matched:
            out.append((matched, False))
            i += len(matched)
        else:
            out.append((word[i], False))
            i += 1
    return out


def build_word_entry(word: str, sentence: str) -> dict | None:
    clean = re.sub(r"[^a-z]", "", word.lower())
    if len(clean) < 2:
        return None

    phones_list = pronouncing.phones_for_word(clean)
    if not phones_list:
        return None

    arpabet = phones_list[0].split()
    grapheme_pairs = split_word_to_graphemes(clean)
    sound_graphemes = [g for g, is_silent in grapheme_pairs if not is_silent]

    if len(sound_graphemes) != len(arpabet):
        return None

    slots = []
    arp_idx = 0
    all_g = [g for g, _ in grapheme_pairs]

    for idx, (g, is_silent) in enumerate(grapheme_pairs):
        if is_silent:
            slots.append({
                "phoneme_id": None,
                "label": "silent",
                "silent": True,
                "magic_e_target": idx - 2,  # points back over the consonant to the long vowel
                "grapheme": g,
                "distractors": [],
                "hint_key": "vce_long_vowel",
            })
            continue

        arp = arpabet[arp_idx]
        arp_idx += 1
        key = arp if arp in ARPABET_TO_PHONEME else re.sub(r"\d", "", arp)
        if key not in ARPABET_TO_PHONEME:
            return None

        phoneme_id, label = ARPABET_TO_PHONEME[key]
        # Give VCe vowel tiles realistic vowel distractors (e.g., a -> [e, o])
        distractors = DISTRACTOR_MAP.get(g, [])
        hint_key = infer_hint_key(clean, g, idx, all_g)
        if idx == len(grapheme_pairs) - 3 and grapheme_pairs[-1][1]:
            hint_key = "vce_long_vowel"

        slot = {
            "phoneme_id": phoneme_id,
            "label": label,
            "grapheme": g,
            "distractors": distractors,
        }
        if hint_key:
            slot["hint_key"] = hint_key
        slots.append(slot)

    return {
        "word": clean,
        "sentence": sentence.strip() or f"Spell the word {clean}.",
        "slots": slots,
    }


def extract_page_with_gemini(client: genai.Client, png_bytes: bytes, page_num: int) -> list[dict]:
    response = client.models.generate_content(
        model=MODEL_ID,
        contents=[
            types.Part.from_bytes(data=png_bytes, mime_type="image/png"),
            EXTRACTION_PROMPT,
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=PageExtraction,
            thinking_config=types.ThinkingConfig(thinking_level="MINIMAL"),
            temperature=0.1,
        ),
    )
    parsed = json.loads(response.text)
    print(f"[Page {page_num}] Extracted {[l['lesson_number'] for l in parsed.get('lessons', [])]}")
    return parsed.get("lessons", [])


def main():
    parser = argparse.ArgumentParser(description="Extract McGuffey lessons into sharded JS chunks.")
    parser.add_argument("pdf", help="Path to MCGUFFEY-SPELLING.pdf")
    parser.add_argument("--pages", default="17-55", help="1-indexed PDF page range (e.g., 17-55 or 17-147)")
    parser.add_argument("--cache", default="scripts/mcguffey_cache.json", help="Cache file for extracted lessons")
    parser.add_argument("--out-dir", default="data/mcguffey", help="Output directory for index.js & chunks")
    parser.add_argument("--chunk-size", type=int, default=25, help="Lessons per JS chunk (default: 25)")
    parser.add_argument("--max-lesson", type=int, default=247, help="Highest lesson number to include (default: 247)")
    parser.add_argument("--workers", type=int, default=4, help="Parallel Gemini Vision requests")
    args = parser.parse_args()

    if not API_KEY:
        raise RuntimeError("Missing GEMINI_API_KEY in config.py or environment variables.")

    print(f"Using model: {MODEL_ID}")
    client = genai.Client(api_key=API_KEY)
    cache_path = Path(args.cache)
    cache = json.loads(cache_path.read_text(encoding="utf-8")) if cache_path.exists() else {}

    start_p, end_p = map(int, args.pages.split("-"))
    doc = fitz.open(args.pdf)
    end_p = min(end_p, len(doc))

    pages_to_fetch = []
    for p in range(start_p, end_p + 1):
        if str(p) in cache:
            continue
        page = doc[p - 1]
        if len(page.get_text("text").strip()) < 25:
            cache[str(p)] = []
            continue
        pix = page.get_pixmap(dpi=180)
        pages_to_fetch.append((p, pix.tobytes("png")))

    if pages_to_fetch:
        print(f"Running Gemini Vision OCR on {len(pages_to_fetch)} uncached pages...")
        with ThreadPoolExecutor(max_workers=args.workers) as pool:
            futures = {
                pool.submit(extract_page_with_gemini, client, png, p): p
                for p, png in pages_to_fetch
            }
            for fut in as_completed(futures):
                p = futures[fut]
                cache[str(p)] = fut.result()
                cache_path.write_text(json.dumps(cache, indent=2), encoding="utf-8")

    merged_lessons: dict[int, dict] = {}
    for p_str in sorted(cache.keys(), key=int):
        for lesson in cache[p_str]:
            num = lesson["lesson_number"]
            if lesson.get("is_prose_or_dictation") or num > args.max_lesson:
                continue
            bucket = merged_lessons.setdefault(num, {
                "subtitle": lesson.get("subtitle") or f"McGuffey Lesson {num}",
                "words": [],
                "seen": set(),
            })
            for item in lesson.get("words", []):
                entry = build_word_entry(item["word"], item["sentence"])
                if entry and entry["word"] not in bucket["seen"]:
                    bucket["seen"].add(entry["word"])
                    bucket["words"].append(entry)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    for old_file in out_dir.glob("chunk_*.*"):
        old_file.unlink()
    if (out_dir / "index.json").exists():
        (out_dir / "index.json").unlink()

    manifest = []
    chunk_buckets: dict[str, dict] = {}

    for l_num in sorted(merged_lessons.keys()):
        info = merged_lessons[l_num]
        words = info["words"]
        if len(words) < 4:
            continue

        chunk_start = ((l_num - 1) // args.chunk_size) * args.chunk_size + 1
        chunk_end = chunk_start + args.chunk_size - 1
        chunk_file = f"chunk_{chunk_start:03d}_{chunk_end:03d}.js"
        chunk_data = chunk_buckets.setdefault(chunk_file, {})

        mid = len(words) // 2
        for half_label, subset in [("Part A", words[:mid]), ("Part B", words[mid:])]:
            if not subset:
                continue
            deck_id = f"mcguffey_{l_num:03d}_{half_label[-1].lower()}"
            chunk_data[deck_id] = subset
            manifest.append({
                "id": deck_id,
                "title": f"Lesson {l_num} ({half_label})",
                "description": info["subtitle"],
                "wordCount": len(subset),
                "chunk": chunk_file,
            })

    for chunk_file, data in chunk_buckets.items():
        js_chunk = (
            f"window.MCGUFFEY_CHUNKS = window.MCGUFFEY_CHUNKS || {{}};\n"
            f"window.MCGUFFEY_CHUNKS[{json.dumps(chunk_file)}] = {json.dumps(data, separators=(',', ':'))};\n"
        )
        (out_dir / chunk_file).write_text(js_chunk, encoding="utf-8")

    js_index = f"window.MCGUFFEY_INDEX = {json.dumps(manifest, separators=(',', ':'))};\n"
    (out_dir / "index.js").write_text(js_index, encoding="utf-8")

    total_words = sum(m["wordCount"] for m in manifest)
    print(f"\nExported {len(manifest)} half-lesson decks ({total_words} words) across {len(chunk_buckets)} JS chunks in {out_dir}/!")


if __name__ == "__main__":
    main()