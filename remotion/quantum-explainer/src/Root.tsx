import React from 'react';
import {Composition} from 'remotion';
import {loadFonts} from './fonts';
import {QuantumV5} from './v5/VideoV5';
import {totalFrames as totalV5} from './v5/copyV5';

loadFonts();

export const Root: React.FC = () => (
  <>
    <Composition id="v5-16x9-es" component={() => <QuantumV5 format="16x9" lang="es" />} durationInFrames={totalV5(false)} fps={30} width={1920} height={1080} />
    <Composition id="v5-16x9-en" component={() => <QuantumV5 format="16x9" lang="en" />} durationInFrames={totalV5(false)} fps={30} width={1920} height={1080} />
    <Composition id="v5-9x16-es" component={() => <QuantumV5 format="9x16" lang="es" cut />} durationInFrames={totalV5(true)} fps={30} width={1080} height={1920} />
    <Composition id="v5-9x16-es-guides" component={() => <QuantumV5 format="9x16" lang="es" cut guides />} durationInFrames={totalV5(true)} fps={30} width={1080} height={1920} />
  </>
);
