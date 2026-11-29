import {loadFont} from '@remotion/fonts';
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import cues from './cues.json';

const K = cues.cue;
const V = cues.vo;

/* ─────────────── look: a phone screen recording of a DM inbox ─────────────── */
const C = {
  screen: '#ffffff',
  ink: '#111111',
  grey: '#737373',
  line: '#efefef',
  bubbleIn: '#efefef',
  bubbleOut: 'linear-gradient(135deg, #a33ea1, #e1306c)', // DM-app style gradient
  unread: '#0095f6',
  // Kikai's own palette (call-assistant DESIGN.md)
  sageInk: '#2d331a',
  sageDeep: '#5b6635',
  sagePale: '#ccd5ae',
  paper: '#fbfbf4',
  sets: '#8a6fd4',
  art: '#2f9455',
  bronze: '#d4a373',
};
const SANS = '"Inter", system-ui, sans-serif';
const EMOJI = '"Noto Color Emoji"';
const FONT = `${SANS}, ${EMOJI}`;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE = Easing.bezier(0.45, 0, 0.2, 1);
const ip = (f: number, i: number[], o: number[], e: (n: number) => number = (n) => n) =>
  interpolate(f, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

let loaded = false;
const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const w of ['400', '500', '600', '700', '800']) loadFont({family: 'Inter', url: staticFile(`inter-${w}.woff2`), weight: w});
};
loadFonts();

/* ─────────────── the pile-up ─────────────── */
// Example clients and messages (an example inbox, not a real salon's)
const NAMES = ['Jess', 'Amira', 'Chloe', 'Priya', 'Sophie', 'Mia', 'Hannah', 'Zara', 'Ellie', 'Grace', 'Leah', 'Ruby', 'Aisha', 'Holly', 'Megan', 'Olivia', 'Katie', 'Tia', 'Lauren', 'Nadia'];
const TEXTS: [string, string | null][] = [
  ['how much for these? 😍', 'art'],
  ['do you do BIAB?', null],
  ['any space saturday??', null],
  ['price for a full set w french tips', null],
  ['can I come in now?', null],
  ['how much for these pls 🙏', 'art-bright'],
  ['do you do toes too?', null],
  ['is nail art extra?', null],
  ['anything after 6 tomorrow?', null],
  ['hiii can I book for friday', null],
  ['how long does acrylic take?', null],
  ['infill price?', null],
  ['these but shorter 👀', 'acrylic'],
  ['do you take walk ins?', null],
];
const AVATAR = ['#f6c1d0', '#c9d8f7', '#fbe0b5', '#d5c4f4', '#bfe6d2', '#f7cfc0'];
const ROW = 128;
const LIST_TOP = 500;

const Row: React.FC<{i: number; f: number; at: number}> = ({i, f, at}) => {
  const [text, photo] = TEXTS[i % TEXTS.length];
  const name = NAMES[i % NAMES.length];
  const flash = ip(f - at, [0, 4, 18], [0, 1, 0]);
  return (
    <div style={{height: ROW, display: 'flex', alignItems: 'center', gap: 22, padding: '0 350px 0 48px', position: 'relative', background: `rgba(0,149,246,${0.08 * flash})`}}>
      <div style={{width: 88, height: 88, borderRadius: 44, background: AVATAR[i % AVATAR.length], display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#3b3b3b', flexShrink: 0}}>{name[0]}</div>
      <div style={{flex: 1, minWidth: 0, fontFamily: FONT}}>
        <div style={{fontWeight: 600, fontSize: 32, color: C.ink}}>{name}</div>
        <div style={{fontWeight: 600, fontSize: 30, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
          {text} <span style={{color: C.grey, fontWeight: 400}}>· now</span>
        </div>
      </div>
      {photo ? <Img src={staticFile(`photos/${photo}.jpg`)} style={{position: 'absolute', right: 250, width: 84, height: 84, borderRadius: 12, objectFit: 'cover'}} /> : null}
      <div style={{position: 'absolute', right: 104, width: 18, height: 18, borderRadius: 9, background: C.unread}} />
    </div>
  );
};

const Inbox: React.FC<{f: number}> = ({f}) => {
  const arrived = K.pile.filter((t) => f >= t);
  const n = arrived.length;
  const lastAt = arrived[n - 1] ?? -99;
  const slide = ip(f - lastAt, [0, 6], [0, 1], OUT); // the newest row pushes the list down
  const pulse = ip(f - lastAt, [0, 3, 10], [1, 1.15, 1]);
  return (
    <AbsoluteFill style={{background: C.screen}}>
      <StatusBar />
      <div style={{position: 'absolute', top: 130, left: 48, right: 48, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT}}>
        <svg width={34} height={34} viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" /></svg>
        <span style={{fontWeight: 700, fontSize: 38, color: C.ink}}>yournailsalon</span>
      </div>
      <div style={{position: 'absolute', top: 440, left: 48, right: 240, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 30}}>
        <span style={{fontWeight: 700, color: C.ink}}>Messages</span>
        <span style={{fontWeight: 600, color: C.unread, scale: String(pulse), display: 'inline-block'}}>Requests ({n + 6})</span>
      </div>
      {/* the list is clipped at its top, so a sliding row never shows above "Messages" */}
      <div style={{position: 'absolute', top: LIST_TOP, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: (slide - 1) * ROW, left: 0, right: 0}}>
        {arrived
          .map((t, k) => ({t, k}))
          .reverse()
          .slice(0, 12)
          .map(({t, k}) => (
            <Row key={k} i={k} f={f} at={t} />
          ))}
      </div>
      </div>
    </AbsoluteFill>
  );
};

const StatusBar: React.FC = () => (
  <div style={{position: 'absolute', top: 34, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.ink}}>
    <span>14:26</span>
    <span style={{display: 'flex', gap: 10, alignItems: 'center'}}>
      <span style={{width: 16, height: 16, borderRadius: 8, background: '#ff3b30'}} />
      <span style={{width: 46, height: 22, border: `3px solid ${C.ink}`, borderRadius: 6, position: 'relative'}}>
        <span style={{position: 'absolute', inset: 2, right: 14, background: C.ink, borderRadius: 2}} />
      </span>
    </span>
  </div>
);

/* ─────────────── the thread: Kikai books it ─────────────── */
const Bubble: React.FC<{who: string; text: string; f: number; at: number}> = ({who, text, f, at}) => {
  const p = ip(f, [at, at + 7], [0, 1], OUT);
  const out = who === 'out';
  const isPhoto = text === 'photo';
  const booked = text.startsWith('Booked');
  return (
    <div style={{maxHeight: p * 700, overflow: 'visible', opacity: p, display: 'flex', justifyContent: out ? 'flex-end' : 'flex-start', padding: '7px 0'}}>
      {isPhoto ? (
        <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
          <Img src={staticFile('photos/art.jpg')} style={{width: 330, height: 410, borderRadius: 28, objectFit: 'cover', scale: String(0.9 + 0.1 * p)}} />
          <span style={{fontFamily: FONT, fontSize: 20, color: C.grey}}>Example photo</span>
        </div>
      ) : (
        <div
          style={{
            maxWidth: 600,
            padding: '20px 28px',
            borderRadius: 36,
            background: out ? C.bubbleOut : C.bubbleIn,
            color: out ? '#fff' : C.ink,
            fontFamily: FONT,
            fontSize: 34,
            lineHeight: 1.3,
            fontWeight: booked ? 700 : 400,
            scale: String(0.92 + 0.08 * p),
            transformOrigin: out ? '100% 100%' : '0% 100%',
            boxShadow: booked ? `0 0 ${40 * ip(f - at, [0, 6, 30], [0, 1, 0.3])}px rgba(225,48,108,0.6)` : undefined,
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
};

const Typing: React.FC<{f: number}> = ({f}) => (
  <div style={{display: 'flex', justifyContent: 'flex-end', padding: '7px 0'}}>
    <div style={{display: 'flex', gap: 10, padding: '24px 28px', borderRadius: 36, background: C.bubbleIn}}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{width: 14, height: 14, borderRadius: 7, background: C.grey, opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 4 + k))}} />
      ))}
    </div>
  </div>
);

const Thread: React.FC<{f: number}> = ({f}) => {
  const shown = K.thread.filter(([at]) => f >= (at as number));
  const next = K.thread.find(([at]) => f < (at as number));
  const typing = next && next[1] === 'out' && f >= (next[0] as number) - 12;
  return (
    <AbsoluteFill style={{background: C.screen}}>
      <StatusBar />
      <div style={{position: 'absolute', top: 120, left: 40, right: 48, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT}}>
        <svg width={34} height={34} viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" /></svg>
        <div style={{width: 64, height: 64, borderRadius: 32, background: AVATAR[0], display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 28, color: '#3b3b3b'}}>J</div>
        <div>
          <div style={{fontWeight: 600, fontSize: 32, color: C.ink}}>Jess</div>
          <div style={{fontSize: 22, color: C.grey}}>Example conversation</div>
        </div>
      </div>
      {/* messages sit on the bottom, newest last, above the CTA tag */}
      <div style={{position: 'absolute', left: 48, right: 230, top: 440, bottom: 600, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden'}}>
        {shown.map(([at, who, text], i) => (
          <Bubble key={i} who={who as string} text={text as string} f={f} at={at as number} />
        ))}
        {typing ? <Typing f={f} /> : null}
      </div>
      {/* message box */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 1590, height: 92, borderRadius: 46, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', padding: '0 34px', fontFamily: FONT, fontSize: 30, color: C.grey}}>Message…</div>
    </AbsoluteFill>
  );
};

/* ─────────────── the booking, in Kikai's diary ─────────────── */
const DiaryCard: React.FC<{f: number}> = ({f}) => {
  const a = K.card;
  if (f < a) return null;
  const p = ip(f, [a, a + 14], [0, 1], OUT);
  const photo = ip(f, [a + 14, a + 26], [0, 1], OUT);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(20,24,10,0.45)', opacity: p}} />
      <div style={{position: 'absolute', left: 60, width: 780, top: 520 + (1 - p) * 500, opacity: p, borderRadius: 40, background: C.paper, boxShadow: '0 40px 90px rgba(0,0,0,0.35)', overflow: 'hidden', fontFamily: FONT}}>
        <div style={{padding: '26px 36px', background: C.sagePale, color: C.sageInk, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontWeight: 800, fontSize: 32}}>Diary · Thursday</span>
          <span style={{fontWeight: 600, fontSize: 24, opacity: 0.75}}>Kikai</span>
        </div>
        <div style={{padding: 36, display: 'flex', gap: 28}}>
          <div style={{width: 10, borderRadius: 5, background: C.sets}} />
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 10, color: C.sageInk}}>
            <div style={{fontWeight: 800, fontSize: 52, fontVariantNumeric: 'tabular-nums'}}>3:00pm</div>
            <div style={{fontWeight: 600, fontSize: 36}}>Jess · Short BIAB + Nail art</div>
            <div style={{fontSize: 28, color: '#5b6143'}}>with Lan · booked by Instagram message</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, opacity: photo, translate: `0 ${(1 - photo) * 20}px`}}>
              <Img src={staticFile('photos/art.jpg')} style={{width: 150, height: 150, borderRadius: 20, objectFit: 'cover', boxShadow: `0 0 0 ${4 * photo}px ${C.bronze}`}} />
              <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
                <span style={{fontWeight: 700, fontSize: 30}}>📷 Design photo</span>
                <span style={{fontSize: 24, color: '#5b6143'}}>attached to the booking</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────── creator-style captions + CTA ─────────────── */
const Caption: React.FC<{f: number; at: number; until: number; children: React.ReactNode}> = ({f, at, until, children}) => {
  if (f < at || f >= until) return null;
  const p = at <= 0 ? 1 : ip(f, [at, at + 6], [0, 1], OUT);
  return (
    <div style={{position: 'absolute', top: 252, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: p, translate: `0 ${(1 - p) * 14}px`}}>
      <div style={{background: '#fff', color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.18, textAlign: 'center', padding: '18px 28px', borderRadius: 22, boxShadow: '0 10px 30px rgba(0,0,0,0.22), 0 0 0 2px rgba(0,0,0,0.06)'}}>{children}</div>
    </div>
  );
};

const CtaTag: React.FC<{f: number}> = ({f}) => {
  const a = K.switch + 6;
  if (f < a || f >= K.end) return null;
  const o = ip(f, [a, a + 8, K.end - 6, K.end], [0, 1, 1, 0]);
  const pulse = ip((((f - K.grid0) % 60) + 60) % 60, [0, 10], [1, 0]);
  return (
    <div style={{position: 'absolute', top: 1348, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 30px', borderRadius: 999, background: C.sageInk, color: '#fff', fontFamily: FONT, fontWeight: 600, fontSize: 32, scale: String(1 + 0.04 * pulse), boxShadow: '0 12px 28px rgba(0,0,0,0.28)'}}>
        Comment <b style={{color: C.bronze}}>“FREE”</b> · 14 days free
      </div>
    </div>
  );
};

const EndCard: React.FC<{f: number}> = ({f}) => {
  const a = K.end;
  if (f < a) return null;
  const p = ip(f, [a, a + 12], [0, 1], EASE);
  const t = (d: number) => ip(f, [a + d, a + d + 12], [0, 1], OUT);
  const press = ip(f, [V.v5, V.v5 + 4, V.v5 + 14], [0, 1, 0]);
  return (
    <AbsoluteFill style={{background: C.paper, opacity: p, alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: C.sageInk, textAlign: 'center', paddingBottom: 80}}>
      <div style={{opacity: t(4), translate: `0 ${(1 - t(4)) * 20}px`, fontWeight: 800, fontSize: 96, lineHeight: 1.02, letterSpacing: -3}}>
        Your DMs,
        <br />
        answered
        <br />
        and booked.
      </div>
      <div style={{opacity: t(12), fontWeight: 600, fontSize: 38, color: C.sageDeep, marginTop: 36}}>Kikai · the front desk for nail salons</div>
      <div style={{opacity: t(18), marginTop: 60, padding: '26px 52px', borderRadius: 999, background: C.sageInk, color: '#fff', fontWeight: 700, fontSize: 46, scale: String(1 + 0.07 * press)}}>
        Comment <span style={{color: C.bronze}}>“FREE”</span>
      </div>
      <div style={{opacity: t(24), fontWeight: 500, fontSize: 34, marginTop: 24, color: C.sageDeep}}>Try it free for 14 days</div>
    </AbsoluteFill>
  );
};

/* ─────────────── the reel ─────────────── */
export const NailDMs: React.FC = () => {
  const f = useCurrentFrame();
  const sw = K.switch;
  // the thread opens like a tap: zoom from the top row
  const open = ip(f, [sw - 4, sw + 8], [0, 1], OUT);
  // handheld screen-recording feel: the tiniest drift
  const dx = Math.sin(f / 50) * 2;
  const dy = Math.cos(f / 60) * 2;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{translate: `${dx}px ${dy}px`}}>
        {f < sw + 8 ? <Inbox f={f} /> : null}
        {f >= sw - 4 ? (
          <AbsoluteFill style={{opacity: open, transformOrigin: `400px ${LIST_TOP + ROW / 2}px`, scale: String(0.6 + 0.4 * open)}}>
            <Thread f={f} />
          </AbsoluteFill>
        ) : null}
        <DiaryCard f={f} />
      </AbsoluteFill>
      <Caption f={f} at={0} until={V.v2}>
        20 DMs. And you’re mid-set 😩
      </Caption>
      <Caption f={f} at={V.v2} until={sw}>
        Prices. Times. Photos. Replies.
      </Caption>
      <Caption f={f} at={sw + 4} until={K.card}>
        Kikai books them in ✨
      </Caption>
      <Caption f={f} at={K.card} until={K.end}>
        Design photo → in the booking
      </Caption>
      <CtaTag f={f} />
      <EndCard f={f} />
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.04, pointerEvents: 'none'}}>
        <Img src={staticFile(`grain${Math.floor(f / 2) % 6}.png`)} style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
