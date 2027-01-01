# Cuts the headings' font: one weight and size of Bricolage Grotesque, and only the characters headings use.
# Needs `pip install fonttools brotli`: python3 tool/font.py <BricolageGrotesque[opsz,wdth,wght].ttf>
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

CHARACTERS = ''.join(map(chr, range(32, 127))) + '\u2018\u2019\u201c\u201d\u2026'

font = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 720, 'opsz': 96, 'wdth': 100})
options = subset.Options(flavor='woff2', layout_features=['kern', 'liga', 'calt'])
cut = subset.Subsetter(options)
cut.populate(text=CHARACTERS)
cut.subset(font)
font.flavor = 'woff2'
font.save('public/fonts/bricolage.woff2')
