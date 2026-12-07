import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => {
  const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const slabTex = P.tex(P.tombSlab()); slabTex.wrapS = slabTex.wrapT = THREE.ClampToEdgeWrapping;
const plaqueTex = P.tex(P.romePlaque()); plaqueTex.wrapS = plaqueTex.wrapT = THREE.ClampToEdgeWrapping;

const M = {
  plank: texM(P.planks(1), 1, 2),
  beam: texM(P.beam(2), 1, 2),
  beamDark: texM(P.beam(3, [24, 30, 26]), 1, 2),
  stone: texM(P.stone(4), 1, 1),
  stoneMoss: texM(P.mossy(P.stone(4), 5, 1.1), 1, 1),
  stoneDark: texM(P.stone(19, 28, 12, 34, 128, 64), 1, 1),
  grass: texM(P.grass(6), 36, 36),
  dirt: texM(P.dirt(7), 4, 4),
  graveDirt: texM(P.dirt(22, true), 2, 2),
  plaster: texM(P.plaster(8), 1, 1),
  plaster2: texM(P.plaster(18, 28), 1, 1),
  courtWall: texM(P.courtWall(15), 2, 1),
  courtFloor: texM(P.marbleCheck(11), 5, 4),
  roof: texM(P.roof(9), 2, 2),
  marble: texM(P.marble(10), 1, 1),
  marbleTop: toon({ color: '#ece2cf' }),
  slab: toon({ map: slabTex }),
  plaque: toon({ map: plaqueTex }),
  trunk: toon({ color: '#6a4a32' }),
  cypress: toon({ color: '#375c31' }),
  pine: toon({ color: '#568039' }),
  bush: toon({ color: '#5c853b' }),
  hill: toon({ color: '#6e9647' }),
  hillFar: toon({ color: '#789c58' }),
  mount: toon({ color: '#879cb0' }),
  snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#34363c' }),
  bronze: toon({ color: '#b58d46' }),
  gold: toon({ color: '#e5b94c' }),
  wood: toon({ color: '#724c2e' }),
  woodRich: toon({ color: '#5c3120' }),
  door: toon({ color: '#52321e' }),
  window: toon({ color: '#272030' }),
  crimson: toon({ color: '#9e1f26' }),
  velvet: toon({ color: '#7c1822' }),
  clothWhite: toon({ color: '#ded7c8' }),
  pit: new THREE.MeshBasicMaterial({ color: '#140e0b' }),
  flame: new THREE.MeshBasicMaterial({ color: '#ffae38' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.papalBanner()), alphaTest: 0.5, side: THREE.DoubleSide });

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.recv ?? true;
  parent.add(m);
  return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t);
  }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 24, 12), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(max(h, 1e-4), .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s, 1e-4), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(512, 512); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 1.5;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world (DECK = 0 across Rome terrain) ----------
const world = new THREE.Group(); scene.add(world);
const DECK = 0;

// Ground meadow + Tiber river channel carved at x = [35..61]
add(box(640, 2, 1400), M.grass, -285, -1.01, 0, world, { cast: false });
add(box(640, 2, 1400), M.grass, 381, -1.01, 0, world, { cast: false });
const bankL = add(tbox(6, 5.5, 1400, 4), M.dirt, 35.5, -2.7, 0, world, { cast: false }); bankL.rotation.z = -0.35;
const bankR = add(tbox(6, 5.5, 1400, 4), M.dirt, 60.5, -2.7, 0, world, { cast: false }); bankR.rotation.z = 0.35;

// Flowing Tiber River at y = -4.2
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#275b75') }, shal: { value: new THREE.Color('#4c8ea3') }, glint: { value: new THREE.Color('#e9f6ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.38,.14) + vec2(0., -t*.38);
      float n = noise(p) * .6 + noise(p*2.4 + 7.) * .4; float edge = smoothstep(7., 13., abs(vW.x - 48.));
      vec3 c = mix(deep, shal, .32 + .42*n + .38*edge);
      float streak = smoothstep(.70, .77, noise(vW.xz*vec2(.9,.1) + vec2(0., -t*.8))) * (1.-edge*.5);
      c = mix(c, glint, streak*.75);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(34, 1400), waterMat);
water.rotation.x = -Math.PI / 2; water.position.set(48, -4.2, 0);
water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);

// ============================================================================
// ZONE A: MOONLIT ROMAN CEMETERY (center at x = -50, z = 0)
// ============================================================================
const cem = new THREE.Group(); cem.position.set(-50, 0, 0); world.add(cem);
add(tbox(14, 0.06, 12, 3), M.dirt, 0, 0.01, 0, cem, { cast: false });
add(box(2.4, 0.08, 1.3), M.pit, 0, 0.03, 0, cem, { cast: false });
add(tbox(2.7, 0.25, 0.55, 1.2), M.graveDirt, 0, 0.12, -1.05, cem);
add(tbox(2.5, 0.28, 0.65, 1.2), M.graveDirt, 0.3, 0.14, 1.05, cem);
for (const sz of [-0.7, 0.7]) add(tbox(2.6, 0.16, 0.14, 1), M.beam, 0, 0.08, sz, cem);
add(tbox(2.5, 0.92, 1.25, 1.5), M.stoneMoss, -2.3, 0.46, -0.2, cem);
const sarcLid = new THREE.Group(); sarcLid.position.set(-2.3, 0.98, -0.2); cem.add(sarcLid);
add(tbox(2.65, 0.22, 1.38, 1.5), M.marbleTop, 0, 0.11, 0, sarcLid);
add(new THREE.PlaneGeometry(2.1, 0.8), M.slab, -2.3, 0.52, 0.44, cem, { cast: false });

const coffin = new THREE.Group(); coffin.position.set(0, -1.3, 0); cem.add(coffin);
add(tbox(2.1, 0.55, 0.85, 1.5), M.plank, 0, 0.28, 0, coffin);
add(tbox(2.2, 0.14, 0.95, 1.5), M.beamDark, 0, 0.6, 0, coffin);
add(box(0.8, 0.05, 0.12), M.gold, -0.2, 0.69, 0, coffin);
add(box(0.12, 0.05, 0.5), M.gold, -0.35, 0.69, 0, coffin);

const winch = new THREE.Group(); winch.position.set(0, 0, 0); cem.add(winch);
for (const sx of [-1.45, 1.45]) {
  const l1 = add(tbox(0.14, 3.2, 0.14, 1), M.beam, sx, 1.5, -0.55, winch); l1.rotation.x = 0.2;
  const l2 = add(tbox(0.14, 3.2, 0.14, 1), M.beam, sx, 1.5, 0.55, winch); l2.rotation.x = -0.2;
}
add(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 8), M.beamDark, 0, 2.95, 0, winch).rotation.z = Math.PI / 2;
const winchRope = add(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 6), M.clothWhite, 0, 1.6, 0, winch);

for (let i = -3; i <= 3; i++) {
  if (i !== 0) add(tbox(0.38, 1.6, 0.38, 1.2), M.stoneMoss, i * 2.4, 0.8, -5.2, cem);
  for (let r = -2; r <= 2; r++) add(box(0.06, 1.35, 0.06), M.iron, i * 2.4 + r * 0.4, 0.72, -5.2, cem);
}
add(box(15, 0.08, 0.08), M.iron, 0, 1.25, -5.2, cem);
[[-4.8, -2.8, 0.1], [4.5, -3.1, -0.08], [5.8, 1.8, 0.06], [-5.6, 2.4, -0.12]].forEach(([tx, tz, rot]) => {
  const ts = new THREE.Group(); ts.position.set(tx, 0, tz); ts.rotation.y = rot; cem.add(ts);
  add(tbox(0.9, 1.4, 0.3, 1.5), M.stoneMoss, 0, 0.7, 0, ts);
  add(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 10, 1, false, 0, Math.PI), M.stoneMoss, 0, 1.4, 0, ts).rotation.x = Math.PI / 2;
});
const lantern = new THREE.Group(); lantern.position.set(3.2, 0, -2.5); cem.add(lantern);
add(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 8), M.iron, 0, 1.55, 0, lantern);
add(box(0.32, 0.42, 0.32), M.flame, 0, 3.2, 0, lantern, { cast: false });
add(new THREE.ConeGeometry(0.3, 0.25, 4), M.iron, 0, 3.52, 0, lantern).rotation.y = Math.PI / 4;

// ============================================================================
// ZONE B: LATERAN BASILICA COURTROOM & PIAZZA FACADE (center at x = 0, z = 0)
// ============================================================================
const court = new THREE.Group(); court.position.set(0, 0, 0); world.add(court);
add(box(22, 0.2, 24), M.courtFloor, 0, -0.09, 0, court, { cast: false });
add(tbox(22, 11, 0.8, 3), M.courtWall, 0, 5.5, -11.5, court);
const colGeo = new THREE.CylinderGeometry(0.42, 0.48, 8.2, 12); colGeo.translate(0, 4.1, 0);
for (const sx of [-1, 1]) {
  add(tbox(0.7, 11, 24, 3), M.courtWall, sx * 10.6, 5.5, 0, court);
  for (let kz = -9; kz <= 9; kz += 4.5) {
    add(colGeo, M.marble, sx * 7.2, 0, kz, court);
    add(tbox(1.2, 0.45, 1.2, 1), M.marbleTop, sx * 7.2, 0.22, kz, court);
    add(tbox(1.25, 0.45, 1.25, 1), M.marbleTop, sx * 7.2, 8.2, kz, court);
  }
  add(tbox(1.4, 0.55, 13, 2), M.woodRich, sx * 5.3, 0.28, 0, court);
  add(tbox(0.2, 0.9, 13, 2), M.woodRich, sx * 5.95, 0.65, 0, court);
}
const courtBanners = [];
for (let kz = -8; kz <= 8; kz += 5.5) {
  add(tbox(21.4, 0.55, 0.6, 2), M.beamDark, 0, 9.4, kz, court);
  for (const sx of [-1, 1]) {
    const bm = add(new THREE.PlaneGeometry(1.3, 2.8, 5, 5), M.banner, sx * 6.2, 6.2, kz + 0.1, court);
    bm.userData.cloth = bm.geometry.attributes.position.array.slice();
    courtBanners.push(bm);
  }
}
add(tbox(8.5, 0.35, 4.5, 2), M.marbleTop, 0, 0.18, -8.5, court);
add(tbox(6.5, 0.35, 3.3, 2), M.marbleTop, 0, 0.52, -8.7, court);
add(tbox(2.2, 0.85, 0.9, 1.5), M.woodRich, 0, 1.12, -7.2, court);
add(tbox(2.4, 0.12, 1.1, 1.5), M.gold, 0, 1.58, -7.2, court);
add(tbox(1.6, 2.6, 0.25, 1.5), M.crimson, 0, 2.0, -9.8, court);
add(tbox(1.8, 0.3, 1.2, 1.5), M.gold, 0, 1.05, -9.2, court);

add(tbox(1.6, 0.88, 0.9, 1.5), M.wood, 3.2, 0.44, -2.2, court);
add(box(0.5, 0.04, 0.38), M.clothWhite, 3.2, 0.9, -2.2, court);

const throne = new THREE.Group(); throne.position.set(0, 0, 2.6); scene.add(throne);
add(tbox(1.35, 0.65, 1.2, 1.2), M.woodRich, 0, 0.33, 0, throne);
add(tbox(1.45, 0.14, 1.3, 1.2), M.gold, 0, 0.68, 0, throne);
add(tbox(1.35, 2.15, 0.2, 1.2), M.woodRich, 0, 1.7, -0.52, throne);
add(tbox(0.95, 1.65, 0.08, 1.2), M.velvet, 0, 1.65, -0.42, throne);
for (const sx of [-0.6, 0.6]) add(tbox(0.14, 0.45, 1.1, 1), M.gold, sx, 0.92, 0, throne);

const doorL = new THREE.Group(); doorL.position.set(-2.2, 0, 11.5); court.add(doorL);
add(tbox(2.2, 5.2, 0.25, 1.5), M.door, 1.1, 2.6, 0, doorL);
const doorR = new THREE.Group(); doorR.position.set(2.2, 0, 11.5); court.add(doorR);
add(tbox(2.2, 5.2, 0.25, 1.5), M.door, -1.1, 2.6, 0, doorR);
for (const sx of [-1, 1]) add(tbox(8.8, 11, 0.9, 3), M.courtWall, sx * 6.6, 5.5, 11.5, court);
add(tbox(5.0, 5.8, 0.9, 3), M.courtWall, 0, 8.1, 11.5, court);

const piazza = new THREE.Group(); piazza.position.set(0, 0, 12.4); world.add(piazza);
add(tbox(22, 0.5, 4.5, 2), M.marbleTop, 0, 0.25, 2.0, piazza);
for (let i = 0; i < 4; i++) add(tbox(22, 0.25, 0.7, 2), M.marbleTop, 0, 0.35 - i * 0.1, 4.4 + i * 0.6, piazza);
for (let i = -2; i <= 2; i++) if (i !== 0) add(new THREE.CylinderGeometry(0.45, 0.52, 8.2, 10), M.marble, i * 4.2, 4.4, 3.2, piazza);
const pedShape = new THREE.Shape(); pedShape.moveTo(-11.5, 0); pedShape.lineTo(11.5, 0); pedShape.lineTo(0, 3.6); pedShape.closePath();
add(new THREE.ExtrudeGeometry(pedShape, { depth: 5.0, bevelEnabled: false }), M.marbleTop, 0, 9.8, -1.2, piazza);
for (const s of [-1, 1]) {
  const rf = add(tbox(12.2, 0.35, 5.6, 2), M.roof, s * 5.8, 11.6, 1.3, piazza);
  rf.rotation.z = -s * Math.atan2(3.6, 11.5);
}
add(tbox(22.4, 1.3, 4.8, 2), M.marbleTop, 0, 9.15, 1.4, piazza);
add(new THREE.PlaneGeometry(9.2, 1.05), M.plaque, 0, 9.15, 3.85, piazza, { cast: false });
const tower = new THREE.Group(); tower.position.set(14.5, 0, 8); world.add(tower);
add(tbox(4.8, 19, 4.8, 2.5), M.stone, 0, 9.5, 0, tower);
add(new THREE.ConeGeometry(3.8, 3.2, 4), M.roof, 0, 20.6, 0, tower).rotation.y = Math.PI / 4;
add(new THREE.CylinderGeometry(0.6, 0.85, 1.1, 10), M.bronze, 0, 16.5, 0, tower);
add(box(44, 0.1, 26), M.stone, 2, -0.02, 26, world, { cast: false });

// ============================================================================
// ZONE C: STONE CRYPT (x = -50, z = -34) & ANTE-ROOM (x = -22, z = -34)
// ============================================================================
const crypt = new THREE.Group(); crypt.position.set(-50, 0, -34); world.add(crypt);
add(box(12, 0.2, 12), M.stoneDark, 0, -0.08, 0, crypt, { cast: false });
add(tbox(12, 6, 0.6, 2), M.stoneDark, 0, 3, -5.8, crypt);
add(tbox(0.6, 6, 12, 2), M.stoneDark, -5.8, 3, 0, crypt);
add(tbox(0.6, 6, 12, 2), M.stoneDark, 5.8, 3, 0, crypt);
add(tbox(3.0, 1.0, 1.4, 1.5), M.marble, 0, 0.5, -1.2, crypt);
add(new THREE.PlaneGeometry(2.3, 0.85), M.slab, 0, 0.55, -0.48, crypt, { cast: false });
add(new THREE.ConeGeometry(0.28, 0.65, 6), M.gold, -0.4, 1.32, -1.2, crypt);
add(box(1.8, 1.8, 0.7), M.window, 0, 3.4, -5.75, crypt, { cast: false });
for (const bx of [-0.5, 0, 0.5]) add(box(0.08, 1.8, 0.1), M.iron, bx, 3.4, -5.35, crypt);

const ante = new THREE.Group(); ante.position.set(-22, 0, -34); world.add(ante);
add(box(14, 0.2, 12), M.plank, 0, -0.08, 0, ante, { cast: false });
add(tbox(14, 7, 0.6, 2), M.courtWall, 0, 3.5, -5.5, ante);
add(tbox(0.6, 7, 12, 2), M.courtWall, -6.8, 3.5, 0, ante);
add(tbox(0.6, 7, 12, 2), M.courtWall, 6.8, 3.5, 0, ante);
add(tbox(2.8, 0.85, 1.2, 1.5), M.woodRich, -2.8, 0.42, -3.2, ante);
add(new THREE.CylinderGeometry(0.06, 0.14, 1.2, 8), M.gold, 2.8, 0.6, -3.5, ante);
add(box(0.15, 0.25, 0.15), M.flame, 2.8, 1.35, -3.5, ante, { cast: false });

// ============================================================================
// ZONE D: TIBER STONE BRIDGE (x = 48, z = 0) & MEDIEVAL ROME HOUSES
// ============================================================================
const bridge = new THREE.Group(); bridge.position.set(48, 0, 0); world.add(bridge);
add(tbox(34, 0.6, 5.2, 2.4), M.stone, 0, 0.2, 0, bridge);
for (const px of [-9, 0, 9]) add(tbox(2.4, 5.2, 5.8, 2.4), M.stoneMoss, px, -2.5, 0, bridge);
for (const sz of [-2.4, 2.4]) {
  add(tbox(34, 0.95, 0.45, 2), M.stone, 0, 0.95, sz, bridge);
  add(tbox(34.4, 0.18, 0.6, 2), M.marbleTop, 0, 1.48, sz, bridge);
}
const aq = new THREE.Group(); aq.position.set(84, 0, -45); world.add(aq);
for (let i = -4; i <= 4; i++) add(tbox(2.2, 12, 2.4, 2.5), M.stone, 0, 6, i * 10, aq);
add(tbox(2.6, 2.2, 92, 3), M.stone, 0, 12.6, 0, aq);

const extVillage = new THREE.Group(); world.add(extVillage);
const house = (x, z, w, d, h, rot, mat = M.plaster) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; extVillage.add(g);
  add(tbox(w, h, d, 2), mat, 0, h / 2, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.5, 2.0, 4), M.roof, 0, h + 1.0, 0, g);
  rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  add(box(0.95, 1.9, 0.12), M.door, 0, 0.95, d / 2 + 0.04, g, { cast: false });
  for (const s of [-1, 1]) add(box(0.65, 0.75, 0.12), M.window, s * w * 0.28, h * 0.64, d / 2 + 0.04, g, { cast: false });
  return g;
};
const rh = P.rng(12);
[[-20, 22], [-18, 33], [22, 26], [24, 36], [-28, 16], [70, 14], [74, -18], [68, 28], [-32, 38], [16, 44]].forEach(([x, z], i) =>
  house(x, z, 4.8 + rh() * 2.5, 4.5 + rh() * 2, 3.6 + rh() * 2.5, rh() * 0.5 - 0.25 + (x > 0 ? -Math.PI / 2 : Math.PI / 2), i % 2 ? M.plaster : M.plaster2)
);

// ============================================================================
// ZONE E: PRISON DUNGEON CELL (x = 22, z = -34)
// ============================================================================
const prison = new THREE.Group(); prison.position.set(22, 0, -34); world.add(prison);
add(box(8, 0.2, 8), M.stoneDark, 0, -0.08, 0, prison, { cast: false });
add(tbox(8, 6, 0.6, 2), M.stoneDark, 0, 3, -3.8, prison);
add(tbox(0.6, 6, 8, 2), M.stoneDark, -3.8, 3, 0, prison);
add(tbox(0.6, 6, 8, 2), M.stoneDark, 3.8, 3, 0, prison);
const prisonGate = new THREE.Group(); prisonGate.position.set(0, 0, 2.2); prison.add(prisonGate);
for (let i = -4; i <= 4; i++) {
  const bx = (i + (i >= 0 ? 0.5 : -0.5)) * 0.56;
  add(new THREE.CylinderGeometry(0.048, 0.048, 4.4, 8), M.iron, bx, 2.2, 0, prisonGate);
}
add(box(5.2, 0.14, 0.14), M.iron, 0, 0.6, 0, prisonGate);
add(box(5.2, 0.14, 0.14), M.iron, 0, 2.2, 0, prisonGate);
add(box(5.2, 0.14, 0.14), M.iron, 0, 3.8, 0, prisonGate);
const prisonFlame = add(box(0.2, 0.35, 0.2), M.flame, -2.6, 2.6, -3.3, prison, { cast: false });

// ============================================================================
// DYNAMIC 3D PROPS FOR ACTION BEATS
// ============================================================================
const ringsG = new THREE.Group(); scene.add(ringsG); ringsG.visible = false;
add(tbox(1.5, 0.14, 1.0, 1), M.velvet, 0, 0.07, 4.4, ringsG);
add(tbox(1.56, 0.05, 1.06, 1), M.gold, 0, 0.03, 4.4, ringsG);
const ringMeshes = [];
const ringGoldMat = toon({ color: '#ffd954', emissive: '#8a6414' });
const ringRubyMat = toon({ color: '#ff2438', emissive: '#8f0f1a' });
for (let i = 0; i < 3; i++) {
  const rg = new THREE.Group();
  add(new THREE.TorusGeometry(0.115, 0.036, 12, 24), ringGoldMat, 0, 0, 0, rg);
  add(box(0.09, 0.075, 0.09), ringRubyMat, 0, 0.13, 0, rg);
  ringsG.add(rg); ringMeshes.push(rg);
}
const bundle = new THREE.Group(); scene.add(bundle); bundle.visible = false;
add(new THREE.CapsuleGeometry(0.30, 1.32, 6, 10), toon({ color: '#faf6ec', emissive: '#756b58' }), 0, 0, 0, bundle).rotation.z = Math.PI / 2;
add(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 10), ringGoldMat, 0, 0, 0, bundle).rotation.z = Math.PI / 2;
const tiaraProp = new THREE.Group(); scene.add(tiaraProp); tiaraProp.visible = false;
add(new THREE.ConeGeometry(0.28, 0.62, 12), toon({ color: '#f7f1e3', emissive: '#2f291f' }), 0, 0.31, 0, tiaraProp);
for (let k = 0; k < 3; k++) {
  const tr = add(new THREE.TorusGeometry(0.26 - k * 0.065, 0.028, 8, 22), ringGoldMat, 0, 0.08 + k * 0.15, 0, tiaraProp);
  tr.rotation.x = Math.PI / 2;
}

// ============================================================================
// TREES, CYPRESSES, HILLS, MOUNTAINS & CLOUDS
// ============================================================================
const landscape = new THREE.Group(); world.add(landscape);
const cypress = (x, z, h = 7) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); landscape.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g);
  const c = add(new THREE.SphereGeometry(1, 8, 8), M.cypress, 0, 0.9 + h / 2, 0, g);
  c.scale.set(0.95, h / 2, 0.95);
};
const pine = (x, z, h = 6) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); landscape.add(g);
  const t = add(new THREE.CylinderGeometry(0.2, 0.3, h, 6), M.trunk, 0, h / 2, 0, g); t.rotation.z = 0.08;
  const c = add(new THREE.SphereGeometry(1, 10, 6), M.pine, 0.3, h + 0.3, 0, g); c.scale.set(3.0, 1.05, 3.0);
};
const rt = P.rng(44);
for (let i = 0; i < 40; i++) {
  const x = (rt() - 0.5) * 200, z = (rt() - 0.5) * 180;
  if (x > -64 && x < 34 && z > -46 && z < 48) continue;
  if (x > 33 && x < 63) continue;
  (i % 3 ? cypress : pine)(x, z, 5.5 + rt() * 4.5);
}
[[-60, -8], [-56, -10], [-44, -10], [-39, -7], [-61, 6]].forEach(([x, z], i) => cypress(x, z, 6.5 + (i % 3)));
for (let i = 0; i < 14; i++) {
  const a = rt() * Math.PI * 2, d = 170 + rt() * 170;
  const h = add(new THREE.SphereGeometry(42 + rt() * 40, 16, 8), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, landscape, { cast: false });
  h.scale.y = 0.5 + rt() * 0.3;
}
for (let i = 0; i < 12; i++) {
  const a = rt() * Math.PI * 2, d = 520 + rt() * 200, hh = 120 + rt() * 120, r_ = 110 + rt() * 70;
  const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -5, Math.sin(a) * d); landscape.add(g);
  add(new THREE.ConeGeometry(r_, hh, 6), M.mount, 0, hh / 2, 0, g, { cast: false });
  add(new THREE.ConeGeometry(r_ * 0.3, hh * 0.3, 6), M.snow, 0, hh * 0.86, 0, g, { cast: false });
}

const clouds = [];
{
  const r = P.rng(90);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 480; c.height = 320;
    const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(240, 160); pen.g.scale(0.65, 0.65); pen.g.translate(-300, -200);
    T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 680 + r() * 220;
    m.position.set(Math.cos(a) * d, 130 + r() * 140, Math.sin(a) * d);
    m.scale.setScalar(145 + r() * 110);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  }
}

// ---------- 2D cards (900x1500 = 1.5x over 600x1000 design grid) ----------
const CW = 900, CH = 1500, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 1;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 0, type: THREE.UnsignedByteType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.3 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<8;i++){ float a = float(i)*.785398;
      vec2 o = vec2(cos(a), sin(a))*rr/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }`
}));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<16;i++){ float fi = float(i); float r = sqrt((fi+.5)/16.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }`
}));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
  const cTint = new THREE.Color(L.skyHor).lerp(new THREE.Color('#ffffff'), L.sunDisc ? 0.45 : 0.1);
  const cOp = L.sunDisc ? 0.92 : 0.36;
  for (const cl of clouds) { cl.material.color.copy(cTint); cl.material.opacity = cOp; }
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 25, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200;
  sc.updateProjectionMatrix();
}

function updateZoneVisibility(sid) {
  const inCem = sid === 'hook_grave' || sid === 'stephen_exhume' || sid === 'not_burial';
  const inCrypt = sid === 'formosus_dead';
  const inAnte = sid === 'dress_corpse';
  const inPrison = sid === 'twist_prison';
  const inCourt = sid === 'hook_trial' || sid === 'dragged_courtroom' || sid === 'questioning' || sid === 'deacon_defense' || sid === 'verdict_guilty' || sid === 'punish_strip' || sid === 'punish_rings' || sid === 'twist_sting';
  const inExt = sid === 'rome_897' || sid === 'punish_tiber' || sid === 'twist_crowd' || sid === 'payoff';

  cem.visible = inCem;
  crypt.visible = inCrypt;
  ante.visible = inAnte;
  prison.visible = inPrison;
  court.visible = inCourt || inExt;
  piazza.visible = inExt;
  tower.visible = inExt;
  bridge.visible = inExt;
  aq.visible = inExt;
  water.visible = inExt;
  extVillage.visible = inExt || inCem;
  landscape.visible = inExt || inCem;
  const skyVis = inExt || inCem;
  for (const cl of clouds) cl.visible = skyVis;
}

function worldState(W_, f) {
  const lid = W_.lid || 0;
  sarcLid.position.set(-2.3 - lid * 0.75, 0.98 + Math.sin(lid * Math.PI) * 0.16, -0.2 - lid * 0.45);
  sarcLid.rotation.set(0, -lid * 0.25, lid * 0.22);

  winch.visible = !!W_.winch;
  coffin.visible = W_.coffinY !== undefined;
  if (coffin.visible) {
    coffin.position.set(0, W_.coffinY, 0);
    coffin.rotation.set(W_.coffinTilt || 0, 0, Math.sin(f * 0.25) * 0.04);
    winchRope.scale.y = Math.max(0.1, (2.9 - (W_.coffinY + 0.6)) / 2.8);
    winchRope.position.y = (2.95 + (W_.coffinY + 0.6)) / 2;
  }

  if (court.visible) {
    for (const bm of courtBanners) {
      const pa = bm.geometry.attributes.position, base = bm.userData.cloth;
      for (let i = 0; i < pa.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1];
        pa.setZ(i, Math.sin(f * 0.14 + x * 2.5 + y * 1.1) * 0.06 * (1.4 - y));
      }
      pa.needsUpdate = true;
    }
  }

  const dOpen = W_.doors ?? 0;
  doorL.rotation.y = -dOpen * 1.25;
  doorR.rotation.y = dOpen * 1.25;

  throne.visible = W_.throne !== false;
  if (W_.thronePos) throne.position.set(...W_.thronePos);
  else throne.position.set(0, 0, 2.6);
  if (W_.throneRot) throne.rotation.set(...W_.throneRot);
  else throne.rotation.set(0, 0, 0);

  const pg = W_.prisonGate ?? 1;
  prisonGate.position.x = (1 - pg) * 3.8;
  prisonFlame.visible = !W_.candleOut;
  prisonFlame.scale.setScalar(0.85 + 0.2 * Math.sin(f * 0.6));

  ringsG.visible = !!W_.rings;
  if (W_.rings) {
    W_.rings.forEach((r, i) => {
      ringMeshes[i].position.set(r.x, r.y, r.z);
      ringMeshes[i].rotation.set(r.rx || 0, r.ry || 0, r.rz || 0);
    });
  }

  bundle.visible = !!W_.bundle;
  if (W_.bundle) {
    bundle.position.set(W_.bundle.x, W_.bundle.y, W_.bundle.z);
    bundle.rotation.set(W_.bundle.rx || 0, W_.bundle.ry || 0, W_.bundle.rz || 0);
  }

  tiaraProp.visible = !!W_.tiara;
  if (W_.tiara) {
    tiaraProp.position.set(W_.tiara.x, W_.tiara.y, W_.tiara.z);
    tiaraProp.rotation.set(W_.tiara.rx || 0, W_.tiara.ry || 0, W_.tiara.rz || 0);
  }

  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < (a.ground ?? DECK) + 0.6) {
      c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z);
      c.blob.scale.set(0.95 * s, 0.6 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      if (!o.visible) return;
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
      if (o.userData.mat0) { o.material = o.userData.mat0; delete o.userData.mat0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  updateZoneVisibility(S.id);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const cl of clouds) if (cl.visible) cl.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  const D = dofAt(f);
  inkU.px.value = 2.3; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
