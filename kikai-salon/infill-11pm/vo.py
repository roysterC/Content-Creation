"""Voice "Infill at 11pm" (nail-salon campaign, post 2) with ElevenLabs: Axell, British male.

Usage: python3 -I vo.py [clip ids...]
Writes WAVs to public/vo and durations to src/vo-timing.json, then run plan.py.
Needs the Content-Creation cloud environment (its proxy adds the ElevenLabs key).
Script checked with /ig-reel (hook 84.4 STRONG, beats 18.9s) and /ig-human (92.2 PASS).
"""
import json
import os
import sys
from pathlib import Path as _P

HERE = _P(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'tools'))
from elevenlabs_tts import say  # noqa: E402

OUT = f'{HERE}/public/vo'
TIMING = f'{HERE}/src/vo-timing.json'

LINES = [
    ('v1', "You don't answer DMs at 11pm. She still books."),
    ('v2', "11pm. You're asleep."),
    ('v3', 'She taps your link, picks a BIAB infill for Saturday at 10, pops her name and mobile in, done.'),
    ('v4', 'No DM.'),
    ('v5', "Your own page, your salon's name, and no commission on it."),
    ('v6', '7am? Already in the diary.'),
    ('v7', 'Comment FREE. 14 days free.'),
    ('v8', 'Right. Back to sleep till 11pm.'),
]


def main():
    only = set(sys.argv[1:])
    os.makedirs(OUT, exist_ok=True)
    timing = json.load(open(TIMING)) if os.path.exists(TIMING) else {}
    for k in [k for k in timing if k.startswith('_')]:
        timing.pop(k)
    for i, (cid, text) in enumerate(LINES):
        if only and cid not in only:
            continue
        prev = LINES[i - 1][1] if i else None
        nxt = LINES[i + 1][1] if i + 1 < len(LINES) else None
        timing[cid] = say(text, f'{OUT}/{cid}.wav', previous=prev, following=nxt)
        print(f'{cid}  {timing[cid]:5.2f}s  {text}')
    json.dump(timing, open(TIMING, 'w'), indent=1)
    print('total speech', round(sum(v for v in timing.values() if isinstance(v, float)), 2))


if __name__ == '__main__':
    main()
