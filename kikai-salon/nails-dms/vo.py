"""Voice "Nail DMs" (nail-salon campaign, post 1) with ElevenLabs: Axell, British male.

Usage: python3 -I vo.py [clip ids...]
Writes WAVs to nails-dms/public/vo and durations to nails-dms/src/vo-timing.json.
Script checked with /ig-reel (hookscore 55.4, beats 14.8s) and /ig-human (77.7 PASS).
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
    ('v1', '20 "how much for these?" DMs. And you\'re mid-set.'),
    ('v2', 'Prices, times, photos. Everyone wants a reply.'),
    ('v3', 'Kikai answers your Instagram DMs, checks your diary and books them in.'),
    ('v4', 'The design photo goes straight into the booking.'),
    ('v5', 'Comment FREE and get your DMs back. Free for 14 days.'),
]


def main():
    only = set(sys.argv[1:])
    os.makedirs(OUT, exist_ok=True)
    timing = json.load(open(TIMING)) if os.path.exists(TIMING) else {}
    for i, (cid, text) in enumerate(LINES):
        if only and cid not in only:
            continue
        prev = LINES[i - 1][1] if i else None
        nxt = LINES[i + 1][1] if i + 1 < len(LINES) else None
        timing[cid] = say(text, f'{OUT}/{cid}.wav', previous=prev, following=nxt)
        print(f'{cid}  {timing[cid]:5.2f}s  {text}')
    json.dump(timing, open(TIMING, 'w'), indent=1)
    print('total speech', round(sum(timing.values()), 2))


if __name__ == '__main__':
    main()
