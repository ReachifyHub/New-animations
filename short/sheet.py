#!/usr/bin/env python3
"""Contact sheet of stills using ffmpeg (no PIL dependency): python3 sheet.py stills/x sheet.jpg [cols]"""
import glob, math, subprocess, sys

d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7
fs = sorted(glob.glob(d + "/f*.jpg"))
if not fs:
    raise SystemExit(f"No frames found in {d}")
n = len(fs)
cols = min(cols, n)
rows = math.ceil(n / cols)
subprocess.run(
    [
        "ffmpeg", "-v", "error", "-y",
        "-pattern_type", "glob", "-i", f"{d}/f*.jpg",
        "-vf", f"scale=270:480,tile={cols}x{rows}",
        "-frames:v", "1", "-q:v", "4", out,
    ],
    check=True,
)
print(out, n)
