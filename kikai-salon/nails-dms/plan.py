"""Timing cues for "Nail DMs" (frames @ 30fps), from the voice clips.
Writes nails-dms/src/cues.json, read by the Remotion video and the mixer.

The DMs pile up with one ping each; at the switch a thread opens and the chat
books it the way Kikai's message booking does (asks, reads back, books on a yes);
the music drop lands on "Booked".
"""
import json
import math
from pathlib import Path as _P

HERE = _P(__file__).resolve().parent
FPS = 30
BEAT = 15  # 120 BPM
vo = json.load(open(f'{HERE}/src/vo-timing.json'))
L = {k: math.ceil(v * FPS) for k, v in vo.items()}
c = {'fps': FPS, 'vo': {}, 'cue': {}}
V, K = c['vo'], c['cue']

# 1. The pile-up: three DMs already in on frame 0, then one every 9 frames
V['v1'] = 4
V['v2'] = V['v1'] + L['v1'] + 6
K['pile'] = list(range(-81, 0, 9)) + list(range(4, V['v2'] + L['v2'] - 4, 9))  # nine already waiting on frame 0

# 2. The switch: open a thread, Kikai replies (music turns upbeat on the beat)
K['switch'] = V['v2'] + L['v2'] + 6
V['v3'] = K['switch'] + 8
# the thread, in order: (frames after the switch, who, text). The last is the drop.
THREAD = [
    (0, 'in', 'photo'),
    (0, 'in', 'how much for these? 😍'),
    (16, 'out', 'Thanks for the pic! BIAB is from £30 and the tech prices the art from your photo. Short or long?'),
    (40, 'in', 'short pls!'),
    (56, 'out', 'Thursday 3pm or Friday 11am?'),
    (72, 'in', 'thursday 🙌'),
    (88, 'out', "Lovely! What's your mobile for the booking?"),
    (104, 'in', '07700 900123'),
    (120, 'out', 'Thursday 3pm with Lan: short BIAB + nail art. Shall I book it?'),
    (135, 'in', 'yes!'),
    (150, 'out', 'Booked ✓ See you Thursday!'),
]
K['thread'] = [[K['switch'] + d, who, text] for d, who, text in THREAD]
K['drop'] = K['thread'][-1][0]
K['grid0'] = K['drop'] - 60 * math.ceil(K['drop'] / 60)

# 3. The booking in the diary, design photo attached
K['card'] = K['drop'] + 14
V['v4'] = max(K['drop'] + 10, V['v3'] + L['v3'] + 6)

# 4. CTA
K['end'] = V['v4'] + L['v4'] + 6
V['v5'] = K['end'] + 8
c['total'] = V['v5'] + L['v5'] + 40
c['voLen'] = L
json.dump(c, open(f'{HERE}/src/cues.json', 'w'), indent=1, ensure_ascii=False)
print(json.dumps(V), '\n', {k: v for k, v in K.items() if k not in ('thread', 'pile')}, '\npile', K['pile'], '\ntotal', c['total'], '=', round(c['total'] / FPS, 2), 's')
