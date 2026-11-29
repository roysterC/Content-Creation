---
name: kikai-salon-reels
description: Make reels, carousels, covers and captions for Kikai, the commission-free front desk for UK nail salons (app.getkikai.com), aimed at nail salon owners with the "Comment FREE" CTA (14-day free trial + free consultation). Use for any Kikai or salon-account content.
---

# Kikai salon reels

Use with `reel-production` (pipeline, mix, checks) and the `ig-*` skills (`/ig-reel`, `/ig-caption`, `/ig-human`, `/ig-carousel`, `/ig-plan`, `/ig-audit`, …), vendored in `.claude/skills/` (MIT, upstream `Jakeschincariol/instagram-agent-skill`). Projects: `kikai-salon/`.

## Brand (pivoted to nail salons, Nov 2026)
- **Kikai** is the salon's whole front desk, **for UK nail salons only**:
  - the AI phone receptionist
  - WhatsApp/Instagram/Facebook replies that book, with design photos attached to the booking
  - one diary, with day-before reminder texts and rebooking texts when an infill is due
  - the salon's own booking page (`<slug>.getkikai.com`), with no app or account for clients
  - a menu of treatments, finishes and nail-art tiers, filled from a photo of the price list
  - a staff app in English or Vietnamese
  - no commission; the salon's brand leads
- **Source of truth:** the product repo `roysterC/call-assistant` (PRODUCT.md, README "Nail salons only", "Plans and billing", `src/lib/plan.ts`). Read it before writing claims. `kikaiagency.vercel.app` and the old website repo are from the hair-salon era.
- **Price:** £9 a month (owner included) + £5 per extra team member, with a 14-day free trial.
  - The AI receptionist, chat replies, booking by message and rebooking texts are **paid add-ons**. Never imply they're in the £9.
- **Audience:** UK nail salon owners and lead techs.
  - Salons of 1–10 techs; mostly women aged 25–55.
  - Many salons are Vietnamese-run, so keep the English plain.
  - This account is separate from the tech explainer page. Never borrow its style or lines.
- **Campaign:** "Nails, Not Admin", 4 weeks, 12 reels and 4 carousels: https://claude.ai/artifact/Bsh7TJTwv8Kccxa5q75faz (private to the owner).

## CTA (use it everywhere)
- The keyword is **FREE**.
- In the video:
  - a persistent tag, **Comment “FREE” · 14 days free**, from the moment Kikai appears
  - a pill on the end card
  - the CTA line in the voiceover
- Caption first line: "Comment FREE …👇". Pin a comment saying the same.
- A ManyChat auto-DM on FREE sends the trial link (`app.getkikai.com/signup`) and the free 30-minute consultation link.
- **Posting is manual for now.** The account is an Instagram Business account linked to a Facebook Page, so Content Publishing API automation can come later. Deliver every post as a pack: the MP4, the cover, the caption and the pinned comment.

## Claims
- No fabricated proof: no invented testimonials, reviews, salon names, statistics or results.
- Label demo screens "Example conversation" / "Example photo", and use the placeholder handle `yournailsalon`.
- No absolutes ("never miss a call", "zero no-shows"). Use "day or night", "books it in", "sent for you".
- No named competitors, and no claims about their fees.
- "Keep your number" and "live in a week" are unconfirmed. Leave them out.

## Voice and look
- **Voice profile:** `kikai-salon/instagram/voice.md`. Setup copies it to `~/.claude/instagram/voice.md`, where the `ig-*` skills read it.
  - The narrator is an enthusiastic British man in his 30s: warm and quick, plain UK salon words, never salesy.
- **Narrator: ElevenLabs "Axell"** (`2mltbVQP21Fq8XgIfRQJ`, `eleven_multilingual_v2`, stability 0.35 / similarity 0.8 / style 0.6).
  - Call it via `tools/elevenlabs_tts.py`: `say(text, wav, previous=, following=)`. It respells "Kikai" as "Kee-kai", BIAB as "Bye-ab" (one word, how techs say it) and DMs letter by letter.
  - The API key is a network secret on the **Content-Creation** cloud environment, injected by the proxy. It is never in code or env vars.
  - Kokoro voices were judged too monotonous.
- **No background music** (owner's call, Nov 2026): voice and sound effects only, with `mix.py` `MG = 0`. Keep the frame-synced effects: one ping per DM, plus ticks, pops, swishes and chimes.
- **Format:** creator-native, not ad-looking: screen recordings, notebook pages, real hands. Polished motion graphics got an 80–90% skip rate.
- **Booking page on screen:** match the live page (`<slug>.getkikai.com/book`, e.g. the demo `hoang.getkikai.com/book`): 3 steps ("What are you booking?" service list → "When suits you?" with a plum service banner, day pills and time buttons → "Who's it for?" with the summary card, name, mobile and a black "Confirm booking" pill). Cream `#fff4e8`, ink `#16121a`, plum `#9d3b5e`, lavender borders `#d9cce3`, Bricolage Grotesque (uppercase, wdth 75) for headings, Instrument Sans for text. Use `yournailsalon` / "Your Nail Salon" in videos. The reusable screens are in `infill-11pm/src/Infill.tsx`. Never press Confirm on the live page to look at the next screen.
- **Phones:** every phone on screen must read instantly as a current Pro-model iPhone (owner's call, Nov 2026): deep-blue titanium rail, thin black bezel, Dynamic Island, side buttons; from the back, the square camera plateau with three lenses. Never a flat full-frame screen. No Apple logo (trademark). The reusable `Phone` and `PhoneBack` components are in `infill-11pm/src/Infill.tsx`.
- **Script workflow (`/ig-reel`):**
  1. Write three hooks and score them with `hookscore.py`. The top hook must score at least 50.
  2. Run `beats.py --wpm 190`: the hook must be 3s or under, no beat over 4s, and the script needs a loop word.
  3. `/ig-human` `detect.py` must PASS.
  - Use digits for numbers in scripts.
- **On-screen cards:** 6 words or fewer, with the hook card up on frame 0.
- **Safe zone** (stricter than `tools/safe_zones.py`): nothing important above y=230, below y=1440, or in the right 230px (x > 850).
  - Exception: short centred top cards may cross x=850 near the top, where no UI sits.
- **Draft first:** storyboard stills plus a 0.4× draft with sound, then the final render on "go".

## Projects
- `nails-dms/` (**campaign post 1**, nail era): a 20s screen-recording reel of a nail salon's DM inbox.
  - Beats:
    1. 20 "how much for these?" DMs pile up, one ping each.
    2. In one thread, Kikai quotes a from-price, offers times, asks for a mobile number, reads the booking back and books it on a "yes".
    3. "Booked ✓".
    4. Thursday 3pm lands in Kikai's diary, with the design photo attached.
    5. End card.
  - The example photos are the Unsplash-licensed ones from `call-assistant`.
  - Axell voice, no music. `plan.py` derives the thread and pile timings from the voice clips. `./storyboard.sh [frames]` renders a stills sheet.
- `infill-11pm/` (**campaign post 2**, nail era): a faceless ~20s skit.
  - Beats: 11pm, the phone face down on the bedside table lights up → the client books herself on the salon's own booking page (BIAB infill, Sat 10:00, name, mobile, Booked ✓) → "No DM", a quiet inbox → "your page, no commission" → 7am, already in the diary → end card → back to night (loop on "11pm").
  - Base-plan features only. Draft built with a stand-in voice; Axell still to be voiced in the cloud environment (see its README).
- *Lost in a workspace reset* (never committed; the MP4s were delivered):
  - `receipt/`: missed-call receipt, with A/B/C hook variants
  - `satisfying/`: "Oddly Satisfying Diary"
  - `notebook/`: handwritten "STOP doing these 3 things"
- Hair-salon era (keep for reference only, don't reuse claims or CTA):
  - `bullet-reel/`: bait-and-switch bullet/can reel, v7, 28.3s
  - `kinetic-ad/`: the first kinetic-type promo
  - `hands-full/`: the "Hands Full" 30s illustrated ad
  - `hook-storyboards/`: six still storyboards of anticipation hooks
  - `free-consult/`: 29s free-consultation offer reel
  - `salon-simulator/`: 30s pixel-art arcade; everything drawn in code (PICO-8 palette, a hand-made 5×7 pixel font, chiptune audio)

## Results log and lessons
**Bullet reel v7 (hair era):**
- 111 views, average watch 10s, 3s hold about 27%, 0 follows.
- Retention fell to ~30% within 2s, because there was nothing on frame 0 that said "salon owners".

**Salon Simulator (arcade, Oct 2026):**
- 204 views / 151 viewers, average watch 8s of 30s, skip rate 52.1%, 3 comments, 0 follows.
- 79% of viewers were men and 57% were aged 18–24: it reached gamers, not salon owners.

**The Receipt (Oct 2026):**
- 240 views / 64 viewers, average watch 3s of 18s, skip rate 80.3%.
- It read as an ad, and the "SALON OWNERS:" opener filtered people out instantly.

**Oddly Satisfying Diary (Oct 2026):**
- Skip rate about 90%, average watch 4s, 0 follows.
- The pastel motion graphics read as an ad.

**Lessons:**
- Don't look like an ad.
- Put nail words on frame 0.
- Show the offer by second 3.
- Keep reels to 12–20s.
- Boost the winners to UK nail-salon interests, since organic reach found the wrong people.
- Give viewers a reason to save.

**Nail DMs (post 1):** not yet posted.

**Infill at 11pm (post 2):** final rendered 29 Nov 2026 (23.5s, -15.1 LUFS, Axell voice, iPhone frames, live booking-page design). Not yet posted. Cover: `Cover` composition, title kept below the camera block.

Add new results here after each post: views, skip rate, average watch, audience gender and age, where the retention graph drops, and FREE comments.

## Caption template (Instagram; lint with `/ig-caption`, humanize with `/ig-human`)
```
Comment FREE to try Kikai free for 14 days 👇

<hook line tied to the video>

<the nail-salon pain, in their words: DMs mid-set, infills, the phone under the lamp>

Kikai is the front desk for UK nail salons: calls, DMs, your diary and your own booking page, under your salon's name, with no commission.

Comment FREE and we'll send you the trial and a free consultation.

#nailtech #nailsalon #nailtechuk #biabnails #nailsalonowner
```
TikTok: a shorter version with the CTA first, plus #nailtok.
