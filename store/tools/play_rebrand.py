#!/usr/bin/env python3
"""Rebrand the web bundle for the Google Play build.

Removes "LDS" from the app's visible name (the Church lists "LDS" as its trademark) and points
the in-app "share" link at the Play Store listing instead of the GitHub APK, which Play
discourages. Repository URLs (github.com/ntec2000/LDS_Multi_Scriptures), storage keys (lds_*)
and code identifiers are left untouched.

Usage: python3 play_rebrand.py <www-dir> [play-package-name]
"""
import pathlib
import re
import sys

PLAIN = [
    ("LDS Scriptures — Multilingual Edition", "Multilingual Scriptures"),
    ("LDS 다국어 경전", "다국어 경전"),
    ("LDS Multilingual Scriptures", "Multilingual Scriptures"),
    ("LDS 多言語経典", "多言語経典"),
    ("LDS多言語経典", "多言語経典"),
    ("多言語LDS経典", "多言語経典"),
    ("multilingual LDS scriptures", "multilingual scriptures"),
    ("LDS 경전", "다국어 경전"),
    ("LDS icon", "app icon"),
]


def main():
    www = pathlib.Path(sys.argv[1])
    pkg = sys.argv[2] if len(sys.argv) > 2 else "io.github.ntec2000.scriptures"
    play_url = f"https://play.google.com/store/apps/details?id={pkg}"
    apk_link = re.compile(r"https://github\.com/ntec2000/LDS_Multi_Scriptures/releases/download/[^'\"\s]+\.apk")
    leftover = re.compile(r"LDS(?![_A-Za-z])")  # visible "LDS" not followed by _ENV, _Multi...
    changed = 0
    for f in sorted(www.rglob("*")):
        if f.suffix not in {".html", ".js", ".webmanifest"} or not f.is_file():
            continue
        s = f.read_text(encoding="utf-8")
        t = s
        for a, b in PLAIN:
            t = t.replace(a, b)
        t = apk_link.sub(play_url, t)
        if t != s:
            f.write_text(t, encoding="utf-8")
            changed += 1
            print(f"rebranded {f.relative_to(www)}")
        for m in leftover.finditer(t):
            line = t[max(0, m.start() - 40): m.end() + 40].replace("\n", " ")
            # Comments in source headers are harmless; report anything else.
            print(f"  note: 'LDS' left in {f.relative_to(www)}: ...{line}...")
    print(f"{changed} files changed")


if __name__ == "__main__":
    main()
