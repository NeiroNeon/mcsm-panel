import re

s = open('bundle-preview.html', encoding='utf-8').read()
scripts = re.findall(r'<script>(.*?)</script>', s, re.S)
sc = scripts[8]

# Check for template literals
positions = [i for i, c in enumerate(sc) if c == '`']
print('backtick count:', len(positions))

templates = re.findall(r'`[^`]*`', sc)
print('template literals:', len(templates))
for t in templates[:3]:
    print(repr(t[:80]))

# Check for any weird characters
weird = [(i, c, hex(ord(c))) for i, c in enumerate(sc) if ord(c) > 127 and ord(c) < 0x400 and c not in 'аеёийноуфхцчшщэюяАБВЕЁЙНОУФХЦЧШЩЭЮЯ']
print('weird chars:', weird[:10] if weird else 'none')
