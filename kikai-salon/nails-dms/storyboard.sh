#!/bin/bash
# Storyboard: render key frames at half scale and tile them into out/storyboard.png
#   ./storyboard.sh [frame ...]
set -e
cd "$(dirname "$0")"
source ../../tools/env.sh
FRAMES=("$@")
[ ${#FRAMES[@]} -eq 0 ] && FRAMES=(0 60 130 200 260 330 380 420 470 560 600)
mkdir -p out/stills && rm -f out/stills/*.png
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error >/dev/null
for n in "${FRAMES[@]}"; do
  npx remotion still out/bundle NailDMs "out/stills/f$(printf %04d "$n").png" --frame="$n" --scale=0.5 --browser-executable="$CHROME" --log=error
done
python3 -I - "${FRAMES[@]}" <<'PY'
import sys
from PIL import Image, ImageDraw
frames = sys.argv[1:]
ims = [Image.open(f'out/stills/f{int(n):04d}.png').convert('RGB') for n in frames]
w, h = ims[0].size; cols = 5; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 8), rows * (h + 40)), 'white')
d = ImageDraw.Draw(sheet)
for i, (n, im) in enumerate(zip(frames, ims)):
    x, y = (i % cols) * (w + 8), (i // cols) * (h + 40)
    sheet.paste(im, (x, y + 32)); d.text((x + 6, y + 8), f'frame {n}  ({int(n) / 30:.1f}s)', fill='black')
sheet.thumbnail((2000, 3200)); sheet.save('out/storyboard.jpg', quality=85); print('wrote out/storyboard.jpg')
PY
