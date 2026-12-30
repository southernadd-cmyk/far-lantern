# Makes js/folk-art.mjs from the art in the Swamp Gate and Headswap games. Run from the far-lantern folder: python tools/build_folk.py
import json, base64
from PIL import Image
TOADS = [7, 14, 21, 35, 42, 49, 70, 77, 91, 98, 133, 140, 161, 168, 175, 189, 196, 210, 217, 224, 231, 238, 252, 273]
BLITS = ['Blit', 'Rose', 'Teddy', 'Boombox', 'Gato', 'Pizza Time', 'Wave', 'Cherrybomb', 'Cloudy', 'Healtreey', 'Mageglovey', 'Cool Cat', 'Eye', 'Jupiter', 'Angrybirby', 'Melony', 'Night Moon', 'The Cat', 'Burgery', 'Key', 'The Sun', 'Sprout', 'Sock Cloud', 'Optimist']
A = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
sheet = Image.open('../swamp-gate/assets/toadz.png').convert('RGBA'); toads = []
for n in TOADS:
    c = sheet.crop((n % 20 * 36, n // 20 * 36, n % 20 * 36 + 36, n // 20 * 36 + 36)); pal = []; rows = []
    for y in range(36):
        r = ''
        for x in range(36):
            q = c.getpixel((x, y))
            if q[3] < 128: r += '.'; continue
            h = '%02x%02x%02x' % q[:3]
            if h not in pal: pal.append(h)
            r += A[pal.index(h)]
        rows.append(r.rstrip('.'))
    toads.append({'c': pal, 'p': '/'.join(rows)})
art = json.load(open('../headswap/headswap-source/data.json'))['art']; blits = {}
for k in BLITS:
    b = base64.b64decode(art[k])
    if len(b) != 268: print('left out', k, len(b)); continue
    blits[k] = art[k]
s = '// Made by tools/build_folk.py. Toads: CrypToadz by Gremplin, CC0. Screens: Blitmap originals, CC0. See assets/folk/LICENCE.txt.\nexport const TOADS = ' + json.dumps(toads, separators=(',', ':')) + ';\nexport const BLITS = ' + json.dumps(blits, separators=(',', ':')) + ';\n'
open('js/folk-art.mjs', 'w', encoding='utf-8', newline='\n').write(s); print(len(s), max(len(t['c']) for t in toads))
