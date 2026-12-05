import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, ty, type Format} from './theme';
import {OR, SG, IN} from './fonts';

/** Closing lockup: official ic_icon.svg + Orbitron wordmark + @ingcripto. */
export const ICLockup: React.FC<{
  format: Format;
  p?: number;
  compact?: boolean;
}> = ({format, p = 1, compact}) => {
  const vertical = format === '9x16';
  const icon = compact ? (vertical ? 56 : 64) : vertical ? 72 : 96;
  const name = compact ? (vertical ? 28 : 34) : vertical ? 34 : 46;
  const handle = compact ? (vertical ? 18 : 20) : vertical ? 22 : 28;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: vertical ? 14 : 22,
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px)`,
      }}
    >
      <Img
        src={staticFile('logos/ic_icon.svg')}
        style={{
          width: icon,
          height: icon,
          borderRadius: icon * 0.22,
          boxShadow: '0 0 40px rgba(74,231,199,.35)',
        }}
      />
      <div>
        <div style={{...ty(name, C.W, 700, OR), letterSpacing: 0, lineHeight: 1}}>Ingeniero Cripto</div>
        <div style={{...ty(handle, C.TURQ, 600, SG), letterSpacing: 0, marginTop: 6}}>@ingcripto</div>
      </div>
    </div>
  );
};

export const UrlMark: React.FC<{text: string; size?: number}> = ({text, size = 28}) => (
  <div style={{...ty(size, C.TURQ, 600, IN), letterSpacing: 0}}>{text}</div>
);
