import fs from 'fs';

const SR = 48000;
const DUR = 57.29;
const N = Math.floor(DUR * SR);
const MUSIC_END = 45.88; // "But here's the twist."

let seed = 897;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function randn() {
  return (rand() + rand() + rand() + rand() - 2) * 0.85;
}
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

function onePoleLP(buf, cutoff) {
  const dt = 1 / SR;
  const rc = 1 / (2 * Math.PI * cutoff);
  const a = dt / (rc + dt);
  const out = new Float32Array(buf.length);
  let y = 0;
  for (let i = 0; i < buf.length; i++) {
    y += a * (buf[i] - y);
    out[i] = y;
  }
  return out;
}

function onePoleHP(buf, cutoff) {
  const lp = onePoleLP(buf, cutoff);
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] - lp[i];
  return out;
}

function place(dest, src, t0, gain = 1.0) {
  const i0 = Math.floor(t0 * SR);
  const i1 = Math.min(dest.length, i0 + src.length);
  for (let i = Math.max(0, i0); i < i1; i++) {
    dest[i] += src[i - i0] * gain;
  }
}

function writeWav(file, samples) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
}

// ---------------- MUSIC BED ----------------
const music = new Float32Array(N);
const BPM = 94;
const beat = 60 / BPM;
const prog = [
  [50, [50, 53, 57]], // Dm
  [46, [46, 50, 53]], // Bb
  [48, [48, 52, 55]], // C
  [45, [45, 49, 52]], // A
];

function lutePluck(freq, dur = 0.42, bright = 0.55) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / (dur * 0.34));
    let s = 0;
    for (let k = 0; k < 5; k++) {
      s += Math.pow(bright, k) * Math.sin(2 * Math.PI * freq * (k + 1) * t) / (k + 1);
    }
    out[i] = s * env;
  }
  return out;
}

function brassPad(freqs, dur) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const a = Math.min(1, t / 0.1) * Math.max(0, Math.min(1, (dur - t) / 0.18));
    let s = 0;
    for (const f of freqs) {
      const ph = 2 * Math.PI * f * t + 0.004 * Math.sin(2 * Math.PI * 4.5 * t);
      for (let k = 0; k < 6; k++) s += Math.sin((k + 1) * ph) / Math.pow(k + 1, 1.35);
    }
    out[i] = (s / freqs.length) * a;
  }
  return onePoleLP(out, 1500);
}

function drumHit(kind) {
  if (kind === 'kick') {
    const n = Math.floor(0.36 * SR);
    const out = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 46 + 85 * Math.exp(-t * 28);
      ph += (2 * Math.PI * f) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t * 8.5);
    }
    return out;
  }
  const n = Math.floor(0.18 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = randn() * Math.exp(-t * 24) * 0.45 + Math.sin(2 * Math.PI * 170 * t) * Math.exp(-t * 18) * 0.4;
  }
  return onePoleHP(out, 280);
}

let bar = 0;
let tt = 0.0;
while (tt < MUSIC_END) {
  const [root, ch] = prog[bar % prog.length];
  place(music, brassPad(ch.map(midi), beat * 4 * 0.98), tt, 0.11);
  for (let b = 0; b < 4; b++) {
    const tb = tt + b * beat;
    if (tb >= MUSIC_END) break;
    place(music, drumHit(b % 2 === 0 ? 'kick' : 'snare'), tb, b % 2 === 0 ? 0.55 : 0.28);
    place(music, lutePluck(midi(root - 12), 0.45, 0.42), tb, 0.36);
    place(music, lutePluck(midi(ch[(b + bar) % 3] + 12), 0.24, 0.58), tb + beat * 0.5, 0.14);
  }
  if (bar % 2 === 1) {
    for (let k = 0; k < 3; k++) {
      const tm = tt + 2 * beat + k * beat * 0.5;
      if (tm < MUSIC_END) place(music, brassPad([midi(ch[k] + 12)], beat * 0.45), tm, 0.075);
    }
  }
  bar++;
  tt += beat * 4;
}

const iStop = Math.floor((MUSIC_END - 0.08) * SR);
for (let i = iStop; i < N; i++) {
  const k = 1 - (i - iStop) / Math.max(1, N - iStop);
  music[i] *= Math.pow(Math.max(0, k), 14);
}

// Low tension drone after twist sting
const dn = N - Math.floor(MUSIC_END * SR);
const drone = new Float32Array(dn);
for (let i = 0; i < dn; i++) {
  const t = i / SR;
  const fade = Math.min(1, t / 1.1) * Math.min(1, (DUR - MUSIC_END - t) / 0.4);
  drone[i] = (Math.sin(2 * Math.PI * 55 * t) + 0.48 * Math.sin(2 * Math.PI * 82.4 * t) + 0.25 * Math.sin(2 * Math.PI * 110.2 * t)) * fade;
}
place(music, onePoleLP(drone, 520), MUSIC_END, 0.09);

// ---------------- SOUND EFFECTS ----------------
const sfx = new Float32Array(N);
const F = (f) => f / 30;
function noise(d) {
  const n = Math.floor(d * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = randn();
  return out;
}
function thunk(f0 = 90, d = 0.32) {
  const n = Math.floor(d * SR);
  const out = new Float32Array(n);
  const nz = onePoleLP(noise(d), 1100);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = Math.sin(2 * Math.PI * f0 * t * (1 + 0.65 * Math.exp(-t * 36))) * Math.exp(-t * 13) + nz[i] * Math.exp(-t * 28) * 0.45;
  }
  return out;
}
function whoosh(d = 0.48) {
  const n = Math.floor(d * SR);
  const nz = onePoleLP(noise(d), 1600);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = nz[i] * Math.pow(Math.sin((Math.PI * t) / d), 2) * 0.65;
  }
  return out;
}
function scrape(d = 0.8) {
  const n = Math.floor(d * SR);
  const raw = noise(d);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    raw[i] *= (0.5 + 0.5 * Math.sin(2 * Math.PI * 14 * t)) * Math.sin((Math.PI * t) / d);
  }
  const f1 = onePoleHP(onePoleLP(raw, 4200), 900);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f1[i] = f1[i] * 0.55 + Math.sin(2 * Math.PI * 310 * t) * Math.exp(-t * 4) * 0.16;
  }
  return f1;
}
function bell(freq = 392, d = 2.0) {
  const n = Math.floor(d * SR);
  const out = new Float32Array(n);
  const partials = [[1, 1.0, 1.4], [2.0, 0.55, 2.2], [2.4, 0.35, 2.8], [3.0, 0.25, 3.6]];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const atk = Math.min(1, t / 0.006);
    let s = 0;
    for (const [m, amp, dec] of partials) s += amp * Math.sin(2 * Math.PI * freq * m * t) * Math.exp(-t * dec);
    out[i] = s * atk * 0.45;
  }
  return out;
}
function wind(d = 2.8) {
  const n = Math.floor(d * SR);
  const nz = onePoleHP(onePoleLP(noise(d), 950), 220);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    nz[i] *= Math.sin((Math.PI * t) / d) * (0.5 + 0.4 * Math.sin(2 * Math.PI * 0.5 * t)) * 0.45;
  }
  return nz;
}
function creak(d = 0.65, f0 = 135) {
  const n = Math.floor(d * SR);
  const out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const rate = f0 * (1 + 0.35 * Math.sin((2 * Math.PI * 1.4 * t) / d));
    ph += rate / SR;
    out[i] = ((ph % 1) < 0.09 ? 1 : 0) * Math.sin((Math.PI * t) / d);
  }
  return onePoleHP(onePoleLP(out, 2100), 220);
}
function fliesBuzz(d = 1.6) {
  const n = Math.floor(d * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f1 = 215 + 24 * Math.sin(2 * Math.PI * 3.1 * t);
    out[i] = Math.sin(2 * Math.PI * f1 * t) * 0.22 * Math.sin((Math.PI * t) / d);
  }
  return onePoleHP(onePoleLP(out, 1400), 180);
}
function gavelSlam() {
  const n = Math.floor(0.9 * SR);
  const out = new Float32Array(n);
  const th = thunk(78, 0.42);
  const nz = onePoleLP(noise(0.5), 2200);
  for (let i = 0; i < th.length; i++) out[i] += th[i] * 1.1;
  for (let i = 0; i < nz.length; i++) {
    const t = i / SR;
    out[i] += nz[i] * Math.exp(-t * 14) * 0.35;
  }
  return out;
}
function clothRip(d = 0.55) {
  const n = Math.floor(d * SR);
  const nz = onePoleHP(onePoleLP(noise(d), 4200), 1400);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    nz[i] *= Math.min(1, t / 0.02) * Math.exp(-t * 6) * 0.7;
  }
  return nz;
}
function snip() {
  const n = Math.floor(0.22 * SR);
  const out = new Float32Array(n);
  const nz = onePoleHP(noise(0.22), 2400);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = (nz[i] * 0.55 + Math.sin(2 * Math.PI * 2400 * t) * 0.35) * Math.exp(-t * 28);
  }
  return out;
}
function ringClink(f = 2650) {
  const n = Math.floor(0.6 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) + 0.5 * Math.sin(2 * Math.PI * f * 1.48 * t) * Math.exp(-t * 12)) * 0.42;
  }
  return out;
}
function splash(d = 1.15) {
  const n = Math.floor(d * SR);
  const nz1 = onePoleLP(noise(d), 3800);
  const nz2 = onePoleLP(noise(d), 380);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = nz1[i] * Math.exp(-t * 3.8) * Math.min(1, t / 0.015) * 0.55 + nz2[i] * Math.exp(-t * 6.5) * 0.95;
  }
  return out;
}
function stingHit() {
  const n = Math.floor(2.0 * SR);
  const out = new Float32Array(n);
  const br = brassPad([midi(45), midi(48), midi(51)], 1.35);
  const nz = onePoleLP(noise(1.8), 850);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = Math.sin(2 * Math.PI * 42 * t) * Math.exp(-t * 1.6) * 1.15;
    if (i < nz.length) out[i] += nz[i] * Math.exp(-t * 6.5) * 0.7;
    if (i < br.length) out[i] += br[i] * 1.8 * Math.exp(-t * 1.9);
  }
  return out;
}
function crowdRoar(d = 1.8) {
  const n = Math.floor(d * SR);
  const nz = onePoleHP(onePoleLP(noise(d), 1600), 260);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    nz[i] *= Math.sin((Math.PI * t) / d) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 4.5 * t)) * 0.65;
  }
  return nz;
}
function gateClang() {
  const n = Math.floor(1.3 * SR);
  const out = new Float32Array(n);
  const th = thunk(68, 0.45);
  for (let i = 0; i < th.length; i++) out[i] += th[i] * 0.9;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] += (Math.sin(2 * Math.PI * 410 * t) * Math.exp(-t * 5) + 0.5 * Math.sin(2 * Math.PI * 695 * t) * Math.exp(-t * 7)) * 0.45;
  }
  return out;
}
function waterFlow(d = 4.5) {
  const n = Math.floor(d * SR);
  const nz = onePoleLP(noise(d), 950);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    nz[i] *= Math.min(1, t / 0.5) * Math.min(1, (d - t) / 0.5) * 0.25;
  }
  return nz;
}

// Cue table timed cleanly to 1719-frame cut
place(sfx, thunk(95, 0.24), F(14), 0.75);
place(sfx, scrape(0.95), F(40), 0.85);
place(sfx, whoosh(0.45), F(109), 0.75);
place(sfx, gavelSlam(), F(137), 0.95);
place(sfx, bell(392, 2.2), F(176), 0.75);
place(sfx, bell(494, 2.2), F(210), 0.65);
place(sfx, wind(3.0), F(305), 0.65);
place(sfx, thunk(82, 0.35), F(458), 0.95);
place(sfx, creak(0.85, 128), F(520), 0.8);
place(sfx, fliesBuzz(1.8), F(600), 0.45);
place(sfx, thunk(88, 0.28), F(690), 0.8);
place(sfx, scrape(0.95), F(735), 0.75);
place(sfx, thunk(110, 0.24), F(825), 0.6);
place(sfx, gavelSlam(), F(1134), 1.1);
place(sfx, clothRip(0.6), F(1192), 0.8);
place(sfx, ringClink(2200), F(1208), 0.7);
place(sfx, snip(), F(1242), 0.75);
place(sfx, ringClink(2640), F(1254), 0.8);
place(sfx, ringClink(2960), F(1265), 0.8);
place(sfx, ringClink(3280), F(1276), 0.8);
place(sfx, whoosh(0.5), F(1312), 0.7);
place(sfx, splash(1.2), F(1344), 0.95);
place(sfx, stingHit(), 45.88, 1.0);
place(sfx, crowdRoar(1.7), F(1422), 0.75);
place(sfx, gateClang(), F(1505), 0.95);
place(sfx, whoosh(0.35), F(1552), 0.45);
place(sfx, waterFlow(4.6), F(1572), 0.7);
place(sfx, bell(330, 2.6), F(1610), 0.72);
place(sfx, bell(294, 2.8), F(1655), 0.68);

writeWav('short/music.wav', music);
writeWav('short/sfx.wav', sfx);
console.log('Synthesized short/music.wav and short/sfx.wav cleanly.');
