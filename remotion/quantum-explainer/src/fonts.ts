import {continueRender, delayRender, staticFile} from 'remotion';

export const OR = 'OrbitronQ';
export const SG = 'SpaceGroteskQ';
export const IN = 'InterQ';
export const BC = 'BarlowCondensedQ';
export const PM = 'IBMPlexMonoQ';

let started = false;
export const loadFonts = () => {
  if (typeof window === 'undefined' || started) return;
  started = true;
  const handle = delayRender('fonts');
  const faces: [string, string, string][] = [
    ['OrbitronQ', 'orbitron.ttf', '100 900'],
    ['SpaceGroteskQ', 'spacegrotesk.ttf', '100 900'],
    ['InterQ', 'inter.ttf', '100 900'],
    ['BarlowCondensedQ', 'barlowcondensed-bold.ttf', '700'],
    ['BarlowCondensedQ', 'barlowcondensed-extrabold.ttf', '800'],
    ['IBMPlexMonoQ', 'ibmplexmono-semibold.ttf', '600'],
  ];
  Promise.all(
    faces.map(([n, f, w]) =>
      new FontFace(n, `url(${staticFile(f)})`, {weight: w}).load().then((x) => {
        (document as any).fonts.add(x);
      }),
    ),
  )
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
};
