// Canvas2D painted textures for The Cadaver Synod (897 AD Rome). All deterministic.
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

export function planks(seed = 1) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 8, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = 44 + r() * 10, H = 28 + r() * 6;
    g.fillStyle = hsl(H, 38, L); g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 14; k++) { g.strokeStyle = hsl(H - 4, 38, L - 10 - r() * 8, 0.5); g.lineWidth = 1 + r() * 2; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, 170, x + r() * 6 - 3, 340, x + r() * 4 - 2, 512); g.stroke(); }
    const cut = r() * 512; g.fillStyle = 'rgba(35,20,12,.9)'; g.fillRect(i * w, cut, w, 4);
    for (const y of [cut - 18, cut + 18]) { g.fillStyle = '#241f1b'; g.beginPath(); g.arc(i * w + w * 0.3, y, 2.6, 0, 7); g.arc(i * w + w * 0.7, y, 2.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(26,16,9,.95)'; g.fillRect(i * w, 0, 3, 512);
  }
  return c;
}

export function beam(seed = 2, base = [28, 38, 36]) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 40; k++) { g.strokeStyle = hsl(base[0] - 3, base[1], base[2] - 8 - r() * 10, .45); g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + r() * 10 - 5, 512); g.stroke(); }
  return c;
}

export function stone(seed = 4, hue = 36, sat = 14, lig = 64, bw = 128, bh = 64) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#473f36'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 512 / bh; row++) for (let col = -1; col < 512 / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh, L = lig - 6 + r() * 12;
    g.fillStyle = hsl(hue + r() * 8 - 4, sat, L); g.beginPath(); g.roundRect(x + 3, y + 3, bw - 6, bh - 6, 6); g.fill();
    g.fillStyle = hsl(hue, sat, L + 7, .55); g.fillRect(x + 6, y + 5, bw - 14, 5);
    g.fillStyle = hsl(hue, sat, L - 12, .5); g.fillRect(x + 6, y + bh - 10, bw - 12, 5);
    for (let k = 0; k < 5; k++) { g.fillStyle = hsl(hue, sat, L - 8 - r() * 8, .55); g.beginPath(); g.ellipse(x + r() * bw, y + r() * bh, 2 + r() * 5, 1 + r() * 3, 0, 0, 7); g.fill(); }
  }
  return c;
}

export function mossy(c0, seed = 5, amt = 1) {
  const [c, g] = cv(c0.width, c0.height), r = rng(seed); g.drawImage(c0, 0, 0);
  for (let i = 0; i < 420 * amt; i++) { const y = c.height * (0.4 + 0.6 * Math.pow(r(), 0.5)); g.fillStyle = hsl(92 + r() * 28, 40, 26 + r() * 14, .82); g.beginPath(); g.ellipse(r() * c.width, y, 4 + r() * 10, 3 + r() * 6, 0, 0, 7); g.fill(); }
  for (let s = 0; s < 6 * amt; s++) {
    let x = r() * c.width, y = c.height;
    for (let k = 0; k < 34; k++) { x += (r() - 0.5) * 18; y -= 8 + r() * 6; g.fillStyle = hsl(100 + r() * 20, 45, 30 + r() * 14); g.beginPath(); g.ellipse(x, y, 7, 5, r() * 3, 0, 7); g.fill(); g.strokeStyle = '#1d2b14'; g.lineWidth = 1.5; g.stroke(); }
  }
  return c;
}

export function grass(seed = 6) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#629144'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 80; i++) { g.fillStyle = hsl(86 + r() * 20, 40, 35 + r() * 14, .5); g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1100; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = hsl(82 + r() * 28, 45, 28 + r() * 22, .85); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 5 - r() * 7); g.stroke(); }
  return c;
}

export function dirt(seed = 7, dark = false) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = dark ? '#58422f' : '#9b7d57'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 280; i++) { g.fillStyle = hsl(28 + r() * 10, 26, (dark ? 18 : 38) + r() * 20, .65); g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 8, r() * 3, 0, 7); g.fill(); }
  return c;
}

export function plaster(seed = 8, hue = 38) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 38, 84); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = hsl(hue, 30, 74 + r() * 8, .5); g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill(); }
  g.fillStyle = hsl(hue, 20, 58, .5); g.fillRect(0, 236, 256, 20);
  return c;
}

export function roof(seed = 9) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#7b2e1c'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32; g.fillStyle = hsl(12 + r() * 8, 58, 42 + r() * 10);
    g.beginPath(); g.ellipse(x + 16, y + 16, 14, 17, 0, 0, Math.PI); g.lineTo(x + 2, y); g.fill();
    g.fillStyle = 'rgba(255,220,180,.25)'; g.fillRect(x + 6, y + 2, 5, 22);
  }
  return c;
}

export function marble(seed = 10) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = '#efe7d6'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(160,140,110,.22)'; g.fillRect(i * 32 + 2, 0, 6, 512); }
  for (let k = 0; k < 10; k++) { g.strokeStyle = 'rgba(150,140,130,.35)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * 256, y = 0; g.moveTo(x, y); while (y < 512) { x += r() * 30 - 15; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  return c;
}

export function marbleCheck(seed = 11) {
  const [c, g] = cv(512, 512), r = rng(seed);
  const sz = 128;
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const light = (row + col) % 2 === 0;
    g.fillStyle = light ? '#dfd4bf' : '#4a3d38';
    g.fillRect(col * sz, row * sz, sz, sz);
    g.strokeStyle = 'rgba(25,20,18,.55)'; g.lineWidth = 4; g.strokeRect(col * sz + 2, row * sz + 2, sz - 4, sz - 4);
    for (let k = 0; k < 3; k++) {
      g.strokeStyle = light ? 'rgba(150,130,105,.25)' : 'rgba(110,95,88,.25)';
      g.lineWidth = 2; g.beginPath(); g.moveTo(col * sz + r() * sz, row * sz); g.lineTo(col * sz + r() * sz, (row + 1) * sz); g.stroke();
    }
  }
  return c;
}

export function courtWall(seed = 15) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#8b7964'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#5c3c2e'; g.fillRect(0, 356, 512, 156);
  g.fillStyle = '#c8aa66'; g.fillRect(0, 344, 512, 14);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = '#776654'; g.fillRect(i * 128 + 14, 48, 100, 260);
    g.strokeStyle = '#483b30'; g.lineWidth = 5; g.strokeRect(i * 128 + 14, 48, 100, 260);
    g.strokeStyle = '#c8aa66'; g.lineWidth = 3; g.strokeRect(i * 128 + 24, 58, 80, 240);
  }
  for (let k = 0; k < 50; k++) { g.fillStyle = 'rgba(40,30,22,.18)'; g.beginPath(); g.ellipse(r() * 512, r() * 340, 8 + r() * 18, 5 + r() * 10, 0, 0, 7); g.fill(); }
  return c;
}

export function papalBanner() {
  const [c, g] = cv(256, 512);
  g.fillStyle = '#9e1e26'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#6f141b'; for (let i = 0; i < 4; i++) g.fillRect(24 + i * 60, 0, 14, 512);
  g.strokeStyle = '#e5be58'; g.lineWidth = 10; g.strokeRect(14, 14, 228, 484);
  g.strokeStyle = '#e5be58'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(74, 286); g.lineTo(182, 154); g.moveTo(182, 286); g.lineTo(74, 154); g.stroke();
  for (const [x, fill] of [[74, '#f3d479'], [182, '#d3dadf']]) {
    g.fillStyle = fill; g.beginPath(); g.arc(x, 286, 22, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2d1c12'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#9e1e26'; g.beginPath(); g.arc(x, 286, 9, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#e5be58'; g.fillRect(156, 142, 34, 14); g.fillRect(66, 142, 34, 14);
  for (let i = 0; i < 8; i++) {
    g.beginPath(); g.moveTo(i * 32, 512); g.lineTo(i * 32 + 16, 466); g.lineTo(i * 32 + 32, 512);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over';
  }
  return c;
}

export function tombSlab() {
  const [c, g] = cv(1024, 384);
  g.fillStyle = '#9b968a'; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = '#534f47'; g.lineWidth = 14; g.strokeRect(18, 18, 988, 348);
  g.strokeStyle = '#cfc9ba'; g.lineWidth = 4; g.strokeRect(32, 32, 960, 320);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 112px Georgia, serif';
  g.fillStyle = '#dcd5c6'; g.fillText('FORMOSUS', 515, 144);
  g.fillStyle = '#26211d'; g.fillText('FORMOSUS', 512, 140);
  g.font = 'bold 54px Georgia, serif';
  g.fillStyle = '#dcd5c6'; g.fillText('PAPA  •  ROMA', 514, 250);
  g.fillStyle = '#383029'; g.fillText('PAPA  •  ROMA', 512, 247);
  return c;
}

export function romePlaque() {
  const [c, g] = cv(1024, 192);
  g.fillStyle = '#e6decb'; g.fillRect(0, 0, 1024, 192);
  g.strokeStyle = '#6f5c43'; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 172);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 70px Georgia, serif';
  g.fillStyle = '#2d231b'; g.fillText('ROMA  •  DCCCLXXXVII', 512, 98);
  return c;
}

export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}
