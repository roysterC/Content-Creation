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
}

/* ─────────────── night: the bedside table ─────────────── */
// The phone lies face down. When a booking lands its edge glows (frame 0 is already glowing, so frame 0 moves).
const Night: React.FC<{f: number; glowAt: number; lampOff?: number}> = ({f, glowAt, lampOff}) => {
  const g = ip(f - glowAt, [-2, 0, 10, 50], [0.85, 1, 0.75, 0.25]);
  const buzz = f - glowAt >= 0 && f - glowAt < 14 ? Math.sin((f - glowAt) * 2.6) * 3 : 0;
  const lamp = lampOff === undefined ? 1 : ip(f, [lampOff, lampOff + 3], [1, 0]);
  const breathe = 1 + Math.sin(f / 40) * 0.006; // slow drift so the frame is never dead
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 78%, ${C.nightWarm} 0%, ${C.night} 70%)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{scale: String(breathe)}}>
        {/* bedside lamp: a warm pool that clicks off at the end */}
        <div style={{position: 'absolute', left: -220, top: 620, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, rgba(255,170,80,${0.16 * lamp}) 0%, rgba(255,170,80,0) 65%)`}} />
        {/* clock */}
        <div style={{position: 'absolute', left: 120, top: 1010, fontFamily: '"Inter"', fontWeight: 600, fontSize: 96, letterSpacing: 6, color: C.amber, textShadow: `0 0 24px rgba(255,140,40,0.7)`, fontVariantNumeric: 'tabular-nums'}}>
          23:00
        </div>
        {/* table top */}
        <div style={{position: 'absolute', left: -40, right: -40, top: 1180, height: 760, background: 'linear-gradient(180deg, #2a2028 0%, #140f16 60%)', borderTop: '3px solid rgba(255,255,255,0.05)'}} />
        {/* the phone, face down, lit from underneath */}
        <div style={{position: 'absolute', left: 360, top: 1236, width: 420, height: 160, translate: `${buzz}px 0`}}>
          <div style={{position: 'absolute', inset: -40, borderRadius: 80, background: `radial-gradient(closest-side, rgba(150,190,255,${0.85 * g}), rgba(150,190,255,0))`, filter: 'blur(6px)'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: 'linear-gradient(180deg, #2c2c33, #17171c)', boxShadow: `0 0 ${50 * g}px rgba(160,200,255,${g}), inset 0 2px 0 rgba(255,255,255,0.08)`}} />
          <div style={{position: 'absolute', left: 38, top: 36, width: 64, height: 64, borderRadius: 20, background: '#0d0d10', boxShadow: 'inset 0 0 0 3px #26262c'}} />
        </div>
        {/* a mug, so it reads as a bedside table */}
        <div style={{position: 'absolute', left: 120, top: 1180, width: 150, height: 170, borderRadius: '10px 10px 30px 30px', background: '#3a2f36', boxShadow: `0 0 0 0 rgba(0,0,0,0)`, opacity: 0.9}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ─────────────── the phone screen ─────────────── */
const StatusBar: React.FC<{time: string; dark?: boolean}> = ({time, dark}) => (
  <div style={{position: 'absolute', top: 34, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 600, fontSize: 30, color: dark ? '#fff' : C.ink}}>
    <span>{time}</span>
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

const SERVICES = [
  ['BIAB infill', '1h', '£30'],
  ['BIAB new set', '1h 15m', '£35'],
  ['Gel polish, hands', '45m', '£25'],
  ['Acrylic infill', '1h 15m', '£32'],
];
const TIMES = ['9:00', '10:00', '11:30', '13:00', '14:30', '16:00'];

const Typed: React.FC<{f: number; at: number; text: string}> = ({f, at, text}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) * 1.6)));
  const caret = f >= at && n < text.length && Math.floor(f / 8) % 2 === 0;
  return (
    <span>
      {text.slice(0, n)}
      {caret ? <span style={{color: C.salon}}>|</span> : null}
    </span>
  );
};

// Example prices on an example booking page; labelled as such on screen.
const BookingPage: React.FC<{f: number}> = ({f}) => {
  const step = f < K.tapTime + 6 ? 0 : f < K.typeName ? 1 : f < K.booked ? 2 : 3;
  const pickService = f >= K.tapService;
  const pickTime = f >= K.tapTime;
  const done = ip(f, [K.booked, K.booked + 10], [0, 1], OUT);
  const card = (children: React.ReactNode, key: string) => (
    <div key={key} style={{background: '#fff', borderRadius: 28, border: `2px solid ${C.line}`, padding: '24px 30px', fontFamily: FONT}}>{children}</div>
  );
  return (
    <AbsoluteFill style={{background: '#faf7f8'}}>
      <StatusBar time="23:04" />
      {/* the salon's page, in its own name and colour */}
      <div style={{position: 'absolute', top: 96, left: 40, right: 40, height: 64, borderRadius: 32, background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 26, color: '#555'}}>
        🔒 yournailsalon.getkikai.com
      </div>
      <div style={{position: 'absolute', top: 380, left: 0, right: 0, height: 210, background: C.salon, color: '#fff', fontFamily: FONT, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 60}}>
        <div style={{fontWeight: 800, fontSize: 52}}>Your Nail Salon</div>
        <div style={{fontWeight: 500, fontSize: 28, opacity: 0.9}}>Book online · Example booking page</div>
      </div>
      <div style={{position: 'absolute', top: 630, left: 48, right: 48, display: 'flex', flexDirection: 'column', gap: 18}}>
        {step === 0
          ? SERVICES.map(([name, dur, price], i) =>
              card(
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <div>
                    <div style={{fontWeight: 700, fontSize: 36, color: C.ink}}>{name}</div>
                    <div style={{fontSize: 26, color: C.grey}}>{dur}</div>
                  </div>
                  <div style={{fontWeight: 700, fontSize: 32, color: i === 0 && pickService ? '#fff' : C.salon, background: i === 0 && pickService ? C.salon : C.salonPale, padding: '10px 22px', borderRadius: 999}}>
                    {i === 0 && pickService ? '✓ ' : ''}
                    {price}
                  </div>
                </div>,
                name,
              ),
            )
          : null}
        {step === 1 ? (
          <>
            {card(<div style={{fontWeight: 700, fontSize: 34, color: C.ink}}>BIAB infill · Saturday</div>, 'h')}
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16}}>
              {TIMES.map((t) => {
                const on = t === '10:00' && pickTime;
                return (
                  <div key={t} style={{height: 110, borderRadius: 24, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, background: on ? C.salon : '#fff', color: on ? '#fff' : C.ink, border: `2px solid ${on ? C.salon : C.line}`}}>
                    {t}
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
        {step >= 2 ? (
          <>
            {card(<div style={{fontWeight: 700, fontSize: 34, color: C.ink}}>BIAB infill · Sat 10:00</div>, 'h2')}
            {card(
              <div>
                <div style={{fontSize: 24, color: C.grey}}>Name</div>
                <div style={{fontSize: 38, fontWeight: 600, color: C.ink, minHeight: 46}}>
                  <Typed f={f} at={K.typeName} text="Sophie" />
                </div>
              </div>,
              'n',
            )}
            {card(
              <div>
                <div style={{fontSize: 24, color: C.grey}}>Mobile</div>
                <div style={{fontSize: 38, fontWeight: 600, color: C.ink, minHeight: 46, fontVariantNumeric: 'tabular-nums'}}>
                  <Typed f={f} at={K.typeMobile} text="07700 900123" />
                </div>
              </div>,
              'm',
            )}
            <div style={{height: 110, borderRadius: 999, background: C.salon, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40}}>Book</div>
          </>
        ) : null}
      </div>
      {/* Booked ✓ */}
      {step === 3 ? (
        <AbsoluteFill style={{background: `rgba(250,247,248,${0.92 * done})`, alignItems: 'center', justifyContent: 'center'}}>
          <div style={{opacity: done, scale: String(0.85 + 0.15 * done), textAlign: 'center', fontFamily: FONT, color: C.ink, marginTop: -160}}>
            <div style={{width: 200, height: 200, borderRadius: 100, background: C.salon, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 120, fontWeight: 800, margin: '0 auto'}}>✓</div>
            <div style={{fontWeight: 800, fontSize: 64, marginTop: 30}}>Booked</div>
            <div style={{fontSize: 34, color: C.grey, marginTop: 8}}>Sat 10:00 · BIAB infill</div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Tap f={f} at={K.tapService} x={860} y={710} />
      <Tap f={f} at={K.tapTime} x={540} y={810} />
      <Tap f={f} at={K.booked - 4} x={540} y={1150} />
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

/* ─────────────── 7am: the diary ─────────────── */
const Morning: React.FC<{f: number}> = ({f}) => {
  const a = K.morning;
  const p = ip(f, [a + 4, a + 18], [0, 1], OUT);
  const sun = ip(f, [a, a + 40], [0.6, 1]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(255,214,150,${sun}) 0%, #fff4e2 45%, #f7efe4 100%)`}}>
      <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 30, color: '#6b5b45'}}>07:00</div>
      <div style={{position: 'absolute', left: 60, width: 780, top: 560 + (1 - p) * 300, opacity: p, borderRadius: 40, background: C.paper, boxShadow: '0 40px 90px rgba(80,50,10,0.25)', overflow: 'hidden', fontFamily: FONT}}>
        <div style={{padding: '26px 36px', background: C.sagePale, color: C.sageInk, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontWeight: 800, fontSize: 32}}>Diary · Saturday</span>
          <span style={{fontWeight: 600, fontSize: 24, opacity: 0.75}}>Kikai</span>
        </div>
        <div style={{padding: 36, display: 'flex', gap: 28}}>
          <div style={{width: 10, borderRadius: 5, background: C.sets}} />
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 10, color: C.sageInk}}>
            <div style={{fontWeight: 800, fontSize: 56, fontVariantNumeric: 'tabular-nums'}}>10:00am</div>
            <div style={{fontWeight: 600, fontSize: 38}}>Sophie · BIAB infill</div>
            <div style={{fontSize: 28, color: '#5b6143'}}>booked online at 11:04pm</div>
            <div style={{fontSize: 22, color: C.grey, marginTop: 6}}>Example booking</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────── cards + CTA ─────────────── */
const Card: React.FC<{f: number; at: number; until: number; dark?: boolean; children: React.ReactNode}> = ({f, at, until, dark, children}) => {
  if (f < at || f >= until) return null;
  const p = at <= 0 ? 1 : ip(f, [at, at + 6], [0, 1], OUT);
  return (
    <div style={{position: 'absolute', top: 252, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: p, translate: `0 ${(1 - p) * 14}px`}}>
      <div style={{background: dark ? 'rgba(255,255,255,0.96)' : '#fff', color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.16, textAlign: 'center', padding: '18px 30px', borderRadius: 22, boxShadow: '0 10px 30px rgba(0,0,0,0.25), 0 0 0 2px rgba(0,0,0,0.06)'}}>{children}</div>
    </div>
  );
};

const CtaTag: React.FC<{f: number}> = ({f}) => {
  const a = K.tag;
  if (f < a || f >= K.end) return null;
  const o = ip(f, [a, a + 8, K.end - 6, K.end], [0, 1, 1, 0]);
  return (
    <div style={{position: 'absolute', top: 1348, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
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
  const inbox = x(K.inbox);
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
            {/* the booking page; during "your own page" it pulls back so the salon name and URL fill the frame */}
            <AbsoluteFill style={{scale: String(1 - 0.12 * own), translate: `0 ${80 * own}px`, borderRadius: 40 * own, overflow: 'hidden', boxShadow: own ? '0 40px 90px rgba(0,0,0,0.5)' : undefined}}>
              <BookingPage f={f >= K.own ? K.tapService + 20 : f} />
            </AbsoluteFill>
            {f >= K.inbox - 6 && f < K.own + 14 ? (
              <AbsoluteFill style={{opacity: inbox * (1 - own)}}>
                <QuietInbox />
              </AbsoluteFill>
            ) : null}
          </AbsoluteFill>
        ) : null}
        {f >= K.morning - 8 && !end ? (
          <AbsoluteFill style={{opacity: morning}}>
            <Morning f={f} />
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
        Sat 10:00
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
