// Builds the sidewalk, street, party room, bathroom set and people. Simple shapes on purpose.
import { buildSuite, buildSmoker } from './suite.js';
import { buildRoof } from './roof.js';
import { fire } from './fire.js';
import * as THREE from '../vendor/three.webgpu.js';
import { shrimpGeometry, shrimpKinds, spoiled } from './shapes.js';

// The party's block ends at `x` on both sides; a side street `w` wide runs past each corner.
export const SIDE = { x: 17.4, w: 7.2 };
export const ROOM = { x0: -14, x1: 14, z0: -28, z1: 0 };
export const HIP = 0.86;
export const MIRROR = new THREE.Vector3(200, 0, 0);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });

export const SIGNS = [];      // everything with writing on it, so it can be read
export function textSign(lines, w, h, { bg = '#f4efe2', fg = '#222', size = 60, blur = 0, glow = false } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  if (blur) g.filter = `blur(${blur}px)`;
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${size}px Georgia, serif`;
  lines.forEach((l, i) => g.fillText(l, 256, c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.2, 490));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = glow ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); SIGNS.push(o); return o;
}

export function makePerson({ suit = 0x2b3048, skin = 0xd9a882, hair = 0x2a1c12, style = 'short', badge = false, legs: trousers = suit, toque = false } = {}) {
  // Everything above the hip hangs from `waist`, so people can bend there. `up` keeps the heights measured from the floor.
  const g = new THREE.Group(), waist = new THREE.Group(), up = new THREE.Group(); waist.position.y = HIP; up.position.y = -HIP; g.add(waist); waist.add(up);
  const add = (geo, m, x, y, z, to = up) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  const cloth = mat(suit), lower = trousers === suit ? cloth : mat(trousers), flesh = mat(skin), hairM = mat(hair);
  const legs = [-0.11, 0.11].map(x => add(new THREE.CapsuleGeometry(0.1, 0.62, 3, 8), lower, x, 0.42, 0, g)), shins = [-0.11, 0.11].map(x => add(new THREE.CapsuleGeometry(0.085, 0.34, 3, 8), lower, x, 0.5, 0.5, g));
  for (const s of shins) s.visible = false;
  add(new THREE.CapsuleGeometry(0.22, 0.42, 4, 12), cloth, 0, 1.12, 0);
  add(new THREE.BoxGeometry(0.12, 0.34, 0.03), mat(0xf2f2f2), 0, 1.2, 0.21);
  const arms = [-0.31, 0.31].map(x => add(new THREE.CapsuleGeometry(0.065, 0.5, 3, 8), cloth, x, 1.08, 0.03));
  const head = new THREE.Group(); head.position.y = 1.62; up.add(head);
  const h = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); head.add(o); return o; };
  h(new THREE.SphereGeometry(0.135, 16, 12), flesh, 0, 0, 0);
  h(new THREE.SphereGeometry(0.018, 6, 6), mat(0x111111), -0.048, 0.02, 0.125);
  h(new THREE.SphereGeometry(0.018, 6, 6), mat(0x111111), 0.048, 0.02, 0.125);
  const cap = h(new THREE.SphereGeometry(0.148, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, 0, 0.02, -0.018);
  if (style !== 'short') {
    const len = style === 'long' ? 0.3 : 0.17;
    h(new THREE.BoxGeometry(0.25, len, 0.07), hairM, 0, 0.04 - len / 2, -0.11);
  }
  cap.rotation.x = -0.25;
  if (toque) {                                                // a proper chef's hat, a neckerchief, and two rows of buttons
    const white = mat(0xffffff, { roughness: 0.9 }), gold = mat(0xe0b84a, { metalness: 0.7, roughness: 0.3 });
    h(new THREE.CylinderGeometry(0.15, 0.142, 0.17, 20), white, 0, 0.15, -0.01); h(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 20), white, 0, 0.31, -0.01); const top = h(new THREE.SphereGeometry(0.2, 20, 10), white, 0, 0.39, -0.01); top.scale.y = 0.5;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, p = h(new THREE.SphereGeometry(0.075, 10, 8), white, Math.sin(a) * 0.145, 0.37, Math.cos(a) * 0.145 - 0.01); p.scale.y = 0.95; }
    const scarf = add(new THREE.TorusGeometry(0.105, 0.032, 8, 20).rotateX(Math.PI / 2), white, 0, 1.475, 0.01); scarf.scale.z = 1.1; add(new THREE.ConeGeometry(0.05, 0.12, 4), white, 0, 1.41, 0.17).rotation.x = Math.PI;
    for (let i = 0; i < 3; i++) for (const x of [-0.1, 0.1]) add(new THREE.SphereGeometry(0.017, 8, 6), gold, x, 1.32 - i * 0.12, 0.208);
  }
  if (badge) { const b = textSign(['HR'], 0.14, 0.1, { bg: '#c22', fg: '#fff', size: 200 }); b.position.set(0.12, 1.28, 0.24); up.add(b); }
  Object.assign(g.userData, { legs, shins, arms, waist }); g.userData.head = head; g.userData.flesh = flesh; return g;
}

// A mop standing on its head: strands at the origin, handle going up
export function mopModel() {
  const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.3, 8), mat(0xb98a52)); pole.position.y = 0.72; g.add(pole);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.08, 10), mat(0x2f6db0)); collar.position.y = 0.1; g.add(collar);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.025 + 0.05 * (i / 14), s = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.12, 2, 6), mat(i % 3 ? 0xe9e6dc : 0xcfcabb)); s.position.set(Math.cos(a) * r, 0.03, Math.sin(a) * r); s.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(s); }
  return g;
}

function platter(scene, kinds, x, z, rand, type = 'cocktail', room = null) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.86, 1.4), mat(0xe9e1d2)); cloth.position.y = 0.43; g.add(cloth);
  const few = ['aged', 'gilded', 'revised'].includes(type), iced = ['cocktail', 'peel', 'live'].includes(type);      // hot food sits on paper, not ice
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.85, 0.1, 40), iced ? mat(0xc9ccd4, { metalness: 0.9, roughness: 0.25 }) : mat(0x6b4326));
  tray.scale.set(1.15, 1, 0.6); tray.position.y = 0.92; g.add(tray);
  const ice = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), iced ? mat(0xcfe6f2, { roughness: 0.15 }) : mat(0xd8b98a, { roughness: 0.95 }));
  ice.scale.set(1.05, 0.28, 0.52); ice.position.y = 0.95; if (iced) g.add(ice);
  else {                                                          // two crumpled squares of brown paper, flat on the tray
    for (const [w, d, ry, y, c] of [[1.95, 0.92, 0.06, 0.978, 0x8a5f36], [1.7, 0.98, -0.12, 0.984, 0x9c6f42]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, d), mat(c, { roughness: 1 })); p.position.y = y; p.rotation.y = ry; g.add(p); }
  }
  if (type === 'fried') {                                         // heat lamp
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2, 6), mat(0x111111)), shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 24, 1, true), mat(0x9a2d1c, { metalness: 0.4, roughness: 0.4, side: THREE.DoubleSide })), bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffa040 }));
    cord.position.y = 3.25; shade.position.y = 2.25; bulb.position.y = 2.14; g.add(cord, shade, bulb);
  }
  const long = type === 'skewer', every = long ? 4 : few ? 32 : 1, N = iced ? 230 : 380, pile = new THREE.InstancedMesh(kinds[type], mat(0xffffff, { vertexColors: true, roughness: 0.45 }), Math.ceil(N / every));      // a skewer takes the room of several
  { const white = new THREE.Color(0xffffff); for (let i = 0; i < pile.count; i++) pile.setColorAt(i, white); }      // each one can be told apart: the bad ones go grey
  const cards = type === 'flambe' ? [[0, 0.95, 0.1, 1.5, 1, 2], ...Array.from({ length: 18 }, (_, i) => [Math.cos(i * 2.4) * 0.17 * Math.sqrt(i), 1.12, Math.sin(i * 2.4) * 0.075 * Math.sqrt(i), 0.007, 0.012, 1])] : null, always = cards?.length;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(rand()) * 0.97, a = rand() * 6.283;
    const px = Math.cos(a) * r * 1.02, pz = Math.sin(a) * r * 0.5, py = 0.97 + 0.28 * Math.sqrt(1 - r * r) + rand() * 0.04;
    q.setFromEuler(e.set(rand() * 1.4 - 0.7 - Math.PI / 2, rand() * 1.2 - 0.6, rand() * 6.283));
    const k = iced ? 1.15 + rand() * 0.45 : 1.35 + rand() * 0.5;
    const at = new THREE.Vector3(px, py, pz); if (!iced) { const u = i / N, h = u ** 1.5, w = Math.sqrt(1 - h * 0.93) * 0.95, rr = Math.sqrt(rand()) * w; at.set(Math.cos(a) * rr, 1 + h * 0.26 + rand() * 0.02, Math.sin(a) * rr * 0.46); }      // a solid heap, built from the bottom, so it is eaten from the top
    if (long) { q.setFromEuler(e.set(-Math.PI / 2 + (e.x + Math.PI / 2) * 0.25, e.y * 0.3, Math.PI / 2 + (e.z - Math.PI) * 0.22)); at.x *= 0.86; at.z *= 0.8; }      // all lying roughly the same way
    if (few) { const j = i / every, b = j * 2.4; at.set(Math.cos(b) * 0.16 * Math.sqrt(j) * 1.5, 1.02, Math.sin(b) * 0.1 * Math.sqrt(j) * 1.1); q.setFromEuler(e.set(-Math.PI / 2, 0, b)); }      // laid out one by one, as if somebody cared
    m.compose(at, q, new THREE.Vector3(k, k, k).multiplyScalar(long ? 0.8 : few ? 1.5 : 1)); if (i % every === 0) pile.setMatrixAt(i / every, m);
    if (cards && i % 6 === 0) { const mid = 1 - Math.min(1, Math.hypot(at.x, at.z * 2.1)) * 0.5, s = (0.75 + (i * 0.37 % 1) * 0.5) * mid; cards.push([at.x, at.y - 0.02, at.z, 0.13 * s + 0.02, 0.46 * s]); }      // tallest in the middle
  }
  const badPile = new THREE.InstancedMesh(spoiled(kinds[type]), mat(0xffffff, { vertexColors: true, roughness: 0.7 }), Math.min(pile.count, 60)); badPile.count = 0; badPile.frustumCulled = false; pile.base = pile.instanceMatrix.array.slice();      // the bad ones, swapped in where good ones were
  g.add(pile, badPile); const flames = cards && fire(cards); if (flames) { g.add(flames); flames.burning = left => flames.geometry.setDrawRange(0, 6 * (always + Math.ceil((cards.length - always) * left))); }
  const bowl = (c, bx) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.14, 20), mat(0xffffff, { roughness: 0.3 })); b.position.set(bx, 0.93, 0.15);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 20), mat(c, { roughness: 0.3 })); f.position.set(bx, 1, 0.15); g.add(b, f);
  };
  // A buffet line, left to right: plates, tongs, shrimp, sauces
  bowl(0x9c1b10, 1.4); bowl(0xf2d64b, 1.78); bowl(0xefe9d6, 2.16);
  for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.014, 28), mat(0xffffff, { roughness: 0.25 })); p.position.set(-2.02, 0.875 + i * 0.016, 0.12); g.add(p); }
  const tongs = new THREE.Group(); tongs.position.set(-1.5, 0.89, 0.15); g.add(tongs);
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.36), mat(0xd5d8de, { metalness: 0.8, roughness: 0.25 })); t.position.x = s * 0.03; t.rotation.y = s * 0.1; tongs.add(t); }
  const rest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.44), mat(0x8fa6b5)); rest.position.set(-1.5, 0.868, 0.15); g.add(rest);
  if (!room) { const light = new THREE.PointLight(type === 'fried' ? 0xff9a40 : 0xffe0bd, 3.2, 5, 1.6); light.position.set(0, type === 'fried' ? 2 : 2.5, 0.5); g.add(light); }
  return { x, z, type, room, pile, badPile, flames, full: Math.ceil(N / every), age: 0, left: 1, tongs, at: {
    plates: { x: x - 2.02, y: 0.95, z: z + 0.12, r: 0.24 }, tongs: { x: x - 1.5, y: 0.9, z: z + 0.15, r: 0.24 },
    cocktail: { x: x + 1.4, y: 1, z: z + 0.15, r: 0.17 }, lemon: { x: x + 1.78, y: 1, z: z + 0.15, r: 0.17 }, horseradish: { x: x + 2.16, y: 1, z: z + 0.15, r: 0.17 } } };
}

export function buildWorld(scene) {
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = { boxes: [], signs: {}, platters: [], tables: [], pots: [], spots: [], shrimpGeo: shrimpGeometry() }; W.kinds = shrimpKinds(W.shrimpGeo);
  const box = (x, y, z, sx, sy, sz, m, solid = true) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); scene.add(o);
    if (solid) W.boxes.push({ x0: x - sx / 2, x1: x + sx / 2, z0: z - sz / 2, z1: z + sz / 2, tall: y + sy / 2 > 1.5 }); return o;
  };
  const solid = (x, z, sx, sz, tall = false) => W.boxes.push({ x0: x - sx / 2, x1: x + sx / 2, z0: z - sz / 2, z1: z + sz / 2, tall });
  const sign = (lines, w, h, x, y, z, ry = 0, o) => { const s = textSign(lines, w, h, o); s.position.set(x, y, z); s.rotation.y = ry; scene.add(s); return s; };

  // ---- Outside ----
  const pave = mat(0x777a80), road = mat(0x24262b), line = mat(0xd8c25a), S = SIDE.x, mid = S + SIDE.w / 2, E = S + SIDE.w;
  box(0, -0.06, 2.6, S * 2, 0.12, 5.2, pave, false);
  box(0, -0.16, 9.2, 80, 0.12, 8, road, false);
  for (let i = -9; i < 10; i++) if (Math.abs(i) !== 5 && Math.abs(i) !== 6) box(i * 4, -0.095, 9.2, 1.8, 0.01, 0.16, line, false);
  const far = mat(0x66696f), block = mat(0x2b2430), winA = new THREE.MeshBasicMaterial({ color: 0xffd58a }), winB = new THREE.MeshBasicMaterial({ color: 0x8fb3d8 });
  box(0, -0.06, 15.5, S * 2, 0.12, 4.6, far, false);
  for (const s of [-1, 1]) {
    box(s * mid, -0.16, -22.4, SIDE.w, 0.12, 55.2, road, false); box(s * mid, -0.16, 31.6, SIDE.w, 0.12, 36.8, road, false);
    for (let z = -46; z < 48; z += 4) if (z < 3 || z > 15) box(s * mid, -0.095, z, 0.16, 0.01, 1.8, line, false);
    for (const z of [4.6, 13.8]) box(s * mid, -0.095, z, SIDE.w - 0.8, 0.01, 0.35, mat(0xc9ccd0), false);      // stop lines
    box(s * (E + 8), -0.06, -22.4, 16, 0.12, 55.2, pave, false); box(s * (E + 8), -0.06, 31.6, 16, 0.12, 36.8, far, false);
    box(s * (E + 10), 4.5, -22.5, 16, 9, 45, block, false);                                                     // the block across the side street
    for (let k = 0; k < 30; k++) if (rand() < 0.55) box(s * (E + 1.98), 1.9 + (k % 3) * 2.4, -2.5 - Math.floor(k / 3) * 4, 0.04, 1.1, 0.8, rand() < 0.5 ? winA : winB, false);
    for (let k = 0; k < 12; k++) if (rand() < 0.6) box(s * (E + 4 + (k % 4) * 3), 1.9 + Math.floor(k / 4) * 2.4, 0.02, 0.8, 1.1, 0.04, rand() < 0.5 ? winA : winB, false);
    box(s * 22, 7, 52, 24, 14, 4, mat(0x20232e), false); box(s * 22, 7, -52, 24, 14, 4, mat(0x20232e), false);
  }
  for (let i = 0; i < 13; i++) {
    const h = 8 + rand() * 16, x = -42 + i * 7; if (Math.abs(x) === 21) continue; box(x, h / 2, 22, 6.4, h, 6, mat(0x20232e), false);
    for (let k = 0; k < 14; k++) if (rand() < 0.6) box(x - 2.2 + (k % 4) * 1.45, 1.8 + Math.floor(k / 4) * 1.9, 18.98, 0.7, 0.9, 0.04, new THREE.MeshBasicMaterial({ color: rand() < 0.5 ? 0xffd58a : 0x8fb3d8 }), false);
  }
  const brick = mat(0x4b2f2b);
  W.front = { meshes: [], boxes: [] };
  for (const s of [-1, 1]) { W.front.meshes.push(box(s * (S + 1.2) / 2, 3, 0.15, S - 1.2, 6, 0.3, brick)); W.front.boxes.push(W.boxes.at(-1)); box(s * (S - 0.15), 3, -24, 0.3, 6, 48, brick); } W.front.meshes.push(box(0, 4.4, 0.15, 2.4, 3.2, 0.3, brick, false));
  W.front.meshes.push(sign(['HOLIDAY PARTY'], 4.2, 0.8, 0, 3.5, 0.34, 0, { bg: '#12060a', fg: '#ff5a6e', size: 58, glow: true }),
    sign(['NOTICE', 'The landlord is aware.'], 1, 0.6, 2.2, 1.7, 0.33, 0, { size: 46 }));
  for (const x of [-9, 9]) {
    box(x, 1.8, 4.7, 0.12, 3.6, 0.12, mat(0x222222)); const l = new THREE.PointLight(0xffd9a0, 26, 15, 1.7); l.position.set(x, 3.7, 4.5); scene.add(l);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe3b0 })); b.position.set(x, 3.7, 4.7); scene.add(b);
  }

  // ---- Party room ----
  const { x0, x1, z0, z1 } = ROOM, wall = mat(0x3a3050), H = 4.2;
  box(0, -0.05, (z0 + z1) / 2, x1 - x0, 0.1, z1 - z0, mat(0x2a2233, { roughness: 0.35 }), false);
  W.ceiling = box(0, H + 0.05, (z0 + z1) / 2, x1 - x0, 0.1, z1 - z0, mat(0x15121c), false);
  box(x0 - 0.15, H / 2, (z0 + z1) / 2, 0.3, H, z1 - z0, wall); box(x1 + 0.15, H / 2, (z0 + z1) / 2, 0.3, H, z1 - z0, wall);
  box(0, H / 2, z0 - 0.15, x1 - x0, H, 0.3, wall);
  W.columns = [[-5, -7], [6.5, -9], [-6, -18], [5.5, -20]].map(([x, z]) => ({ x, z, h: H, mesh: box(x, H / 2, z, 0.9, H, 0.9, mat(0x51436e)) }));
  // Coat room: a quiet corner that is usually empty
  box(9, H / 2, -2.6, 0.2, H, 5.2, wall); box(12.6, H / 2, -5.1, 2.8, H, 0.2, wall);
  box(13.4, 1.6, -2.4, 0.1, 0.06, 3.6, mat(0x999999, { metalness: 0.8 }), false);
  for (let i = 0; i < 9; i++) box(13.3, 1.05, -0.9 - i * 0.38, 0.5, 1.05, 0.2, mat([0x35302a, 0x5a2d2d, 0x2d3d5a, 0x55504a][i % 4]), false);
  solid(13.3, -2.4, 0.9, 4);
  sign(['COATS'], 0.9, 0.3, 8.88, 2.3, -4.4, -Math.PI / 2);

  for (const [x, z] of [[0, -11], [9, -14.5], [-1, -21.5]]) { W.platters.push(platter(scene, W.kinds, x, z, rand, z < -20 ? 'fried' : 'cocktail')); solid(x, z, 4.9, 1.5); }
  sign(['FRIED'], 0.7, 0.22, -1, 0.6, -21.5 + 0.72, 0, { size: 110 });
  W.platters.forEach((p, i) => p.age = i * 90);
  const top = mat(0xf0e8da), pole = mat(0x333333);
  for (const [x, z] of [[3.4, -5.4], [10.8, -9.2], [4.5, -15.5], [-9.6, -22.6], [10.6, -21.5]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 56), top); t.position.set(x, 0.755, z);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.26, 0.74, 12), pole); l.position.set(x, 0.37, z); scene.add(t, l);
    const c = new THREE.PointLight(0xff9a4a, 2.2, 3.4, 2); c.position.set(x, 1.4, z); scene.add(c);
    const parts = [t, l], chairs = [1, -1].map(s => {
      const c = new THREE.Group(), wood = mat(0x7b3f2a); parts.push(c); c.position.set(x, 0, z + s * 1.0); c.rotation.y = s > 0 ? 0 : Math.PI; scene.add(c);
      const part = (w, h, d, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); o.position.set(px, py, pz); c.add(o); };
      part(0.42, 0.05, 0.42, 0, 0.46, 0); part(0.42, 0.5, 0.04, 0, 0.74, 0.2); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) part(0.04, 0.46, 0.04, a, 0.23, b);
      solid(x, z + s * 1.0, 0.4, 0.4); return { x, z: z + s * 1.0, yaw: s > 0 ? 0 : Math.PI, out: s };
    });
    W.tables.push({ x, z, chairs, parts }); solid(x, z, 0.9, 0.9);
  }
  // Bar
  box(-11.4, 0.56, -12, 0.8, 1.12, 7, mat(0x5a3216, { roughness: 0.35 })); box(-13.6, 1.4, -12, 0.5, 2.8, 7, mat(0x2a180c));
  for (let i = 0; i < 26; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), mat([0x3f8f4f, 0xb5702a, 0x86b5c4, 0x8a2f3c][i % 4], { roughness: 0.15, emissive: 0x221108 }));
    b.position.set(-13.28, 1.2 + (i % 2) * 0.62, -15.1 + i * 0.245); scene.add(b);
  }
  // The bottle on the top shelf: round shoulders, a long neck, a stopper, wings, and a label
  const turned = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 24), gilt = mat(0xe0b84a, { metalness: 0.5, roughness: 0.3, emissive: 0x3a2806 }), absynth = new THREE.Mesh(turned([[0, -0.23], [0.085, -0.23], [0.092, -0.215], [0.092, 0.0], [0.085, 0.045], [0.06, 0.085], [0.032, 0.11], [0.027, 0.13], [0.027, 0.225], [0.036, 0.23], [0.036, 0.25], [0, 0.25]]), new THREE.MeshStandardMaterial({ color: 0x2fae5e, emissive: 0x1fa04a, emissiveIntensity: 0.55, roughness: 0.12 }));
  { const stop = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), gilt), collar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 16), gilt), label = textSign(['ANGELIC', 'ABSYNTH'], 0.13, 0.12, { bg: '#f6ecc8', fg: '#1d5a35', size: 104 }); stop.position.y = 0.278; collar.position.y = 0.125; absynth.add(stop, collar);
    for (const at of [0, Math.PI]) { const l = at ? label.clone() : label; l.position.set(Math.sin(at) * 0.094, -0.1, Math.cos(at) * 0.094); l.rotation.y = at; absynth.add(l); } const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe98a })); ring.position.y = 0.345; absynth.add(ring);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6), gilt); f.scale.set(1.5 - k * 0.25, 0.42, 0.2); f.position.set(s * (0.115 - k * 0.012), 0.055 - k * 0.026, 0); f.rotation.z = s * (0.6 - k * 0.15); absynth.add(f); } }
  absynth.position.set(-13.25, 2.5, -12); scene.add(absynth); W.absynth = absynth;
  const barLight = new THREE.PointLight(0xffb060, 16, 9, 1.7); barLight.position.set(-11.6, 3, -12); scene.add(barLight);
  // Things to click on the bar
  const tap = new THREE.Group(); tap.position.set(-11.4, 1.12, -10.9); scene.add(tap);
  for (const [w, h, d, y, c] of [[0.1, 0.42, 0.1, 0.21, 0xd0a040], [0.26, 0.06, 0.07, 0.36, 0xd0a040], [0.05, 0.2, 0.05, 0.5, 0x8c1c1c]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, { metalness: 0.5, roughness: 0.3 })); o.position.y = y; if (w > 0.2) o.position.x = 0.1; tap.add(o); }
  const well = new THREE.Group(); well.position.set(-11.3, 1.12, -13.1); scene.add(well);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14), mat(0xb5652a, { roughness: 0.15 })); b.position.y = 0.13; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.12, 10), mat(0xb5652a, { roughness: 0.15 })); n.position.y = 0.32; well.add(b, n); }
  const cocktail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.13, 18), mat(0xffa64d, { emissive: 0x7a3a00, roughness: 0.1 })); cocktail.rotation.x = Math.PI; cocktail.position.set(-11.2, 1.24, -12); cocktail.visible = false; scene.add(cocktail); W.cocktail = cocktail;
  W.prices = [sign(['BEER', '10 mess'], 0.34, 0.2, -10.98, 0.86, -10.9, Math.PI / 2, { size: 110 }), sign(['WELL LIQUOR', '30 mess'], 0.5, 0.2, -10.98, 0.86, -13.1, Math.PI / 2, { size: 78 })];
  W.barItems = { beer: { x: -11.35, y: 1.4, z: -10.9, r: 0.36 }, liquor: { x: -11.3, y: 1.3, z: -13.1, r: 0.36 }, welcome: { x: -11.2, y: 1.25, z: -12, r: 0.4 }, green: { x: -13.25, y: 2.5, z: -12, r: 0.3 } };
  sign(['BAR'], 1.5, 0.5, -13.3, 3.3, -12, Math.PI / 2, { bg: '#150a04', fg: '#ffb347', size: 130, glow: true });
  // Garbage bags, for people who are allowed behind the bar
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.34, 16).rotateX(Math.PI / 2), mat(0x2b2f36, { roughness: 0.35 })); roll.position.set(-11.25, 1.2, -12.45); roll.visible = false; scene.add(roll); W.roll = roll; W.barItems.bags = { x: -11.25, y: 1.2, z: -12.45, r: 0.3 };
  W.bar = { x: -11.4, z: -12 };
  // Bins along every wall, each under a glowing sign that faces the middle of the party (and reads from behind too)
  W.bins = [[-11.1, -7.4], [-13.2, -1.5], [13.3, -8], [7.4, -27.3]].map(([x, z]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.95, 18), mat(0x4fa066, { emissive: 0x12381f })); b.position.set(x, 0.48, z); scene.add(b); solid(x, z, 0.7, 0.7); const box = W.boxes.at(-1), parts = [b];
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 28), mat(0xdfe8e0)); lid.rotation.x = Math.PI / 2; lid.position.set(x, 0.96, z); scene.add(lid); parts.push(lid);
    const facing = Math.atan2((x0 + x1) / 2 - x, (z0 + z1) / 2 - z);
    for (const turn of [0, Math.PI]) parts.push(sign(['TRASH'], 0.8, 0.26, x, 2.15, z, facing + turn, { bg: '#0c2a16', fg: '#8dffb0', size: 120, glow: true }));
    return { x, z, home: { x, z }, room: 'hall', box, parts };
  });

  // Places of last resort
  const pot = (x, z, label, id, build) => { const g = new THREE.Group(); g.position.set(x, 0, z); build(g); scene.add(g); solid(x, z, 0.6, 0.6); W.pots.push({ x, z, label, id, group: g }); };
  const plant = g => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 16), mat(0x9a5b3a)); p.position.y = 0.25; g.add(p);
    for (let i = 0; i < 16; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0x2f6b38)); l.scale.set(1, 0.35, 0.6); l.position.set(Math.cos(i * 2.4) * 0.28, 0.8 + i * 0.06, Math.sin(i * 2.4) * 0.28); l.rotation.set(0.5, i * 2.4, 0.4); g.add(l); }
  };
  pot(7.9, -1.1, 'the ficus', 'ficus', plant); pot(-13.2, -26.8, 'the other plant', 'plant', plant);
  sign(['Donated by', 'the Board'], 0.5, 0.26, 7.9, 0.3, -0.72 - 0.72, Math.PI, { size: 80 });
  pot(13.2, -17.6, 'the punch bowl', 'punch', g => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), top); t.position.y = 0.45; const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), mat(0xdd5577, { roughness: 0.1 })); b.position.y = 1.25; g.add(t, b);
  });

  // Bathrooms: two equally reachable doors
  W.doors = [['m', -2.5, 'MEN'], ['f', 2.5, 'WOMEN']].map(([id, x, label]) => {
    box(x, 1.1, z0 + 0.04, 1.15, 2.2, 0.08, mat(0x7a5b3c), false);
    const clear = sign([label], 1, 0.34, x, 2.5, z0 + 0.07, 0, { size: 88 }), blurry = sign([label], 1, 0.34, x, 2.5, z0 + 0.07, 0, { size: 88, blur: 9 });
    blurry.visible = false; return { id, x, z: z0 + 0.1, label, clear, blurry };
  });
  const bl = new THREE.PointLight(0xdfe9ff, 14, 11, 1.6); bl.position.set(0, 3.4, z0 + 1.6); scene.add(bl);
  sign(['RESTROOMS  \u2193'], 2.2, 0.42, 0, 3.4, z0 + 0.08, 0, { bg: '#0d2a52', fg: '#fff', size: 54, glow: true });
  // CEO stage, plus a kitchen door that is not open yet
  box(13.55, 0.18, -25.2, 2.2, 0.36, 4.4, mat(0x241a30)); W.staffOnly = ['STAFF ONLY', 'STAFF ONLY?'].map(t => sign([t], 1.1, 0.4, 13.97, 2.5, -12, -Math.PI / 2, { size: 70 }));
  W.kitchenDoor = box(13.96, 1.1, -12, 0.06, 2.2, 1.2, mat(0x8c8f96, { metalness: 0.7, roughness: 0.4 }), false);

  // Bottles the bartender only brings out once you have earned them
  W.extra = {}; for (const [k, z, c, t] of [['wine', -14.4, 0x5a1228, ['WINE', '15 mess']], ['top', -9.4, 0xe0b060, ['TOP SHELF', '45 mess']], ['moonshine', -10.1, 0xdfe9ea, ['(no label)', '70 mess']], ['reserve', -11.65, 0xd8402c, ['CHEF\'S RESERVE', '60 mess']]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 14), mat(c, { roughness: 0.15, emissive: 0x221108 })); b.position.set(-11.3, 1.3, z); scene.add(b);
    W.extra[k] = [b, sign(t, 0.5, 0.2, -10.98, 0.86, z, Math.PI / 2, { size: 78 })]; W.barItems[k] = { x: -11.3, y: 1.3, z, r: 0.36 };
  }
  // Other rooms are separate sets. You get there through a door and a blink.
  const room = (id, cx, cz, w, d, o) => {
    const wallM = mat(o.wall), h = o.h || (o.open ? 1.25 : 3.4), n = cz - d / 2, s = cz + d / 2;
    box(cx, -0.05, cz, w, 0.1, d, mat(o.floor, { roughness: 0.5 }), false); if (!o.open) box(cx, h + 0.05, cz, w, 0.1, d, mat(0x17141c), false);
    for (const k of [-1, 1]) { box(cx + k * (w / 2 + 0.15), h / 2, cz, 0.3, h, d + 0.6, wallM); box(cx, h / 2, cz + k * (d / 2 + 0.15), w, h, 0.3, wallM); }
    const back = box(cx, 1.1, s - 0.03, 1.2, 2.2, 0.08, mat(0x8c8f96, { metalness: 0.6, roughness: 0.4 }), false); sign([o.back || 'BACK TO THE PARTY'], 1.5, 0.28, cx, 2.45, s - 0.04, Math.PI, { size: 44, bg: '#0d2a52', fg: '#fff', glow: true });
    const bx = cx + w / 2 - 1.5; if (o.loo) { box(bx, 1.1, n + 0.05, 1.1, 2.2, 0.1, mat(o.open ? 0x2f6db0 : 0x7a5b3c), false); sign([o.loo], 1.2, 0.28, bx, 2.45, n + 0.07, 0, { size: 46 });
    W.roomDoors.push({ id: 'any', any: true, room: id, x: bx, z: n + 0.1, label: o.looLabel }); }
    if (o.sign) sign(o.sign, 2.6, 0.5, cx - 1.5, o.open ? 1.7 : 2.4, n + 0.07, 0, { size: 40 });
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.95, 18), mat(0x4fa066, { emissive: 0x12381f })), b = { x: cx - w / 2 + 0.7, z: s - 0.8, room: id }; bin.position.set(b.x, 0.48, b.z); scene.add(bin); solid(b.x, b.z, 0.7, 0.7); Object.assign(b, { home: { x: b.x, z: b.z }, box: W.boxes.at(-1), parts: [bin] }); W.bins.push(b);
    b.parts.push(sign(['TRASH'], 0.8, 0.26, b.x, 2.15, b.z, Math.PI * 0.75 - Math.PI / 2, { bg: '#0c2a16', fg: '#8dffb0', size: 120, glow: true })); b.parts.push(sign(['TRASH'], 0.8, 0.26, b.x, 2.15, b.z, Math.PI * 0.75 + Math.PI / 2, { bg: '#0c2a16', fg: '#8dffb0', size: 120, glow: true }));
    for (const [type, dx, dz] of o.food) { const p = platter(scene, W.kinds, cx + dx, cz + dz, rand, type, id); W.platters.push(p); solid(p.x, p.z, 4.9, 1.5); }
    W.rooms[id] = { cx, cz, w, d, color: o.light, back, exit: { x: cx, z: s }, enter: { x: cx, z: s - 1.3, yaw: 0 } };
  };
  W.rooms = {}; W.roomDoors = [];
  room('patio', -100, -10, 16, 13, { wall: 0x5b4632, floor: 0x5f625f, open: true, light: 0xffd9a0, loo: 'PORTABLE', looLabel: 'Portable toilet', sign: ['This is a smoke-free patio.'], food: [['scampi', -3.6, -1.5], ['peel', 3.2, -1.5]] });
  room('vip', 100, -10, 14, 12, { wall: 0x4a1526, floor: 0x2a1016, light: 0xff9a60, loo: 'RESTROOM', looLabel: 'Private bathroom', sign: ['Discretion is complimentary.'], food: [['skewer', -3.2, -1.2], ['flambe', 3.2, -1.2]] });
  room('kitchen', 100, -50, 16, 13, { wall: 0x8e979c, floor: 0x6d7478, light: 0xe8f4ff, loo: 'STAFF', looLabel: 'Staff bathroom', sign: ['Employees must wash hands.', 'Others may watch.'], food: [['live', -3.4, -1]] });
  for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe3b0 })); b.position.set(-107 + i * 0.67, 3 - Math.sin(i / 21 * Math.PI * 3) ** 2 * 0.35, -12 + (i % 2) * 0.2); scene.add(b); }
  for (let i = 0; i < 12; i++) box(-112 + i * 2.2, 3 + (i * 7 % 5), -34, 2.1, 6 + (i * 7 % 5) * 2, 2, mat(0x20232e), false);
  // Chef's counter, with three numbered flags and nothing to explain them; and the freezer
  box(104.2, 0.45, -51.2, 3.2, 0.9, 1.1, mat(0xb9c0c5, { metalness: 0.7, roughness: 0.35 }));
  W.protoSigns = []; W.protos = [0, 1, 2].map(i => { const x = 103.2 + i, z = -51.2, m = new THREE.Mesh(W.kinds.proto, mat([0xffffff, 0xd8ffb0, 0xffb0c8][i], { vertexColors: true, emissive: 0x1a1030 })); m.scale.setScalar(2.6); m.position.set(x, 0.98, z); m.rotation.x = -1.4; scene.add(m); W.protoSigns.push(sign(['No. ' + (i + 1)], 0.3, 0.16, x, 1.28, z - 0.2, 0, { size: 130 })); return { x, y: 1, z, mesh: m }; });
  W.freezerDoor = box(94, 1.1, -56.44, 1.5, 2.2, 0.1, mat(0xd6dde0, { metalness: 0.8, roughness: 0.25 }), false); sign(['FREEZER', 'It is fine.'], 1.1, 0.42, 94, 2.6, -56.42, 0, { size: 70 }); W.freezer = { x: 94, y: 1.3, z: -56.4 };
  W.dent = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 18), mat(0xe2e9ec, { metalness: 0.8, roughness: 0.22 })); b.scale.set(1, 1.15, 0.3); W.dent.add(b); for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.16 + (i % 3) * 0.07, 0.01), mat(0x6f797e)); const a = i * 0.9 + 0.2; c.position.set(Math.cos(a) * 0.37, Math.sin(a) * 0.42, 0.01); c.rotation.z = a - Math.PI / 2; W.dent.add(c); } } W.dent.position.set(0.15, 0.2, 0.05); W.dent.visible = false; W.freezerDoor.add(W.dent);
  // Doors in the hall that lead to them
  W.portals = [{ to: 'patio', x: -13.95, z: -19.5, out: { x: -12.9, z: -19.5, yaw: -Math.PI / 2 } }, { to: 'vip', x: 13.95, z: -20.4, out: { x: 12.9, z: -20.4, yaw: Math.PI / 2 } }, { to: 'kitchen', x: 13.95, z: -12, out: { x: 12.9, z: -12, yaw: Math.PI / 2 } }];
  const patioDoor = box(-13.96, 1.1, -19.5, 0.06, 2.2, 1.2, mat(0x2f5a4a), false); sign(['PATIO'], 1, 0.34, -13.95, 2.5, -19.5, Math.PI / 2, { size: 88 });
  const vipDoor = box(13.96, 1.1, -20.4, 0.06, 2.2, 1.2, mat(0x5a1228), false); sign(['VIP'], 1, 0.34, 13.95, 2.5, -20.4, -Math.PI / 2, { size: 100, bg: '#1a0a10', fg: '#e8c46a' });
  { const x = -5.5, z = -14.3, p = platter(scene, W.kinds, x, z, rand, 'fried'); W.platters.push(p); solid(x, z, 4.9, 1.5); sign(['FRIED'], 0.7, 0.22, x, 0.6, z + 0.72, 0, { size: 110 }); }      // last, so older saves keep their order
  buildRoof(W, scene, { box, mat, sign, room, rand }); buildSmoker(W, scene, { mat, box }); buildSuite(W, scene, { box, mat, sign, room });
  W.portals.push({ to: 'roof', x: 13.95, z: -6.4, out: { x: 12.9, z: -6.4, yaw: Math.PI / 2 } });
  const roofDoor = box(13.96, 1.1, -6.4, 0.06, 2.2, 1.2, mat(0x3a4a6a), false); sign(['ROOF', 'Authorized personnel'], 1.1, 0.4, 13.95, 2.55, -6.4, -Math.PI / 2, { size: 60 });
  // The elevator. Its door slides nowhere and opens like a door, because it was cheaper.
  W.portals.push({ to: 'exec', x: -13.95, z: -4.6, out: { x: -12.9, z: -4.6, yaw: -Math.PI / 2 } });
  const liftDoor = box(-13.96, 1.1, -4.6, 0.06, 2.2, 1.2, mat(0xc9a85a, { metalness: 0.8, roughness: 0.25 }), false); sign(['EXECUTIVE SUITE', 'Please knock. Then please reconsider.'], 1.7, 0.42, -13.95, 2.6, -4.6, Math.PI / 2, { size: 44, bg: '#1a120a', fg: '#e8c46a' });
  // Once a room is open to you its door stands ajar, with that room's light coming through
  const spillMap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, '#fff'); f.addColorStop(0.45, '#777'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  for (const [id, color, door] of [['patio', 0xffc56e, patioDoor], ['vip', 0xff5a3c, vipDoor], ['kitchen', 0xcfeeff, W.kitchenDoor], ['roof', 0x7f9cff, roofDoor], ['exec', 0xffd27a, liftDoor]]) {
    const p = W.portals.find(p => p.to === id), side = Math.sign(p.x), glow = new THREE.Group(), c = new THREE.Color(color), lit = new THREE.MeshBasicMaterial({ color: c }), add = o => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...o });
    const way = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: c.clone().lerp(new THREE.Color(0xffffff), 0.35) })); way.position.set(side * 13.915, 1.1, p.z); way.rotation.y = -side * Math.PI / 2; glow.add(way);
    for (const [w, h, y, z] of [[0.1, 2.3, 1.15, -0.68], [0.1, 2.3, 1.15, 0.68], [1.46, 0.1, 2.28, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, w), lit); m.position.set(side * 13.92, y, p.z + z); glow.add(m); }
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.6).rotateX(-Math.PI / 2), add({ map: spillMap, opacity: 0.6 })), haze = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.2), add({ map: spillMap, opacity: 0.4 })); spill.position.set(side * 12.2, 0.014, p.z); haze.position.set(side * 13.975, 1.4, p.z); haze.rotation.y = -side * Math.PI / 2; glow.add(spill, haze);
    const gloom = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: 0x050407 })); gloom.position.copy(way.position); gloom.rotation.copy(way.rotation); gloom.visible = false; scene.add(gloom);      // open, but nobody has put a light on for you
    glow.visible = false; scene.add(glow); Object.assign(p, { glow, spill, haze, color: c, door, shut: door.position.clone() });
    p.ajar = (on, lights) => { glow.visible = on && lights; gloom.visible = on && !lights; if (p.isAjar === on) return; p.isAjar = on; const a = 1.25; if (on) { door.position.set(p.shut.x - side * (0.6 * Math.sin(a) + 0.05), p.shut.y, p.shut.z + 0.6 - 0.6 * Math.cos(a)); door.rotation.y = side * a; } else { door.position.copy(p.shut); door.rotation.y = 0; } };
  }
  // The way back always stands open, with the party's light coming in
  for (const { back, exit } of Object.values(W.rooms)) {
    const c = new THREE.Color(0xb06aff), a = 1.25, lit = new THREE.MeshBasicMaterial({ color: c }), add = opacity => new THREE.MeshBasicMaterial({ color: c, map: spillMap, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    back.position.set(exit.x + 0.6 - 0.6 * Math.cos(a), 1.1, exit.z - 0.05 - 0.6 * Math.sin(a)); back.rotation.y = -a;
    const way = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: c.clone().lerp(new THREE.Color(0xffffff), 0.3) })); way.position.set(exit.x, 1.1, exit.z - 0.035); way.rotation.y = Math.PI; scene.add(way);
    for (const [w, h, x, y] of [[0.1, 2.3, -0.68, 1.15], [0.1, 2.3, 0.68, 1.15], [1.46, 0.1, 0, 2.25]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), lit); m.position.set(exit.x + x, y, exit.z - 0.03); scene.add(m); }
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.8).rotateX(-Math.PI / 2), add(0.3)); spill.position.set(exit.x, 0.014, exit.z - 1.5); scene.add(spill);
  }
  W.doorLight = new THREE.PointLight(0xffffff, 0, 11, 1.2); W.doorLight.position.set(0, 2.2, -19); scene.add(W.doorLight);
  // Mops, each in a yellow bucket: by the restrooms, by the patio door, and one in every other room
  W.mops = [[0, -27.35, null], [-13.2, -17.1, null], ...Object.entries(W.rooms).map(([id, r]) => [r.cx - r.w / 2 + 0.7, r.cz + r.d / 2 - 2.3, id])].map(([x, z, room]) => {
    const yellow = mat(0xf2c21c, { roughness: 0.5, emissive: 0x2a2000 }), b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.4, 18, 1, true), yellow); yellow.side = THREE.DoubleSide; b.position.set(x, 0.2, z);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.02, 18), mat(0x6c8088, { roughness: 0.1 })); water.position.set(x, 0.3, z);
    const mop = mopModel(); mop.position.set(x, 0.22, z); mop.rotation.z = x < 0 ? -0.16 : 0.16; scene.add(b, water, mop); solid(x, z, 0.5, 0.5); return { x, z, room, mop };
  });
  // Two lights that go wherever you go, so the hall doesn't pay for rooms nobody is in
  W.roomLights = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 16, 1.4); l.position.set(0, -20, 0); scene.add(l); return l; });

  // Lights
  scene.add(new THREE.HemisphereLight(0xb9b0d8, 0x3a3040, 1.15));
  W.club = [0xff2d78, 0x2d7bff, 0x9b3dff, 0x22d3a6].map((c, i) => {
    const l = new THREE.PointLight(c, 20, 14, 1.5); l.position.set(i % 2 ? 7 : -6, 3.7, i < 2 ? -7.5 : -18.5); scene.add(l); return l;
  });
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 2), mat(0xffffff, { metalness: 1, roughness: 0.12, flatShading: true })); ball.position.set(0.5, 3.5, -15.5); scene.add(ball); W.ball = ball;

  // Mirror set, far away from everything
  const M = MIRROR, tile = mat(0xbcd0d2, { roughness: 0.3 });
  box(M.x, 1.6, M.z - 2.4, 5, 3.4, 0.1, tile, false);
  for (const [w, h, x, y] of [[2.1, 0.1, 0, 2.38], [2.1, 0.1, 0, 0.98], [0.1, 1.5, -1.02, 1.68], [0.1, 1.5, 1.02, 1.68]]) box(M.x + x, y, M.z - 0.5, w, h, 0.08, mat(0xb08d4a, { metalness: 0.7, roughness: 0.3 }), false);
  box(M.x - 2.1, 1.6, M.z - 0.5, 2.1, 3.4, 0.06, tile, false); box(M.x + 2.1, 1.6, M.z - 0.5, 2.1, 3.4, 0.06, tile, false);
  box(M.x, 0.44, M.z - 0.5, 2.1, 1, 0.06, tile, false); box(M.x, 2.92, M.z - 0.5, 2.1, 1, 0.06, tile, false);
  box(M.x, 0.85, M.z - 0.25, 1.5, 0.14, 0.5, mat(0xffffff, { roughness: 0.2 }), false);
  const ml = new THREE.PointLight(0xfff3e0, 12, 7, 1.6); ml.position.set(M.x, 2.6, M.z - 0.9); scene.add(ml);
  const ml2 = new THREE.PointLight(0xffffff, 6, 5, 1.6); ml2.position.set(M.x, 2.4, M.z + 0.6); scene.add(ml2);

  // Car
  const car = new THREE.Group(), red = mat(0xb3202a, { metalness: 0.5, roughness: 0.3 });
  for (const [g, m, x, y, z] of [[[4.2, 0.7, 1.8], red, 0, 0.65, 0], [[2.2, 0.6, 1.6], mat(0x111820, { roughness: 0.1 }), -0.2, 1.25, 0]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(...g), m); o.position.set(x, y, z); car.add(o); }
  for (const x of [-1.35, 1.35]) for (const z of [-0.85, 0.85]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16), mat(0x0c0c0c)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.3, z); car.add(w); }
  for (const z of [-0.6, 0.6]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); l.position.set(2.1, 0.7, z); car.add(l); }
  car.position.set(-60, 0, 9); scene.add(car); W.car = car;
  W.sideCar = car.clone(); W.sideCar.position.set(mid, 0, -90); W.sideCar.rotation.y = -Math.PI / 2; scene.add(W.sideCar);
  return W;
}
