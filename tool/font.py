# Cuts the font of headings and figures: Bricolage Grotesque, narrow and heavy, and only the characters they use.
# uv run --with fonttools --with brotli python tool/font.py <BricolageGrotesque[opsz,wdth,wght].ttf>
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

CHARACTERS = ''.join(map(chr, range(32, 127))) + '\u2018\u2019\u201c\u201d\u2026'

font = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 800, 'opsz': 96, 'wdth': 75})
options = subset.Options(flavor='woff2', layout_features=['kern', 'liga', 'calt', 'tnum'])
cut = subset.Subsetter(options)
cut.populate(text=CHARACTERS)
cut.subset(font)
font.flavor = 'woff2'
font.save('public/fonts/bricolage.woff2')
