import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, random} from 'remotion';
import {C, EO, EI, e, Lerp, ty, type Format, type Lang} from '../theme';
import {OR, SG, IN, BC, PM, loadFonts} from '../fonts';
import {
  SCENES, buildTimeline, totalFrames, txt, small, tag, keyOf,
  WORD_IN_F, STAGGER_F, SETTLE_F, SUB_DELAY_F, SUB_IN_F, COUNT_F, COUNT_OFFSET_F,
  TAG_IN_F, TAG_DELAY_F, MUSIC_SEC, LOOP_AT, XFADE_SEC, FPS,
  type Beat, type BeatT, type Gesture,
  MUSIC_CREDIT,
} from './copyV5';
import {SafeGuides} from '../SafeGuides';
import {layout} from '../theme';

loadFonts();
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

type Geo = {
  w: number; h: number; vert: boolean;
  textCx: number; textW: number; textY: number; textBottom: number;
  size: number; smallSize: number; logoH: number;
};
const geo = (f: Format): Geo =>
  f === '16x9'
    ? {w: 1920, h: 1080, vert: false, textCx: 960, textW: 1640, textY: 650, textBottom: 0, size: 120, smallSize: 48, logoH: 110}
    : {w: 1080, h: 1920, vert: true, textCx: 470, textW: 860, textY: 0, textBottom: 1510, size: 92, smallSize: 40, logoH: 96};

const Particles: React.FC<{g: Geo; lf: number; seed: string}> = ({g, lf, seed}) => {
  const n = g.vert ? 78 : 46;
  return (
    <svg width={g.w} height={g.h} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * g.w;
        const yBias = g.vert ? 0.28 + random(`${seed}yb${i}`) * 0.72 : random(`${seed}y${i}`);
        const y0 = yBias * g.h;
        const sp = 0.25 + random(`${seed}s${i}`) * 1.1;
        const r = 1 + random(`${seed}r${i}`) * (g.vert && yBias > 0.7 ? 3.4 : 2.4);
        const y = ((y0 - lf * sp * 1.15) % g.h + g.h) % g.h;
        const x = x0 + Math.sin((lf + i * 20) / 50) * 8;
        const o = 0.12 + random(`${seed}o${i}`) * (g.vert && yBias > 0.65 ? 0.55 : 0.45);
        return <circle key={i} cx={x} cy={y} r={r} fill={i % 5 === 0 ? '#FF8A5A' : C.TURQ} opacity={o} />;
      })}
    </svg>
  );
};

const GroundGlow: React.FC<{g: Geo}> = ({g}) =>
  g.vert ? (
    <AbsoluteFill style={{pointerEvents: 'none', background:
      'radial-gradient(90% 42% at 50% 100%, rgba(74,231,199,0.22) 0%, rgba(91,63,217,0.12) 36%, rgba(7,13,28,0) 72%)'}} />
  ) : null;

const Plate: React.FC<{img: string; g: Geo; fmt: Format; lf: number; dur: number; focus?: [number, number]; hook?: boolean}> = ({img, g, fmt, lf, dur, focus, hook}) => {
  const foc: [number, number] = focus ?? (g.vert ? [0.5, 0.55] : [0.5, 0.45]);
  const p = lf / Math.max(1, dur);
  let scale = Lerp(1.04, 1.12, p);
  let blur = 0;
  const ent = e(lf, 0, 16);
  scale *= Lerp(hook ? 1.22 : 1.1, 1, ent);
  blur = (1 - ent) * (hook ? 8 : 6);
  let sx = 0, sy = 0;
  if (hook) {
    const hit = e(lf, 0, 10);
    scale = Lerp(1.5, 1.1, hit) * Lerp(1, 1.06, p);
    blur = (1 - hit) * 8;
    const shake = Math.max(0, 1 - lf / 22);
    sx = (random(`sx${lf}`) - 0.5) * 34 * shake;
    sy = (random(`sy${lf}`) - 0.5) * 34 * shake;
  }
  const panX = (foc[0] - 0.5) * -40 * p;
  const panY = (foc[1] - 0.5) * -28 * p;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Img
        src={staticFile(`img/${img}_${fmt}.jpg`)}
        style={{
          position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
          objectPosition: g.vert ? '50% 58%' : '50% 45%',
          transform: `translate(${sx + panX}px, ${sy + panY}px) scale(${scale})`,
          transformOrigin: `${foc[0] * 100}% ${foc[1] * 100}%`,
          filter: `blur(${blur}px) saturate(1.08) contrast(1.06)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Sweep: React.FC<{g: Geo; lf: number; at: number}> = ({g, lf, at}) => {
  const p = interpolate(lf, [at, at + 28], [0, 1], cl);
  if (p <= 0 || p >= 1) return null;
  const x = Lerp(-0.6, 1.4, p) * g.w;
  return (
    <div style={{position: 'absolute', top: -200, left: x - 300, width: 600, height: g.h + 400, transform: 'rotate(18deg)',
      background: 'linear-gradient(90deg, rgba(74,231,199,0) 0%, rgba(74,231,199,.14) 50%, rgba(74,231,199,0) 100%)', mixBlendMode: 'screen'}} />
  );
};

const Scrim: React.FC<{g: Geo}> = ({g}) => (
  <AbsoluteFill
    style={{
      background: g.vert
        ? 'linear-gradient(180deg, rgba(7,13,28,.28) 0%, rgba(7,13,28,0) 20%, rgba(7,13,28,.12) 46%, rgba(7,13,28,.55) 64%, rgba(7,13,28,.82) 78%, rgba(7,13,28,.5) 90%, rgba(7,13,28,.32) 100%)'
        : 'linear-gradient(180deg, rgba(7,13,28,.15) 0%, rgba(7,13,28,.1) 35%, rgba(7,13,28,.7) 62%, rgba(7,13,28,.94) 100%)',
    }}
  >
    <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 40%, rgba(0,0,0,0) 55%, rgba(4,8,18,.55) 100%)'}} />
  </AbsoluteFill>
);

const LogoRow: React.FC<{b: Beat; g: Geo; p: number}> = ({b, g, p}) => {
  if (!b.logos) return null;
  return (
    <div style={{display: 'flex', gap: g.vert ? 40 : 56, justifyContent: 'center', alignItems: 'center', marginBottom: g.vert ? 24 : 28,
      opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${Lerp(0.9, 1, p)})`}}>
      {b.logos.map((l) => {
        const h = g.logoH * l.h;
        return <Img key={l.src} src={staticFile(l.src)} style={{height: h, width: h * l.ar, objectFit: 'contain', filter: 'drop-shadow(0 6px 24px rgba(0,0,0,.6))'}} />;
      })}
    </div>
  );
};

type Fig = {kind: 'year' | 'grouped' | 'million'; target: number; final: string; style: 'dot' | 'comma'};
type Tok = {text: string; punct: string; mono: boolean; fig?: Fig; key: boolean};

const MONO = /^(NSA|CISA|ONCD|NIST|BIP-360|Qubit)[:.]?$/i;
const POSTQ = /^(post-cuántica|post-cuánticas|post-cuánticos|post-quantum)$/i;

const coreOf = (w: string) => w.replace(/^[¿¡“”"']+|[“”"'.,:?!¡]+$/g, '');

const groupedStyle = (raw: string): 'dot' | 'comma' => (raw.includes(',') ? 'comma' : 'dot');

const formatGrouped = (n: number, style: 'dot' | 'comma') =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, style === 'dot' ? '.' : ',');

const splitPunct = (w: string) => {
  const m = w.match(/^([¿¡“”"']*)(.*?)([“”"'.,:?!¡]*)$/);
  return {lead: m ? m[1] : '', core: m ? m[2] : w, tail: m ? m[3] : ''};
};

export const tokenize = (text: string, keyPhrase?: string): Tok[] => {
  const keys = new Set((keyPhrase || '').toLowerCase().split(/\s+/).filter(Boolean));
  const raw = text.trim().split(/\s+/);
  const out: Tok[] = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i];
    const c = coreOf(w);
    const nxt = i + 1 < raw.length ? coreOf(raw[i + 1]) : '';
    const isKey = keys.has(c.toLowerCase());
    const isMono = MONO.test(c) || POSTQ.test(c);
    const sp = splitPunct(w);
    if (c === '1' && /^(millón|million)$/i.test(nxt)) {
      const final = `${w} ${raw[i + 1]}`;
      out.push({text: final, punct: '', mono: false, key: isKey || keys.has(nxt.toLowerCase()), fig: {kind: 'million', target: 1_000_000, final, style: 'dot'}});
      i++;
      continue;
    }
    if (/^\d{1,3}([.,]\d{3})+$/.test(c)) {
      const target = parseInt(c.replace(/[.,]/g, ''), 10);
      out.push({text: w, punct: '', mono: false, key: isKey, fig: {kind: 'grouped', target, final: w, style: groupedStyle(c)}});
      continue;
    }
    if (/^(2024|2026|2029|2030|2035)$/.test(c)) {
      out.push({text: sp.lead + c, punct: sp.tail, mono: false, key: isKey, fig: {kind: 'year', target: parseInt(c, 10), final: sp.lead + c + sp.tail, style: 'dot'}});
      continue;
    }
    out.push({text: sp.lead + c, punct: sp.tail, mono: isMono, key: isKey});
  }
  return out;
};

const figText = (fig: Fig, p: number) => {
  if (p >= 1) return fig.final;
  const ep = p;
  if (fig.kind === 'year') {
    const start = fig.target - 18;
    return String(Math.round(start + (fig.target - start) * ep));
  }
  const n = fig.target * ep;
  return formatGrouped(Math.max(0, n), fig.style);
};

const wordMotion = (gesture: Gesture, p: number, settle: number) => {
  // p = entrance 0-1, settle = overshoot 0-1 after p=1
  let clip = 'none';
  let tx = 0, ty = 0, sc = 1, blur = 0;
  if (gesture === 'punch') {
    clip = `inset(${(1 - p) * 110}% 0 0 0)`;
    ty = (1 - p) * 36;
    sc = p < 1 ? Lerp(0.84, 1.08, p) : Lerp(1.08, 1, settle);
    blur = (1 - p) * 6;
  } else if (gesture === 'reveal' || gesture === 'stamp') {
    clip = `inset(0 ${(1 - p) * 110}% 0 0)`;
    tx = (1 - p) * -26;
    sc = p < 1 ? Lerp(0.98, 1.03, p) : Lerp(1.03, 1, settle);
    blur = (1 - p) * 4;
  } else if (gesture === 'rise') {
    ty = (1 - p) * 20;
    sc = Lerp(0.97, 1, p);
    blur = (1 - p) * 3;
  } else {
    // slide / count / default
    clip = `inset(0 0 ${(1 - p) * 110}% 0)`;
    ty = (1 - p) * 36;
    sc = p < 1 ? Lerp(0.96, 1.05, p) : Lerp(1.05, 1, settle);
    blur = (1 - p) * 5;
  }
  return {clip, tx, ty, sc, blur};
};

const Word: React.FC<{
  tok: Tok; i: number; lf: number; entrance: number; gesture: Gesture; size: number; g: Geo;
}> = ({tok, i, lf, entrance, gesture, size, g}) => {
  const start = entrance + i * STAGGER_F;
  const p = e(lf, start, start + WORD_IN_F);
  const settle = e(lf, start + WORD_IN_F, start + WORD_IN_F + SETTLE_F);
  const m = wordMotion(gesture, p, settle);
  const countP = tok.fig ? e(lf, start + COUNT_OFFSET_F, start + COUNT_OFFSET_F + COUNT_F) : 1;
  const label = tok.fig ? figText(tok.fig, countP) : tok.text;
  const ul = tok.key ? e(lf, start + 6, start + WORD_IN_F + SETTLE_F) : 0;
  const color = tok.key || tok.fig || tok.mono ? C.TURQ : C.W;
  const fam = tok.mono ? PM : BC;
  const weight = tok.fig ? 800 : tok.mono ? 600 : 700;
  const tracking = tok.mono ? '0' : '-0.03em';
  return (
    <span style={{display: 'inline-block', verticalAlign: 'bottom', marginBottom: 0}}>
      <span style={{display: 'inline-block', overflow: 'hidden', clipPath: m.clip, verticalAlign: 'bottom'}}>
        <span style={{
          display: 'inline-block', position: 'relative', whiteSpace: 'nowrap',
          transform: `translate(${m.tx}px, ${m.ty}px) scale(${m.sc})`,
          filter: m.blur ? `blur(${m.blur}px)` : undefined,
          color, fontFamily: fam, fontSize: size, fontWeight: weight, letterSpacing: tracking,
          lineHeight: 1.02, textShadow: '0 6px 40px rgba(0,0,0,.85), 0 2px 6px rgba(0,0,0,.6)',
        }}>
          {label}
          {!tok.fig && tok.punct ? <span style={{fontFamily: BC, fontWeight: 700, letterSpacing: '-0.03em'}}>{tok.punct}</span> : null}
          {tok.key ? (
            <span style={{
              position: 'absolute', left: 0, right: 0, bottom: g.vert ? -5 : -6, height: g.vert ? 3 : 4,
              background: C.TURQ, transform: `scaleX(${ul})`, transformOrigin: 'left center', borderRadius: 2,
            }} />
          ) : null}
        </span>
      </span>
    </span>
  );
};

const SubLine: React.FC<{text: string; g: Geo; lf: number; entrance: number; keyPhrase?: string}> = ({text, g, lf, entrance, keyPhrase}) => {
  const start = entrance + SUB_DELAY_F;
  const p = e(lf, start, start + SUB_IN_F);
  const toks = tokenize(text, keyPhrase);
  return (
    <div style={{
      marginTop: g.vert ? 20 : 24, opacity: p,
      transform: `translateY(${(1 - p) * 16}px)`,
      clipPath: `inset(0 0 ${(1 - p) * 110}% 0)`,
      ...ty(g.smallSize, C.TURQ, 600, IN), letterSpacing: '-0.01em',
      textShadow: '0 4px 20px rgba(0,0,0,.8)', lineHeight: 1.25,
    }}>
      {toks.map((tok, i) => {
        const countP = tok.fig ? e(lf, start + COUNT_OFFSET_F, start + COUNT_OFFSET_F + COUNT_F) : 1;
        const label = tok.fig ? figText(tok.fig, countP) : tok.text;
        const fam = tok.mono ? PM : IN;
        const weight = tok.fig ? 800 : tok.mono ? 600 : 600;
        const figFam = tok.fig ? BC : fam;
        return (
          <React.Fragment key={i}>
            <span style={{fontFamily: figFam, fontWeight: weight, color: C.TURQ, letterSpacing: tok.mono ? 0 : undefined}}>{label}{!tok.fig && tok.punct ? <span style={{fontFamily: IN, fontWeight: 600}}>{tok.punct}</span> : null}</span>
            {i < toks.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const BeatText: React.FC<{bt: BeatT; lang: Lang; g: Geo; lf: number; hook?: boolean}> = ({bt, lang, g, lf, hook}) => {
  const b = bt.b;
  const title = txt(b, lang);
  const sm = small(b, lang);
  const tg = tag(b, lang);
  const toks = tokenize(title, keyOf(b, lang));
  const gesture: Gesture = b.gesture ?? 'slide';
  const out = lf >= bt.exitStart ? e(lf, bt.exitStart, bt.dur, EI) : 0;
  const size = hook ? g.size * 1.08 : toks.length > 8 ? g.size * 0.9 : g.size;
  const logoP = e(lf, bt.lead, bt.lead + 12);
  const boxStyle: React.CSSProperties = g.vert
    ? {position: 'absolute', left: g.textCx - g.textW / 2, width: g.textW, bottom: g.h - g.textBottom, top: 'auto',
        transform: `translateY(${-out * 24}px)`, opacity: 1 - out, textAlign: 'center'}
    : {position: 'absolute', left: g.textCx - g.textW / 2, width: g.textW, top: g.textY,
        transform: `translateY(-50%) translateY(${-out * 30}px)`, opacity: 1 - out, textAlign: 'center'};
  return (
    <div style={boxStyle}>
      <LogoRow b={b} g={g} p={logoP} />
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: g.vert ? 12 : 18, rowGap: g.vert ? 8 : 10, fontSize: size, lineHeight: 1.02}}>
        {toks.map((tok, i) => (
          <Word key={i} tok={tok} i={i} lf={lf} entrance={bt.lead} gesture={gesture} size={size} g={g} />
        ))}
      </div>
      {tg && (
        <div style={{marginTop: g.vert ? 22 : 28, display: 'inline-block', opacity: e(lf, bt.lead + TAG_DELAY_F, bt.lead + TAG_DELAY_F + TAG_IN_F),
          transform: `scale(${Lerp(1.45, 1, e(lf, bt.lead + TAG_DELAY_F, bt.lead + TAG_DELAY_F + TAG_IN_F))}) rotate(-3deg)`,
          border: `5px solid ${C.TURQ}`, color: C.TURQ, padding: g.vert ? '8px 26px' : '10px 32px', borderRadius: 10,
          fontFamily: PM, fontWeight: 600, fontSize: g.vert ? 36 : 44, letterSpacing: '0.08em', background: 'rgba(7,13,28,.6)'}}>
          {tg}
        </div>
      )}
      {sm && <SubLine text={sm} g={g} lf={lf} entrance={bt.lead} keyPhrase={keyOf(b, lang)} />}
    </div>
  );
};

const BrandCard: React.FC<{b: Beat; lang: Lang; g: Geo; lf: number}> = ({b, lang, g, lf}) => {
  const p = e(lf, 0, 16);
  const p2 = e(lf, 10, 26);
  const icon = g.vert ? 120 : 132;
  const pos: React.CSSProperties = g.vert
    ? {position: 'absolute', left: g.textCx - g.textW / 2, width: g.textW, bottom: g.h - g.textBottom, top: 'auto', textAlign: 'center'}
    : {position: 'absolute', left: g.textCx - g.textW / 2, width: g.textW, top: 300, textAlign: 'center'};
  return (
    <div style={pos}>
      <div style={{fontFamily: BC, fontWeight: 700, fontSize: g.vert ? 70 : 84, color: C.W, letterSpacing: '-0.035em',
        lineHeight: 1.05, textWrap: 'balance' as any, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${Lerp(0.96, 1, p)})`,
        textShadow: '0 6px 40px rgba(0,0,0,.85)'}}>{txt(b, lang)}</div>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, marginTop: g.vert ? 56 : 64, opacity: p2,
        transform: `translateY(${(1 - p2) * 24}px)`}}>
        <Img src={staticFile('logos/ic_icon.svg')} style={{width: icon, height: icon, borderRadius: icon * 0.22, boxShadow: '0 0 60px rgba(74,231,199,.45)'}} />
        <div style={{textAlign: 'left'}}>
          <div style={{...ty(g.vert ? 52 : 64, C.W, 700, OR), letterSpacing: 0, lineHeight: 1}}>Ingeniero Cripto</div>
          <div style={{...ty(g.vert ? 34 : 40, C.TURQ, 600, SG), letterSpacing: 0, marginTop: 10}}>@ingcripto</div>
        </div>
      </div>
      <div style={{...ty(g.vert ? 40 : 44, C.TURQ, 600, IN), letterSpacing: 0, marginTop: g.vert ? 44 : 44, opacity: p2}}>ingenierocripto.com.ar</div>
      <div style={{...ty(g.vert ? 22 : 22, C.BODY, 500, IN), letterSpacing: 0, marginTop: g.vert ? 36 : 40, opacity: p2 * 0.9}}>{MUSIC_CREDIT}</div>
    </div>
  );
};

const SceneView: React.FC<{sc: ReturnType<typeof buildTimeline>[number]; lf: number; fmt: Format; lang: Lang; g: Geo; idx: number}> = ({sc, lf, fmt, lang, g, idx}) => {
  const hook = idx === 0;
  const bi = Math.max(0, sc.beats.findIndex((x) => lf >= x.start && lf < x.start + x.dur));
  const cur = sc.beats[bi] ?? sc.beats[sc.beats.length - 1];
  const imgOf = (k: number) => sc.beats[k].b.img ?? sc.s.img;
  const curImg = imgOf(bi);
  let imgStart = 0;
  for (let k = bi; k >= 0; k--) { if (imgOf(k) === curImg) imgStart = sc.beats[k].start; else break; }
  const prevImg = bi > 0 && imgOf(bi - 1) !== curImg ? imgOf(bi - 1) : null;
  const twoThirds = Math.round(sc.dur * 2 / 3);
  const brand = cur.b.brand;
  return (
    <AbsoluteFill>
      {prevImg && <Plate img={prevImg} g={g} fmt={fmt} lf={lf} dur={sc.dur} focus={sc.s.focus} />}
      <AbsoluteFill style={{opacity: prevImg ? e(lf, imgStart, imgStart + 12) : 1}}>
        <Plate img={curImg} g={g} fmt={fmt} lf={prevImg ? lf - imgStart : lf} dur={sc.dur} focus={sc.s.focus} hook={hook} />
      </AbsoluteFill>
      <Particles g={g} lf={lf} seed={sc.s.id} />
      <GroundGlow g={g} />
      <Sweep g={g} lf={lf} at={twoThirds} />
      <Scrim g={g} />
      {brand && <AbsoluteFill style={{background: `rgba(7,13,28,${0.55 * e(lf, cur.start, cur.start + 16)})`}} />}
      {sc.beats.map((x, k) =>
        lf >= x.start && lf < x.start + x.dur ? (
          x.b.brand ? (
            <BrandCard key={k} b={x.b} lang={lang} g={g} lf={lf - x.start} />
          ) : (
            <BeatText key={k} bt={{...x, /* lf is relative to beat via subtract */}} lang={lang} g={g} lf={lf - x.start} hook={hook && k === 0} />
          )
        ) : null,
      )}
      {hook && lf < 8 && <AbsoluteFill style={{background: lf < 2 ? '#000' : `rgba(255,240,235,${interpolate(lf, [2, 8], [0.85, 0], cl)})`}} />}
    </AbsoluteFill>
  );
};

const MusicBed: React.FC<{total: number}> = ({total}) => {
  const frame = useCurrentFrame();
  const fadeIn = e(frame, 0, 20);
  const fadeOut = 1 - e(frame, total - 50, total);
  const env = 0.2 * fadeIn * fadeOut;
  const loopStart = Math.round(LOOP_AT * FPS);
  const xfadeF = Math.round(XFADE_SEC * FPS);
  const needLoop = total / FPS > MUSIC_SEC;
  const x = needLoop ? e(frame, loopStart, loopStart + xfadeF) : 0;
  const v1 = env * (1 - x);
  const v2 = env * x;
  return (
    <>
      <Audio src={staticFile('music/Kevin_MacLeod_-_Floating_Cities.mp3')} volume={v1} />
      {needLoop && (
        <Sequence from={loopStart}>
          <Audio src={staticFile('music/Kevin_MacLeod_-_Floating_Cities.mp3')} volume={v2} />
        </Sequence>
      )}
    </>
  );
};

export const QuantumV5: React.FC<{format: Format; lang: Lang; cut?: boolean; guides?: boolean; freeze?: number; drop?: string[]}> = ({format, lang, cut = false, guides, freeze, drop = []}) => {
  loadFonts();
  const f0 = useCurrentFrame();
  const frame = freeze ?? f0;
  const g = geo(format);
  const tl = buildTimeline(cut, drop);
  const total = totalFrames(cut, drop);
  const si = Math.max(0, tl.findIndex((s) => frame >= s.start && frame < s.start + s.dur));
  const sc = tl[si] ?? tl[tl.length - 1];
  const lf = frame - sc.start;
  const flash = si > 0 ? interpolate(lf, [0, 8], [0.32, 0], cl) : 0;
  return (
    <AbsoluteFill style={{background: C.NAVY, overflow: 'hidden'}}>
      {freeze === undefined && <MusicBed total={total} />}
      <SceneView sc={sc} lf={lf} fmt={format} lang={lang} g={g} idx={si} />
      {flash > 0 && <AbsoluteFill style={{background: `rgba(74,231,199,${flash})`, mixBlendMode: 'screen'}} />}
      {guides && <SafeGuides L={layout(format)} />}
    </AbsoluteFill>
  );
};
