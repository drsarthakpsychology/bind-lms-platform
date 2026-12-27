#!/usr/bin/env python3
"""Cuts the new look's fonts out of the variable ones (run once; the results are committed).

  npm pack @fontsource-variable/archivo @fontsource-variable/bricolage-grotesque @fontsource-variable/literata
  (unpack each into <dir>/<name>/package) then: python3 -I scripts/make-next-fonts.py <dir>

Only the weights the look uses, as plain TTF files, because Android has no variable fonts by file name.
All three families are under the SIL Open Font License (assets/fonts/next/OFL.txt). Needs fonttools and brotli.
"""
import os, sys
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "fonts", "next")
CUTS = {
    # name: (family, italic, axes)
    "VArchivo-Text": ("archivo", 0, dict(wght=450, wdth=100)),
    "VArchivo-Medium": ("archivo", 0, dict(wght=600, wdth=100)),
    "VArchivo-Bold": ("archivo", 0, dict(wght=720, wdth=100)),
    "VArchivo-Narrow": ("archivo", 0, dict(wght=620, wdth=85)),
    "VArchivo-NarrowBold": ("archivo", 0, dict(wght=750, wdth=85)),
    "VArchivo-Number": ("archivo", 0, dict(wght=900, wdth=62)),
    "VArchivo-Stamp": ("archivo", 0, dict(wght=900, wdth=118)),
    "VBricolage-Title": ("bricolage-grotesque", 0, dict(wght=800, opsz=26, wdth=100)),
    "VBricolage-Display": ("bricolage-grotesque", 0, dict(wght=800, opsz=84, wdth=100)),
    "VLiterata-Text": ("literata", 0, dict(wght=450, opsz=18)),
    "VLiterata-Bold": ("literata", 0, dict(wght=700, opsz=18)),
    "VLiterata-Italic": ("literata", 1, dict(wght=450, opsz=18)),
}
os.makedirs(OUT, exist_ok=True)
for name, (fam, it, axes) in CUTS.items():
    parts = []
    for sub in ("latin", "latin-ext"):
        f = TTFont(os.path.join(SRC, fam, "package", "files", f"{fam}-{sub}-standard-{'italic' if it else 'normal'}.woff2"))
        have = {a.axisTag for a in f["fvar"].axes}
        f = instantiateVariableFont(f, {k: v for k, v in axes.items() if k in have}, inplace=False)
        f.flavor = None
        for t in ("STAT", "avar", "HVAR", "MVAR", "meta"):
            if t in f:
                del f[t]
        p = os.path.join("/tmp", f"{name}-{sub}.ttf")
        f.save(p)
        parts.append(p)
    try:
        f = Merger().merge(parts)
    except Exception as e:
        print(name, "latin only:", repr(e)[:90])
        f = TTFont(parts[0])
    n = f["name"]
    n.names = []
    for i, v in {1: name, 2: "Regular", 3: name, 4: name, 6: name, 13: "SIL Open Font License 1.1"}.items():
        n.setName(v, i, 3, 1, 0x409)
        n.setName(v, i, 1, 0, 0)
    f["OS/2"].usWeightClass = 400
    f["OS/2"].fsSelection = (f["OS/2"].fsSelection & ~0x21) | 0x40
    f["head"].macStyle = 0
    f.save(os.path.join(OUT, name + ".ttf"))
    h = f["hhea"]
    o = f["OS/2"]
    print(name, os.path.getsize(os.path.join(OUT, name + ".ttf")) // 1024, "KB upem", f["head"].unitsPerEm, "asc", h.ascent, h.descent, h.lineGap, "win", o.usWinAscent, o.usWinDescent, "cap", getattr(o, "sCapHeight", 0), len(f.getBestCmap()), "rupee", 0x20B9 in f.getBestCmap())
