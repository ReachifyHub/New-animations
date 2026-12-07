import { M, camFromKeys, idle, blinkAt, walk, clamp, lerp, ramp, q } from './motion.js';

export const TOTAL = 1719; // 57.290 s * 30 fps

export const SHOTS = [
  { id: 'hook_grave',        a: 0,    b: 108,  light: 'night', shadowAt: [-50, 1, 0] },
  { id: 'hook_trial',        a: 109,  b: 169,  light: 'court', shadowAt: [0, 1, 1] },
  { id: 'rome_897',          a: 170,  b: 299,  light: 'day',   shadowAt: [2, 5, 16] },
  { id: 'formosus_dead',     a: 300,  b: 412,  light: 'crypt', shadowAt: [-50, 1, -34] },
  { id: 'stephen_exhume',    a: 413,  b: 519,  light: 'night', shadowAt: [-50, 1, 0] },
  { id: 'not_burial',        a: 520,  b: 586,  light: 'night', shadowAt: [-50, 1, 0] },
  { id: 'dress_corpse',      a: 587,  b: 732,  light: 'court', shadowAt: [-22, 1, -34] },
  { id: 'dragged_courtroom', a: 733,  b: 795,  light: 'court', shadowAt: [0, 1, 5] },
  { id: 'questioning',       a: 796,  b: 960,  light: 'court', shadowAt: [0, 1, -2] },
  { id: 'deacon_defense',    a: 961,  b: 1101, light: 'court', shadowAt: [0, 1, 0] },
  { id: 'verdict_guilty',    a: 1102, b: 1164, light: 'verdict', shadowAt: [0, 1, -7] },
  { id: 'punish_strip',      a: 1165, b: 1225, light: 'court', shadowAt: [0, 1, 2.5] },
  { id: 'punish_rings',      a: 1226, b: 1297, light: 'verdict', shadowAt: [-1, 0.5, 2] },
  { id: 'punish_tiber',      a: 1298, b: 1376, light: 'dusk',  shadowAt: [48, 0, 0] },
  { id: 'twist_sting',       a: 1377, b: 1419, light: 'storm', shadowAt: [0, 1, -7] },
  { id: 'twist_crowd',       a: 1420, b: 1472, light: 'storm', shadowAt: [0, 1, 20] },
  { id: 'twist_prison',      a: 1473, b: 1571, light: 'dungeon', shadowAt: [22, 1, -34] },
  { id: 'payoff',            a: 1572, b: 1718, light: 'dusk',  shadowAt: [24, 3, 8] },
];

export const LIGHTS = {
  night: {
    sky: '#506a99', ground: '#212633', hemi: 0.72, sun: '#bfd2f8', sunI: 1.55, az: -128, el: 40,
    fog: '#192238', fogNear: 30, fogFar: 210, skyTop: '#080e1c', skyHor: '#192238',
    sunDisc: '#eef4ff', sunSize: 0.0022, sat: 0.96, gain: '#d6e2ff', lift: '#060a14',
    waterDeep: '#102235', waterShal: '#203d55', glint: '#cadfff', vig: 0.30, shadowExt: 16,
  },
  court: {
    sky: '#a68964', ground: '#402c22', hemi: 0.95, sun: '#ffcf88', sunI: 2.05, az: -42, el: 46,
    fog: '#3d2a20', fogNear: 25, fogFar: 130, skyTop: '#1f1612', skyHor: '#3d2a20',
    sat: 1.12, gain: '#ffe8cc', lift: '#080402',
    waterDeep: '#203540', waterShal: '#395564', glint: '#ffdfb0', vig: 0.25, shadowExt: 18,
  },
  verdict: {
    sky: '#9a5f50', ground: '#301a19', hemi: 0.85, sun: '#ffaa70', sunI: 2.35, az: -36, el: 42,
    fog: '#2d1616', fogNear: 24, fogFar: 120, skyTop: '#180c0d', skyHor: '#2d1616',
    sat: 1.22, gain: '#ffd7be', lift: '#0c0303',
    waterDeep: '#202630', waterShal: '#353e4a', glint: '#ffc398', vig: 0.34, shadowExt: 15,
  },
  day: {
    sky: '#a4c4e8', ground: '#78684e', hemi: 1.12, sun: '#ffe3a6', sunI: 2.3, az: -52, el: 34,
    fog: '#f1caa0', fogNear: 75, fogFar: 540, skyTop: '#5b8ec9', skyHor: '#f1caa0',
    sunDisc: '#fff5d4', sunSize: 0.0028, sat: 1.14, gain: '#fff4de', lift: '#040200',
    waterDeep: '#275b75', waterShal: '#4c8ea3', glint: '#fff2cf', vig: 0.18, shadowExt: 34,
  },
  crypt: {
    sky: '#56687f', ground: '#1f232c', hemi: 0.72, sun: '#b5cde8', sunI: 1.4, az: 120, el: 34,
    fog: '#151c26', fogNear: 18, fogFar: 90, skyTop: '#0b1018', skyHor: '#151c26',
    sat: 0.85, gain: '#cde0f5', lift: '#04080e',
    waterDeep: '#122230', waterShal: '#243c4e', glint: '#b8d4ed', vig: 0.36, shadowExt: 14,
  },
  dusk: {
    sky: '#9f827c', ground: '#352b34', hemi: 0.88, sun: '#ffaa6b', sunI: 1.95, az: -115, el: 18,
    fog: '#c97e68', fogNear: 45, fogFar: 320, skyTop: '#24294a', skyHor: '#c97e68',
    sunDisc: '#ffc388', sunSize: 0.0032, sat: 1.1, gain: '#ffdfc9', lift: '#070408',
    waterDeep: '#1d364d', waterShal: '#4b6b82', glint: '#ffcca0', vig: 0.24, shadowExt: 28,
  },
  storm: {
    sky: '#66758f', ground: '#242934', hemi: 0.82, sun: '#d4e2ff', sunI: 1.75, az: -120, el: 38,
    fog: '#3b485e', fogNear: 30, fogFar: 220, skyTop: '#161f30', skyHor: '#3b485e',
    sat: 0.92, gain: '#dbe7ff', lift: '#03050a',
    waterDeep: '#16293d', waterShal: '#2a455e', glint: '#cfe1ff', vig: 0.30, shadowExt: 22,
  },
  dungeon: {
    sky: '#495264', ground: '#14171f', hemi: 0.65, sun: '#ffb469', sunI: 1.35, az: 35, el: 30,
    fog: '#0f1218', fogNear: 14, fogFar: 80, skyTop: '#07090e', skyHor: '#0f1218',
    sat: 0.84, gain: '#ffd8b0', lift: '#020204',
    waterDeep: '#101822', waterShal: '#1e2c3a', glint: '#ffd29e', vig: 0.42, shadowExt: 12,
  },
};

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export function lightFor(S, f) {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'twist_prison') {
    const dim = clamp(1 - ramp(f, 1528, 1564) * 0.55, 0.45, 1);
    L.sunI *= dim;
    L.hemi *= (0.7 + 0.3 * dim);
  }
  return L;
}

const C = {
  hook_grave: (f) => camFromKeys([
    { f: 0, pos: [-52.3, 1.35, 5.2], look: [-52.3, 0.72, 0.2], fov: 40 },
    { f: 24, pos: [-52.1, 1.42, 5.5], look: [-52.0, 0.78, 0.1], fov: 40, ease: 'smooth' },
    { f: 108, pos: [-49.8, 1.85, 6.2], look: [-50.0, 0.95, 0.0], fov: 42, path: [[-51.1, 1.68, 5.9]], ease: 'smooth' },
  ], f, { kicks: [{ f: 42, a: 0.015 }, { f: 78, a: 0.018 }] }),

  hook_trial: (f) => {
    const c = camFromKeys([
      { f: 109, pos: [0.3, 1.85, 8.8], look: [0, 1.35, 0.0], fov: 42 },
      { f: 145, pos: [-0.35, 1.72, 7.2], look: [0, 1.35, -1.0], fov: 38, ease: 'easeOut' },
      { f: 169, pos: [-0.25, 1.7, 6.8], look: [0, 1.35, -1.2], fov: 37 },
    ], f, { kicks: [{ f: 137, a: 0.032 }] });
    if (f < 114) c.flash = 1 - (f - 109) / 5;
    return c;
  },

  rome_897: (f) => {
    const c = camFromKeys([
      { f: 170, pos: [44, 9.5, 42], look: [10, 6.2, 14], fov: 42 },
      { f: 255, pos: [14, 7.2, 36], look: [0, 6.8, 13], fov: 42, path: [[28, 8.6, 40]], ease: 'smooth' },
      { f: 299, pos: [0, 5.2, 31], look: [0, 7.2, 13], fov: 40, ease: 'smooth' },
    ], f);
    if (f < 175) c.flash = 1 - (f - 170) / 5;
    return c;
  },

  formosus_dead: (f) => camFromKeys([
    { f: 300, pos: [-51.6, 1.65, -30.5], look: [-50, 1.0, -35.2], fov: 38 },
    { f: 365, pos: [-49.5, 1.55, -29.8], look: [-50, 1.05, -35.2], fov: 36, ease: 'smooth' },
    { f: 412, pos: [-48.2, 1.75, -29.4], look: [-49.6, 1.2, -34.6], fov: 35, roll: 2.5 },
  ], f),

  stephen_exhume: (f) => camFromKeys([
    { f: 413, pos: [-50.8, 0.95, 4.8], look: [-50.0, 1.55, -0.8], fov: 36 },
    { f: 465, pos: [-49.5, 1.45, 5.1], look: [-50.0, 1.4, -0.5], fov: 38, ease: 'easeOut' },
    { f: 519, pos: [-48.2, 2.35, 5.5], look: [-50.0, 0.65, 0.0], fov: 40, roll: -2.0, ease: 'smooth' },
  ], f, { kicks: [{ f: 458, a: 0.025 }] }),

  not_burial: (f) => camFromKeys([
    { f: 520, pos: [-48.5, 1.8, 5.6], look: [-50.0, 1.35, 0.0], fov: 40 },
    { f: 556, pos: [-51.4, 1.5, 4.9], look: [-52.1, 1.35, 0.2], fov: 34, ease: 'easeOut' },
    { f: 586, pos: [-51.5, 1.52, 4.6], look: [-52.1, 1.35, 0.2], fov: 33, roll: 2.5 },
  ], f),

  dress_corpse: (f) => {
    const c = camFromKeys([
      { f: 587, pos: [-20.4, 1.7, -28.8], look: [-22.0, 1.25, -34.2], fov: 40 },
      { f: 655, pos: [-22.0, 1.6, -29.8], look: [-22.0, 1.25, -34.0], fov: 36, ease: 'smooth' },
      { f: 732, pos: [-21.2, 1.55, -30.5], look: [-22.0, 1.25, -34.2], fov: 35 },
    ], f, { kicks: [{ f: 690, a: 0.018 }] });
    if (f < 592) c.flash = 1 - (f - 587) / 5;
    return c;
  },

  dragged_courtroom: (f) => camFromKeys([
    { f: 733, pos: [-1.8, 0.95, 13.8], look: [0, 1.15, 6.2], fov: 42 },
    { f: 795, pos: [1.4, 1.35, 8.8], look: [0, 1.25, 2.5], fov: 40, path: [[0.2, 1.15, 11.2]], ease: 'easeOut' },
  ], f, { kicks: [{ f: 742, a: 0.025 }] }),

  questioning: (f) => camFromKeys([
    { f: 796, pos: [-2.2, 2.25, -2.2], look: [0, 1.65, -7.2], fov: 38 },
    { f: 840, pos: [-2.8, 1.85, 5.8], look: [0, 1.25, 2.6], fov: 36, path: [[-3.6, 2.0, 2.2]], ease: 'smooth' },
    { f: 960, pos: [1.4, 1.62, 6.8], look: [0, 1.25, 2.6], fov: 35, ease: 'smooth' },
  ], f),

  deacon_defense: (f) => camFromKeys([
    { f: 961, pos: [-0.8, 1.45, 6.5], look: [0.7, 1.28, 2.6], fov: 36 },
    { f: 1030, pos: [0.9, 1.42, 6.0], look: [1.45, 1.35, 2.5], fov: 34, ease: 'smooth' },
    { f: 1101, pos: [1.1, 1.44, 5.4], look: [1.45, 1.38, 2.5], fov: 33 },
  ], f),

  verdict_guilty: (f) => camFromKeys([
    { f: 1102, pos: [0.5, 1.75, -2.4], look: [0, 1.72, -7.4], fov: 36 },
    { f: 1134, pos: [0.15, 1.82, -4.1], look: [0, 1.78, -7.4], fov: 32, roll: 4.5, ease: 'easeOut' },
    { f: 1164, pos: [0.0, 1.85, -4.3], look: [0, 1.78, -7.4], fov: 31, roll: 4.5 },
  ], f, { kicks: [{ f: 1134, a: 0.045 }] }),

  punish_strip: (f) => camFromKeys([
    { f: 1165, pos: [-1.8, 1.6, 6.3], look: [0, 1.2, 2.6], fov: 38 },
    { f: 1225, pos: [1.6, 1.5, 6.1], look: [0, 1.15, 2.6], fov: 36, path: [[0, 1.55, 6.6]], ease: 'smooth' },
  ], f),

  punish_rings: (f) => camFromKeys([
    { f: 1226, pos: [0.0, 1.95, 6.85], look: [0.0, 0.16, 4.4], fov: 44 },
    { f: 1265, pos: [0.0, 1.82, 6.58], look: [0.0, 0.16, 4.4], fov: 42, roll: -2.0, ease: 'easeOut' },
    { f: 1297, pos: [0.0, 1.75, 6.48], look: [0.0, 0.16, 4.4], fov: 41, roll: -2.0 },
  ], f, { kicks: [{ f: 1254, a: 0.015 }, { f: 1265, a: 0.015 }, { f: 1276, a: 0.015 }] }),

  punish_tiber: (f) => {
    const c = camFromKeys([
      { f: 1298, pos: [39.8, 3.6, 12.6], look: [48.0, 0.3, 2.4], fov: 46 },
      { f: 1335, pos: [40.2, 3.2, 13.0], look: [48.0, -1.5, 4.0], fov: 46, ease: 'easeOut' },
      { f: 1376, pos: [40.8, 1.8, 13.4], look: [48.0, -3.6, 5.2], fov: 46, ease: 'smooth' },
    ], f, { kicks: [{ f: 1344, a: 0.032 }] });
    if (f < 1303) c.flash = 1 - (f - 1298) / 5;
    return c;
  },

  twist_sting: (f) => camFromKeys([
    { f: 1377, pos: [0.8, 1.85, -2.5], look: [0, 1.78, -7.4], fov: 35, roll: 5.0 },
    { f: 1419, pos: [-0.25, 1.9, -4.2], look: [0, 1.84, -7.4], fov: 30, roll: -4.0, ease: 'easeOut' },
  ], f, { kicks: [{ f: 1378, a: 0.04 }] }),

  twist_crowd: (f) => {
    const c = camFromKeys([
      { f: 1420, pos: [-4.5, 1.8, 28.5], look: [0.5, 1.35, 18.0], fov: 42 },
      { f: 1472, pos: [4.2, 2.2, 27.5], look: [0.0, 1.45, 17.5], fov: 40, path: [[0, 2.0, 29.5]], ease: 'smooth' },
    ], f, { kicks: [{ f: 1445, a: 0.018 }] });
    if (f < 1425) c.flash = 1 - (f - 1420) / 5;
    return c;
  },

  twist_prison: (f) => {
    const c = camFromKeys([
      { f: 1473, pos: [23.5, 1.75, -28.0], look: [22.0, 1.25, -34.2], fov: 38 },
      { f: 1525, pos: [22.0, 1.55, -28.8], look: [22.0, 1.25, -34.2], fov: 34, ease: 'easeOut' },
      { f: 1571, pos: [22.0, 1.52, -29.2], look: [22.0, 1.25, -34.2], fov: 33, roll: -2.0 },
    ], f, { kicks: [{ f: 1505, a: 0.036 }] });
    if (f < 1478) c.flash = 1 - (f - 1473) / 5;
    return c;
  },

  payoff: (f) => {
    const c = camFromKeys([
      { f: 1572, pos: [43.2, -1.6, 11.8], look: [48.0, -3.5, 5.2], fov: 38 },
      { f: 1630, pos: [41.5, 1.2, 16.5], look: [46.5, -2.5, 6.2], fov: 40, ease: 'smooth' },
      { f: 1718, pos: [24.0, 14.0, 44.0], look: [14.0, 5.0, 12.0], fov: 44, path: [[34.0, 7.5, 32.0]], ease: 'smooth' },
    ], f);
    if (f < 1577) c.flash = 1 - (f - 1572) / 5;
    return c;
  },
};

export const camAt = (f) => C[shotAt(f).id](f);

export function dofAt(f) {
  const S = shotAt(f), id = S.id;
  if (id === 'hook_grave') return { focus: 5.2, cinf: 7, near: 0.9 };
  if (id === 'hook_trial') return { focus: 4.5, cinf: 10, near: 1.0 };
  if (id === 'formosus_dead') return { focus: 5.5, cinf: 9, near: 1.0 };
  if (id === 'dress_corpse') return { focus: 4.2, cinf: 8, near: 0.9 };
  if (id === 'questioning') {
    const u = ramp(f, 835, 865);
    return { focus: lerp(4.2, 5.2, u), cinf: 9, near: 1.0 };
  }
  if (id === 'deacon_defense') return { focus: 3.4, cinf: 11, near: 1.1 };
  if (id === 'verdict_guilty') return { focus: 3.5, cinf: 12, near: 1.1 };
  if (id === 'punish_rings') return { focus: 1.5, cinf: 13, near: 1.2 };
  if (id === 'twist_sting') return { focus: 3.4, cinf: 12, near: 1.0 };
  if (id === 'twist_prison') return { focus: 5.2, cinf: 9, near: 1.0 };
  return { focus: 15, cinf: 0, near: 1 };
}

export function worldAt(f) {
  const S = shotAt(f), id = S.id;
  const W = { doors: 0, throne: true, prisonGate: 0 };

  if (id === 'hook_grave') {
    W.lid = M.easeOut(ramp(f, 34, 88));
    W.winch = true;
    W.coffinY = -1.2 + ramp(f, 52, 108) * 1.15;
  }
  if (id === 'stephen_exhume') {
    W.lid = 1;
    W.winch = true;
    W.coffinY = -0.8 + ramp(f, 460, 519) * 0.95;
  }
  if (id === 'not_burial') {
    W.lid = 1;
    W.winch = true;
    W.coffinY = 0.15 + Math.sin(f * 0.18) * 0.08;
    W.coffinTilt = 0.07;
  }
  if (id === 'dragged_courtroom') {
    W.doors = M.easeOut(ramp(f, 733, 756));
    const u = M.easeOut(ramp(f, 733, 795));
    W.thronePos = [0, 0, lerp(11.2, 2.6, u)];
  }
  if (id === 'punish_strip') {
    const u = M.easeOut(ramp(f, 1185, 1218));
    W.tiara = {
      x: lerp(0, 1.35, u),
      y: Math.max(0.05, 2.1 - u * 2.0 + Math.sin(u * Math.PI) * 0.65),
      z: lerp(2.5, 3.6, u),
      rz: u * 1.4,
      ry: u * 2.2,
    };
  }
  if (id === 'punish_rings') {
    W.throne = false;
    const bounce = (f0) => {
      const t = (f - f0) / 30;
      if (t < 0) return { y: 1.6, spin: 0 };
      const y = Math.abs(Math.cos(t * 9.5)) * Math.exp(-t * 5.2) * 0.28 + 0.20;
      return { y, spin: t * 2.4 };
    };
    const r0 = bounce(1248), r1 = bounce(1259), r2 = bounce(1270);
    W.rings = [
      { x: -0.34, y: f < 1248 ? 1.5 : r0.y, z: 4.34, rx: -0.95, ry: 0.18, rz: r0.spin },
      { x: 0.0,   y: f < 1259 ? 1.5 : r1.y, z: 4.52, rx: -0.90, ry: 0.0,  rz: r1.spin + 0.3 },
      { x: 0.34,  y: f < 1270 ? 1.5 : r2.y, z: 4.34, rx: -0.95, ry: -0.18, rz: r2.spin - 0.3 },
    ];
  }
  if (id === 'punish_tiber') {
    const u = ramp(f, 1312, 1352);
    const arcY = lerp(1.8, -4.3, u * u) + Math.sin(u * Math.PI) * 1.55;
    if (f < 1354) {
      W.bundle = { x: 48.0, y: arcY, z: lerp(2.0, 5.8, u), rx: u * 2.5, rz: u * 1.8 };
    }
  }
  if (id === 'twist_prison') {
    W.prisonGate = M.easeOut(ramp(f, 1488, 1508));
    W.candleOut = f >= 1554;
  }
  if (id === 'payoff') {
    W.throne = true;
    W.thronePos = [48.0, -4.1 + Math.sin(f * 0.09) * 0.08, 4.5 + (f - 1572) * 0.032];
    W.throneRot = [0.06 * Math.sin(f * 0.07), 0.25 + (f - 1572) * 0.004, -0.09];
    W.tiara = {
      x: 47.0,
      y: -4.12 + Math.cos(f * 0.11) * 0.05,
      z: 6.4 + (f - 1572) * 0.035,
      rx: 0.4,
      ry: f * 0.02,
      rz: 0.3,
    };
  }
  return W;
}

const actor = (key, opts, pos, extra = {}) => ({ key, ...pos, ...extra, draw: (p) => opts.draw(p) });

export function actorsAt(f, T) {
  const S = shotAt(f), id = S.id;
  const list = [];
  const card = (tag, outfit, x, y, z, opts = {}, extra = {}) => {
    const s = opts.seed || 3;
    const idl = idle(f, s), bl = blinkAt(f, s);
    const merged = {
      ...opts,
      blink: opts.noBlink ? 0 : bl,
      bob: q((opts.bob || 0) + idl.bob, 2),
      tilt: q((opts.tilt || 0) + idl.tilt, 0),
      headTilt: q((opts.headTilt || 0) + idl.headTilt, 0),
    };
    const key = `${tag}:${outfit}:${merged.expr || 'n'}:${merged.blink}:${merged.L || 'h'}:${merged.R || 'h'}:${merged.tilt}:${merged.headTilt}:${merged.bob}:${q(merged.step || 0, 1)}:${merged.sit ? 1 : 0}:${merged.stripped ? 1 : 0}:${merged.cutHand ? 1 : 0}:${merged.notiara ? 1 : 0}:${q(merged.crookedTiara || 0, 0)}`;
    list.push(actor(key, { draw: (p) => T.romanFront(p, outfit, merged) }, { x, y, z }, extra));
  };

  if (id === 'hook_grave') {
    const digPhase = Math.sin(f * 0.28);
    card('dig1', 'digger', -48.6, 0, -0.2, { seed: 11, expr: 'stubborn', L: 'shovel', R: 'shovel', tilt: digPhase * 8, facing: -0.3 });
    card('dig2', 'digger', -51.0, 0, -1.2, { seed: 12, expr: 'squint', L: 'hip', R: 'torch', facing: 0.3 });
  }
  if (id === 'hook_trial') {
    const slam = M.anticip(ramp(f, 114, 140));
    card('st', 'popeStephen', 0, 0.7, -7.2, { seed: 2, expr: 'angry', L: 'point', R: 'gavel', tilt: -6 + slam * 10, facing: 0 });
    for (const [i, bx] of [[-4.8, -3.5], [-4.8, 0.5], [4.8, -3.5], [4.8, 0.5]].entries()) {
      card(`b${i}`, 'bishop', bx[0], 0.2, bx[1], { seed: 20 + i, expr: 'squint', sit: true, facing: bx[0] < 0 ? 0.3 : -0.3 });
    }
  }
  if (id === 'rome_897') {
    const w1 = walk(f, 170, 1.3, 0.8), w2 = walk(f, 170, 1.1, 0.8);
    card('c1', 'civA', -10 + w1.dist, 0, 21, { seed: 31, expr: 'smile', step: w1.phase, facing: 0.4 });
    card('c2', 'civB', 10 - w2.dist, 0, 23, { seed: 32, expr: 'happy', step: w2.phase, facing: -0.4 });
    card('p1', 'priest', -3.2, 0.4, 17.5, { seed: 33, expr: 'neutral', L: 'cross', R: 'hang' });
    card('g1', 'guard', 3.4, 0.4, 17.5, { seed: 34, expr: 'stubborn', R: 'spear' });
  }
  if (id === 'formosus_dead') {
    const sh = Math.sin(ramp(f, 345, 395) * Math.PI);
    card('cr', 'corpsePlain', -50.2, 0.45, -35.2, { seed: 41, expr: 'dead', noBlink: true, L: 'cross', R: 'cross', tilt: 88 }, { blob: false });
    card('pr', 'priest', -48.3, 0, -33.0, { seed: 42, expr: 'dread', L: 'cheek', R: 'torch', tilt: -sh * 5, facing: -0.3 });
  }
  if (id === 'stephen_exhume') {
    const stamp = f >= 455 && f <= 463 ? -0.06 * Math.sin(ramp(f, 455, 463) * Math.PI) : 0;
    card('st', 'popeStephen', -50.1, 0, -2.1, { seed: 2, expr: 'angry', L: 'point', R: 'up', bob: stamp, tilt: -5 });
    card('dg', 'digger', -48.4, 0, 0.4, { seed: 11, expr: 'squint', L: 'shovel', R: 'shovel', facing: -0.3 });
  }
  if (id === 'not_burial') {
    const gasp = M.back(ramp(f, 548, 566));
    card('pr', 'priest', -52.1, 0, 0.2, { seed: 42, expr: 'shock', L: 'cheek', R: 'cheek', bob: gasp * 0.03, tilt: -gasp * 6 });
    card('dg', 'digger', -48.2, 0, -0.4, { seed: 11, expr: 'stubborn', L: 'hip', R: 'shovel', facing: -0.3 });
  }
  if (id === 'dress_corpse') {
    const f1 = ramp(f, 610, 650), f2 = ramp(f, 675, 705);
    card('cp', 'corpsePapal', -22.0, 0, -34.2, {
      seed: 41, expr: 'dead', noBlink: true, sit: f > 675,
      notiara: f < 642, crookedTiara: -12, tilt: f > 675 ? 4 + Math.sin(f * 0.08) * 2 : 0,
      L: 'slump', R: 'slump',
    });
    card('a1', 'attendant', -23.4 + f1 * 0.3, 0, -33.7, { seed: 51, expr: 'squint', L: 'up', R: 'hip', facing: 0.4 });
    card('a2', 'attendant', -20.6 - f2 * 0.25, 0, -33.6, { seed: 52, expr: 'dread', L: 'cheek', R: 'up', facing: -0.4 });
  }
  if (id === 'dragged_courtroom') {
    const u = M.easeOut(ramp(f, 733, 795)), z = lerp(11.2, 2.6, u);
    card('cp', 'corpsePapal', 0, 0.72, z + 0.15, { seed: 41, expr: 'dead', noBlink: true, sit: true, crookedTiara: -14, tilt: Math.sin(f * 0.4) * 5, L: 'slump', R: 'slump' }, { blob: false, s: 0.92 });
    card('g1', 'guard', -1.2, 0, z + 0.3, { seed: 61, expr: 'stubborn', step: (f * 0.08) % 1, L: 'hip', R: 'spear', facing: 0.2 });
    card('g2', 'guard', 1.2, 0, z + 0.3, { seed: 62, expr: 'stubborn', step: ((f * 0.08) + 0.5) % 1, L: 'hip', R: 'spear', facing: -0.2 });
  }
  if (id === 'questioning') {
    const lean = Math.sin(f * 0.14) * 8;
    card('st', 'popeStephen', 0, 0.7, -7.2, { seed: 2, expr: 'angry', L: 'point', R: 'gavel', tilt: lean });
    card('cp', 'corpsePapal', 0, 0.72, 2.75, { seed: 41, expr: 'dead', noBlink: true, sit: true, crookedTiara: -15, tilt: 5, L: 'slump', R: 'slump' }, { blob: false, s: 0.92 });
    card('sc', 'scribe', 3.2, 0, -2.0, { seed: 65, expr: 'shock', L: 'hip', R: 'hang', facing: -0.3 });
    for (const [i, bx] of [[-4.8, -3.5], [-4.8, 0.5], [4.8, 0.5]].entries()) {
      card(`b${i}`, 'bishop', bx[0], 0.2, bx[1], { seed: 20 + i, expr: 'squint', sit: true, facing: bx[0] < 0 ? 0.3 : -0.3 });
    }
  }
  if (id === 'deacon_defense') {
    const shiv = Math.sin(f * 0.85) * 2.5;
    card('cp', 'corpsePapal', 0, 0.72, 2.75, { seed: 41, expr: 'dead', noBlink: true, sit: true, crookedTiara: -15, tilt: 6, L: 'slump', R: 'slump' }, { blob: false, s: 0.92 });
    card('dc', 'deacon', 1.55, 0, 2.45, { seed: 68, expr: 'dread', L: 'cheek', R: 'wave', tilt: shiv, wv: f * 0.4, facing: -0.25 });
    card('st', 'popeStephen', 0, 0.7, -7.2, { seed: 2, expr: 'smug', L: 'hip', R: 'gavel' });
  }
  if (id === 'verdict_guilty') {
    const slam = f >= 1130 && f <= 1142 ? Math.sin(ramp(f, 1130, 1142) * Math.PI) * 14 : 0;
    card('st', 'popeStephen', 0, 0.7, -7.2, { seed: 2, expr: 'angry', L: 'point', R: 'gavel', tilt: -4 + slam });
    for (const [i, bx] of [[-4.8, -3.5], [4.8, -3.5]].entries()) {
      card(`b${i}`, 'bishop', bx[0], 0.2, bx[1], { seed: 20 + i, expr: 'shock', sit: true, facing: bx[0] < 0 ? 0.3 : -0.3 });
    }
  }
  if (id === 'punish_strip') {
    card('cp', 'corpsePapal', 0, 0.72, 2.75, {
      seed: 41, expr: 'dead', noBlink: true, sit: true,
      stripped: f >= 1192, notiara: f >= 1185, crookedTiara: -16,
      L: 'slump', R: 'slump',
    }, { blob: false, s: 0.92 });
    card('a1', 'attendant', -1.25, 0, 2.8, { seed: 51, expr: 'angry', L: 'up', R: 'hip', facing: 0.4 });
    card('a2', 'attendant', 1.25, 0, 2.8, { seed: 52, expr: 'squint', L: 'hip', R: 'up', facing: -0.4 });
  }
  if (id === 'punish_rings') {
    card('cp', 'corpsePlain', 0.55, 0.52, 2.2, { seed: 41, expr: 'dead', noBlink: true, sit: true, cutHand: f >= 1245, L: 'slump', R: 'bless', tilt: 8 }, { blob: false, s: 0.92 });
    card('gd', 'guard', -0.95, 0, 2.3, { seed: 61, expr: 'stubborn', L: 'hip', R: 'up', facing: 0.3 });
  }
  if (id === 'punish_tiber') {
    card('g1', 'guard', 46.8, 0.5, 0.8, { seed: 61, expr: 'stubborn', L: 'up', R: 'up', tilt: -8, facing: 0.3 });
    card('g2', 'guard', 49.2, 0.5, 0.8, { seed: 62, expr: 'stubborn', L: 'up', R: 'up', tilt: 8, facing: -0.3 });
  }
  if (id === 'twist_sting') {
    card('st', 'popeStephen', 0, 0.7, -7.2, { seed: 2, expr: 'shock', L: 'cheek', R: 'cheek', tilt: -6 });
  }
  if (id === 'twist_crowd') {
    const mob = [
      ['m1', 'civA', -3.6, 0, 19.5, 71, 'angry', 'torch', 'up'],
      ['m2', 'workA', -1.6, 0, 18.8, 72, 'angry', 'up', 'shovel'],
      ['m3', 'civC', 0.4, 0, 20.2, 73, 'angry', 'torch', 'point'],
      ['m4', 'civB', 2.4, 0, 19.2, 74, 'angry', 'up', 'wave'],
      ['m5', 'workB', 4.1, 0, 20.5, 75, 'angry', 'point', 'torch'],
    ];
    for (const [tg, out, mx, my, mz, sd, ex, lP, rP] of mob) {
      const hop = Math.abs(Math.sin(f * 0.25 + sd)) * 0.06;
      card(tg, out, mx, my, mz, { seed: sd, expr: ex, L: lP, R: rP, bob: hop, wv: f * 0.5, facing: mx < 0 ? 0.2 : -0.2 });
    }
  }
  if (id === 'twist_prison') {
    const slump = ramp(f, 1515, 1565);
    card('st', 'prisoner', 22.0, 0, -34.2, {
      seed: 2, expr: f > 1545 ? 'dead' : 'dread', noBlink: f > 1545,
      L: 'cuff', R: 'cuff', tilt: slump * 18, bob: -slump * 0.08,
    });
    card('gd', 'guard', 24.4, 0, -30.5, { seed: 61, expr: 'stubborn', R: 'spear', facing: -0.3 });
  }
  if (id === 'payoff') {
    card('c1', 'civA', 12, 0, 24, { seed: 81, expr: 'neutral', facing: 0.4 });
    card('c2', 'civB', -8, 0, 25, { seed: 82, expr: 'neutral', facing: 0.5 });
  }
  return list;
}

export function fxAt(f, T) {
  const S = shotAt(f), id = S.id;
  const list = [];
  const fx = (key, draw, x, y, z, s = 0.85, extra = {}) =>
    list.push({ key, x, y, z, s, blob: false, shadow: false, order: 12, ...extra, draw });

  if (id === 'hook_grave' && f >= 40 && f <= 95) {
    const k = q((f - 40) / 55, 1);
    fx(`dust:${k}`, (p) => T.fxDust(p, k), -50, 0.2, 0.2, 1.3);
  }
  if (id === 'stephen_exhume' && f >= 458 && f <= 486) {
    const k = q((f - 458) / 28, 1);
    fx(`sdust:${k}`, (p) => T.fxDust(p, k), -50.1, 0.05, -1.9, 1.0);
  }
  if (id === 'not_burial' && f >= 546) {
    fx('shock_b', (p) => T.fxBubble(p, '#d64545', '!'), -52.5, 2.15, 0.2, 0.55);
  }
  if (id === 'dress_corpse') {
    const t = q((f % 24) / 24, 1);
    fx(`flies:${t}`, (p) => T.fxFlies(p, t), -22.0, 1.45, -33.7, 0.95);
  }
  if (id === 'questioning') {
    const fl = q(((f - 796) % 30) / 30, 1);
    fx(`qflies:${fl}`, (p) => T.fxFlies(p, fl), 0, 1.05, 2.9, 0.85);
    if (f > 840) fx('qbub', (p) => T.fxBubble(p, '#9e1f26', '?'), 0.85, 1.45, -7.1, 0.55);
  }
  if (id === 'deacon_defense') {
    const dr = ((f - 961) % 36) / 36;
    fx(`sweat:${q(dr, 1)}`, (p) => T.fxSweat(p), 1.95, 1.65 - dr * 0.4, 2.5, 0.28);
  }
  if (id === 'verdict_guilty' && f >= 1133 && f <= 1158) {
    fx(`gav:${q(f, 0)}`, (p) => T.fxGavel(p, f), 0.35, 1.4, -6.9, 0.75);
  }
  if (id === 'punish_strip' && f >= 1192) {
    const u = q(ramp(f, 1192, 1225), 1);
    fx(`cloth:${u}`, (p) => T.fxTornCloth(p, u), -0.8 - u * 0.7, 1.3 - u * 0.8, 2.9, 0.55);
  }
  if (id === 'punish_tiber' && f >= 1344) {
    const k = q(ramp(f, 1344, 1376), 1);
    fx(`splash:${k}`, (p) => T.fxWaterSplash(p, k), 48.0, -4.4, 5.8, 1.85);
  }
  return list;
}
