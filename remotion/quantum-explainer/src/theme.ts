import type {CSSProperties} from 'react';
import {Easing, interpolate} from 'remotion';

export const C = {
  NAVY: '#070D1C',
  SURF: '#12233D',
  LINE: '#1E2A47',
  TURQ: '#4AE7C7',
  TQD: '#0E8F78',
  VIO: '#5B3FD9',
  W: '#FFFFFF',
  BODY: '#C5CFDB',
  NOTE: '#8FA0B5',
  ORANGE: '#F5A623',
  RED: '#FF4D5E',
  AMBER: '#F5C542',
  GOLD: '#E2C16A',
  METAL: '#9AA6B8',
  INK: '#0B1220',
  PAPER: '#F3EFE6',
  PAPER2: '#E7E0D2',
};

export type Format = '16x9' | '9x16';
export type Lang = 'es' | 'en';

export const DIM = {
  '16x9': {w: 1920, h: 1080},
  '9x16': {w: 1080, h: 1920},
};

export const FPS = 30;

export type Layout = {
  w: number;
  h: number;
  content: {x: number; y: number; w: number; h: number};
  title: {x: number; y: number; w: number};
  stage: {x: number; y: number; w: number; h: number};
  sub: {x: number; y: number; w: number};
  brandY: number;
  hookSize: number;
  titleSize: number;
  subSize: number;
  captionSize: number;
  kickerSize: number;
  safe?: {tiktokTop: number; tiktokBottom: number; tiktokRight: number; cropTop: number; cropBottom: number};
};

export const layout = (f: Format): Layout => {
  if (f === '16x9') {
    return {
      w: 1920,
      h: 1080,
      content: {x: 80, y: 48, w: 1760, h: 984},
      title: {x: 80, y: 56, w: 1760},
      stage: {x: 80, y: 230, w: 1760, h: 640},
      sub: {x: 120, y: 890, w: 1680},
      brandY: 980,
      hookSize: 70,
      titleSize: 48,
      subSize: 32,
      captionSize: 24,
      kickerSize: 22,
    };
  }
  // Intersection of TikTok/Reels UI safe (y>150, y<1540, x<940)
  // and IG 4:5 center crop (y 285–1635) → x 0–940, y 285–1540.
  return {
    w: 1080,
    h: 1920,
    content: {x: 48, y: 300, w: 880, h: 1220},
    title: {x: 48, y: 300, w: 880},
    stage: {x: 48, y: 560, w: 880, h: 680},
    sub: {x: 48, y: 1236, w: 880},
    brandY: 1310,
    hookSize: 50,
    titleSize: 36,
    subSize: 26,
    captionSize: 20,
    kickerSize: 18,
    safe: {
      tiktokTop: 150,
      tiktokBottom: 1540,
      tiktokRight: 940,
      cropTop: 285,
      cropBottom: 1635,
    },
  };
};

export const EO = Easing.bezier(0.16, 1, 0.3, 1);
export const EI = Easing.bezier(0.7, 0, 0.84, 0);
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const e = (f: number, a: number, b: number, ez = EO) =>
  interpolate(f, [a, b], [0, 1], {...cl, easing: ez});
export const Lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Enter, hold, two-thirds beat, exit — Bitmap-style rhythm. */
export const beat = (lf: number, durF: number) => {
  const enter = e(lf, 0, 16);
  const exit = e(lf, durF - 12, durF, EI);
  const two = Math.round(durF * (2 / 3));
  const mid = e(lf, two, two + 16);
  return {enter, exit, mid, two, vis: enter * (1 - exit), lf, durF};
};

export const ty = (
  size: number,
  color: string,
  weight = 700,
  fam = 'SpaceGroteskQ',
): CSSProperties => ({
  fontFamily: fam,
  fontSize: size,
  color,
  fontWeight: weight,
  letterSpacing: '-0.03em',
  lineHeight: 1.15,
});
