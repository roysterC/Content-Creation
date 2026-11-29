"""Timing cues for "Infill at 11pm" (frames @ 30fps), from the voice clip lengths.
Writes src/cues.json, read by the Remotion video and the mixer.

Scenes: night (phone face down, it lights up) -> the booking page, tapped through
(service, time, name + mobile, Booked) -> the quiet DM inbox -> the page in the
salon's name with the CTA tag -> 7am, the diary -> end card -> back to night (loop).
"""
import json
import math
from pathlib import Path as _P

HERE = _P(__file__).resolve().parent
FPS = 30
vo = json.load(open(f'{HERE}/src/vo-timing.json'))
L = {k: math.ceil(v * FPS) for k, v in vo.items() if not k.startswith('_')}
c = {'fps': FPS, 'vo': {}, 'cue': {}, 'estimated': any(k.startswith('_') for k in vo)}
V, K = c['vo'], c['cue']

# 1. Night. The hook card is up on frame 0; the phone's edge glows as the booking lands.
V['v1'] = 3
K['buzz'] = 0
V['v2'] = V['v1'] + L['v1'] + 4

# 2. The booking page, tapped through in step with v3
K['page'] = V['v2'] + L['v2'] + 4
V['v3'] = K['page'] + 4
n = L['v3']
K['tapService'] = V['v3'] + round(n * 0.18)   # "picks a BIAB infill"
K['tapTime'] = V['v3'] + round(n * 0.42)      # "for Saturday at 10"
K['typeName'] = V['v3'] + round(n * 0.60)     # "pops her name"
K['typeMobile'] = V['v3'] + round(n * 0.75)   # "and mobile in"
K['booked'] = V['v3'] + n - 2                 # "done"

# 3. No DM: the inbox, quiet
K['inbox'] = K['booked'] + 14
V['v4'] = K['inbox'] + 4

# 4. Your page, your name: zoom out to the whole page; the CTA tag appears
K['own'] = V['v4'] + L['v4'] + 6
V['v5'] = K['own'] + 2
K['tag'] = K['own'] + 6

# 5. 7am: the diary
K['morning'] = V['v5'] + L['v5'] + 6
V['v6'] = K['morning'] + 4

# 6. End card + CTA
K['end'] = V['v6'] + L['v6'] + 6
V['v7'] = K['end'] + 4

# 7. Back to night (loops into frame 0)
K['night2'] = V['v7'] + L['v7'] + 8
V['v8'] = K['night2'] + 2
c['total'] = V['v8'] + L['v8'] + 12
c['voLen'] = L
json.dump(c, open(f'{HERE}/src/cues.json', 'w'), indent=1)
print(json.dumps(V), '\n', K, '\ntotal', c['total'], '=', round(c['total'] / FPS, 2), 's', '(NOT the final voice: estimated or stand-in timings)' if c['estimated'] else '')
