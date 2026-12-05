import type {Lang} from '../theme';

export type Logo = {src: string; ar: number; h: number};
export type Gesture = 'punch' | 'slide' | 'reveal' | 'stamp' | 'count' | 'rise' | 'brand';
export type Beat = {
  es: string;
  en: string;
  smallEs?: string;
  smallEn?: string;
  tagEs?: string;
  tagEn?: string;
  logos?: Logo[];
  img?: string;
  cutSkip?: boolean;
  brand?: boolean;
  gesture?: Gesture;
  keyEs?: string;
  keyEn?: string;
};
export type Scene = {id: string; img: string; beats: Beat[]; focus?: [number, number]};

const BTC: Logo = {src: 'logos/btc_symbol.svg', ar: 1, h: 1};
const ETH: Logo = {src: 'logos/eth_diamond_purple.svg', ar: 1, h: 1.25};
const ADA: Logo = {src: 'logos/ada_horizontal_white.svg', ar: 1250 / 251.17, h: 0.8};
const MID: Logo = {src: 'logos/midnight_logo_light.svg', ar: 251 / 55, h: 0.8};

/** Timing rule: hold (fully still, after entrance, before exit) ≥ max(2.5s, 0.25s × words).
 *  Sublines: title+subline+tag words, plus 1s extra. Entrance/exit/count-up do not count. */
export const FPS = 30;
export const WORD_SEC = 0.18;
export const MIN_HOLD = 1.8;
export const SUB_EXTRA = 0.6;
export const SUB_DELAY_F = 15;
export const SUB_IN_F = 16;
export const WORD_IN_F = 16;
export const STAGGER_F = 3;
export const SETTLE_F = 6;
export const EXIT_F = 10;
export const COUNT_F = 20;
export const COUNT_OFFSET_F = 8;
export const TAG_IN_F = 12;
export const TAG_DELAY_F = 16;
export const BRAND_IN_F = 26;
export const BRAND_EXTRA_S = 2.0;
export const END_PAD_F = 60;
export const SCENE_LEAD_F = 8;
export const MUSIC_SEC = 184.058781;
export const LOOP_AT = 158.3; // phrase boundary: next 8s matches the intro (cosine 0.993)
export const XFADE_SEC = 8;

export const wc = (s?: string) => (s && s.trim() ? s.trim().split(/\s+/).length : 0);

const stripP = (w: string) => w.replace(/^[¿¡“”"']+|[“”"'.,:?!¡]+$/g, '');

export const figureIndexes = (text?: string): number[] => {
  if (!text || !text.trim()) return [];
  const words = text.trim().split(/\s+/);
  const out: number[] = [];
  for (let i = 0; i < words.length; i++) {
    const t = stripP(words[i]);
    const nxt = i + 1 < words.length ? stripP(words[i + 1]) : '';
    if (/^\d{1,3}([.,]\d{3})+$/.test(t) || t === '2024' || t === '2026' || t === '2029' || t === '2030' || t === '2035' || (t === '1' && /^(millón|million)$/i.test(nxt))) {
      out.push(i);
    }
  }
  return out;
};

const titleSettledF = (text: string, entrance: number) => {
  const n = wc(text);
  const last = entrance + WORD_IN_F + Math.max(0, n - 1) * STAGGER_F + SETTLE_F;
  let cend = 0;
  for (const i of figureIndexes(text)) {
    cend = Math.max(cend, entrance + i * STAGGER_F + COUNT_OFFSET_F + COUNT_F);
  }
  return Math.max(last, cend);
};

export const holdSeconds = (b: Beat): {sec: number; words: number; titleN: number; subN: number; tagN: number} => {
  const titleN = Math.max(wc(b.es), wc(b.en));
  const subN = Math.max(wc(b.smallEs), wc(b.smallEn));
  const tagN = Math.max(wc(b.tagEs), wc(b.tagEn));
  const words = titleN + subN + tagN;
  const hasSub = !!(b.smallEs || b.smallEn);
  const sec = b.brand
    ? Math.max(MIN_HOLD, words * WORD_SEC) + BRAND_EXTRA_S
    : Math.max(MIN_HOLD, words * WORD_SEC) + (hasSub ? SUB_EXTRA : 0);
  return {sec, words, titleN, subN, tagN};
};

export const holdStartF = (b: Beat, entrance: number) => {
  if (b.brand) return entrance + BRAND_IN_F;
  const tset = Math.max(titleSettledF(b.es, entrance), titleSettledF(b.en, entrance));
  let subSet = 0;
  if (b.smallEs || b.smallEn) {
    subSet = entrance + SUB_DELAY_F + SUB_IN_F;
    if (figureIndexes(b.smallEs).length || figureIndexes(b.smallEn).length) {
      subSet = Math.max(subSet, entrance + SUB_DELAY_F + COUNT_OFFSET_F + COUNT_F);
    }
  }
  const tagSet = b.tagEs || b.tagEn ? entrance + TAG_DELAY_F + TAG_IN_F : 0;
  return Math.max(tset, subSet, tagSet);
};

// v3 copy unchanged (no RSA / elliptic curves). Metadata only: gesture + key word.
export const SCENES: Scene[] = [
  {id: 'hook', img: 'hook', beats: [
    {es: '¿Y si alguien pudiera abrir cualquier billetera?', en: 'What if someone could open ANY wallet?', gesture: 'punch', keyEs: 'billetera', keyEn: 'wallet'},
    {es: 'Calma: veamos qué es real y qué no.', en: "Calm down: let's check the facts.", gesture: 'rise', keyEs: 'real', keyEn: 'facts'},
  ]},
  {id: 'keys', img: 'keys', beats: [
    {es: 'Clave pública = tu candado', en: 'Public key = your lock', smallEs: 'Se comparte con todos', smallEn: 'Shared with everyone', gesture: 'slide', keyEs: 'candado', keyEn: 'lock'},
    {es: 'Clave privada = tu llave', en: 'Private key = your key', smallEs: 'Solo la tenés vos', smallEn: 'Only you hold it', gesture: 'slide', keyEs: 'llave', keyEn: 'key'},
    {es: 'Fácil en un sentido. Dificilísimo en el otro.', en: 'Easy one way. Hard the other.', smallEs: 'Hoy ninguna computadora puede romperlo', smallEn: 'Today no computer can break it', gesture: 'slide', keyEs: 'Dificilísimo', keyEn: 'Hard'},
  ]},
  {id: 'nsa', img: 'qc', beats: [
    {es: 'Computadoras cuánticas + IA: avances más rápidos', en: 'Quantum computers + AI: faster progress', smallEs: 'Máquinas nuevas que algún día podrían abrir los candados actuales', smallEn: 'New machines that could someday open today’s locks', gesture: 'reveal', keyEs: 'rápidos', keyEn: 'faster'},
    {es: '2 dic 2026: la NSA dice “actualicen ya”', en: 'Dec 2, 2026: the NSA says “upgrade now”', img: 'desk', smallEs: 'NSA: agencia de seguridad de EE.UU.', smallEn: 'NSA: US security agency', gesture: 'reveal', keyEs: 'actualicen', keyEn: 'upgrade'},
    {es: 'Pasar a candados que resistan cuánticas', en: 'Switch to locks that resist quantum computers', img: 'desk', smallEs: 'Se llama criptografía post-cuántica', smallEn: 'It’s called post-quantum cryptography', gesture: 'reveal', keyEs: 'candados', keyEn: 'locks'},
  ]},
  {id: 'official', img: 'desk', focus: [0.45, 0.62], beats: [
    {es: 'No hay amenaza inmediata y generalizada', en: 'No immediate, widespread threat', smallEs: 'Postura oficial, 2 dic 2026', smallEn: 'Official view, Dec 2, 2026', gesture: 'reveal', keyEs: 'amenaza', keyEn: 'threat'},
    {es: 'La NSA, CISA y ONCD lo firmaron juntas', en: 'NSA, CISA and ONCD signed it together', tagEs: 'CONFIRMADO', tagEn: 'CONFIRMED', smallEs: 'Organismos de ciberseguridad del gobierno de EE.UU.', smallEn: 'US government cybersecurity bodies', gesture: 'stamp', keyEs: 'juntas', keyEn: 'together'},
    {es: 'Es para prepararse, no porque ya esté roto', en: "It's about getting ready, not something broken", cutSkip: true, gesture: 'rise', keyEs: 'prepararse', keyEn: 'ready'},
  ]},
  {id: 'qubits', img: 'chip', beats: [
    {es: 'Las cuánticas de hoy tienen miles de qubits', en: "Today's quantum computers have thousands of qubits", smallEs: 'Qubit: la unidad básica de una computadora cuántica', smallEn: 'Qubit: the basic unit of a quantum computer', gesture: 'count', keyEs: 'miles', keyEn: 'thousands'},
    {es: 'Para romper la cripto harían falta cientos de miles', en: 'Breaking crypto would take hundreds of thousands', smallEs: 'Estimación: de cientos de miles a 1 millón, con corrección de errores', smallEn: 'Estimate: hundreds of thousands to 1 million, with error correction', gesture: 'count', keyEs: 'cientos de miles', keyEn: 'hundreds of thousands'},
    {es: 'La matemática que protege Bitcoin, Ethereum y Cardano', en: 'The math that protects Bitcoin, Ethereum and Cardano', smallEs: 'Estimación de Google: menos de 500.000 qubits', smallEn: "Google's estimate: under 500,000 qubits", gesture: 'count', keyEs: 'protege', keyEn: 'protects'},
    {es: 'La que protege bancos e internet', en: 'The math that protects banks and the internet', smallEs: 'Estimación: menos de 1 millón de qubits', smallEn: 'Estimate: under 1 million qubits', gesture: 'count', keyEs: 'bancos', keyEn: 'banks'},
    {es: 'Son estimaciones: esa máquina no existe todavía', en: "These are estimates: that machine doesn't exist yet", cutSkip: true, gesture: 'rise', keyEs: 'estimaciones', keyEn: 'estimates'},
  ]},
  {id: 'wallets', img: 'wallet', beats: [
    {es: 'El riesgo: claves públicas ya expuestas', en: 'The risk: public keys already exposed', smallEs: 'Visibles para todos en la blockchain', smallEn: 'Visible to everyone on the blockchain', gesture: 'slide', keyEs: 'expuestas', keyEn: 'exposed'},
    {es: 'Monedas viejas de Bitcoin', en: 'Old Bitcoin coins', logos: [BTC], smallEs: 'Formato antiguo que deja la clave a la vista', smallEn: 'Old format that shows the key', gesture: 'slide', keyEs: 'Bitcoin', keyEn: 'Bitcoin'},
    {es: 'Cuentas de Ethereum que ya enviaron', en: 'Ethereum accounts that already sent', logos: [ETH], smallEs: 'Al enviar, su clave pública quedó a la vista', smallEn: 'Sending put their public key in view', gesture: 'slide', keyEs: 'Ethereum', keyEn: 'Ethereum'},
    {es: 'Las que nunca enviaron: clave oculta', en: 'Never sent? The key stays hidden', cutSkip: true, smallEs: 'Solo recibieron: la clave no se mostró', smallEn: 'Only received: the key was never shown', gesture: 'slide', keyEs: 'oculta', keyEn: 'hidden'},
  ]},
  {id: 'banks', img: 'vault', beats: [
    {es: 'No es solo cripto: bancos y webs', en: 'Not only crypto: banks and websites', gesture: 'reveal', keyEs: 'bancos', keyEn: 'banks'},
    {es: 'Guardar hoy lo cifrado para abrirlo mañana', en: 'Store encrypted data now, open it later', smallEs: 'Los expertos lo llaman “cosechar hoy, descifrar mañana”', smallEn: 'Experts call it “harvest now, decrypt later”', gesture: 'reveal', keyEs: 'mañana', keyEn: 'later'},
    {es: 'Ya hay estándares nuevos: agosto 2024', en: 'New standards exist: August 2024', img: 'earth', smallEs: 'Publicados por NIST, organismo de estándares de EE.UU.', smallEn: 'Published by NIST, the US standards body', gesture: 'count', keyEs: 'estándares', keyEn: 'standards'},
    {es: 'Candados viejos: fuera entre 2030 y 2035', en: 'Old locks phase out between 2030 and 2035', img: 'earth', smallEs: 'Desaconsejados tras 2030, prohibidos tras 2035 (NIST)', smallEn: 'Discouraged after 2030, banned after 2035 (NIST)', gesture: 'count', keyEs: '2030', keyEn: '2030'},
  ]},
  {id: 'fix', img: 'newlock', beats: [
    {es: 'La solución: candados nuevos resistentes a cuánticas', en: 'The fix: new locks that resist quantum computers', smallEs: 'Criptografía post-cuántica', smallEn: 'Post-quantum cryptography', gesture: 'slide', keyEs: 'candados', keyEn: 'locks'},
    {es: 'Y poder cambiar los viejos por los nuevos', en: '…and being able to swap the old for the new', cutSkip: true, gesture: 'rise', keyEs: 'cambiar', keyEn: 'swap'},
    {es: 'Ethereum: meta 2029. Bitcoin: propuesta en borrador', en: 'Ethereum: target 2029. Bitcoin: proposal in draft', logos: [ETH, BTC], smallEs: 'BIP-360: propuesta de mejora, todavía en borrador', smallEn: 'BIP-360: improvement proposal, still a draft', gesture: 'count', keyEs: '2029', keyEn: '2029'},
  ]},
  {id: 'cardano', img: 'ballot', beats: [
    {es: 'Cardano: votar para cambiar las firmas', en: 'Cardano: vote to change the signatures', logos: [ADA], smallEs: 'La firma digital prueba que el pago es tuyo', smallEn: 'The digital signature proves a payment is yours', gesture: 'slide', keyEs: 'votar', keyEn: 'vote'},
    {es: 'Opción: 2 firmas a la vez', en: 'Option: 2 signatures at once', cutSkip: true, gesture: 'slide', keyEs: 'firmas', keyEn: 'signatures'},
    {es: 'Los bloques viejos mantienen sus reglas', en: 'Old blocks keep their old rules', smallEs: 'Lo ya registrado conserva su firma vieja', smallEn: 'What is already recorded keeps its old signature', gesture: 'slide', keyEs: 'reglas', keyEn: 'rules'},
    {es: 'Es una idea de Hoskinson, no una decisión', en: "It's Hoskinson's idea, not a decision yet", smallEs: 'Propuesta; faltan definir los detalles', smallEn: 'A proposal; details still to be defined', gesture: 'rise', keyEs: 'idea', keyEn: 'idea'},
  ]},
  {id: 'gibbon', img: 'library', beats: [
    {es: 'Gibbon: la sexta era propuesta de Cardano', en: "Gibbon: Cardano's proposed sixth era", logos: [ADA], smallEs: 'Una propuesta; faltan definir los detalles', smallEn: 'A proposal; details still to be defined', gesture: 'slide', keyEs: 'Gibbon', keyEn: 'Gibbon'},
    {es: 'Gibbon no cambia las firmas', en: "Gibbon doesn't change the signatures", smallEs: 'No es la actualización post-cuántica', smallEn: 'It is not the post-quantum upgrade', gesture: 'slide', keyEs: 'firmas', keyEn: 'signatures'},
    {es: 'Guarda la historia de Cardano', en: "It preserves Cardano's history", smallEs: 'Génesis, reglas, código, bloques y estado', smallEn: 'Genesis, rules, code, blocks and state', gesture: 'slide', keyEs: 'historia', keyEn: 'history'},
    {es: 'El pasado no se puede re-firmar', en: "You can't re-sign the past", cutSkip: true, smallEs: 'Un pago ya registrado conserva su firma vieja', smallEn: 'A recorded payment keeps its old signature', gesture: 'rise', keyEs: 'pasado', keyEn: 'past'},
  ]},
  {id: 'midnight', img: 'midnight', beats: [
    {es: 'Midnight acelera su plan post-cuántico', en: 'Midnight is speeding up its post-quantum plan', logos: [MID], smallEs: 'Es decir: protegerse de las computadoras cuánticas', smallEn: 'That is: protecting against quantum computers', gesture: 'slide', keyEs: 'acelera', keyEn: 'speeding'},
    {es: 'Pruebas de privacidad pensadas para resistir computadoras cuánticas', en: 'Privacy proofs built to resist quantum computers', smallEs: 'Demostrar algo sin mostrar los datos', smallEn: 'Proving something without showing the data', gesture: 'reveal', keyEs: 'privacidad', keyEn: 'Privacy'},
    {es: 'Nightstream', en: 'Nightstream', tagEs: 'EN DESARROLLO', tagEn: 'IN DEVELOPMENT', gesture: 'stamp', keyEs: 'Nightstream', keyEn: 'Nightstream'},
  ]},
  {id: 'close', img: 'newlock', focus: [0.62, 0.45], beats: [
    {es: 'No reutilices direcciones', en: "Don't reuse addresses", smallEs: 'Usá una dirección nueva en cada operación', smallEn: 'Use a fresh address for each transaction', gesture: 'rise', keyEs: 'direcciones', keyEn: 'addresses'},
    {es: 'Mantené tus apps actualizadas', en: 'Keep your apps updated', smallEs: 'Billeteras, exchanges y bancos', smallEn: 'Wallets, exchanges and banks', gesture: 'rise', keyEs: 'actualizadas', keyEn: 'updated'},
    {es: 'Ignorá el pánico. Solo fuentes oficiales.', en: 'Ignore the panic. Official sources only.', gesture: 'rise', keyEs: 'pánico', keyEn: 'panic'},
    {es: 'La solución ya está en marcha', en: 'The fix is already in motion', brand: true, gesture: 'brand', keyEs: 'solución', keyEn: 'fix'},
  ]},
];

export type BeatT = {b: Beat; start: number; dur: number; lead: number; holdStart: number; exitStart: number};
export type SceneT = {s: Scene; start: number; dur: number; beats: BeatT[]};

export const buildTimeline = (cut: boolean, drop: string[] = []): SceneT[] => {
  let t = 0;
  const list = SCENES.filter((s) => !drop.includes(s.id));
  return list.map((s, si) => {
    const beats = s.beats.filter((b) => !(cut && b.cutSkip));
    const sceneStart = t;
    const bb: BeatT[] = beats.map((b, bi) => {
      const lead = bi === 0 ? SCENE_LEAD_F : 0;
      const hs = holdStartF(b, lead);
      const holdF = Math.ceil(holdSeconds(b).sec * FPS);
      const lastBrand = !!(b.brand && si === list.length - 1 && bi === beats.length - 1);
      const tail = lastBrand ? END_PAD_F : EXIT_F;
      const dur = hs + holdF + tail;
      const r: BeatT = {b, start: t - sceneStart, dur, lead, holdStart: hs, exitStart: hs + holdF};
      t += dur;
      return r;
    });
    const dur = t - sceneStart;
    return {s, start: sceneStart, dur, beats: bb};
  });
};

export const totalFrames = (cut: boolean, drop: string[] = []) => {
  const tl = buildTimeline(cut, drop);
  const last = tl[tl.length - 1];
  return last.start + last.dur;
};

export const txt = (b: Beat, lang: Lang) => (lang === 'es' ? b.es : b.en);
export const small = (b: Beat, lang: Lang) => (lang === 'es' ? b.smallEs : b.smallEn);
export const tag = (b: Beat, lang: Lang) => (lang === 'es' ? b.tagEs : b.tagEn);
export const keyOf = (b: Beat, lang: Lang) => (lang === 'es' ? b.keyEs : b.keyEn);

export const MUSIC_CREDIT = 'Music: "Floating Cities" by Kevin MacLeod (incompetech.com) · CC BY 4.0';
