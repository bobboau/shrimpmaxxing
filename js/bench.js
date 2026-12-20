// What Chef is up to at the counter once the prototypes are done. A different thing every time you come in.
import * as THREE from '../vendor/three.webgpu.js';

const AT = { x: 104.2, y: 0.9, z: -51.22 }, STAND = -52.12;      // the top of the counter, and where Chef stands to work at it
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o }), steel = () => std(0xd5dade, { metalness: 0.75, roughness: 0.25 });
const wave = (t, k = 1) => 0.5 - 0.5 * Math.cos(t * k * Math.PI * 2), hop = (t, from, to) => t > from && t < to ? Math.sin((t - from) / (to - from) * Math.PI) : 0;

// Each one builds its things on the counter and returns what happens over time `t`: how far Chef leans, how high each hand is, and where they look.
// `put(geometry, material, x, y, z)`; `shrimp(scale, kind)` stands one up with its feet at y = 0.
const SCENES = {
  measure({ put, shrimp }) {
    const s = shrimp(2.4); s.position.set(0, 0, 0); const r = ruler(put, 0.34);
    return t => { const k = wave(t, 0.22); r.position.set(0.24 - 0.06 * k, 0.18, -0.16); s.rotation.y = hop(t % 7, 6.3, 6.8) * 0.5; return { lean: 0.25 + 0.14 * k, left: 0.5, right: 1.0 + 0.1 * k, rx: 0.24 - 0.06 * k, down: 0.35 }; };
  },
  drops({ put, shrimp, glow }) {
    const soup = put(new THREE.CylinderGeometry(0.135, 0.135, 0.24, 24), glow(0x62ff5a, 0.45), 0.2, 0.13, -0.08), s = shrimp(1.7, 'proto'); s.position.set(0.2, 0.04, -0.08);
    put(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 24, 1, true), std(0xd8f4ff, { transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), 0.2, 0.18, -0.08);
    const tube = put(new THREE.CylinderGeometry(0.012, 0.005, 0.18, 10), std(0xe8f8ff), 0.22, 0.56, -0.08), bulb = put(new THREE.SphereGeometry(0.032, 12, 8), std(0xb3261e), 0.22, 0.67, -0.08), drop = put(new THREE.SphereGeometry(0.014, 8, 6), glow(0x8dff70, 1), 0.22, 0.4, -0.08);
    return t => { const u = t % 3; drop.visible = u > 1 && u < 1.4; drop.position.y = 0.46 - 1.3 * (u - 1) ** 2; bulb.scale.x = 1 - 0.35 * hop(u, 0.6, 1.1); const hit = u > 1.4 ? Math.exp(-(u - 1.4) * 3) : 0; soup.material.emissiveIntensity = 0.7 + 2.2 * hit; s.rotation.z = Math.sin(t * 34) * 0.35 * hit; s.rotation.y = t * 0.3; return { lean: 0.12, left: 0.5, right: 1.62, rx: 0.22, down: 0.3, side: 0.25 }; };
  },
  reading({ put, shrimp }) {
    const s = shrimp(2.3); s.position.set(0.3, 0.045, 0.1); put(new THREE.CylinderGeometry(0.15, 0.16, 0.05, 20), std(0xa8324a), 0.3, 0.022, 0.1);      // it has a cushion
    const cream = std(0xf7f1df, { side: THREE.DoubleSide }), cover = put(new THREE.BoxGeometry(0.48, 0.012, 0.32), std(0x7a1f1f), -0.12, 0.008, 0); for (const k of [-1, 1]) put(new THREE.BoxGeometry(0.22, 0.03, 0.3), cream, -0.12 + k * 0.112, 0.026, 0).rotation.z = k * 0.06;
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) put(new THREE.BoxGeometry(0.15 - (i % 3) * 0.025, 0.003, 0.009), std(0x4a4038), -0.12 + k * 0.112, 0.046, -0.1 + i * 0.038); void cover;
    const leaf = new THREE.Group(); leaf.position.set(-0.12, 0.045, 0); const page = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28).rotateX(-Math.PI / 2).translate(0.1, 0, 0), cream); leaf.add(page); put(leaf);
    return t => { const u = t % 6; leaf.visible = u > 5.2; leaf.rotation.z = Math.PI * Math.min(1, Math.max(0, (u - 5.2) / 0.8)); const nod = hop(u, 2.2, 2.6) + hop(u, 2.7, 3.1); s.rotation.z = -0.28 * nod; return { lean: 0.2, left: 0.75, right: u > 5 ? 1.0 : 0.88 + 0.05 * Math.sin(t * 2.2), lx: -0.26, rx: u > 5 ? 0.05 : 0.02 + 0.05 * Math.sin(t * 0.9), down: 0.42, side: u > 2 && u < 3.3 ? 0.5 : -0.12 }; };
  },
  feeding({ put, shrimp }) {
    const big = shrimp(5); big.position.set(-0.22, 0, 0.08); const bowl = put(new THREE.SphereGeometry(0.16, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), std(0xf2efe6, { side: THREE.DoubleSide }), 0.42, 0.16, 0.05); void bowl;
    for (let i = 0; i < 9; i++) { const m = shrimp(1.1); m.position.set(0.42 + Math.cos(i * 2.4) * 0.08, 0.1 + (i % 3) * 0.02, 0.05 + Math.sin(i * 2.4) * 0.08); m.rotation.set(-1.2, i, i * 0.7); }
    const bite = shrimp(1.2), tongs = new THREE.Group(), m = steel(); for (const k of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.3), m); a.position.set(k * 0.014, 0, -0.14); a.rotation.y = -k * 0.08; tongs.add(a); } put(tongs);
    return t => { const u = t % 4, k = u < 1 ? 0 : Math.min(1, (u - 1) / 0.8), back = u > 2.2 ? Math.min(1, (u - 2.2) / 1) : 0, c = (k - back), x = 0.42 - 0.42 * c, y = 0.22 + 0.2 * c; tongs.position.set(x, y + 0.03, 0.1); tongs.rotation.set(0.25, 0, 0); bite.position.set(x, y - 0.06, 0.11); bite.visible = u < 1.9 && u > 0.4; big.scale.setScalar(1 + 0.07 * hop(u, 1.9, 2.4) + 0.012 * Math.sin(t * 2)); big.rotation.z = -0.12 * hop(u, 1.5, 2.2); return { lean: 0.15, left: 0.45, right: 1.05 + 0.3 * c, rx: x, down: 0.15, side: 0.35 - 0.7 * c }; };
  },
  weighing({ put, shrimp }) {
    const m = steel(), brass = () => std(0xd9ad4a, { metalness: 0.7, roughness: 0.3 }); put(new THREE.CylinderGeometry(0.1, 0.13, 0.03, 24), m, 0, 0.015, -0.06); put(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 12), m, 0, 0.26, -0.06);
    const beam = new THREE.Group(); beam.position.set(0, 0.5, -0.06); beam.add(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.018, 0.018), m)); put(beam);
    const pan = k => { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.02, 24), m); p.position.y = -0.28; g.add(p); for (const j of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.3, 5), m); w.position.set(j * 0.07, -0.14, 0); w.rotation.z = j * 0.46; g.add(w); } put(g); return { g, k }; }, A = pan(-1), B = pan(1);
    const s = shrimp(1.6); A.g.add(s); s.position.y = -0.27; [[0.045, 0.09, -0.06, 0], [0.04, 0.08, 0.05, 0.03], [0.035, 0.07, 0.03, -0.07], [0.038, 0.06, -0.05, 0.08]].forEach(([r, h, x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), brass()); w.position.set(x, -0.27 + h / 2, z); B.g.add(w); });
    const last = put(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 14), brass(), 0.39, 0.5, -0.06);
    return t => { const u = t % 5, k = Math.min(1, u / 1.6), tilt = 0.19 - 0.05 * hop(u, 1.6, 2.4); beam.rotation.z = tilt; for (const p of [A, B]) p.g.position.set(Math.cos(tilt) * 0.385 * p.k, 0.5 + Math.sin(tilt) * 0.385 * p.k, -0.06); last.visible = u < 4.4; last.position.set(0.39, B.g.position.y - 0.15 + (1 - k) * 0.3, -0.06); return { lean: 0.1, left: 0.4, right: u < 2 ? 1.45 - 0.3 * k : 0.7, rx: 0.39, down: 0.2, side: u < 2 ? 0.35 : -0.35 }; };
  },
  chess({ put, shrimp }) {
    const s = shrimp(2.8); s.position.set(-0.46, 0, 0); s.rotation.y = -0.5; const light = std(0xe9dcc0), dark = std(0x5a3a26); for (let i = 0; i < 36; i++) put(new THREE.BoxGeometry(0.07, 0.02, 0.07), (i + Math.floor(i / 6)) % 2 ? dark : light, -0.175 + (i % 6) * 0.07, 0.01, -0.13 + Math.floor(i / 6) * 0.07);
    const piece = (c, x, z, tall) => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, tall, 10), std(c)), b = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), std(c)); a.position.y = tall / 2; b.position.y = tall; g.add(a, b); g.position.set(0.175 - z * 0.07, 0.02, -0.13 + x * 0.07); put(g); return g; };
    [[0, 0, 0.07], [2, 0, 0.1], [3, 0, 0.09], [1, 1, 0.045], [4, 1, 0.045]].forEach(p => piece(0x2b2b30, ...p)); const mine = [[1, 5, 0.07], [3, 5, 0.1], [0, 4, 0.045], [2, 4, 0.045], [5, 4, 0.045]].map(p => piece(0xfaf6ea, ...p))[3];
    return t => { const u = t % 9, k = Math.min(1, Math.max(0, (u - 6) / 0.8)) - Math.min(1, Math.max(0, (u - 8.4) / 0.6)); mine.position.x = 0.175 - (4 - k) * 0.07; mine.position.y = 0.02 + 0.03 * hop(u, 6, 6.8); s.rotation.z = 0.02 * Math.sin(t * 1.3); s.position.x = -0.46 + 0.06 * hop(u, 5.8, 7); return { lean: 0.28, left: 0.85, right: 2.35, rx: 0.07, short: 0.6, down: 0.3 + (u > 6.8 && u < 8.2 ? 0.12 * Math.sin(t * 5) : 0) }; };
  },
  cloche({ put }) {
    const m = steel(); put(new THREE.CylinderGeometry(0.36, 0.33, 0.02, 32), m, 0, 0.012, -0.04); const lid = new THREE.Group(), d = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 14, 0, 6.3, 0, Math.PI / 2), m), k = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), m); k.position.y = 0.32; lid.add(d, k); lid.position.set(0, 0.022, -0.04); put(lid);
    const gap = put(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 24), new THREE.MeshBasicMaterial({ color: 0xff9a6a }), 0, 0.045, -0.04);
    return t => { const u = t % 4.5, j = hop(u, 0.4, 0.6) + hop(u, 0.75, 0.95) + 1.5 * hop(u, 2.6, 2.95); gap.visible = j > 0.15; lid.position.y = 0.022 + 0.06 * j; lid.rotation.set(0, 0, 0.16 * j * Math.sin(t * 3)); return { lean: 0.3 - 0.05 * j, left: 1.12 + 0.12 * j, right: 1.12 + 0.14 * j, lx: -0.17, rx: 0.17, down: 0.25 }; };
  },
  remeasure({ put, shrimp }) {
    const s = shrimp(8); s.position.set(-0.3, 0, 0.1); const r = ruler(put, 0.34);
    return t => { const k = wave(t, 0.16); r.position.set(0.24, 0.17 + 0.42 * k, -0.14); s.scale.set(1 + 0.02 * Math.sin(t * 1.7), 1 + 0.03 * Math.sin(t * 1.7), 1); s.rotation.y = 0.35 * hop(t % 8, 6, 7.6); return { lean: 0.12, left: 0.4, right: 0.95 + 0.75 * k, rx: 0.24, down: 0.2 - 0.5 * k, side: -0.4 }; };
  },
  // Only while Chef is waiting for tails. The soup rises as they go in.
  pot({ put, glow }) {
    const m = steel(); put(new THREE.CylinderGeometry(0.3, 0.28, 0.36, 32, 1, true), std(0xb9c0c6, { metalness: 0.75, roughness: 0.28, side: THREE.DoubleSide }), 0.06, 0.18, -0.02); put(new THREE.TorusGeometry(0.3, 0.014, 8, 36).rotateX(Math.PI / 2), m, 0.06, 0.36, -0.02); for (const k of [-1, 1]) put(new THREE.TorusGeometry(0.05, 0.012, 8, 16).rotateX(Math.PI / 2), m, 0.06 + k * 0.33, 0.29, -0.02);
    const soup = put(new THREE.CylinderGeometry(0.28, 0.28, 0.01, 28), glow(0xff7a4a, 1), 0.06, 0.1, -0.02), tails = Array.from({ length: 14 }, (_, i) => { const c = put(new THREE.ConeGeometry(0.03, 0.09, 5), std(i % 3 ? 0xe8582c : 0xf0896a)); c.rotation.set(i * 1.7, i, i * 2.3); return c; }), bubbles = Array.from({ length: 5 }, () => put(new THREE.SphereGeometry(0.03, 10, 8), glow(0xffa070, 1)));
    const spoon = new THREE.Group(), rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), std(0xb98a55)); rod.position.y = 0.2; spoon.add(rod); put(spoon);
    return (t, full = 0) => {
      const y = 0.09 + 0.23 * full, a = t * 1.7; soup.position.y = y; tails.forEach((c, i) => { c.visible = i < full * 14; const b = i * 2.4 + t * 0.5, r = 0.07 + (i % 4) * 0.05; c.position.set(0.06 + Math.cos(b) * r, y + 0.012 * Math.sin(t * 2 + i), -0.02 + Math.sin(b) * r); });
      bubbles.forEach((b, i) => { const u = (t * 0.7 + i * 0.2) % 1; b.scale.setScalar(0.2 + u); b.visible = u < 0.9; b.position.set(0.06 + Math.cos(i * 2.2) * 0.17, y, -0.02 + Math.sin(i * 2.2) * 0.17); });
      spoon.position.set(0.14 + Math.cos(a) * 0.1, y, -0.06 + Math.sin(a) * 0.08); spoon.rotation.set(-0.25, 0, -0.15); return { lean: 0.24, left: 0.5, right: 1.05 + 0.06 * Math.sin(a), rx: 0.2 + Math.cos(a) * 0.1, down: 0.4, side: 0 };
    };
  },
};
function ruler(put, long) { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.055, long, 0.008), std(0xf0c53a)); g.add(b); for (let i = 0; i < 13; i++) { const l = i % 3 ? 0.014 : 0.026, k = new THREE.Mesh(new THREE.BoxGeometry(l, 0.004, 0.002), std(0x2b2410)); k.position.set(-0.027 + l / 2, -long / 2 + 0.01 + i * (long - 0.02) / 12, 0.005); g.add(k); } put(g); return g; }
const IDS = Object.keys(SCENES).filter(k => k !== 'pot');

export function buildBench(W, scene) {
  const made = {}; let now = null, t = 0, up = 0;
  const make = id => {
    const g = new THREE.Group(); g.position.set(AT.x, AT.y, AT.z); scene.add(g);
    const put = (geo, m, x = 0, y = 0, z = 0) => { const o = geo.isObject3D ? geo : new THREE.Mesh(geo, m); if (!geo.isObject3D) o.position.set(x, y, z); g.add(o); return o; };
    const shrimp = (k, kind = 'cocktail') => { const geo = W.kinds[kind]; geo.computeBoundingBox(); const h = new THREE.Group(), m = new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, roughness: 0.45 })); m.scale.setScalar(k); m.position.y = -geo.boundingBox.min.y * k; h.add(m); g.add(h); return h; };
    const glow = (color, opacity) => std(color, { emissive: color, emissiveIntensity: 0.7, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
    return { g, act: SCENES[id]({ put, shrimp, glow }) };
  };
  return {
    ids: IDS,
    // In order the first time round, then anything you haven't seen in the last four visits
    next(was = []) { const left = IDS.filter(k => !was.slice(-4).includes(k)); return was.length < IDS.length ? IDS[was.length] : left[Math.floor(Math.random() * left.length)]; },
    step(dt, id, chef, busy, home, full) {
      if (id !== now) { if (made[now]) made[now].g.visible = false; if (id) (made[id] ??= make(id)).g.visible = true; now = id; t = 0; chef.group.position.z = id ? STAND : home.z; const { arms, waist, head } = chef.group.userData; if (!id) { waist.rotation.x = 0; head.rotation.set(0, 0, 0); arms.forEach((a, i) => { a.rotation.set(0, 0, 0); a.scale.y = 1; a.position.set(i ? 0.31 : -0.31, 1.08, 0.03); }); } }
      for (const s of W.protoSigns) s.visible = !id; if (!id) return;
      t += dt; const a = made[id].act(t, full), u = chef.group.userData; up += ((busy ? 0 : 1) - up) * Math.min(1, dt * 6);      // stands up straight to talk to you
      u.waist.rotation.x = a.lean * up; u.head.rotation.set((a.down - a.lean * 0.3) * up, (a.side || 0) * up, 0);
      [[a.left, a.lx, 1, -0.31], [a.right, a.rx, a.short || 1, 0.31]].forEach(([r, x, long, at], i) => {      // `lx`, `rx`: how far across each hand is
        const b = r * up, half = 0.28 * (1 + (long - 1) * up), c = Math.max(-0.9, Math.min(0.9, (((x ?? at) - at) * up) / (2 * half))), cos = Math.sqrt(1 - c * c), m = u.arms[i];
        m.scale.y = half / 0.28; m.rotation.set(-b, 0, Math.asin(c)); m.position.set(at + half * c, 1.36 - half * cos * Math.cos(b), 0.03 + half * cos * Math.sin(b));
      });
    },
  };
}
