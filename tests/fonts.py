#!/usr/bin/env python3
"""Makes the site's small copies of Newsreader. Run it only when the typeface is replaced or a new character is needed.

    pip install fonttools brotli
    python3 tests/fonts.py <newsreader-latin.woff2> <newsreader-italic-latin.woff2>

The two files are Google Fonts' own Latin files for Newsreader, with every weight and optical size. Each becomes two:

    assets/fonts/newsreader.woff2           the characters the site's English uses, loaded by every page
    assets/fonts/newsreader-accents.woff2   the rest of Latin, fetched only by a page that shows one

and the same for italic. The letters themselves are untouched: a picture of every page is the same before and after.
(Cutting the weights to the ones the site uses saves 5 KB more a file and moves the edges of letters, so it was left out.)
Afterward, put the range it prints into the two plain @font-face rules at the top of site.css.
"""
import os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "fonts")
# Printable ASCII, a no-break space, section, copyright, middle dot, times, e acute, dashes, curly quotes, bullet, ellipsis, up, down, minus
EVERYDAY = set(range(0x20, 0x7F)) | {0xA0, 0xA7, 0xA9, 0xB7, 0xD7, 0xE9, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2191, 0x2193, 0x2212}
# What Google's Latin file answers for
LATIN = (set(range(0x20, 0x100)) | {0x131, 0x152, 0x153, 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x304, 0x308, 0x329} | set(range(0x2000, 0x2070))
         | {0x20AC, 0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFEFF, 0xFFFD}) - set(range(0x7F, 0xA0))


def ranges(chars):
    runs, out = [], sorted(chars)
    for c in out:
        if runs and c == runs[-1][1] + 1:
            runs[-1][1] = c
        else:
            runs.append([c, c])
    return ", ".join("U+%04X" % a if a == b else "U+%04X-%04X" % (a, b) for a, b in runs)


def make(source, name, chars):
    font = TTFont(source)
    options = subset.Options(layout_features=["*"], name_IDs=["*"], notdef_outline=True)
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=chars)
    cutter.subset(font)
    font.flavor = "woff2"
    path = os.path.join(OUT, name)
    font.save(path)
    print("%-36s %d KB" % (name, os.path.getsize(path) // 1024))


if len(sys.argv) != 3:
    sys.exit(__doc__)
for source, name in ((sys.argv[1], "newsreader"), (sys.argv[2], "newsreader-italic")):
    make(source, name + ".woff2", EVERYDAY)
    make(source, name + "-accents.woff2", LATIN - EVERYDAY)
print("\nThe plain files' range: " + ranges(EVERYDAY))
