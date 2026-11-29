import {loadFont} from '@remotion/fonts';
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import cues from './cues.json';

const K = cues.cue;
const V = cues.vo;

/* ─────────────── look ─────────────── */
const C = {
  ink: '#111111',
  grey: '#737373',
  line: '#ececec',
  night: '#0b0d14',
  nightWarm: '#1a1420',
  amber: '#ffb347',
  // the example salon's own colour on its booking page
  salon: '#c2477a',
  salonPale: '#fbe6ef',
  // Kikai palette (call-assistant DESIGN.md)
  sageInk: '#2d331a',
  sageDeep: '#5b6635',
  sagePale: '#ccd5ae',
  paper: '#fbfbf4',
  sets: '#8a6fd4',
  bronze: '#d4a373',
  unread: '#0095f6',
};
const SANS = '"Inter", system-ui, sans-serif';
const FONT = `${SANS}, "Noto Color Emoji"`;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE = Easing.bezier(0.45, 0, 0.2, 1);
const ip = (f: number, i: number[], o: number[], e: (n: number) => number = (n) => n) =>
  interpolate(f, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

let loaded = false;
if (!loaded) {
  loaded = true;
  for (const w of ['400', '500', '600', '700', '800']) loadFont({family: 'Inter', url: staticFile(`inter-${w}.woff2`), weight: w});
  loadFont({family: 'Bricolage', url: staticFile('bricolage.woff2'), weight: '200 800'});
  for (const w of ['400', '500', '600', '700']) loadFont({family: 'Instrument', url: staticFile(`instrument-${w}.woff2`), weight: w});
}

/* ─────────────── the phone: a current Pro-model iPhone (deep blue titanium) ─────────────── */
// Front: titanium rail, thin black bezel, Dynamic Island, side buttons. The screen is a 1080x1920
// canvas scaled once (never scale the children again). No Apple logo anywhere (trademark).
const PW = 900; // phone width on the 1080 frame
const BZ = 14; // black bezel
const RAIL = 10; // titanium rail
const SC = (PW - 2 * (BZ + RAIL)) / 1080;
// The screen UI is laid out on a narrower virtual canvas (VW wide), so it reads bigger on the phone.
const VW = 820;
const VH = (VW * 1920) / 1080;
const SH = 1920 * SC;
const PH = SH + 2 * (BZ + RAIL);
const TI = 'linear-gradient(135deg, #3b4a6b 0%, #1d263b 35%, #2c3854 60%, #141a29 100%)';

const Phone: React.FC<{top?: number; children: React.ReactNode}> = ({top = 340, children}) => (
  <div style={{position: 'absolute', left: (1080 - PW) / 2, top, width: PW, height: PH}}>
    {/* side buttons: action + volume on the left, power + camera control on the right */}
    {[
      [-6, 260, 110],
      [-6, 420, 170],
      [-6, 620, 170],
      [PW - 2, 470, 240],
      [PW - 2, 980, 130],
    ].map(([x, y, h], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: 8, height: h, borderRadius: 4, background: '#2a3550'}} />
    ))}
    <div style={{position: 'absolute', inset: 0, borderRadius: 132, background: TI, boxShadow: '0 50px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.18)'}} />
    <div style={{position: 'absolute', inset: RAIL, borderRadius: 122, background: '#000'}} />
    <div style={{position: 'absolute', left: RAIL + BZ, top: RAIL + BZ, width: 1080 * SC, height: SH, borderRadius: 108, overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, scale: String((1080 * SC) / VW), transformOrigin: '0 0'}}>{children}</div>
      {/* Dynamic Island */}
      <div style={{position: 'absolute', left: (1080 * SC) / 2 - 118, top: 26, width: 236, height: 70, borderRadius: 35, background: '#000'}} />
      {/* glass sheen */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 30%)', pointerEvents: 'none'}} />
    </div>
  </div>
);

// Back, seen from above lying face down: square camera plateau top-left, three lenses, flash, LiDAR.
const PhoneBack: React.FC<{glow: number; jitter: number}> = ({glow, jitter}) => {
  const W = 500;
  const H = 1046;
  const lens = (x: number, y: number) => (
    <div style={{position: 'absolute', left: x - 52, top: y - 52, width: 104, height: 104, borderRadius: 52, background: 'radial-gradient(circle at 40% 35%, #3d4660 0%, #0b0e16 55%, #05070b 100%)', boxShadow: '0 0 0 7px #1b2235, 0 0 0 9px #46557a, 0 6px 14px rgba(0,0,0,0.6)'}}>
      <div style={{position: 'absolute', left: 30, top: 26, width: 18, height: 18, borderRadius: 9, background: 'rgba(150,170,255,0.35)'}} />
    </div>
  );
  return (
    <div style={{position: 'absolute', left: (1080 - W) / 2, top: 690, width: W, height: H, translate: `${jitter}px 0`}}>
      {/* light from the face-down screen leaking out round the edges */}
      <div style={{position: 'absolute', inset: -70, borderRadius: 150, background: `radial-gradient(closest-side, rgba(140,180,255,${0.9 * glow}) 60%, rgba(140,180,255,0) 100%)`, filter: 'blur(14px)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 86, background: 'linear-gradient(160deg, #34415f 0%, #222c44 45%, #1a2236 100%)', boxShadow: `inset 0 0 0 6px #2f3b57, inset 0 0 0 8px rgba(255,255,255,0.12), 0 30px 60px rgba(0,0,0,0.6), 0 0 ${60 * glow}px rgba(150,190,255,${0.8 * glow})`}} />
      {/* camera plateau */}
      <div style={{position: 'absolute', left: 30, top: 30, width: 270, height: 280, borderRadius: 70, background: 'linear-gradient(150deg, #3e4c6d, #27314a)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.15), 0 6px 18px rgba(0,0,0,0.45)'}}>
        {lens(84, 82)}
        {lens(84, 200)}
        {lens(196, 141)}
        <div style={{position: 'absolute', left: 188, top: 34, width: 34, height: 34, borderRadius: 17, background: 'radial-gradient(circle, #fff6d8, #c9b98a)'}} />
        <div style={{position: 'absolute', left: 194, top: 222, width: 26, height: 26, borderRadius: 13, background: '#05070b'}} />
      </div>
    </div>
  );
};

/* ─────────────── night: the bedside table, from above ─────────────── */
// The phone lies face down. When a booking lands, light leaks round its edges and it buzzes
// (frame 0 is already glowing, so frame 0 moves).
const Night: React.FC<{f: number; glowAt: number}> = ({f, glowAt}) => {
  const g = ip(f - glowAt, [-2, 0, 10, 50], [0.85, 1, 0.75, 0.3]);
  const jitter = f - glowAt >= 0 && f - glowAt < 14 ? Math.sin((f - glowAt) * 2.6) * 4 : 0;
  const breathe = 1 + Math.sin(f / 40) * 0.006; // slow drift so the frame is never dead
  return (
    <AbsoluteFill style={{background: '#120d12', overflow: 'hidden'}}>
      <AbsoluteFill style={{scale: String(breathe)}}>
        {/* wood grain, very dark */}
        <AbsoluteFill style={{background: 'repeating-linear-gradient(92deg, #1d151b 0px, #1d151b 38px, #22181f 40px, #1a1318 70px)'}} />
        {/* bedside lamp: a warm pool from the top left */}
        <div style={{position: 'absolute', left: -380, top: -200, width: 1300, height: 1300, borderRadius: 650, background: 'radial-gradient(circle, rgba(255,170,80,0.22) 0%, rgba(255,170,80,0) 62%)'}} />
        {/* alarm clock, from above */}
        <div style={{position: 'absolute', left: 90, top: 420, width: 300, height: 150, borderRadius: 26, background: '#17131a', boxShadow: '0 20px 40px rgba(0,0,0,0.6), inset 0 0 0 3px #2c252e', display: 'grid', placeItems: 'center', fontFamily: '"Inter"', fontWeight: 700, fontSize: 82, color: C.amber, letterSpacing: 4, textShadow: '0 0 22px rgba(255,140,40,0.75)', fontVariantNumeric: 'tabular-nums'}}>
          23:00
        </div>
        {/* mug, from above */}
        <div style={{position: 'absolute', left: 800, top: 450, width: 190, height: 190, borderRadius: 95, background: 'radial-gradient(circle, #2a1d14 0%, #2a1d14 55%, #d8d0c8 57%, #b9b0a8 100%)', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}} />
        <PhoneBack glow={g} jitter={jitter} />
        <AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.65) 100%)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ─────────────── the phone screen ─────────────── */
const StatusBar: React.FC<{time: string; dark?: boolean}> = ({time, dark}) => (
  <div style={{position: 'absolute', top: 44, left: 60, right: 80, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 600, fontSize: 30, color: dark ? '#fff' : C.ink}}>
    <span style={{paddingLeft: 40}}>{time}</span>
    <span style={{width: 46, height: 22, border: `3px solid ${dark ? '#fff' : C.ink}`, borderRadius: 6, position: 'relative'}}>
      <span style={{position: 'absolute', inset: 2, right: 14, background: dark ? '#fff' : C.ink, borderRadius: 2}} />
    </span>
  </div>
);

// A thumb tap: a soft circle that presses in and fades
const Tap: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  const p = ip(f - at, [-6, 0, 10], [0, 1, 0]);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 50, background: `rgba(40,40,40,${0.22 * p})`, scale: String(0.7 + 0.3 * p), boxShadow: `0 0 0 ${10 * p}px rgba(40,40,40,${0.08 * p})`}} />;
};

/* ─────────────── the salon's booking page (matches <slug>.getkikai.com/book) ─────────────── */
// Same look as the live page: cream background, Bricolage Grotesque condensed headings,
// Instrument Sans text, plum accent, lavender card borders, 3 steps. Example salon and prices.
const B = {
  bg: '#fff4e8',
  ink: '#16121a',
  plum: '#9d3b5e',
  plumBg: '#a2416a',
  lav: '#d9cce3',
  grey: '#6f6874',
};
const u = (px: number) => px * (VW / 375); // CSS px on a 375-wide phone -> our canvas
const DISPLAY: React.CSSProperties = {fontFamily: '"Bricolage"', fontWeight: 800, fontVariationSettings: '"opsz" 96, "wdth" 75', textTransform: 'uppercase', letterSpacing: u(-0.8), lineHeight: 0.9, color: B.ink};
const TXT = '"Instrument", system-ui, sans-serif';

const Typed: React.FC<{f: number; at: number; text: string}> = ({f, at, text}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) * 1.6)));
  const caret = f >= at && n < text.length && Math.floor(f / 8) % 2 === 0;
  return (
    <span>
      {text.slice(0, n)}
      {caret ? <span style={{color: B.plum}}>|</span> : null}
    </span>
  );
};

const Header: React.FC<{step: number}> = ({step}) => (
  <>
    <div style={{position: 'absolute', top: u(52), left: u(20), right: u(20), display: 'flex', alignItems: 'center', gap: u(14), fontFamily: TXT}}>
      <svg width={u(22)} height={u(22)} viewBox="0 0 24 24"><path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke={B.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span style={{fontWeight: 700, fontSize: u(17), color: B.ink, flex: 1}}>Your Nail Salon</span>
      <span style={{fontSize: u(14), color: B.grey}}>Step {step} of 3</span>
    </div>
    <div style={{position: 'absolute', top: u(82), left: u(20), right: u(20), display: 'flex', gap: u(6)}}>
      {[1, 2, 3].map((i) => (
        <div key={i} style={{flex: 1, height: u(4), borderRadius: u(2), background: i <= step ? B.ink : B.lav}} />
      ))}
    </div>
    <div style={{position: 'absolute', top: u(94), left: 0, right: 0, height: 2, background: B.ink}} />
  </>
);

const SERVICES: [string, string, string][] = [
  ['BIAB on natural nails, full set', '1 hr 15', '£35'],
  ['BIAB on natural nails, infill', '1 hr', '£30'],
  ['BIAB on natural nails, take off and new set', '1 hr 45', '£40'],
  ['BIAB small extensions, full set', '1 hr 30', '£40'],
];
const SVC_TOP = 250; // CSS px
const SVC_H = 76;
const TIME_TOP = 330;
const TIMES = ['9am', '9:15am', '9:30am', '9:45am', '10am', '10:15am', '10:30am', '10:45am', '11am'];

const ServiceStep: React.FC<{f: number}> = ({f}) => (
  <>
    <Header step={1} />
    <div style={{...DISPLAY, position: 'absolute', top: u(120), left: u(16), fontSize: u(40)}}>What are you booking?</div>
    <div style={{position: 'absolute', top: u(162), left: u(16), right: u(16), height: u(46), borderRadius: u(23), border: `${u(1.2)}px solid ${B.ink}`, background: '#fff', display: 'flex', alignItems: 'center', gap: u(10), padding: `0 ${u(16)}px`, fontFamily: TXT, fontSize: u(16), color: '#8b8590'}}>
      <svg width={u(18)} height={u(18)} viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="#8b8590" strokeWidth={2} /><path d="M20 20l-4-4" stroke="#8b8590" strokeWidth={2} strokeLinecap="round" /></svg>
      Search services
    </div>
    <div style={{position: 'absolute', top: u(SVC_TOP - 30), left: u(16), fontFamily: TXT, fontWeight: 600, fontSize: u(14), letterSpacing: u(0.5), color: '#5f5866'}}>SETS &amp; INFILLS</div>
    {SERVICES.map(([name, dur, price], i) => {
      const on = i === 1 && f >= K.tapService;
      return (
        <div key={name} style={{position: 'absolute', top: u(SVC_TOP + i * (SVC_H + 8)), left: u(16), right: u(16), height: u(SVC_H), borderRadius: u(28), border: `${u(1)}px solid ${on ? B.plum : B.lav}`, background: on ? '#fbeef3' : '#fff', display: 'flex', alignItems: 'center', padding: `0 ${u(16)}px`, fontFamily: TXT}}>
          <div style={{flex: 1}}>
            <div style={{fontWeight: 600, fontSize: u(16), color: B.ink, lineHeight: 1.2}}>{name}</div>
            <div style={{fontSize: u(14), color: B.grey, marginTop: u(4)}}>{dur}</div>
          </div>
          <div style={{fontWeight: 700, fontSize: u(16), color: B.ink, marginRight: u(12)}}>{price}</div>
          <svg width={u(14)} height={u(14)} viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke={B.ink} strokeWidth={2.4} strokeLinecap="round" /></svg>
        </div>
      );
    })}
    <div style={{position: 'absolute', top: u(SVC_TOP + 4 * (SVC_H + 8) + 8), left: u(16), right: u(16), fontFamily: TXT, fontSize: u(13), color: B.grey}}>Example booking page · prices are a guide</div>
  </>
);

const TimeStep: React.FC<{f: number}> = ({f}) => {
  const days: [string, string][] = [['Thu', '3'], ['Fri', '4'], ['Sat', '5'], ['Sun', '6']];
  return (
    <>
      <Header step={2} />
      <div style={{position: 'absolute', top: u(112), left: u(16), right: u(16), height: u(70), borderRadius: u(28), background: B.plumBg, color: '#fff', display: 'flex', alignItems: 'center', padding: `0 ${u(18)}px`, fontFamily: TXT}}>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 600, fontSize: u(16)}}>BIAB on natural nails, infill</div>
          <div style={{fontSize: u(14), opacity: 0.85}}>1 hr · £30</div>
        </div>
        <span style={{fontWeight: 600, fontSize: u(15), textDecoration: 'underline'}}>Change</span>
      </div>
      <div style={{...DISPLAY, position: 'absolute', top: u(196), left: u(16), fontSize: u(36)}}>When suits you?</div>
      <div style={{position: 'absolute', top: u(240), left: u(16), right: u(16), display: 'flex', gap: u(8)}}>
        {days.map(([d, n]) => {
          const on = d === 'Sat';
          return (
            <div key={d} style={{width: u(62), height: u(74), borderRadius: u(18), border: `${u(1)}px solid ${B.ink}`, background: on ? B.ink : '#fff', color: on ? '#fff' : B.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: TXT}}>
              <span style={{fontSize: u(13)}}>{d}</span>
              <span style={{fontWeight: 700, fontSize: u(20)}}>{n}</span>
              <span style={{fontSize: u(11), opacity: 0.8}}>free</span>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: u(TIME_TOP - 6), left: u(16), fontFamily: TXT, fontSize: u(14), color: B.grey}}>Saturday · Morning</div>
      <div style={{position: 'absolute', top: u(TIME_TOP + 16), left: u(16), right: u(16), display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: u(8)}}>
        {TIMES.map((t) => {
          const on = t === '10am' && f >= K.tapTime;
          return (
            <div key={t} style={{height: u(50), borderRadius: u(14), border: `${u(1)}px solid ${B.ink}`, background: on ? B.ink : '#fff', color: on ? '#fff' : B.ink, display: 'grid', placeItems: 'center', fontFamily: TXT, fontWeight: 600, fontSize: u(16)}}>
              {t}
            </div>
          );
        })}
      </div>
    </>
  );
};

const DetailsStep: React.FC<{f: number}> = ({f}) => {
  const field = (label: string, top: number, child: React.ReactNode) => (
    <>
      <div style={{position: 'absolute', top: u(top), left: u(16), fontFamily: TXT, fontWeight: 500, fontSize: u(15), color: B.ink}}>{label}</div>
      <div style={{position: 'absolute', top: u(top + 24), left: u(16), right: u(16), height: u(52), borderRadius: u(14), border: `${u(1)}px solid ${B.ink}`, background: '#fff', display: 'flex', alignItems: 'center', padding: `0 ${u(14)}px`, fontFamily: TXT, fontSize: u(17), color: B.ink}}>{child}</div>
    </>
  );
  return (
    <>
      <Header step={3} />
      <div style={{position: 'absolute', top: u(112), left: u(16), right: u(16), borderRadius: u(29), border: `${u(1)}px solid ${B.lav}`, padding: `${u(14)}px ${u(16)}px`, fontFamily: TXT, display: 'flex', flexDirection: 'column', gap: u(10)}}>
        <div>
          <div style={{fontSize: u(14), color: B.grey}}>When</div>
          <div style={{fontWeight: 600, fontSize: u(16), color: B.ink}}>Saturday · 10am</div>
        </div>
        <div style={{height: 2, background: B.lav}} />
        <div>
          <div style={{fontSize: u(14), color: B.grey}}>Service</div>
          <div style={{fontWeight: 600, fontSize: u(16), color: B.ink}}>BIAB on natural nails, infill</div>
          <div style={{fontSize: u(13), color: B.grey}}>1 hr · £30, paid at the salon</div>
        </div>
      </div>
      <div style={{...DISPLAY, position: 'absolute', top: u(268), left: u(16), fontSize: u(36)}}>Who’s it for?</div>
      {field('Your name', 310, <Typed f={f} at={K.typeName} text="Sophie" />)}
      {field('Mobile number', 390, <Typed f={f} at={K.typeMobile} text="07700 900123" />)}
      {/* the page's "We'll text your confirmation" line is left out here: the footnote says the same, and it keeps the button above the caption band */}
      <div style={{position: 'absolute', top: u(466), left: u(16), right: u(16), height: u(54), borderRadius: 999, background: B.ink, color: B.bg, display: 'grid', placeItems: 'center', fontFamily: TXT, fontWeight: 600, fontSize: u(17)}}>Confirm booking</div>
      <div style={{position: 'absolute', top: u(528), left: 0, right: 0, textAlign: 'center', fontFamily: TXT, fontSize: u(12), color: B.grey}}>No account needed. You’ll get a text to confirm.</div>
    </>
  );
};

// After "Confirm booking". Not copied from the live page (seeing it would mean making a real booking),
// so it only says what the page promises: booked, and a text to confirm.
const DoneStep: React.FC<{f: number}> = ({f}) => {
  const p = ip(f, [K.booked, K.booked + 10], [0, 1], OUT);
  return (
    <AbsoluteFill style={{background: B.bg, alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: TXT}}>
      <div style={{opacity: p, scale: String(0.85 + 0.15 * p), marginTop: -u(60)}}>
        <div style={{width: u(96), height: u(96), borderRadius: u(48), background: B.plumBg, display: 'grid', placeItems: 'center', margin: '0 auto'}}>
          <svg width={u(48)} height={u(48)} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <div style={{...DISPLAY, fontSize: u(48), marginTop: u(18)}}>You’re booked</div>
        <div style={{fontWeight: 600, fontSize: u(17), color: B.ink, marginTop: u(12)}}>Saturday · 10am</div>
        <div style={{fontSize: u(15), color: B.grey, marginTop: u(4)}}>BIAB on natural nails, infill</div>
        <div style={{fontSize: u(13), color: B.grey, marginTop: u(16)}}>You’ll get a text to confirm.</div>
      </div>
    </AbsoluteFill>
  );
};

const BookingPage: React.FC<{f: number}> = ({f}) => {
  const step = f < K.tapService + 12 ? 0 : f < K.tapTime + 12 ? 1 : f < K.booked ? 2 : 3;
  return (
    <AbsoluteFill style={{background: B.bg}}>
      {step === 0 ? <ServiceStep f={f} /> : null}
      {step === 1 ? <TimeStep f={f} /> : null}
      {step === 2 ? <DetailsStep f={f} /> : null}
      {step === 3 ? <DoneStep f={f} /> : null}
      <StatusBar time="23:04" />
      <Tap f={f} at={K.tapService} x={VW - u(60)} y={u(SVC_TOP + SVC_H + 8 + SVC_H / 2)} />
      <Tap f={f} at={K.tapTime} x={VW / 2} y={u(TIME_TOP + 16 + 58 + 25)} />
      <Tap f={f} at={K.booked - 4} x={VW / 2} y={u(493)} />
    </AbsoluteFill>
  );
};

/* ─────────────── no DM: the inbox, quiet ─────────────── */
const QuietInbox: React.FC = () => (
  <AbsoluteFill style={{background: '#fff'}}>
    <StatusBar time="23:05" />
    <div style={{position: 'absolute', top: 130, left: 48, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: C.ink}}>yournailsalon</div>
    <div style={{position: 'absolute', top: 440, left: 48, right: 240, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: C.ink}}>Messages</div>
    <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', fontFamily: FONT}}>
      <div style={{fontSize: 110}}>💬</div>
      <div style={{fontWeight: 700, fontSize: 40, color: C.ink, marginTop: 20}}>No new messages</div>
      <div style={{fontSize: 30, color: C.grey, marginTop: 10}}>Example inbox</div>
    </div>
  </AbsoluteFill>
);

/* ─────────────── 7am: the diary, on the phone ─────────────── */
// Kikai's diary screen. The new booking drops into the 10:00 slot.
const DiaryScreen: React.FC<{f: number}> = ({f}) => {
  const a = K.morning;
  const p = ip(f, [a + 6, a + 20], [0, 1], OUT);
  const hours = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00'];
  const ROWH = 190;
  return (
    <AbsoluteFill style={{background: C.paper, fontFamily: FONT}}>
      <StatusBar time="07:00" />
      <div style={{position: 'absolute', top: 130, left: 0, right: 0, padding: '0 56px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: C.sageInk}}>
        <span style={{fontWeight: 800, fontSize: 64}}>Saturday</span>
        <span style={{fontWeight: 700, fontSize: 30, color: C.sageDeep}}>Kikai · Diary</span>
      </div>
      <div style={{position: 'absolute', top: 230, left: 56, fontSize: 26, color: C.grey}}>Example diary</div>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0}}>
        {hours.map((h, i) => (
          <div key={h} style={{height: ROWH, borderTop: `2px solid ${C.line}`, display: 'flex', padding: '18px 56px', color: '#8a8f78', fontSize: 30, fontWeight: 600, fontVariantNumeric: 'tabular-nums'}}>
            {h}
          </div>
        ))}
      </div>
      {/* the booking that came in at 11:04pm */}
      <div style={{position: 'absolute', left: 230, right: 56, top: 300 + ROWH + 14, height: ROWH - 28, opacity: p, translate: `0 ${(1 - p) * -60}px`, borderRadius: 28, background: '#efe9fb', border: `3px solid ${C.sets}`, padding: '22px 30px', boxShadow: `0 ${18 * p}px 40px rgba(60,40,120,${0.18 * p})`, display: 'flex', flexDirection: 'column', gap: 6, color: C.sageInk}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontWeight: 800, fontSize: 40}}>Sophie · BIAB infill</span>
          <span style={{fontWeight: 800, fontSize: 24, color: '#fff', background: C.sets, padding: '6px 16px', borderRadius: 999}}>NEW</span>
        </div>
        <span style={{fontSize: 30, color: '#5b6143'}}>10:00 · booked online at 11:04pm</span>
      </div>
    </AbsoluteFill>
  );
};

// Backgrounds behind the phone, so it reads as a phone in a room, not a flat screen
const NightRoom: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 45%, #1d2236 0%, #0b0d14 70%)'}}>
    <div style={{position: 'absolute', left: -300, top: 1200, width: 900, height: 900, borderRadius: 450, background: 'radial-gradient(circle, rgba(255,170,80,0.18), rgba(255,170,80,0) 65%)', translate: `${Math.sin(f / 70) * 10}px 0`}} />
  </AbsoluteFill>
);
const MorningRoom: React.FC<{f: number}> = ({f}) => {
  const sun = ip(f, [K.morning, K.morning + 40], [0.5, 1]);
  return <AbsoluteFill style={{background: `radial-gradient(120% 70% at 80% 0%, rgba(255,205,130,${sun}) 0%, #f6e6cf 45%, #e9d8c2 100%)`}} />;
};

/* ─────────────── cards + CTA ─────────────── */
const Card: React.FC<{f: number; at: number; until: number; dark?: boolean; children: React.ReactNode}> = ({f, at, until, dark, children}) => {
  if (f < at || f >= until) return null;
  const p = at <= 0 ? 1 : ip(f, [at, at + 6], [0, 1], OUT);
  return (
    <div style={{position: 'absolute', top: 236, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: p, translate: `0 ${(1 - p) * 14}px`}}>
      <div style={{background: dark ? 'rgba(255,255,255,0.96)' : '#fff', color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.16, textAlign: 'center', padding: '18px 30px', borderRadius: 22, boxShadow: '0 10px 30px rgba(0,0,0,0.25), 0 0 0 2px rgba(0,0,0,0.06)'}}>{children}</div>
    </div>
  );
};

const CtaTag: React.FC<{f: number}> = ({f}) => {
  const a = K.tag;
  if (f < a || f >= K.end) return null;
  const o = ip(f, [a, a + 8, K.end - 6, K.end], [0, 1, 1, 0]);
  return (
    <div style={{position: 'absolute', top: 1374, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 30px', borderRadius: 999, background: C.sageInk, color: '#fff', fontFamily: FONT, fontWeight: 600, fontSize: 32, boxShadow: '0 12px 28px rgba(0,0,0,0.28)'}}>
        Comment <b style={{color: C.bronze}}>“FREE”</b> · 14 days free
      </div>
    </div>
  );
};

const EndCard: React.FC<{f: number}> = ({f}) => {
  const a = K.end;
  const t = (d: number) => ip(f, [a + d, a + d + 12], [0, 1], OUT);
  const press = ip(f, [V.v7, V.v7 + 4, V.v7 + 14], [0, 1, 0]);
  return (
    <AbsoluteFill style={{background: C.paper, opacity: ip(f, [a, a + 10], [0, 1], EASE), alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: C.sageInk, textAlign: 'center', paddingBottom: 80, scale: String(1 + (f - a) * 0.0012)}}>
      <div style={{opacity: t(2), translate: `0 ${(1 - t(2)) * 20}px`, fontWeight: 800, fontSize: 96, lineHeight: 1.02, letterSpacing: -3}}>
        Booked
        <br />
        while you
        <br />
        slept.
      </div>
      <div style={{opacity: t(8), fontWeight: 600, fontSize: 38, color: C.sageDeep, marginTop: 36}}>Kikai · the front desk for nail salons</div>
      <div style={{opacity: t(12), marginTop: 60, padding: '26px 52px', borderRadius: 999, background: C.sageInk, color: '#fff', fontWeight: 700, fontSize: 46, scale: String(1 + 0.07 * press)}}>
        Comment <span style={{color: C.bronze}}>“FREE”</span>
      </div>
      <div style={{opacity: t(16), fontWeight: 500, fontSize: 34, marginTop: 24, color: C.sageDeep}}>Try it free for 14 days</div>
    </AbsoluteFill>
  );
};

/* ─────────────── the reel ─────────────── */
export const Infill: React.FC = () => {
  const f = useCurrentFrame();
  // scene cross-fades (short, like a cut with a breath)
  const x = (at: number, d = 6) => ip(f, [at - d, at], [0, 1], EASE);
  const page = x(K.page);
  const inbox = ip(f, [K.inbox, K.inbox + 4], [0, 1], EASE);
  const own = ip(f, [K.own - 4, K.own + 14], [0, 1], OUT); // zoom out to show the whole page
  const morning = x(K.morning, 8);
  const end = f >= K.end;
  const night2 = x(K.night2, 6);
  const dx = Math.sin(f / 50) * 2;
  const dy = Math.cos(f / 60) * 2;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{translate: `${dx}px ${dy}px`}}>
        {f < K.page + 2 ? <Night f={f} glowAt={K.buzz} /> : null}
        {f >= K.page - 6 && f < K.morning + 2 ? (
          <AbsoluteFill style={{opacity: page}}>
            <NightRoom f={f} />
            {/* the phone in hand at 11pm; during "your own page" it pulls back a touch */}
            <AbsoluteFill style={{scale: String(1 - 0.06 * own + Math.max(0, f - K.own) * 0.0006), translate: `0 ${(1 - page) * 120}px`}}>
              <Phone>
                <BookingPage f={f >= K.own ? K.tapService - 30 : f} />
                {f >= K.inbox - 6 && f < K.own + 14 ? (
                  <AbsoluteFill style={{opacity: inbox * (1 - own)}}>
                    <QuietInbox />
                  </AbsoluteFill>
                ) : null}
              </Phone>
            </AbsoluteFill>
          </AbsoluteFill>
        ) : null}
        {f >= K.morning - 8 && !end ? (
          <AbsoluteFill style={{opacity: morning}}>
            <MorningRoom f={f} />
            <AbsoluteFill style={{translate: `0 ${(1 - morning) * 80}px`}}>
              <Phone>
                <DiaryScreen f={f} />
              </Phone>
            </AbsoluteFill>
          </AbsoluteFill>
        ) : null}
        {end && f < K.night2 + 2 ? <EndCard f={f} /> : null}
        {f >= K.night2 - 6 ? (
          <AbsoluteFill style={{opacity: night2}}>
            {/* back to the bedside table: the phone goes quiet, then the lamp clicks off; frame 0 picks up from here */}
            <Night f={f} glowAt={cues.total + 1} />
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      <Card f={f} at={0} until={V.v2} dark>
        11pm. Infill booked.
        <br />
        No DM.
      </Card>
      <Card f={f} at={V.v2} until={K.page} dark>
        you're asleep 😴
      </Card>
      <Card f={f} at={K.tapService} until={K.tapTime}>
        BIAB infill
      </Card>
      <Card f={f} at={K.tapTime} until={K.typeName}>
        Sat 10am
      </Card>
      <Card f={f} at={K.booked} until={K.inbox}>
        Booked ✓
      </Card>
      <Card f={f} at={K.inbox} until={K.own}>
        No DM.
      </Card>
      <Card f={f} at={K.own} until={K.morning}>
        Your page. No commission.
      </Card>
      <Card f={f} at={K.morning} until={K.end}>
        7am: already in the diary
      </Card>
      <Card f={f} at={V.v8} until={cues.total} dark>
        Back to sleep 😴
      </Card>
      <CtaTag f={f} />
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.05, pointerEvents: 'none'}}>
        <Img src={staticFile(`grain${Math.floor(f / 2) % 6}.png`)} style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ─────────────── cover (profile grid shows the middle 3:4 band, y 240-1680) ─────────────── */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Night f={0} glowAt={0} />
    <div style={{position: 'absolute', top: 1090, left: 70, right: 70, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: '#fff', color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 104, lineHeight: 1.08, letterSpacing: -2, textAlign: 'center', padding: '30px 44px', borderRadius: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.45)'}}>
        11pm.
        <br />
        Infill booked.
        <br />
        No DM.
      </div>
    </div>
  </AbsoluteFill>
);
