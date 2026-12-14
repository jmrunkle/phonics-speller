import argparse
import shutil
import sys
from pathlib import Path
from pydub import AudioSegment, silence

PHONEME_ORDER = [
    "short_a", "short_e", "short_i", "short_o", "short_u", "schwa",
    "long_a", "long_e", "long_i", "long_o", "long_u",
    "p", "b", "t", "d", "k", "g", "ch", "j",
    "f", "v", "th_unvoiced", "th_voiced", "s", "z", "sh", "zh", "h",
    "m", "n", "ng", "l", "r", "w", "y", "qu",
    "er", "ar", "or", "oi", "ou", "aw",
]


def main():
    parser = argparse.ArgumentParser(description="Split 42-phoneme recording on silence.")
    parser.add_argument("src", help="Path to recording (.wav or .m4a)")
    parser.add_argument("--min-silence", type=int, default=350, help="Minimum pause in ms (default: 350)")
    parser.add_argument("--thresh", type=int, default=-40, help="Silence threshold in dBFS (default: -40)")
    args = parser.parse_args()

    src_path = Path(args.src)
    out_dir = Path("audio/phonemes")
    dbg_dir = Path("audio/debug_chunks")
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"Loading {src_path} (min_silence={args.min_silence}ms, thresh={args.thresh}dBFS)...")
    audio = AudioSegment.from_file(src_path)

    chunks = silence.split_on_silence(
        audio,
        min_silence_len=args.min_silence,
        silence_thresh=args.thresh,
        keep_silence=40,
    )

    print(f"Detected {len(chunks)} sound chunks (expected {len(PHONEME_ORDER)}).")
    if len(chunks) != len(PHONEME_ORDER):
        shutil.rmtree(dbg_dir, ignore_errors=True)
        dbg_dir.mkdir(parents=True, exist_ok=True)
        for i, ch in enumerate(chunks, 1):
            ch.normalize(headroom=2.0).export(dbg_dir / f"{i:02d}.mp3", format="mp3", bitrate="96k")
        print(f"Exported {len(chunks)} clips to {dbg_dir}/ — adjust --min-silence or --thresh and re-run.")
        sys.exit(1)

    shutil.rmtree(dbg_dir, ignore_errors=True)

    for phoneme_id, chunk in zip(PHONEME_ORDER, chunks):
        out_mp3 = out_dir / f"{phoneme_id}.mp3"
        clean = chunk.normalize(headroom=2.0).fade_in(10).fade_out(20)
        clean.export(out_mp3, format="mp3", bitrate="96k")
        print(f"[OK] {out_mp3} ({len(clean)} ms)")

    print("\nAll 42 phoneme MP3s exported cleanly to audio/phonemes/!")


if __name__ == "__main__":
    main()