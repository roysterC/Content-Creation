# Infill at 11pm (Kikai, nail era, post 2)

A faceless skit about a nail-salon moment, the format the research found works best. The research is in `../instagram/swipe.md`: named-moment skits beat pitches on nail accounts, on YouTube Shorts and on booking-platform accounts. It's the first reel written after the page audit (`../instagram/page-audit-2026-11.md`), to start replacing the hair-era grid.

**Status (29 Nov):** Axell voiced (8 lines, 21.5s of speech; reel 23.6s). Draft re-rendered at 0.4× with his voice: -14.4 LUFS, no static holds, voice 12.6 dB or more above the effects on every line. Final rendered 29 Nov (`out/infill-11pm.mp4` + `out/infill-11pm-cover.png`, regenerate with the steps below). Voice on a local machine: put the ElevenLabs `sk_` key in `~/.elevenlabs_key` (never in the repo); in the cloud the proxy adds it.

1. In the cloud environment, run `python3 -I vo.py`. It writes Axell to `public/vo/` and real lengths to `src/vo-timing.json`.
2. Run `python3 -I plan.py`, then `python3 -I mix.py` (it picks up `public/vo` automatically).
3. Rebuild the storyboard and draft, then do the full render on "go": `tools/render.sh kikai-salon/infill-11pm Infill out/infill-audio.wav out/infill-11pm.mp4`.

Local rendering on Windows also works: `npx remotion ... --browser-executable` pointed at Chrome, ffmpeg from `imageio-ffmpeg`, and the Windows rspack and compositor binaries installed with `--no-save`.

## Hooks (hookscore.py)

| score | formula | spoken line |
|---|---|---|
| **84.4 STRONG** | #20 Permission (tightened) | "You don't answer DMs at 11pm. She still books." |
| 57.0 OK | #21 Mid-Sentence Start | "11pm. You're asleep. And your infill client's just booked herself in." |
| 38.2 WEAK | #16 Verbatim Question | "'Have you got anything Saturday? x' Sent at 11:47pm. You saw it at 7." |

The spoken hook is the permission line. The on-screen card stays the moment ("11pm. Infill booked. No DM."), because the booking-platform data showed hookscore over-rates pitch-style lines. The scene carries the skit; the line carries the claim.

## Script (Axell, about 190 wpm, 18.9s)

```
You don't answer DMs at 11pm. She still books.
11pm. You're asleep.
She taps your link, picks a BIAB infill for Saturday at 10, pops her name and mobile in, done.
No DM.
Your own page, your salon's name, and no commission on it.
7am? Already in the diary.
Comment FREE. 14 days free.
Right. Back to sleep till 11pm.
```

Checks:
- beats.py: 18.9s against a 19s target; the hook is 2.8s; the loop word is "11pm".
- ig-human detect.py: 92.2 PASS.
- beats.py flags beat 3 (6.0s). It's deliberate: the screen changes 4 times inside it (service, time, name and mobile, Booked ✓), so the frame never sits still.

## Beat sheet and on-screen cards

All cards are 6 words or fewer and inside the safe zone (y 230 to 1440, x below 850).

| time | VO | picture (faceless: screens, hands, room) | card |
|---|---|---|---|
| 0.0–2.8 | hook | dark bedside table, a phone lying face down; its edge glows as a notification lands (motion on frame 0) | **11pm. Infill booked. No DM.** |
| 2.8–3.8 | "11pm. You're asleep." | wide of a dark bedroom; a clock reads 23:00 | you're asleep 😴 |
| 3.8–9.8 | the booking taps | screen recording of the salon's booking page (`yournailsalon.getkikai.com`, labelled "Example booking page"): a thumb taps BIAB infill → Sat 10:00 → name + mobile → **Booked ✓** | BIAB infill → Sat 10:00 → Booked ✓ |
| 9.8–10.4 | "No DM." | the Instagram DM inbox, quiet, nothing new | No DM. |
| 10.4–13.9 | "Your own page..." | booking page header in the salon's name and colour; the persistent tag appears | Your page. No commission. |
| 13.9–15.5 | "7am? Already in the diary." | morning light, a hand with a mug picks up the phone; Kikai diary shows Sat 10:00 BIAB infill | 7am: already in the diary |
| 15.5–17.1 | CTA | end card | pill: **Comment "FREE" · 14 days free** |
| 17.1–18.9 | loop line | the phone goes back down face first; lamp clicks off | Back to sleep 😴 |

Persistent tag **Comment "FREE" · 14 days free** from 10.4s, when the salon's page appears. Sound effects instead of music: a notification buzz at 0.0, a tap per selection, a chime on Booked ✓, a lamp click at the end.

## Claims check (kikai-salon-reels rules)

- Uses only base-plan features: the salon's own booking page, clients booking in a few taps (service, time, name, mobile), the diary, no commission. No AI add-on is shown, so nothing implies it's in the £9.
- No price on screen, no invented clients, numbers or results. Demo screens are labelled examples and use the `yournailsalon` placeholder.
- No competitors are named.

## Caption

`caption.txt` (ig-human 92.7 PASS). Pinned comment:

```
Comment FREE and we'll send you 14 days free + a free 30-min consultation 👇
```

## Build notes

- Pattern it on `../nails-dms/` (Remotion screen recording, Axell voice via `tools/elevenlabs_tts.py`, `mix.py` with `MG = 0`).
- Take the booking-page and diary screens from the product repo `roysterC/call-assistant` so the UI is real.
- Draft first (storyboard + 0.4× with sound), then the final render on "go".
