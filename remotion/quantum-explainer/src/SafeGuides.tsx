import React from 'react';
import {C, type Layout} from './theme';
import {IN} from './fonts';

/** Overlay that shows the 9:16 safe intersection (TikTok/Reels + 4:5 feed crop). */
export const SafeGuides: React.FC<{L: Layout}> = ({L}) => {
  if (!L.safe) return null;
  const s = L.safe;
  return (
    <svg width={L.w} height={L.h} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 50}}>
      <rect x={0} y={0} width={L.w} height={s.cropTop} fill="rgba(255,60,80,.28)" />
      <rect x={s.tiktokBottom} width={L.w} height={L.h - s.tiktokBottom} y={s.tiktokBottom} fill="rgba(255,60,80,.28)" />
      <rect x={s.tiktokRight} y={s.cropTop} width={L.w - s.tiktokRight} height={s.tiktokBottom - s.cropTop} fill="rgba(255,60,80,.28)" />
      <line x1={0} y1={s.tiktokTop} x2={L.w} y2={s.tiktokTop} stroke="#FF8A9A" strokeWidth={2} strokeDasharray="8 6" />
      <line x1={0} y1={s.cropTop} x2={L.w} y2={s.cropTop} stroke={C.TURQ} strokeWidth={3} />
      <line x1={0} y1={s.tiktokBottom} x2={L.w} y2={s.tiktokBottom} stroke={C.TURQ} strokeWidth={3} />
      <line x1={0} y1={s.cropBottom} x2={L.w} y2={s.cropBottom} stroke="#FF8A9A" strokeWidth={2} strokeDasharray="8 6" />
      <line x1={s.tiktokRight} y1={0} x2={s.tiktokRight} y2={L.h} stroke={C.TURQ} strokeWidth={3} />
      <text x={16} y={s.tiktokTop - 8} fill="#FF8A9A" fontFamily={IN} fontSize="16">TikTok/Reels top 150</text>
      <text x={16} y={s.cropTop - 8} fill={C.TURQ} fontFamily={IN} fontSize="16">4:5 crop y=285  ·  combined safe starts</text>
      <text x={16} y={s.tiktokBottom + 22} fill={C.TURQ} fontFamily={IN} fontSize="16">TikTok/Reels bottom 380 (y=1540)  ·  combined safe ends</text>
      <text x={16} y={s.cropBottom - 8} fill="#FF8A9A" fontFamily={IN} fontSize="16">4:5 crop y=1635</text>
      <text x={s.tiktokRight - 230} y={s.cropTop + 28} fill={C.TURQ} fontFamily={IN} fontSize="16">right 140 (x=940)</text>
    </svg>
  );
};
