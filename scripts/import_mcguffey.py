import argparse
import json
import re
import unicodedata
from pathlib import Path
import fitz  # PyMuPDF
import pronouncing

# Maps ARPAbet vowels/consonants from CMUdict -> your 42 recorded phoneme_id MP3s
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
    "c": ["k"],
    "k": ["c"],
    "ck": ["k", "c"],
    "ff": ["f"],
    "ll": ["l"],
    "ss": ["s"],
    "zz": ["z", "s"],
    "sh": ["ch", "s"],
    "ch": ["sh", "tch"],
    "tch": ["ch"],
    "th": ["f", "s"],
    "ng": ["n", "nk"],
    "dge": ["ge", "j"],
    "ge": ["dge", "j"],
    "ve": ["v", "f"],
    "ai": ["ay", "a"],
    "ay": ["ai", "a"],
    "ee": ["ea", "e"],
    "ea": ["ee", "e"],
    "oa": ["ow", "o"],
    "ow": ["oa", "ou"],
    "igh": ["i", "ie"],
    "oi": ["oy"],
    "oy": ["oi"],
    "ou": ["ow"],
    "au": ["aw", "o"],
    "aw": ["au", "o"],
    "ar": ["or", "er"],
    "or": ["ar", "er"],
    "er": ["ir", "ur"],
    "ir": ["er", "ur"],
    "ur": ["er", "ir"],
    "a": ["o", "e"],
    "e": ["i", "a"],
    "i": ["e", "a"],
    "o": ["a", "u"],
    "u": ["o", "a"],
}

# Multi-letter graphemes ordered longest-first for greedy orthographic alignment
GRAPHEMES = [
    "igh", "tch", "dge",
    "ai", "ay", "ee", "ea", "oa", "ow", "oi", "oy", "ou", "au", "aw",
    "ar", "or", "er", "ir", "ur",
    "sh", "ch", "th", "wh", "ng", "qu", "ck",
    "ff", "ll", "ss", "zz", "ve", "ce", "ge", "le", "kn", "wr",
]


def normalize_mcguffey_token(raw: str) -> str:
    """Strip 1879 Webster diacritics, syllable stress marks, and OCR artifacts."""
    s = unicodedata.normalize("NFKD", raw)
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = s.replace("'", "").replace('"', "").replace("-", "").lower()
    s = re.sub(r"[^a-z]", "", s)
    return s


def infer_hint_key(word: str, grapheme: str, idx: int, all_graphemes: list[str]) -> str | None:
    """Attach the matching 18-rule hint_key based on grapheme and position."""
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
    if grapheme == "ai":
        return "ai_middle_ay_end"
    if is_last and grapheme == "ay":
        return "ai_middle_ay_end"
    if grapheme == "oa":
        return "oa_middle_ow_end"
    if is_last and grapheme == "ow":
        return "oa_middle_ow_end"
    if grapheme in {"ee", "ea"}:
        return "vowel_team_long_e"
    if grapheme == "igh":
        return "igh_long_i"
    if grapheme in {"oi", "oy"}:
        return "oi_middle_oy_end"
    if grapheme in {"ou"}:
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


def split_word_to_graphemes(word: str) -> list[str]:
    """Segment an English word into orthographic grapheme chunks."""
    # Handle silent-e VCe at end of word (e.g. cake -> c, a-e, k)
    if len(word) >= 4 and word.endswith("e") and word[-2] not in "aeiouy" and word[-3] in "aeiou":
        if not word.endswith(("ve", "ce", "ge", "le")):
            stem = word[:-3]
            vowel_e = f"{word[-3]}-e"
            last_c = word[-2]
            return split_word_to_graphemes(stem) + [vowel_e, last_c]

    out = []
    i = 0
    while i < len(word):
        matched = None
        for g in GRAPHEMES:
            if word.startswith(g, i):
                matched = g
                break
        if matched:
            out.append(matched)
            i += len(matched)
        else:
            out.append(word[i])
            i += 1
    return out


def build_word_entry(word: str) -> dict | None:
    """Build a CURRICULUM word object using CMUdict phonemes + grapheme alignment."""
    phones_list = pronouncing.phones_for_word(word)
    if not phones_list:
        return None

    arpabet = phones_list[0].split()
    graphemes = split_word_to_graphemes(word)

    # Only include words where grapheme count aligns cleanly with phoneme count
    if len(graphemes) != len(arpabet):
        return None

    slots = []
    for idx, (g, arp) in enumerate(zip(graphemes, arpabet)):
        key = arp if arp in ARPABET_TO_PHONEME else re.sub(r"\d", "", arp)
        if key not in ARPABET_TO_PHONEME:
            return None
        phoneme_id, label = ARPABET_TO_PHONEME[key]
        slot = {
            "phoneme_id": phoneme_id,
            "label": label,
            "grapheme": g,
            "distractors": DISTRACTOR_MAP.get(g, []),
        }
        hint_key = infer_hint_key(word, g, idx, graphemes)
        if hint_key:
            slot["hint_key"] = hint_key
        slots.append(slot)

    return {
        "word": word,
        "sentence": f"Spell the word {word}.",
        "slots": slots,
    }


def extract_lessons(pdf_path: Path, min_lesson: int, max_lesson: int) -> dict[int, dict]:
    doc = fitz.open(pdf_path)
    full_text = []
    # Lesson 1 starts on PDF page 17 (0-indexed page 16)
    for page_idx in range(16, len(doc)):
        full_text.append(doc[page_idx].get_text("text"))
    joined = "\n".join(full_text)

    # Split by "Lesson N."
    parts = re.split(r"\bLesson\s+(\d+)\.", joined)
    lessons = {}

    for i in range(1, len(parts), 2):
        lesson_num = int(parts[i])
        if lesson_num < min_lesson or lesson_num > max_lesson:
            continue

        body = parts[i + 1]
        # Skip dictation / homophone prose lessons
        if "DICTATION EXERCISES" in body.upper() or "SYNTHETIC" in body.upper():
            continue

        lines = [ln.strip() for ln in body.splitlines() if ln.strip()]
        subtitle = lines[0] if lines and lines[0].endswith(".") else f"McGuffey Lesson {lesson_num}"
        subtitle = subtitle.rstrip(".")

        words = []
        seen = set()
        for ln in lines[1:]:
            # Skip sentences with spaces/punctuation (prose notes)
            if len(ln.split()) > 2:
                continue
            for token in ln.split():
                clean = normalize_mcguffey_token(token)
                if 2 <= len(clean) <= 10 and clean not in seen:
                    entry = build_word_entry(clean)
                    if entry:
                        seen.add(clean)
                        words.append(entry)

        if len(words) >= 6:
            lessons[lesson_num] = {"subtitle": subtitle, "words": words}

    return lessons


def main():
    parser = argparse.ArgumentParser(description="Import McGuffey Spelling lessons into Phonics Speller.")
    parser.add_argument("pdf", help="Path to MCGUFFEY-SPELLING.pdf")
    parser.add_argument("--lessons", default="1-35", help="Lesson range, e.g. 1-35 or 1-100")
    parser.add_argument("--out", default="data/mcguffey_vocab.js", help="Output JS file")
    args = parser.parse_args()

    start_l, end_l = map(int, args.lessons.split("-"))
    lessons = extract_lessons(Path(args.pdf), start_l, end_l)

    decks = []
    for l_num in sorted(lessons.keys()):
        info = lessons[l_num]
        words = info["words"]
        mid = len(words) // 2

        # Split each McGuffey lesson into Part A and Part B halves
        for half_label, subset in [("Part A", words[:mid]), ("Part B", words[mid:])]:
            if not subset:
                continue
            decks.append({
                "id": f"mcguffey_{l_num:03d}_{half_label[-1].lower()}",
                "title": f"Lesson {l_num} ({half_label})",
                "description": info["subtitle"],
                "words": subset,
            })

    out_path = Path(args.out)
    js_payload = (
        "// Auto-generated from McGuffey's Eclectic Spelling Book\n"
        "window.CURRICULUM.vocabulary = (window.CURRICULUM.vocabulary || []).concat(\n"
        + json.dumps(decks, indent=2)
        + "\n);\n"
    )
    out_path.write_text(js_payload, encoding="utf-8")
    print(f"Exported {len(decks)} half-lesson decks ({sum(len(d['words']) for d in decks)} words) to {out_path}!")


if __name__ == "__main__":
    main()