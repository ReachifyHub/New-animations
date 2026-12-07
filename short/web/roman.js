FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.dead = { eye: ["squeeze", "squeeze"], brow: [2, -2], mouth: "dash" };
FACE.smug = { eye: ["lid", "lid"], brow: [-2, 4], mouth: "smirk" };
FACE.dread = { eye: ["shock", "shock"], brow: [-5, 4], mouth: "wave" };
FACE.angry = { eye: ["slit", "slit"], brow: [6, -5], mouth: "teeth" };
FACE.happy = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };

const STEEL = "#aeb6bf", BRASS = "#d9a845", GOLD = "#f0c24b", LEATHER = "#7a4a2a", CRIMSON = "#9e1f26", IVORY = "#f3ecda";

export const OUTFITS = {
  popeStephen: { tunic: IVORY, robe: CRIMSON, cape: "#801820", stole: GOLD, skin: "#f4c8a2", papalTiara: true, beard: "#4a3225", brows: "#3d281e", stout: false },
  corpsePlain: { tunic: "#b8b09d", skin: "#8ea082", corpse: true, sunken: true, shroud: "#cbc3b0", hair: "#9ba096", beard: "#9aa092", brows: "#6f7769" },
  corpsePapal: { tunic: IVORY, robe: CRIMSON, cape: "#841c24", stole: GOLD, skin: "#8ea082", corpse: true, sunken: true, papalTiara: true, beard: "#9aa092", brows: "#6f7769" },
  bishop: { tunic: "#f0e8d4", robe: "#6b3074", cape: "#56225f", stole: GOLD, skin: "#f2c6a0", mitre: true, beard: "#c9c4ba", stout: true },
  deacon: { tunic: "#ece4d0", dalmatic: "#7c303a", stole: "#d9b04a", skin: "#f5cfa8", tonsure: "#5c3b28" },
  priest: { tunic: "#332c28", cloak: "#27211e", skin: "#efc49e", tonsure: "#694b36" },
  digger: { tunic: "#6d5239", skin: "#dfb088", cap: "#4b3828", apron: "#8f7556", shovel: true },
  attendant: { tunic: "#7e252c", skin: "#f2c6a0", tonsure: "#422b1e" },
  guard: { tunic: "#a22b29", cape: "#781d22", skin: "#eebc92", helmet: true, armor: true, spear: true },
  scribe: { tunic: "#3c4c63", skin: "#f4cca6", cap: "#2b3546", scroll: true },
  prisoner: { tunic: "#9e9482", skin: "#e6b892", stubble: true, hair: "#4a3225", beard: "#4a3225", chains: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

const drawTiara = (p, H, cx, hc, light, ow, u, crooked = 0) => {
  p.g.save();
  if (crooked) {
    const [rx_, ry_] = p.P(cx, hc - H.b * 0.45);
    p.g.translate(rx_, ry_); p.g.rotate(rad(crooked)); p.g.translate(-rx_, -ry_);
  }
  const baseY = hc - H.b * 0.48, topY = hc - H.b * 1.98;
  const tp = [
    [cx - H.a * 0.72, baseY],
    [cx - H.a * 0.56, hc - H.b * 1.38],
    [cx - H.a * 0.25, hc - H.b * 1.82],
    [cx, topY],
    [cx + H.a * 0.25, hc - H.b * 1.82],
    [cx + H.a * 0.56, hc - H.b * 1.38],
    [cx + H.a * 0.72, baseY],
  ];
  p.gradFill(tp, IVORY, "#cfc4ac", light);
  p.poly(tp, null, ow * 0.9);
  for (let k = 0; k < 3; k++) {
    const y = baseY - k * 0.44 * H.b, hw = H.a * (0.76 - k * 0.14);
    p.band([[cx - hw, y], [cx + hw, y]], GOLD, 6.2 * u, 1.8 * u, "round");
    for (const dx of [-0.55, 0, 0.55]) p.dot(cx + dx * hw, y, 2.5 * u, k === 1 ? CRIMSON : "#2f7a9e");
  }
  p.stroke([[cx, topY], [cx, topY - 12 * u]], 2.8 * u, GOLD);
  p.stroke([[cx - 7 * u, topY - 7 * u], [cx + 7 * u, topY - 7 * u]], 2.8 * u, GOLD);
  p.g.restore();
};

const drawMitre = (p, H, cx, hc, light, ow, u) => {
  const baseY = hc - H.b * 0.48, peakY = hc - H.b * 1.88;
  const mp = [
    [cx - H.a * 0.76, baseY],
    [cx - H.a * 0.65, hc - H.b * 1.32],
    [cx, peakY],
    [cx + H.a * 0.65, hc - H.b * 1.32],
    [cx + H.a * 0.76, baseY],
  ];
  p.gradFill(mp, "#f2ead7", "#cfc5b0", light);
  p.poly(mp, null, ow * 0.9);
  p.band([[cx - H.a * 0.78, baseY], [cx + H.a * 0.78, baseY]], GOLD, 6 * u, 1.8 * u, "round");
  p.stroke([[cx, baseY - 2 * u], [cx, peakY + 4 * u]], 3.2 * u, GOLD);
};

const drawTonsure = (p, H, cx, hc, col, ow, u) => {
  const lp = ellPts(cx - H.a * 0.85, hc - H.b * 0.25, H.a * 0.28, H.b * 0.44, 90, 270, 0, 18);
  const rp = ellPts(cx + H.a * 0.85, hc - H.b * 0.25, H.a * 0.28, H.b * 0.44, -90, 90, 0, 18);
  p.poly(lp, col, ow * 0.65); p.poly(rp, col, ow * 0.65);
  p.band([[cx - H.a * 0.95, hc - H.b * 0.46], [cx + H.a * 0.95, hc - H.b * 0.46]], col, 4.5 * u, 1.4 * u, "round");
};

const drawGuardHelm = (p, H, cx, hc, light, ow, u) => {
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.68, 180, 360, 0, 36);
  p.shadedFill(bp, STEEL, "#6d7580", light, H.a, 0.4);
  p.poly(bp, null, ow * 0.9);
  p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], BRASS, 6.5 * u, 1.8 * u, "round");
  p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY + 12 * u, 2 * u), BRASS, 1.6 * u);
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.06 * H.a, y0 = bandY, y1 = hc + H.b * 0.44;
    p.poly([[x0, y0], [x1, y0], [x1 - s * 3 * u, y1], [x0 + s * 3 * u, y1]], "#8d96a2", ow * 0.75);
  }
};

export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang",
    R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0, bob = 0,
    nohelmet = false, notiara = false, crookedTiara = 0, light = rad(-120),
    step = 0, sit = false, cutHand = false, stripped = false,
  } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = sit ? 0.98 : 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const tunicCol = stripped ? "#b8b09d" : O.tunic;
  const capeCol = stripped ? null : O.cape;
  const robeCol = stripped ? null : O.robe;
  const stoleCol = stripped ? null : O.stole;
  const legCol = mix(tunicCol, INK, 0.58), armCol = mix(tunicCol, INK, 0.48);
  p.rot = null;

  if (capeCol) {
    const cp = [[cx - 0.5 * W, chin + 0.08 * HH], [cx + 0.5 * W, chin + 0.08 * HH], [cx + 0.64 * W, sole - 0.35 * HH], [cx + 0.2 * W, sole - 0.25 * HH], [cx - 0.2 * W, sole - 0.28 * HH], [cx - 0.64 * W, sole - 0.35 * HH]];
    p.gradFill(cp, capeCol, mul(capeCol, [0.58, 0.58, 0.68]), light); p.inkRing(cp, ow * 0.8, thick);
  }

  const dress = !!(O.dress || robeCol || O.dalmatic);
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 28 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * (sit ? 28 : 22) * u, fy = sole - 4 * u - up;
    if (sit) {
      p.stroke([[hx, hipY], [hx + side * 14 * u, hipY + 12 * u], [fx, fy]], 6.0 * u, legCol);
    } else {
      p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.6 * u, legCol);
    }
    const shoeCol = O.corpse ? "#635140" : (O.helmet ? LEATHER : "#4f3222");
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, shoeCol);
  }

  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.12 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "shovel": return { pts: [s, [X(14), s[1] + 0.28 * HH], [X(22), s[1] + 0.15 * HH]], front: true, shovel: true };
      case "gavel": return { pts: [s, [X(14), s[1] - 0.24 * HH], [X(24), s[1] - 0.65 * HH]], front: false, gavel: true };
      case "torch": return { pts: [s, [X(18), s[1] - 0.22 * HH], [X(26), s[1] - 0.56 * HH]], front: false, torch: true };
      case "bless": return { pts: [s, [X(18), s[1] + 0.1 * HH], [X(38), s[1] - 0.18 * HH]], front: false, hand: true };
      case "slump": return { pts: [s, [X(6), s[1] + 0.48 * HH], [X(8), torsoBot + 0.1 * HH]], front: true };
      case "cuff": return { pts: [s, [tcx + side * 0.3 * T.a, torsoBot - 0.12 * HH], [tcx + side * 0.1 * T.a, torsoBot - 0.15 * HH]], front: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a, side) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.4 * u, O.corpse ? "#889a7c" : skin);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.hand && !cutHand) {
      for (const f of [-3.5, 0, 3.5]) p.stroke([[hx, hy], [hx + f * u * 0.7, hy - 10 * u]], 2.1 * u, O.corpse ? "#889a7c" : skin);
    } else if (a.hand && cutHand) {
      p.stroke([[hx - 5 * u, hy - 4 * u], [hx + 5 * u, hy - 4 * u]], 2.4 * u, "#6e2b2b");
    }
    if (a.gavel) {
      p.stroke([[hx, hy], [hx + 4 * u, hy - 36 * u]], 3.6 * u, LEATHER);
      p.poly(rrect(hx - 10 * u, hy - 46 * u, hx + 18 * u, hy - 32 * u, 3 * u), "#5c341d", 2 * u);
    }
    if (a.torch) {
      p.stroke([[hx, hy], [hx + 4 * u, hy - 38 * u]], 4 * u, LEATHER);
      p.ell(hx + 5 * u, hy - 52 * u, 11 * u, 18 * u, "#ff8b28", 2 * u);
      p.ell(hx + 5 * u, hy - 49 * u, 6 * u, 11 * u, "#ffe066", 0);
    }
    if (a.shovel && side > 0) {
      p.stroke([[hx - 4 * u, hy - 22 * u], [hx + 18 * u, sole - 24 * u]], 4.2 * u, LEATHER);
      p.poly([[hx + 10 * u, sole - 28 * u], [hx + 30 * u, sole - 26 * u], [hx + 22 * u, sole + 4 * u], [hx + 12 * u, sole + 2 * u]], STEEL, 2.2 * u);
    }
  };

  if (O.spear && R === "spear") {
    const [hx] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], "#8a5a34", 4.2 * u, 1.4 * u, "round");
    p.poly([[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]], "#c9cfd6", 2 * u);
  }
  for (let i = 0; i < 2; i++) if (!arms[i].front) drawArm(arms[i], i === 0 ? -1 : 1);

  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.25 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.34, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.25 * HH - D.b, D);
    const dc = O.dress || O.dalmatic || robeCol || tunicCol;
    p.gradFill(dp, dc, mul(dc, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  } else {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, tunicCol, mul(tunicCol, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
  }

  p.gradFill(tp, tunicCol, mul(tunicCol, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], i % 2 ? "#a7b0ba" : "#bcc4cc", 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
    } else if (robeCol) {
      p.poly([[tcx - 1.2 * T.a, chin - 0.15 * HH], [tcx + 1.2 * T.a, chin - 0.15 * HH], [tcx + 0.9 * T.a, torsoBot - 0.2 * HH], [tcx - 0.9 * T.a, torsoBot - 0.2 * HH]], robeCol, 1.8 * u);
      if (stoleCol) {
        p.band([[tcx - 0.22 * T.a, chin], [tcx - 0.22 * T.a, torsoBot + 0.2 * HH]], stoleCol, 7 * u, 1.4 * u);
        p.band([[tcx + 0.22 * T.a, chin], [tcx + 0.22 * T.a, torsoBot + 0.2 * HH]], stoleCol, 7 * u, 1.4 * u);
      }
    } else if (O.apron) {
      p.poly([[tcx - 0.6 * T.a, torsoBot - 0.25 * HH], [tcx + 0.6 * T.a, torsoBot - 0.25 * HH], [tcx + 0.65 * T.a, torsoBot + 0.25 * HH], [tcx - 0.65 * T.a, torsoBot + 0.25 * HH]], O.apron, 1.6 * u);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.corpse ? "#736b5d" : "#d8b463", 0.05 * HH, 1.2 * u);
    }
    if (O.scroll) p.poly([[tcx + 0.25 * T.a, torsoBot - 0.35 * HH], [tcx + 0.72 * T.a, torsoBot - 0.22 * HH], [tcx + 0.65 * T.a, torsoBot - 0.05 * HH], [tcx + 0.18 * T.a, torsoBot - 0.18 * HH]], "#f3e7c8", 2 * u);
  });
  p.inkRing(tp, ow, thick);
  for (let i = 0; i < 2; i++) if (arms[i].front) drawArm(arms[i], i === 0 ? -1 : 1);
  if (O.chains) {
    p.stroke([[tcx - 0.32 * T.a, torsoBot - 0.14 * HH], [tcx, torsoBot - 0.04 * HH], [tcx + 0.32 * T.a, torsoBot - 0.14 * HH]], 4.2 * u, "#3c424a");
  }

  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  if (O.hair && !O.helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (O.sunken) {
    for (const s of [-1, 1]) {
      p.ell(cx + s * 16 * u, hc + 10 * u, 9 * u, 5 * u, "#5e6f56", 0);
      p.ell(cx + s * 14 * u, hc - 8 * u, 9 * u, 7 * u, "#66775d", 0);
    }
  }
  if (O.tonsure) drawTonsure(p, H, cx, hc, O.tonsure, ow, u);
  if (O.helmet && !nohelmet) drawGuardHelm(p, H, cx, hc, light, ow, u);
  else if (O.papalTiara && !notiara) drawTiara(p, H, cx, hc, light, ow, u, crookedTiara);
  else if (O.mitre) drawMitre(p, H, cx, hc, light, ow, u);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: tunicCol }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: tunicCol }, hp, H, cx, hc, light, seed, facing, false);

  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.72 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.82, 0.82, 0.88]), light, 0.6 * H.a, 0.3);
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, !!O.helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 4.5 * u, O.brows, 1.8 * u);
  p.rot = null;
};

export const fxFlies = (p, t) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + i * 1.57;
    const x = 300 + Math.cos(a) * (105 + i * 26), y = 440 + Math.sin(a * 1.6) * 70 + (i % 2 ? 32 : -22);
    p.stroke([[x - 44, y + 18], [x - 22, y + 4], [x - 6, y + 10], [x, y]], 3.5, "#3b352f");
    p.ell(x, y, 16, 11, "#1e221b", 3.5);
    p.ell(x - 7, y - 12, 13, 6, "#d9ece4", 2, 0, 360, -25);
    p.ell(x + 6, y - 11, 11, 5, "#d9ece4", 2, 0, 360, 25);
  }
};
export const fxGavel = (p, f) => {
  const g = p.g; g.save();
  const s = 1 + 0.25 * Math.sin(f * 0.5);
  g.translate(300, 480); g.scale(s, s); g.translate(-300, -480);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    p.stroke([[300 + Math.cos(a) * 60, 480 + Math.sin(a) * 60], [300 + Math.cos(a) * 180, 480 + Math.sin(a) * 180]], 12, "#ffd95a");
  }
  g.restore();
};
export const fxBubble = (p, col = "#d64545", sym = "!") => {
  p.ell(300, 450, 120, 110, "#fff8eb", 12);
  p.poly([[260, 540], [220, 620], [310, 550]], "#fff8eb", 12);
  const g = p.g; g.font = "900 130px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = col; g.fillText(sym, 300, 455);
};
export const fxSweat = (p) => p.poly([[300, 350], [348, 520], [300, 575], [252, 520]], "#8fd4ff", 10);
export const fxDust = (p, k, col = "#d7c9b0") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 115 + 55 * k, 95 + 45 * k, col, 12); }
  p.ell(300, 520, 165 + 100 * k, 135 + 75 * k, col, 0);
  g.restore();
};
export const fxWaterSplash = (p, k) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * 0.85);
  const arc = Math.sin(Math.min(1, k * 1.15) * Math.PI);
  const base = 700;
  p.ell(300, base + 20, 160 + k * 90, 24 + k * 10, "#eff9ff", 8);
  const cols = [[-130, 170, 24], [-68, 290, 30], [0, 360, 36], [68, 285, 30], [130, 165, 24]];
  for (const [dx, h, w] of cols) {
    const x = 300 + dx * (0.75 + k * 0.65), top = base - arc * h;
    p.poly([[x - w * 0.7, base], [x - w * 0.25, top + 20], [x, top], [x + w * 0.25, top + 20], [x + w * 0.7, base]], "#d5eefb", 7);
    p.dot(x * 1.0, top - 16 - k * 25, w * 0.55, "#ffffff", 5);
  }
  for (let i = 0; i < 6; i++) {
    const a = -0.35 + i * 0.14;
    const x = 300 + Math.sin(a) * (150 + k * 180), y = base - arc * (210 + (i % 3) * 85) + k * k * 95;
    p.dot(x, y, 12 + (i % 2) * 5, "#ffffff", 4);
  }
  g.restore();
};
export const fxTornCloth = (p, k) => {
  p.poly([[200, 360], [380, 390], [350, 540], [230, 510]], "#9e1f26", 12);
  p.stroke([[250, 420], [340, 450]], 8, "#f0c24b");
};
export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
