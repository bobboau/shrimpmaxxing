// The fight: shell, sauce, climb, inhale. The creature itself is in giga.js, the words are T.BOSS, the numbers are TUNE.boss.
import * as THREE from '../vendor/three.webgpu.js';
import { buildSmoke } from './smoke.js';
import { buildToque } from './shapes.js';
import { wet, chunkGeometry, buildTongs } from './meat.js';
import { buildAura } from './aura.js';
import { buildGiga, SPOTS, SIZE } from './giga.js';
import { touchHTML, touchText } from './touch.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const COLORS = { cocktail: 0xb3200f, lemon: 0xf7e04a, horseradish: 0xf3eeda }, KINDS = Object.keys(COLORS);
const HOLE = { x: 13.6, z: -15.8 }, STREET = { x: 0, z: 8.6 }, SPOTS_BAR = [{ x: -9.9, z: -16.9 }, { x: 10.6, z: -6.1 }, { x: 2, z: -26.8 }, { x: -11.5, z: -3.2 }];

export function buildBoss(H) {
  const { scene, W, me, camera, ui, audio, T, TUNE, resolve } = H, B = TUNE.boss, L = T.BOSS, giga = buildGiga(scene), aura = buildAura(scene), o3 = new THREE.Object3D(), C = new THREE.Color(); giga.g.visible = false;
  let S = null; const pos = p => p.group.position, $ = id => document.getElementById(id), name = p => p === H.ceo ? 'the CEO' : p.talks?.name.replace(/^(The|Someone) /, (_, w) => w.toLowerCase() + ' ') || 'somebody';

  // ---------- Things that get broken ----------
  const ceil = (() => {      // two-metre tiles, hidden behind the ordinary ceiling until something comes through it
    const n = 14, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1.98, 0.14, 1.98), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), n * n), list = []; m.frustumCulled = false; m.visible = false; scene.add(m);
    for (let i = 0; i < n * n; i++) { list.push({ x: -13 + (i % n) * 2, z: -27 + Math.floor(i / n) * 2 }); m.setColorAt(i, C.set(0x15121c)); }
    const set = (i, t) => { o3.position.set(t.x + (t.dx || 0), t.y, t.z + (t.dz || 0)); o3.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0); o3.scale.setScalar(t.s || 1); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); m.instanceMatrix.needsUpdate = true; };
    return { mesh: m, reset() { m.visible = false; W.ceiling.visible = true; list.forEach((t, i) => { Object.assign(t, { y: 4.27, v: 0, down: false, still: true, rx: 0, ry: 0, rz: 0, dx: 0, dz: 0, s: 1 }); set(i, t); }); },
      smash(x, z, r) { m.visible = true; W.ceiling.visible = false; let n = 0; for (const t of list) if (!t.down && Math.hypot(t.x - x, t.z - z) < r + (t.x * 7.3 + t.z * 3.1) % 0.9) { Object.assign(t, { down: true, still: false, v: rnd(-1, 1), wx: rnd(-3, 3), wz: rnd(-3, 3), vx: rnd(-1, 1), vz: rnd(-1, 1), s: rnd(0.35, 0.6) }); n++; } if (n) { audio.noise(0.5, 260, 0.5); S.shake = Math.max(S.shake, 0.4); } return n; },
      step(dt) { list.forEach((t, i) => { if (t.still) return; t.v -= 12 * dt; t.y += t.v * dt; t.rx += t.wx * dt; t.rz += t.wz * dt; t.dx += t.vx * dt; t.dz += t.vz * dt; if (t.y < 0.05) { t.y = 0.05; t.rx = t.rz = 0.06; t.still = true; } set(i, t); }); } };
  })(); ceil.reset();
  // Anything that flies about and lands: rubble, ice, splinters, chunks of shell and meat
  const pool = (geo, skin, N) => {
    const m = new THREE.InstancedMesh(geo, skin, N), list = Array.from({ length: N }, () => ({ s: 0 })); let nth = 0; m.frustumCulled = false; scene.add(m); m.setColorAt(0, C.set(0xffffff));
    return { clear() { for (const b of list) b.s = 0; this.step(0); },
      add(p, color, s, speed = 4, o = {}) { const b = list[nth]; m.setColorAt(nth, C.set(color)); if (m.instanceColor) m.instanceColor.needsUpdate = true; nth = (nth + 1) % N; const a = rnd(0, 6.283); Object.assign(b, { x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * rnd(0.2, 1) * speed, vy: rnd(0.2, 1) * speed, vz: Math.sin(a) * rnd(0.2, 1) * speed, s, r: rnd(0, 6), w: rnd(-9, 9), t: 0, to: null, life: 9, kx: rnd(0.6, 1.5), ky: rnd(0.5, 1.2), ...o }); },
      spray(p, color, n, s, speed) { for (let i = 0; i < n; i++) this.add({ x: p.x + rnd(-0.4, 0.4), y: p.y + rnd(-0.3, 0.3), z: p.z + rnd(-0.4, 0.4) }, color, s * rnd(0.5, 1.4), speed); },
      step(dt) {
        list.forEach((b, i) => {
          if (b.s <= 0) { o3.scale.setScalar(0); o3.position.set(0, -50, 0); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); return; } b.t += dt; let s = b.s;
          if (b.to) { const k = Math.min(1, b.t / b.dur), q = b.to(), e = k * k; o3.position.set(b.x + (q.x - b.x) * e + Math.sin(b.r) * Math.sin(k * 3.14) * 0.7, b.y + (q.y - b.y) * e + Math.cos(b.r) * Math.sin(k * 3.14) * 0.6, b.z + (q.z - b.z) * e); s *= 1 - 0.8 * k * k; if (k >= 1) { b.s = 0; b.done?.(); } }
          else { b.vy -= 11 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < b.s * 0.6) { b.y = b.s * 0.6; b.vy *= -0.3; b.vx *= 0.6; b.vz *= 0.6; b.w *= 0.5; } if (b.t > b.life) b.s = Math.max(0, b.s - dt * 0.3); o3.position.set(b.x, b.y, b.z); }
          o3.rotation.set(b.r + b.t * b.w, b.r + b.t * b.w * 0.7, 0); o3.scale.set(s * b.kx, s * b.ky, s); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
        }); m.instanceMatrix.needsUpdate = true;
      } };
  };
  const bits = pool(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 260), torn = chunkGeometry(), meat = pool(torn, wet(), 120);
  const shots = (() => { const N = 60, m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 }), N); m.frustumCulled = false; scene.add(m); m.setColorAt(0, C.set(0xffffff)); return { m, N, list: [] }; })();
  // The ice sculpture is always there. Nobody knows what it is of.
  const ice = (() => { const g = new THREE.Group(), im = new THREE.MeshStandardMaterial({ color: 0xbfe6f7, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82, emissive: 0x0c2c3a }), stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 1.1), new THREE.MeshStandardMaterial({ color: 0xe9e1d2 })); stand.position.y = 0.35; const s = new THREE.Mesh(W.shrimpGeo, im); s.scale.setScalar(13); s.position.set(-0.05, 1.3, 0); s.rotation.z = -0.5; g.add(stand, s); g.position.set(-9.4, 0, -4.4); scene.add(g); const b = { x0: -9.95, x1: -8.85, z0: -4.95, z1: -3.85, tall: false }; W.boxes.push(b); return { g, s }; })();
  const boxAt = (x, z) => W.boxes.find(b => x > b.x0 - 0.01 && x < b.x1 + 0.01 && z > b.z0 - 0.01 && z < b.z1 + 0.01);
  // The four columns holding the building up. A charge takes one out: a stump, a piece left hanging, and the rest on the floor.
  const props = W.columns.map((c, n) => {
    const paint = c.mesh.material, core = new THREE.MeshStandardMaterial({ color: 0xa29c94, roughness: 1 }), iron = new THREE.MeshStandardMaterial({ color: 0x5a3a28, metalness: 0.4, roughness: 0.7 }), g = new THREE.Group(), parts = []; g.position.set(c.x, 0, c.z); g.visible = false; scene.add(g);
    const block = (to, w, h, y, m = paint) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); o.position.y = y; to.add(o); return o; }, torn = (to, y, up) => { for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 + (i * 5 % 4) * 0.035), core); o.position.set((i % 3 - 1) * 0.28, y + up * (i * 7 % 5) * 0.035, (Math.floor(i / 3) - 1) * 0.28); o.rotation.set(i, i * 2, 0); to.add(o); } for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.5, 6), iron); o.position.set(i % 2 ? 0.27 : -0.27, y + up * 0.24, i > 1 ? 0.27 : -0.27); o.rotation.set((i * 3 % 5 - 2) * 0.16, 0, (i * 2 % 5 - 2) * 0.2); to.add(o); } };
    block(g, 0.9, 0.55, 0.275); torn(g, 0.56, 1); block(g, 0.9, 0.6, c.h - 0.3); torn(g, c.h - 0.61, -1); const tall = (c.h - 1.15) / 3;
    for (let i = 0; i < 3; i++) { const p = new THREE.Group(); block(p, 0.88, tall * 0.9, 0); torn(p, tall * 0.43, 0.5); torn(p, -tall * 0.43, -0.5); g.add(p); parts.push({ p, y: 0.55 + tall * (i + 0.5), out: 1.05 + i * (tall * 0.9 + 0.2), spin: (i - 1) * 0.35 + n * 0.1 }); } return { id: 'column', x: c.x, z: c.z, mesh: c.mesh, g, parts, color: 0xa29c94, box: boxAt(c.x, c.z), h: c.h, t: 9, dir: 0 };
  });
  const lying = p => { const k = Math.min(1, p.t / 0.75), e = k * k; for (const q of p.parts) { const d = q.out * e; q.p.position.set(Math.sin(p.dir) * d, q.y + (0.46 - q.y) * e, Math.cos(p.dir) * d); q.p.rotation.set(0, p.dir + q.spin * e, 0); q.p.rotateX(Math.PI / 2 * e); } };
  const tables = [
    ...W.platters.filter(p => !p.room).map(p => ({ id: 'buffet', x: p.x, z: p.z, g: p.pile.parent, color: 0xe9e1d2, p })), { id: 'ice', x: -9.4, z: -4.4, g: ice.g, color: 0xbfe6f7 }, { id: 'bar', x: -11.4, z: -12, color: 0x5a3216, forever: true },
  ].map(p => ({ ...p, box: boxAt(p.x, p.z) }));      // things in its way. It goes straight through all but the bar
  const rounds = W.tables.map(t => ({ ...t, boxes: [boxAt(t.x, t.z), ...t.chairs.map(c => boxAt(c.x, c.z))], home: t.parts.map(m => ({ p: m.position.clone(), r: m.rotation.clone() })) }));
  const solids = [[-5, -7], [6.5, -9], [-6, -18], [5.5, -20], [9, -2.6], [12.6, -5.1]].map(([x, z]) => boxAt(x, z));
  const gone = new Set(), drop = b => { const i = W.boxes.indexOf(b); if (i >= 0) { W.boxes.splice(i, 1); gone.add(b); } };
  // The hole in the kitchen wall, and the front wall once it has left through it
  const jag = (w, h, color) => { const s = new THREE.Shape(), n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = i % 2 ? 1 : 0.8; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * w * k, Math.max(0, h * 0.5 + Math.sin(a) * h * 0.55 * k)); } return new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); };
  const hole = jag(3, 4.1, 0x050307); hole.position.set(HOLE.x + 0.35, 0, HOLE.z); hole.rotation.y = -Math.PI / 2; hole.visible = false; scene.add(hole); const glow = jag(3.3, 4.2, 0x7a1c10); glow.position.set(HOLE.x + 0.37, 0, HOLE.z); glow.rotation.y = -Math.PI / 2; glow.visible = false; scene.add(glow);
  const stubs = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0x4b2f2b }), b = (x, y, sx, sy, rz = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.3), m); q.position.set(x, y, 0.15); q.rotation.z = rz; stubs.add(q); }; for (const s of [-1, 1]) { b(s * 12.3, 3, 16.5, 6); for (let i = 0; i < 5; i++) b(s * (4 - (i * 37 % 10) / 13), 0.5 + i * 1.15, 1.2, 1.2, i * 1.3); } stubs.visible = false; scene.add(stubs); }
  const stubBoxes = [-1, 1].map(s => ({ x0: s > 0 ? 4 : -20.5, x1: s > 0 ? 20.5 : -4, z0: 0, z1: 0.3, tall: true }));
  const blockade = new THREE.Group(); for (let i = 0; i < 12; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(rnd(0.5, 1.3), rnd(0.3, 0.8), rnd(0.4, 0.8)), new THREE.MeshStandardMaterial({ color: [0x51433c, 0x3a3050, 0x6b5b52][i % 3] })); q.position.set(-1.1 + (i % 4) * 0.75, 0.25 + Math.floor(i / 4) * 0.55, -0.35); q.rotation.set(rnd(-0.3, 0.3), rnd(0, 3), rnd(-0.3, 0.3)); blockade.add(q); } blockade.visible = false; scene.add(blockade); const blockBox = { x0: -1.6, x1: 1.6, z0: -0.7, z1: 0.3, tall: true };

  // Sauce comes from the tables, like it has all night. If a table goes over, its bowls end up on the floor, the right way up.
  const bowls = tables.filter(p => p.p).flatMap(p => KINDS.map((k, i) => {
    const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.18, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })), f = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 20), new THREE.MeshStandardMaterial({ color: COLORS[k], roughness: 0.3 })); b.position.y = 0.09; f.position.y = 0.18; g.add(b, f); g.position.set(p.x - 1 + i, 0, p.z + 1.5); g.visible = false; scene.add(g);
    return { k, p, g, get at() { return p.broken ? { x: g.position.x, y: 0.18, z: g.position.z } : p.p.at[k]; } };
  }));
  const bowlAhead = () => { if (!S.gun || S.phase > 3 || S.ride || S.cut || S.card || S.sick || canClimb()) return null; const d = aimDir(); let best = null, off = 0.34; for (const b of bowls) { const a = b.at, v = V3(a.x - camera.position.x, a.y - camera.position.y, a.z - camera.position.z), l = v.dot(d), o = v.addScaledVector(d, -l).length(); if (l > 0 && Math.hypot(a.x - me.x, a.z - me.z) < 2.9 && o < off) { off = o; best = b; } } return best; };
  function takeSauce(b) { S.kind = b.k; S.tank[b.k] = 100; S.empty = 0; S.held = false; S.dip = 0.35; audio.pick(); audio.noise(0.2, 700, 0.25); if (!S.toldBowl) { S.toldBowl = true; note(L.TOOK(T.SAUCES[b.k]), 'big', 3500); } }

  // ---------- Pointers: what to stand behind, and where it is about to go ----------
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff2a18, transparent: true, opacity: 0.4, depthWrite: false })); lane.visible = false; lane.position.y = 0.03; lane.rotation.order = 'YXZ'; scene.add(lane);
  const circle = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff2a18, transparent: true, opacity: 0.75, depthWrite: false })); circle.visible = false; circle.position.y = 0.035; scene.add(circle);
  const arrows = Array.from({ length: 6 }, () => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x8dffb0 }), c = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4), m), s = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), m); c.rotation.x = Math.PI; s.position.y = 0.45; g.add(c, s); g.visible = false; scene.add(g); return g; });
  const bottle = new THREE.Group(); { const glass = new THREE.MeshStandardMaterial({ color: 0xb3200f, roughness: 0.2 }), b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.15, 14), glass), n = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0xf4f0e6 })); n.position.y = 0.11; bottle.add(b, n); bottle.rotation.x = -1.35; bottle.position.set(0, 0.06, -0.13); bottle.glass = glass; bottle.visible = false; H.rightArm.add(bottle); }
  // The Absynth's stopper, once it's out: off over your shoulder
  const UNCORK = 0.9, cap = new THREE.Mesh(new THREE.SphereGeometry(0.034 * 0.55, 12, 8), W.absynth.children[0].material); cap.visible = false; scene.add(cap);
  const capStep = dt => { const q = S?.cap; if (!q) return; q.t += dt; q.v.y -= 9 * dt; cap.position.addScaledVector(q.v, dt); cap.rotation.x += dt * 14; if (cap.position.y < 0.03) { cap.position.y = 0.03; q.v.set(q.v.x * 0.4, Math.abs(q.v.y) * 0.3, q.v.z * 0.4); } if (q.t > 2.5) { S.cap = null; cap.visible = false; } };
  const abs = W.absynth.clone(); abs.scale.setScalar(0.55); abs.visible = false; abs.position.set(0, 0.08, -0.12); abs.rotation.x = -0.5; H.leftArm.add(abs);
  const cigs = buildSmoke(H.bartender, scene, audio); let lit = false; const got = document.createElement('div'); got.id = 'obtained'; got.textContent = L.GOT; got.hidden = true; $('hud').append(got);
// The shrimp you met and left alone. The same ones, out where everybody can see them, hanging on to its legs.
  // Dozens of little parts each, so each is made into one piece, with its colours painted on. Only printed signs stay separate.
  const weld = g => {
    const out = new THREE.Group(), pos = [], nor = [], col = [], v = new THREE.Color(); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true);
    g.traverse(o => {
      if (!o.isMesh) return; const m = o.material; if (m.map) { const c = new THREE.Mesh(o.geometry, m); c.applyMatrix4(o.matrixWorld); out.add(c); return; }
      const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), P = q.attributes.position, N = q.attributes.normal, K = m.vertexColors && q.attributes.color, glow = m.emissive ? m.emissive.clone().multiplyScalar(m.emissiveIntensity * 0.5) : null;
      for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); v.copy(m.color); if (K) { v.r *= K.getX(i); v.g *= K.getY(i); v.b *= K.getZ(i); } if (glow) v.add(glow); col.push(v.r, v.g, v.b); }
    });
    const b = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) b.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); out.add(new THREE.Mesh(b, paint)); return out;
  }, paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
  const friends = Object.values(H.folk).map((f, n) => {
    const g = f.g.clone(), solid = new Map(), skin = new THREE.MeshStandardMaterial({ color: f.mats[0].color, roughness: 0.45 }); g.traverse(o => { if (o.isMesh) { if (!solid.has(o.material)) { const m = o.material.clone(); m.opacity = 1; m.transparent = false; solid.set(o.material, m); } o.material = solid.get(o.material); } });
    for (const k of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.1, 4, 8), skin); a.position.set(k * 0.035, 0.15, 0.085); a.rotation.set(Math.PI / 2 - 0.25, 0, k * 0.45); g.add(a); }      /* arms, for this */
    const one = weld(g); one.scale.setScalar(2); one.visible = false; scene.add(one); return { id: f.id, g: one, leg: giga.legs[[9, 8, 6, 7, 4, 5, 2, 3, 0, 1, 9, 8][n]], low: n > 9 ? 0.62 : 0.3 + (n * 7 % 5) * 0.05, n, off: false, p: V3(), v: 0 };
  });
  function marching(dt) {
    const R = S.rally; R.t += dt; const was = R.run; if (R.run >= 0) R.run += dt; if (was < 1.9 && R.run >= 1.9) { S.pose = { left: 'tuck', right: 'flail' }; S.shake = 0.6; audio.rumble(); }
    for (const f of friends) {
      const q = R.slot[f.id]; f.g.visible = !!q; if (!q) continue; const { k, x } = f.leg, walk = clamp((R.t - q.i * 0.07) / 2.7, 0, 1), step = S.t * 11 + f.n * 1.7, hop = Math.abs(Math.sin(step));
      f.p.set(q.x - 2.6 * (1 - walk), walk < 1 ? hop * 0.07 : R.talk === f.id ? Math.abs(Math.sin(S.t * 8)) * 0.04 : 0, q.z - 3 * (1 - walk)); let yaw = walk < 1 ? 0.72 : Math.PI / 2, roll = walk < 1 ? Math.sin(step) * 0.14 : Math.sin(S.t * 2 + f.n) * 0.03;
      if (R.run >= 0) { const e = clamp((R.run - q.i * 0.06) / 1.5, 0, 1), to = k.localToWorld(V3(x * 0.52 * (1 - f.low), -2.05 * (1 - f.low), 0)), gx = to.x - 0.17, gz = to.z + (f.n % 2 ? 0.1 : -0.1), gy = Math.max(0, to.y - 0.3); yaw = e < 1 ? Math.atan2(gx - f.p.x, gz - f.p.z) : Math.atan2(camera.position.x - gx, camera.position.z - gz); f.p.set(f.p.x + (gx - f.p.x) * e, gy * Math.max(0, (e - 0.8) / 0.2) + (e < 1 ? hop * 0.16 : 0), f.p.z + (gz - f.p.z) * e); roll = e < 1 ? Math.sin(step * 1.5) * 0.2 : Math.sin(S.t * 13 + f.n * 2) * 0.16; }
      f.g.rotation.set(0, yaw, roll); f.g.position.copy(f.p);
    }
  }
  function hangOn(dt) {
    if (S.rally) { marching(dt); return; }
    for (const f of friends) {
      f.g.visible = !!S.ready && S.friends.includes(f.id) && giga.g.visible; if (!f.g.visible) continue; const { k, l, x } = f.leg, far = Math.atan2(camera.position.x - f.p.x, camera.position.z - f.p.z);
      if (l.visible && !f.off) {      // behind the leg, looking round it at you
        const p = k.localToWorld(V3(x * 0.52 * (1 - f.low), -2.05 * (1 - f.low), 0)), side = f.n % 2 ? 0.1 : -0.1; f.p.set(p.x - Math.sin(far) * 0.17 + Math.cos(far) * side, Math.max(0, p.y - 0.3), p.z - Math.cos(far) * 0.17 - Math.sin(far) * side); const tug = S.drag * 0.5; f.g.rotation.set(0, far, Math.sin(S.t * 11 + f.n * 2) * (0.05 + tug * 0.35)); f.g.rotateX(-0.1 + Math.sin(S.t * 13 + f.n) * (0.04 + tug * 0.2));
      } else { f.off = true; f.v -= 12 * dt; f.p.y += f.v * dt; if (f.p.y <= 0) { f.p.y = 0; f.v = S.left > 0 ? 1.6 + (f.n % 4) * 0.3 : 2.4; } f.g.rotation.set(0, Math.atan2(S.x - f.p.x, S.z - f.p.z), 0); }      // the leg is gone. They got out of the way.
      f.g.position.copy(f.p);
    }
  }

  // ---------- The card at each step. Nothing moves until you have read it. ----------
  function card(n) {
    const c = L.CARDS[n]; S.card = { n, t: 0 }; const e = $('bosscard'); const card = `<small>${c.step}</small><h2>${c.title}</h2><ol>${c.how.map(h => `<li>${h}</li>`).join('')}</ol><p>${c.keys}</p><button>Click to start</button>`; e.innerHTML = H.touch ? touchHTML(card) : card; e.hidden = false; H.calm(); audio.good(); S.held = false;
  }
  const uncard = () => { if (S.card?.t > 0.5) { S.card = null; $('bosscard').hidden = true; S.held = false; audio.pick(); } };
  const note = (t, kind = 'big', ms = 4500) => ui.toast(t, kind, ms), said = (who, t, ms) => note(`${who}: "${t}"`, '', ms);
  const bark = (key, ms = 4500) => { const l = L[key], i = S.said[key] = (S.said[key] ?? -1) + 1; return l[Math.min(i, l.length - 1) === i ? i : i % l.length]; };
  const roar = t => { audio.boom(t.length); S.shake = Math.max(S.shake, 0.7); }, giant = t => { note(t, 'boom', 5000); roar(t); };

  // ---------- Beginning and ending ----------
  function clear() {
    if (S) for (const p of [...S.crowd, ...S.runners, ...S.staff]) { p.group.visible = true; p.group.rotation.x = p.group.rotation.z = 0; p.group.scale.setScalar(1); }
    if (S) for (const p of [...S.crowd, ...S.runners]) if (H.people.includes(p)) { pos(p).set(rnd(-8, 9), 0, rnd(-24, -4)); resolve(pos(p), 0.4); p.goal = null; }
    if (S?.husk) scene.remove(S.husk); if (S?.me) scene.remove(S.me); aura.g.visible = hat.visible = outline.visible = cap.visible = false; $('hud').classList.remove('cine'); S = null; audio.boss = 0; giga.g.visible = false; giga.g.position.y = -60; giga.g.scale.setScalar(SIZE); giga.strip(0); giga.heal(); giga.clean(); giga.armor(3); ceil.reset(); bits.clear(); meat.clear(); shots.list = []; drawShots(); $('hud').classList.remove('boss', 'trashed'); $('boss').hidden = $('bosscard').hidden = $('bossalert').hidden = true; $('tier').textContent = '';
    for (const p of [...H.people, ...H.STAFF, H.chef]) if (p.wild) calm(p);
    for (const b of gone) W.boxes.push(b); gone.clear(); for (const b of [...stubBoxes, blockBox]) { const i = W.boxes.indexOf(b); if (i >= 0) W.boxes.splice(i, 1); }
    for (const p of props) { p.broken = p.hurt = false; p.t = 9; p.g.visible = false; p.mesh.visible = true; p.mesh.rotation.set(0, 0, 0); } for (const p of tables) p.broken = false; for (const t of rounds) t.down = false; for (const p of tables) if (p.g) { p.g.rotation.set(0, 0, 0); p.g.position.y = 0; p.g.visible = true; } for (const t of rounds) t.parts.forEach((m, i) => { m.position.copy(t.home[i].p); m.rotation.copy(t.home[i].r); });
    for (const m of W.front.meshes) m.visible = true; hole.visible = glow.visible = stubs.visible = blockade.visible = lane.visible = circle.visible = bottle.visible = abs.visible = lit = false; got.hidden = true; cigs.off(); for (const f of friends) { f.g.visible = f.off = false; f.v = 0; } for (const a of arrows) a.visible = false; for (const b of bowls) b.g.visible = false; W.absynth.visible = true; W.car.rotation.set(0, 0, 0); W.car.position.y = 0;
  }
  function start(retry) {
    const s = H.sim.s; H.save(); clear(); ui.todo([]); $('toasts').replaceChildren();
    Object.assign(s, { run: null, pending: 0, incoming: [], bladder: 0, nausea: 0, plate: [], hand: [], stack: [], havePlate: false, dirty: false, tongs: null, cup: null, drink: null, mop: null, pushing: null, seat: null, quest: s.quest, room: 'hall' }); s.tells.length = 0; if (s.crate) s.crate.held = false;
    const guests = H.people.filter(p => p !== H.hr), trapped = [H.boat, guests[0], ...guests.filter(p => p !== H.boat && p !== guests[0])].slice(0, B.trapped), met = Object.keys(s.folk || {}), helpers = Object.values(s.folk || {}).includes('eaten') ? [] : met, pals = helpers.length;
    S = { phase: 0, t: 0, x: HOLE.x + 7, z: HOLE.z, yaw: -Math.PI / 2, state: 'in', st: 0, armor: 3, meat: 100, eaten: 0, left: 100, idle: 0, shake: 0, kind: 'cocktail', tank: { cocktail: 100, lemon: 100, horseradish: 100 }, used: { cocktail: 0, lemon: 0, horseradish: 0 }, said: {}, gone: [], crowd: trapped, runners: H.people.filter(p => !trapped.includes(p)), staff: H.STAFF.concat(H.chef), lost: 0, pals, friends: helpers, slow: Math.max(0.16, 1 - B.friend * pals), pose: { left: 'rest', right: 'rest' }, cool: 0, hurtAt: -9, retry, ceo: 'stage', sick: 0, dizzy: 0, moved: 0, look: 0, stuck: 0, tip: 0, trashed: false, hold: 0, water: 12 };
    for (const p of H.people) { H.bow(p, 0); p.dine = p.goal = null; pos(p).y = 0; } Object.assign(me, { x: 5.9, z: -25, pitch: 0.02 }); me.yaw = Math.atan2(-(pos(H.ceo).x - me.x), -(pos(H.ceo).z - me.z));      // where you can see him, the kitchen wall and the way out, past the pillar
    const g = pos(H.chef); g.set(8.3, 0, -17.6); H.chef.group.rotation.y = -2.4; S.crowd.forEach((p, i) => { if (Math.abs(pos(p).x) > 12 || pos(p).z > -2) pos(p).set(rnd(-6, 6), 0, rnd(-20, -6)); p.mind = 0; p.down = 0; });
    for (const p of H.people) { const g = pos(p); if (g.x > -3.5) { g.set(rnd(-11, -4), 0, rnd(-24, -8)); resolve(g, 0.4); } }      // nobody in front of him, or of the kitchen wall
    const spot = W.roomLights[0]; spot.color.set(0xfff0d8); spot.intensity = 22; spot.position.set(10.8, 3.5, -24.8);
    H.say(L.INTRO.map(([who, t, act]) => [who, t, ['boom', 'meal', 'ceo'].includes(act) ? watched : who === 'The CEO' && act === 'last' ? live(H.ceo) : who === 'The CEO' && act !== 'held' ? at(H.ceo, 1.5) : who === 'Chef' ? at(H.chef, 1.55) : act === 'held' ? heldAt : act === 'giant' || act === 'point' ? headAt : act === 'run' ? { x: -0.3, y: 1.2, z: -1, fov: 46 } : null, () => { S.rave = act === 'rave' || act === 'meal'; S.point = act === 'point'; return !act ? null : act === 'rave' ? null : act === 'point' ? roar(t) : act === 'boom' ? boom() : act === 'meal' ? () => S.state === 'enter' && S.st < 4.2 : act === 'ceo' ? () => S.state === 'enter' : act === 'run' ? (clearView(giga.head.getWorldPosition(V3())), scatter()) : act === 'held' ? thrown() : act === 'giant' ? roar(t) : act === 'last' ? (S.heard = true, null) : null; }, act === 'meal']), () => S.pals && S.heard ? rally() : fight(), true);      // Escape goes straight to the fight, as a retry does
  }
  // The ones you didn't eat. They walk in, say so, and go for its legs. Three fixed places to see it from.
  function rally() {
    const ids = S.friends, last = ids.includes('wendell') && ids.length > 1 ? ['wendell'] : [], who = [...ids.filter(i => !last.includes(i)).slice(0, 3 - last.length), ...last], order = [...who, ...ids.filter(i => !who.includes(i))], key = W.roomLights[0], G = L.GIANT;
    S.rally = { t: 0, run: -1, slot: Object.fromEntries(order.map((id, i) => { const n = Math.min(6, order.length - Math.floor(i / 6) * 6), c = i % 6, side = (c % 2 ? 1 : -1) * Math.ceil(c / 2) + (n % 2 ? 0 : 0.5); return [id, { x: -1.3 - Math.floor(i / 6) * 0.95, z: -15.4 + side * 0.8 + Math.floor(i / 6) * 0.4, i }]; })) }; S.film = true; S.eye = V3(); $('toasts').replaceChildren();
    S.crowd.forEach((p, i) => { if (!p.held && p !== H.ceo) pos(p).set(-11.5 + i * 0.9, 0, i % 2 ? -24.5 : -5); }); go('in'); S.x = 8.6; S.z = HOLE.z; S.yaw = -Math.PI / 2; audio.hush = true;
    const shot = (x, y, z, to) => { S.eye.set(x, y, z); me.x = x; me.z = z; me.yaw = Math.atan2(-(to.x - x), -(to.z - z)); me.pitch = Math.atan2(to.y - y, Math.hypot(to.x - x, to.z - z)); key.color.set(0xfff0dc); key.intensity = 26; key.position.set(x * 0.6 - 0.2, 3, z + 1.2); }, see = (x, y, z, fov, e) => ({ x, y: y - e + 1.64, z, fov });
    const front = () => shot(2.3, 0.75, -15.4, { x: -1.5, y: 0.5, z: -15.4 }), back = () => shot(-3.1, 1.45, -18.4, { x: 7, y: 2.6, z: -15.8 }), side = () => shot(1.8, 1.6, -19.4, { x: 7.4, y: 1.2, z: -15.8 }), wide = see(-1.5, 0.55, -15.4, 62, 0.75), q = id => S.rally.slot[id], up = see(6.6, 2.5, -15.7, 62, 1.45);
    H.say([['', '', wide, () => { front(); audio.squeak(6); return () => S.rally.t < 3.4; }], ...who.map(id => [ui.names[id], L.HELP(id, ids.length), see(q(id).x, 0.44, q(id).z, 26, 0.75), () => { front(); S.rally.talk = id; audio.squeak(14); return null; }]),
      [G, L.KIN, up, () => { S.rally.talk = null; back(); roar(L.KIN); return null; }], [ui.names[who[0]], L.SIDE(ids.length), see(q(who[0]).x, 0.44, q(who[0]).z, 26, 0.75), () => { front(); S.rally.talk = who[0]; audio.squeak(9); return null; }],
      ['', '', see(6.6, 1.2, -15.8, 66, 1.6), () => { S.rally.talk = null; S.rally.run = 0; side(); audio.squeak(20); return () => S.rally.run < 4; }]], () => { S.rally = null; S.film = undefined; S.eye = null; S.told = true; key.intensity = 0; Object.assign(me, { x: -1.6, z: -13 }); fight(); }, S.retry);
  }
  const at = (p, y) => ({ x: pos(p).x, y: y + pos(p).y, z: pos(p).z }), live = p => { const v = V3(), f = () => p.group.userData.head.getWorldPosition(v); return { get x() { return f().x; }, get y() { return f().y; }, get z() { return f().z; } }; };      /* live: wherever they are now, in a claw or not */
  function boom() {
    if (S.boomed) return; S.boomed = true; giga.g.visible = hole.visible = glow.visible = true; S.state = 'enter'; S.st = 0; S.shake = 1.6; audio.thud(); audio.rumble(); audio.noise(1.4, 220, 1); H.crack(false); H.flash(0.5);
    for (let i = 0; i < 46; i++) bits.add({ x: HOLE.x - 0.3, y: rnd(0.3, 4), z: HOLE.z + rnd(-2.6, 2.6) }, [0x3a3050, 0x51433c, 0x8c8f96][i % 3], rnd(0.1, 0.42), 5, { vx: rnd(-9, -2) }); ceil.smash(HOLE.x - 1, HOLE.z, 3.4);
    Object.assign(watched, { x: HOLE.x, y: 2.6, z: HOLE.z }); for (const p of [...S.crowd, ...S.runners]) p.group.rotation.y = p.yaw = Math.atan2(HOLE.x - pos(p).x, HOLE.z - pos(p).z); return () => S.state === 'enter' && S.st < 2.9;
  }
  // Coming in: Chef first, then the CEO. Seconds since the wall went: 1.7 reach, 2.5 got him, 4.2 gone, 5 on its way to the stage, 6.5 reach, 7.3 got him, 8.6 done.
  const watched = { x: HOLE.x, y: 2.6, z: HOLE.z, fov: 66 }, hat = buildToque(); hat.visible = false; scene.add(hat);
  const toward = (p, i, dt, turning) => { const t = giga.grip(i, V3()), k = Math.min(1, dt * 5), q = pos(p); if (turning) S.yaw += turn(0, Math.atan2(q.x - S.x, q.z - S.z) - Math.atan2(t.x - S.x, t.z - S.z)) * k; const mx = (q.x - t.x) * k, mz = (q.z - t.z) * k; S.x += mx; S.z += mz; S.moved += Math.hypot(mx, mz); };
  const lookTo = (v, dt) => { const k = Math.min(1, dt * 5); watched.x += (v.x - watched.x) * k; watched.y += (v.y - watched.y) * k; watched.z += (v.z - watched.z) * k; };
  function entering(dt) {
    const t = S.st, past = k => t >= k && t - dt < k, chef = H.chef, ceo = H.ceo; if (t < 1.7) { S.x = HOLE.x + 7 - ease(t / 1.7) * 7.2; S.moved += dt * 3.5; S.yaw = -Math.PI / 2; S.pose = { left: 'rear', right: 'rear' }; }
    else if (t < 2.5) { S.pose = { left: 'rest', right: 'grab' }; toward(chef, 1, dt, true); lookTo({ ...pos(chef), y: 1.9 }, dt); } else if (t < 4.2) { if (!S.meal) { S.meal = { from: { ...pos(chef) } }; audio.noise(0.12, 1500, 0.4); S.shake = 0.3; } S.pose = { left: 'rest', right: t < 2.9 ? 'rest' : 'feed' }; S.chew = t > 2.9; lookTo({ ...pos(chef), y: pos(chef).y + 1.2 }, dt); }
    else if (t < 5) { if (past(4.2)) { S.meal = null; calm(chef); away(chef); audio.chomp(); audio.gulp(); S.shake = 0.5; const m = giga.mouth(); bits.spray(m, 0xffffff, 10, 0.06, 3); hat.visible = true; hat.position.copy(m); S.hat = { v: 1.5 }; } S.pose = { left: 'rest', right: 'rest' }; S.chew = t < 4.8; lookTo({ x: hat.position.x, y: Math.max(1.6, hat.position.y), z: hat.position.z }, dt); }
    else if (t < 6.5) { S.from ??= { x: S.x, z: S.z, yaw: S.yaw }; const k = ease((t - 5) / 1.5), q = pos(ceo), to = { x: 9.7, z: -20.6 }, ox = S.x, oz = S.z; S.x = S.from.x + (to.x - S.from.x) * k; S.z = S.from.z + (to.z - S.from.z) * k; S.yaw = S.from.yaw + turn(S.from.yaw, Math.atan2(q.x - to.x, q.z - to.z)) * k; S.moved += Math.hypot(S.x - ox, S.z - oz); S.pose = { left: 'rear', right: 'rest' }; lookTo({ ...q, y: 2.6 }, dt); trample(); }
    else if (t < 7.3) { S.pose = { left: 'grab', right: 'rest' }; toward(ceo, 0, dt, true); lookTo({ ...pos(ceo), y: 2.2 }, dt); } else { if (S.ceo !== 'claw') { S.ceo = 'claw'; S.lifted = { t: 0, from: { ...pos(ceo) } }; audio.noise(0.15, 1300, 0.45); audio.thud(); S.shake = 0.4; } S.pose = { left: 'rest', right: 'rest' }; lookTo({ ...pos(ceo), y: pos(ceo).y + 1.2 }, dt); }
    if (t > 0.9 && !S.cleared) { S.cleared = true; clearView(); }
    if ((S.tiles = (S.tiles || 0) - dt) <= 0 && t > 0.8) { S.tiles = 0.25; ceil.smash(S.x, S.z, 3.4); } if (t > 8.6) { audio.noise(0.4, 900, 0.5); S.chew = false; go('in'); }
  }
  // Bring down every tile between you and where its face will be, first, so they are on the floor before it speaks
  function clearView(f = headAt) { const e = { x: me.x, y: 1.64, z: me.z }; for (let k = 0; k <= 1; k += 0.03) { const y = e.y + (f.y - e.y) * k; if (y > 3.2) ceil.smash(e.x + (f.x - e.x) * k, e.z + (f.z - e.z) * k, 1.5); } }
  // Its turn carries you to where you can see who it has got
  const heldAt = { x: 5, y: 4, z: -13 }, headAt = { x: 6.6, y: 4.9, z: HOLE.z };
  function thrown() { if (S.blown) return null; S.blown = true; S.x = 8.6; S.z = HOLE.z; S.yaw = -Math.PI / 2; S.lifted = null; H.flash(0.9); S.shake = 0.8; audio.thud(); W.roomLights[0].intensity = 0; Object.assign(me, { x: -1.6, z: -13, pitch: 0.2 }); me.yaw = Math.atan2(-(heldAt.x - me.x), -(heldAt.z - me.z)); return null; }
  function scatter() {
    if (S.fled) return; S.fled = true; for (const p of [...S.runners, ...H.cleaners]) { p.flee = true; } for (const p of [H.caterer, H.server]) pos(p).set(p === H.caterer ? 11.2 : 12.4, 0, -1.3);
    const g = pos(H.hr); g.set(0.8, 0, -8.6); H.hr.group.rotation.y = H.hr.yaw = 0; S.runners.filter(p => p !== H.hr).forEach((p, i) => pos(p).set(-3.4 + i % 2, 0, -9.4 - i * 1.3)); S.crowd.forEach((p, i) => { pos(p).set((i % 2 ? 3.4 : -4.6) + rnd(-0.6, 0.6), 0, -13.4 + i * 0.35); p.to = { x: rnd(-2.6, 2.6), z: rnd(-4.4, -2.6) }; p.mind = 9; });
    audio.noise(0.8, 900, 0.3); const stop = S.t + 4.4; return () => { if (S.t > stop - 1.3) shut(); return S.t < stop; };
  }
  // The way out, as of now
  function shut() { if (blockade.visible) return; blockade.visible = true; W.boxes.push(blockBox); S.shake = 1; audio.thud(); audio.noise(0.8, 240, 0.8); for (const p of [...S.runners, H.chef, ...H.cleaners]) if (p.flee) away(p); for (let i = 0; i < 22; i++) bits.add({ x: rnd(-1.6, 1.6), y: rnd(0.8, 3.4), z: -0.6 }, [0x51433c, 0x3a3050, 0x6b5b52][i % 3], rnd(0.08, 0.26), 3, { vz: rnd(-3, 0) });
  }
  function fight() {      // also where skipping the beginning lands
    boom(); thrown(); S.state = 'stalk'; S.st = 0; S.ceo = 'claw'; S.meal = S.lifted = null; S.chew = false; S.x = 7.4; S.z = HOLE.z; S.yaw = -Math.PI / 2; if (!S.hat) { hat.visible = true; hat.position.set(9.6, 0.15, -17.2); hat.rotation.set(1.5, 0, 0.6); S.hat = { v: 0, still: true }; } for (let x = HOLE.x; x > 7; x -= 1.5) ceil.smash(x, HOLE.z, 3.4); scatter(); for (const p of [...S.runners, H.chef, ...H.cleaners]) away(p);
    shut(); audio.hush = false; audio.boss = 1; for (const p of S.crowd) p.mind = 0; if (S.pals && !S.told) note(L.PALS(S.friends.map(id => ui.names[id])), 'big', 8000); S.phase = 1; $('hud').classList.add('boss'); S.ready = true;      /* empty-handed: the sauce gun comes when it's needed, in phase 2 */ H.sim.s.shown.ineb = true; card(1);
    if (Math.hypot(me.x - S.x, me.z - S.z) < 6) { me.x = -0.5; me.z = -17.6; } me.yaw = Math.atan2(-(S.x - me.x), -(S.z - me.z)); me.pitch = 0.12; resolve(me, 0.32);
  }
  const away = p => { p.flee = false; p.group.visible = false; pos(p).set(0, -60, 60); };
  function win() { S.over = true; const s = H.sim.s; H.win({ eaten: S.gone, lost: S.gone.map(p => name(p)), survivors: S.crowd.filter(p => p.group.visible && p !== H.ceo).length, of: B.trapped, ceo: S.ceo !== 'eaten', n: Math.floor(s.shrimp), was: S.was }); }

  // ---------- It ----------
  const center = () => ({ x: S.x, z: S.z }), away2 = () => dist(me, S), front = d => ({ x: S.x + Math.sin(S.yaw) * d, z: S.z + Math.cos(S.yaw) * d });
  const go = (state, pose = {}) => { S.state = state; S.st = 0; S.pose = { left: S.ceo === 'claw' ? 'tuck' : 'rest', right: 'rest', ...pose }; S.hitYou = false; };
  const face = (p, rate, dt) => { const d = turn(S.yaw, Math.atan2(p.x - S.x, p.z - S.z)); S.yaw += clamp(d, -rate * dt, rate * dt); return Math.abs(d); };
  function pushOut(p, r) { for (const b of [...solids, ...tables.filter(q => !q.broken).map(q => q.box)]) { const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; } } p.x = clamp(p.x, -11.6, 11.6); p.z = clamp(p.z, -25.6, -2.6); if (p.x > 7.6 && p.z > -6.6) { if (p.x - 7.6 < p.z + 6.6) p.x = 7.6; else p.z = -6.6; } }      /* it doesn't fit in the coat corner, so it can't pin you there */
  function walk(to, v, dt) {      // round the pillars, through the furniture
    v *= S.slow * (S.phase === 4 ? giga.legsLeft() / 10 : 1); if (!v) return; const a = Math.atan2(to.x - S.x, to.z - S.z) + (S.stuck > 0 ? S.side : 0), ox = S.x, oz = S.z; S.stuck -= dt; const w = S.state === 'hunt' ? 5 : 2.4; S.yaw += clamp(turn(S.yaw, a), -w * dt, w * dt);
    S.x += Math.sin(S.yaw) * v * dt; S.z += Math.cos(S.yaw) * v * dt; pushOut(S, 1.35); const d = Math.hypot(S.x - ox, S.z - oz); S.moved += d; if (d < v * dt * 0.4 && S.stuck <= 0) { S.side = (S.side > 0 ? -1 : 1) * 1.4; S.stuck = 0.9; }
  }
  function trample() { for (const t of rounds) if (!t.down && dist(t, S) < 2.1) { t.down = true; for (const b of t.boxes) drop(b); t.parts.forEach((m, i) => { m.position.x += rnd(-0.5, 0.5); m.position.z += rnd(-0.5, 0.5); m.position.y = i ? 0.2 : 0.35; m.rotation.x = 1.4; m.rotation.z = rnd(-0.6, 0.6); }); bits.spray({ x: t.x, y: 0.8, z: t.z }, 0xf0e8da, 8, 0.1, 4); audio.noise(0.3, 700, 0.5); } if (S.z < 0.5) { const f = front(1.8); ceil.smash(S.x, S.z, 3.3); ceil.smash(f.x, f.z, 4.4); } }
  const pressure = () => { S.idle = 0; };
  function topple(p) {
    p.broken = true; drop(p.box); S.shake = Math.max(S.shake, 0.5); audio.noise(0.5, 500, 0.6); bits.spray({ x: p.x, y: 1, z: p.z }, p.color, 18, 0.14, 6); if (p.id === 'ice') p.g.visible = false; else { p.g.rotation.x = -1.35; p.g.position.y = 0.6; for (let i = 0; i < 24; i++) bits.add({ x: p.x + rnd(-1.5, 1.5), y: 1.2, z: p.z }, 0xf47c52, 0.06, 5); }
  }
  // The last one standing only ever cracks, so there is always something left to run it into
  function crash(p) {
    S.shake = 1.3; audio.thud(); audio.rumble(); audio.noise(0.9, 420, 0.9); for (let i = 0; i < 5; i++) bits.spray({ x: p.x, y: 0.6 + i * 0.7, z: p.z }, i % 2 ? p.color : 0x51436e, 8, 0.17, 6); pressure(); S.crashes = (S.crashes || 0) + 1; ceil.smash(p.x, p.z, 3.4);
    if (props.filter(q => !q.broken).length > 1) { p.broken = true; p.t = 0; p.dir = S.yaw; p.mesh.visible = false; p.g.visible = true; lying(p); } else { p.mesh.rotation.set(rnd(-0.05, 0.05), rnd(-0.12, 0.12), rnd(-0.05, 0.05)); }
    for (const q of S.crowd) if (q.group.visible && !q.held && q !== H.ceo && dist(pos(q), p) < 3.4) floor(q); letGo();
    if (S.phase === 1) { S.armor--; giga.armor(S.armor); const at = giga.shellAt(S.armor + 1); bits.spray(at, 0xc93a20, 26, 0.24, 7); H.flash(0.25); audio.tone(240, 0.5, 'square', 0.2, 60); note(S.armor ? L.CRACK[3 - S.armor - 1] : L.CRACK[2], 'big', 4500); go('stun', { right: 'limp' }); if (S.armor <= 0) S.next = { t: 1.6, n: 2 }; }
    else if (S.phase === 3) { limp(); note(L.DOWN, 'big'); } else { go('stun', { right: 'limp' }); note(S.phase === 2 ? L.STUNNED : L.DAZED, 'big', 3000); }
  }
  const limp = () => { go('limp', { left: S.ceo === 'claw' ? 'limp' : 'limp', right: 'limp' }); S.dizzy = 0; audio.rumble(); };
  function hurt(n, from) {
    if (S.t - S.hurtAt < 1 || S.cut || S.over) return; S.hurtAt = S.t; const s = H.sim.s, d = Math.max(0.1, dist(me, from)), k = B.knock; s.nausea = Math.min(100, s.nausea + n); S.shake = 0.8; audio.thud(); H.flash(0.35, true); S.push = { x: (me.x - from.x) / d * k, z: (me.z - from.z) / d * k, t: 0.3 }; sickCheck(); if (!S.sick && !S.toldHit) { S.toldHit = true; note(L.HIT, 'bad big', 5500); } if (!S.sick && (n === B.ram || n === B.slam)) seize(true);
  }
  function sickCheck() {
    const s = H.sim.s; if (S.sick > 0 || !(s.nausea >= 100 || !S.trashed && s.ineb > 100 - s.nausea && s.nausea > 0)) return; const t = H.sim.tier; S.sick = 1.7; s.nausea = 0; audio.bad(); H.puke(); S.held = false;
    if (S.ride) unride(false); if (S.phase < 4) s.ineb = Math.min(s.ineb, t ? TUNE.tiers[t] - 4 : s.ineb);
    let what = L.SICK[S.phase]; if (S.phase === 1) { if (S.armor < 3 && (S.regrown = (S.regrown || 0) + 1) <= B.regrow) { S.armor++; giga.armor(S.armor); } else what = L.SICK1; } else if (S.phase === 2) S.meat = Math.min(100, S.meat + 20); else if (S.phase === 3) S.dizzy = 0; else if (S.phase === 4) { S.left = Math.min(S.legless ? B.legs - 2 : 100, S.left + 8); giga.strip(1 - S.left / 100); if (S.trashed) { S.trashed = false; s.ineb = 55; $('hud').classList.remove('trashed'); callBack(); } } note(what, 'bad big', 6000);
  }

  // ---------- Coworkers ----------
  const alive = () => S.crowd.filter(p => p.group.visible && !p.held && p !== H.ceo), floor = p => { if (p.down > 0) return; p.down = 14; p.group.rotation.x = -1.45; pos(p).y = 0.2; };
  const up = p => { p.down = 0; p.group.rotation.x = 0; pos(p).y = 0; };
  function coworkers(dt) {
    for (const p of [...S.runners, H.chef, ...H.cleaners]) if (p.flee) { H.steer(p, 0, 3, 4.6, dt); p.phase += dt; H.animate(p, dt); if (pos(p).z > -1.2) away(p); }
    for (const p of S.crowd) {
      if (!p.group.visible || p.held) continue; const g = pos(p); p.phase += dt; if (p.down > 0) { p.down -= dt; if (p.down <= 0) up(p); continue; } if (p === H.ceo && S.ceo !== 'free') continue;
      if ((p.mind -= dt) <= 0) {      // look at a few places to be, and pick one. Not always a good one.
        p.mind = rnd(0.7, 1.6); const bad = Math.random() < B.foolish; let best = -1e9; for (let i = 0; i < 9; i++) { const c = { x: clamp(g.x + rnd(-8, 8), -12.5, 12.5), z: clamp(g.z + rnd(-8, 8), -26.5, -1.5) }; resolve(c, 0.4); const score = (bad ? -1 : 1) * Math.min(11, dist(c, S)) + (H.blocked(S.x, S.z, c.x, c.z, true) ? 4 : 0) - 0.25 * dist(c, g) + rnd(0, 1.5) - (Math.abs(c.x) > 11 && Math.abs(c.z + 14) > 11 ? 3 : 0); if (score > best) { best = score; p.to = c; } }
      }
      if (p.to && dist(g, p.to) > 0.5) { H.steer(p, p.to.x, p.to.z, dist(g, S) < 7 ? B.run : B.run * 0.55, dt); H.animate(p, dt); } else p.gaze = { x: S.x, z: S.z };
      if (p.group.userData.arms && dist(g, S) < 5) for (const a of p.group.userData.arms) a.rotation.x = -2.4;
    }
    const b = H.busboy, q = alive().filter(p => p.down > 0).sort((a, c) => dist(pos(a), pos(b)) - dist(pos(c), pos(b)))[0]; b.phase += dt;      // the busboy gets people up
    if (q && b.group.visible) { if (dist(pos(b), pos(q)) > 1) { H.steer(b, pos(q).x, pos(q).z, 4.2, dt); H.animate(b, dt); } else { up(q); said('Busboy', bark('BUSBOY'), 3000); } } else if (dist(pos(b), S) < 5) { H.steer(b, pos(b).x + (pos(b).x - S.x), pos(b).z + (pos(b).z - S.z), 3.8, dt); H.animate(b, dt); pos(b).x = clamp(pos(b).x, -13, 13); pos(b).z = clamp(pos(b).z, -27, -1); }
  }
  function letGo() { const v = S.victim; if (!v) return; S.victim = null; S.hits = 0; pressure(); if (v === H.ceo && S.ceo === 'claw') { said('The CEO', bark('SAVED_CEO')); } else if (v.held) { v.held = false; v.group.rotation.set(0, 0, 0); pos(v).set(clamp(pos(v).x, -12.5, 12.5), 0, clamp(pos(v).z, -26.5, -1.5)); resolve(pos(v), 0.4); v.mind = 0; note(L.DROPPED(name(v)), 'big', 3000); audio.good(); } if (['hunt', 'feed'].includes(S.state)) go('stun', { right: 'limp' }); }
  function eatOne() {
    const v = S.victim; S.victim = null; S.hits = 0; S.gone.push(v); pressure(); audio.chomp(); audio.gulp(); S.shake = 0.5; v.held = false; v.group.visible = false; if (v === H.ceo) { S.ceo = 'eaten'; note(L.ATE_CEO, 'bad big', 5000); } else { S.lost++; note(L.ATE(name(v)), 'bad big', 5000); }
    go('stalk'); if (!alive().length && (S.ceo === 'eaten' || S.ceo === 'free' && !H.ceo.group.visible)) { S.over = true; H.lose({ lost: S.gone.map(p => name(p)) }); }
  }

  // ---------- What it decides to do ----------
  // ---------- It comes for you ----------
  // Knocked down, or reached for: it picks you up in its free claw and lifts you to its mouth. Click (or Space) fast enough and it lets go. If not, it eats you.
  const GRAB = { down: 2.2, reach: 0.85, range: 4.6, cone: 0.6, lift: 4.5, start: 0.15, per: 0.07, fade: 0.16 };      /* reach: wind-up you can see and step out of; range and cone: how far, and how far round, the claw goes */
  const inReach = () => away2() < GRAB.range && Math.abs(turn(S.yaw, Math.atan2(me.x - S.x, me.z - S.z))) < GRAB.cone;
  function seize(down) {
    if (S.grab || S.ride || S.cut || S.over || S.sick > 0 || S.phase < 1 || S.phase > 4 || S.legless || !giga.has(1) || S.victim?.held) return false;
    if (!down) go('stalk'); S.grab = { stage: down ? 'down' : 'lift', t: 0, mash: GRAB.start }; S.held = false; if (!down) { audio.noise(0.15, 1300, 0.45); audio.thud(); } return true;
  }
  function grabbing(dt) {
    const q = S.grab, d = away2(); q.t += dt;
    if (q.stage === 'down') { if (q.t > 6) { S.grab = null; return; }      /* it couldn't get to you: you get up */ if (d > 3.3) walk(me, B.walk * 1.4, dt); else face(me, 3, dt); S.pose.right = d < 4.2 ? 'aim' : 'rest'; if (q.t > GRAB.down && d < 4.2) { q.stage = 'lift'; q.t = 0; audio.noise(0.15, 1300, 0.45); audio.thud(); } return; }
    face(me, 1, dt); S.pose.right = 'feed'; q.mash = Math.max(0, q.mash - GRAB.fade * dt);
    if (q.t > GRAB.lift && !S.over) { S.over = true; audio.chomp(); audio.gulp(); H.flash(1); setTimeout(() => H.devour(), 700); }
  }
  function struggle() { const q = S.grab; if (q?.stage !== 'lift') return; q.mash += GRAB.per; audio.noise(0.04, 700 + q.mash * 900, 0.2); S.shake = Math.max(S.shake, 0.15); if (q.mash < 1) return;
    S.grab = null; me.x = S.x + Math.sin(S.yaw) * 5; me.z = S.z + Math.cos(S.yaw) * 5;      /* dropped just out of reach */ resolve(me, 0.32); go('stalk', { right: 'shut' }); S.cool = 2.5; S.idle = 0; S.shake = 0.5; audio.thud(); note(L.FREED, '', 3500); }
  function think(dt) {
    S.st += dt; const d = away2(), v = B.walk * (S.phase === 4 ? 1.15 : 1); S.cool -= dt; S.angry = S.state === 'windup' || S.state === 'rear' || S.warn > 0 ? 1 : 0;
    if (S.state === 'enter') return entering(dt);
    if (S.state === 'in') return;
    if (S.state === 'stun') { if (S.st > (S.phase === 1 ? 2.2 : B.stun)) go('stalk'); return; }
    if (S.state === 'limp') { if (S.phase === 3 && S.st > B.down && !S.ride && !S.street) { go('stalk'); note(L.UP, '', 4000); } return; }
    if (S.state === 'ride') return;
    if (S.grab && !(S.grab.stage === 'down' && ['charge', 'rear', 'stun'].includes(S.state))) return grabbing(dt);      /* a charge that knocks you down carries on into whatever is behind you */
    if (S.state === 'reach') { S.pose.right = S.st < GRAB.reach * 0.6 ? 'rear' : 'aim'; if (S.st < GRAB.reach * 0.6) face(me, 1.2, dt); if (S.st > GRAB.reach) { if (inReach() && seize(false)) return; audio.noise(0.08, 500, 0.3); go('stalk', { right: 'shut' }); S.cool = 0.4; } return; }      /* it commits partway through: step aside, back off or get behind it */
    // No legs, no going anywhere. It can turn round on what is left of itself, and swing at whoever comes close.
    if (S.legless) { if (['hunt', 'windup', 'charge', 'shield'].includes(S.state)) { S.victim = null; go('stalk'); } if (S.state === 'stalk') { S.idle = 0; face(me, 1.1, dt); if (d < 4 && S.cool <= 0 && S.st > 1.6 && giga.arms[1].s.visible) go('rear', { right: 'rear' }); return; } }
    // Nobody is keeping it busy
    if (['stalk', 'shield'].includes(S.state) && S.idle > B.idle / S.slow ** 0.5 && giga.has(1)) {      /* nothing to grab with once both claws are gone */ const all = alive(); S.victim = all.sort((a, b) => (dist(pos(a), S) - (a.down > 0 ? 6 : 0)) - (dist(pos(b), S) - (b.down > 0 ? 6 : 0)))[0] || (S.ceo === 'claw' || S.ceo === 'free' && H.ceo.group.visible ? H.ceo : null); if (S.victim) { if (!S.snacked) { S.snacked = true; giant(L.SNACK); } if (!S.gun && !S.giving) S.wantGun = name(S.victim);      /* you'll need the gun for this */ S.hits = 0; if (S.victim === H.ceo && S.ceo === 'claw') go('feed', { left: 'feed' }); else go('hunt', { right: 'grab' }); } else S.idle = 0; return; }
    if (S.state === 'hunt') { const q = S.victim; if (S.st > 10) { S.victim = null; S.idle = B.idle * 0.6; return go('stalk'); } walk(pos(q), B.chase, dt); if (dist(pos(q), S) < 3.9) { q.held = true; up(q); go('feed', { right: 'feed' }); audio.bad(); S.hits = 0; if (S.ceo === 'free' && q === H.ceo) q.held = true; } return; }
    if (S.state === 'feed') { if (S.st > B.feed) eatOne(); return; }
    if (S.state === 'windup') { const ready = S.st > B.windup - 0.4; if (!ready) face(me, 3.4, dt); if (S.st > B.windup) { go('charge', { right: 'aim' }); S.run = 0; audio.rumble(); } return; }
    if (S.state === 'charge') {
      const st = B.charge * dt * Math.max(0.45, S.slow); S.x += Math.sin(S.yaw) * st; S.z += Math.cos(S.yaw) * st; S.run += st; S.moved += st; const f = front(2.5), m = front(0.6);
      if (!S.hitYou && (dist(me, f) < 1.75 || dist(me, m) < 1.75)) { S.hitYou = true; hurt(B.ram, { x: S.x - Math.cos(S.yaw) * 2 * Math.sign(turn(S.yaw, Math.atan2(me.x - S.x, me.z - S.z)) || 1), z: S.z }); }
      for (const p of alive()) if (dist(pos(p), f) < 1.5) floor(p);
      const near = (p, r) => f.x > p.box.x0 - r && f.x < p.box.x1 + r && f.z > p.box.z0 - r && f.z < p.box.z1 + r, hit = props.find(p => !p.broken && near(p, 1.1)); if (hit) return crash(hit);
      for (const p of tables) if (!p.broken && !p.forever && near(p, 0.5)) topple(p);
      const wall = solids.slice(4).some(b => f.x > b.x0 - 0.2 && f.x < b.x1 + 0.2 && f.z > b.z0 - 0.2 && f.z < b.z1 + 0.2) || near(tables.at(-1), 0.5) || f.x > 8.9 && f.z > -5.2 || Math.abs(f.x) > 13.4 || f.z < -27.4 || f.z > -0.6; trample();
      if (wall || S.run > 19) { if (wall) { audio.thud(); S.shake = 0.6; bits.spray({ x: f.x, y: 1.6, z: f.z }, 0x3a3050, 12, 0.13, 4); if (S.phase === 1 && !S.hitYou) note(L.WALL, '', 4000); } if (!S.hitYou && d < 9) pressure(); pushOut(S, 1.35); go('stun'); S.st = wall ? 0.9 : 1.6; } return;
    }
    if (S.state === 'rear') { if (S.st < 0.55) face(me, 2, dt); if (S.st > B.rear) { const f = front(2.6); audio.thud(); S.shake = 0.5; bits.spray({ x: f.x, y: 0.2, z: f.z }, 0x6b5b7a, 8, 0.08, 3); if (dist(me, f) < 2.35) hurt(B.slam, S); for (const p of alive()) if (dist(pos(p), f) < 1.8) floor(p); go('stalk', { right: 'shut' }); S.cool = 1.2; } return; }
    if (S.state === 'shield' && S.st > B.shield) go('stalk');
    // Walking you down
    if (d > 3.4) walk(me, v, dt); else face(me, 1.8, dt); trample(); if (S.state === 'stalk' && S.phase === 2 && S.ceo === 'claw' && (S.guard = (S.guard || 0) + dt) > B.guard) { S.guard = 0; const st = S.st; go('shield', { left: 'shield' }); if (!S.toldShield) { S.toldShield = true; note(L.SHIELD, 'big', 5500); } return; }
    if (S.cool > 0 || S.st < 1.4) return; const off = Math.abs(turn(S.yaw, Math.atan2(me.x - S.x, me.z - S.z)));
    if (inReach() && giga.has(1) && !S.victim?.held && (d > 3.6 || off > 0.6 || Math.random() < 0.5)) { audio.tone(140, 0.4, 'square', 0.25, 260); return go('reach', { right: 'rear' }); }      /* close in front of it, the claw is always coming */
    if (d < 4.3 && off < 0.7) return go('rear', { right: 'rear' }); if (d > 4.6 && d < 17 && (S.phase < 4 || giga.legsLeft() > 5) && (S.phase === 1 || Math.random() < dt * 0.55)) { go('windup', { right: 'rear' }); S.cool = rnd(1.4, 2.6); audio.tone(95, 0.9, 'sawtooth', 0.3, 190); }
  }

  // ---------- Sauce ----------
  const aimDir = () => H.aim?.() || camera.getWorldDirection(new THREE.Vector3());      /* a finger on the screen aims through itself */
  function fire(dt) {
    for (const k of KINDS) { S.tank[k] = Math.min(100, S.tank[k] + dt * (k === S.kind && S.held ? 0 : 16)); S.used[k] = Math.max(0, S.used[k] - dt * 0.035); } if (S.empty > 0) S.empty -= dt;
    if (S.held && hasGun() && S.cut == null && (S.shotIn = (S.shotIn || 0) - dt) <= 0) {
      S.shotIn = 0.105; if (S.tank[S.kind] < 2) { if (!(S.empty > 0)) { S.empty = 1.2; H.hint(L.EMPTY); } } else { S.tank[S.kind] -= 1.7; const d = aimDir(), p = camera.position, r = V3(Math.cos(me.yaw), 0, -Math.sin(me.yaw)); shots.list.push({ x: p.x + r.x * 0.22 + d.x * 0.5, y: p.y - 0.2, z: p.z + r.z * 0.22 + d.z * 0.5, v: d.multiplyScalar(24).add(V3(-r.x * 0.35, 0.9 + rnd(-0.2, 0.2), -r.z * 0.35)), k: S.kind, t: 0 }); if (shots.list.length > shots.N) shots.list.shift(); audio.noise(0.06, S.kind === 'lemon' ? 2600 : 1300, 0.12); }
    }
    if (!shots.list.length) return drawShots(); const balls = giga.balls(), boss = S.ceo === 'claw' && giga.tip(0, V3());
    for (const q of shots.list) { for (let n = 0; n < 2; n++) { const h = dt / 2; q.x += q.v.x * h; q.y += q.v.y * h; q.z += q.v.z * h; q.v.y -= 7 * h; if (q.t > 2) continue; const at = V3(q.x, q.y, q.z);
      if (boss && at.distanceTo(boss) < (S.state === 'shield' ? 1.25 : 0.65)) { q.t = 9; bits.spray(at, COLORS[q.k], 2, 0.05, 2); if (!(S.t < S.quip)) { S.quip = S.t + 6; said('The CEO', bark('SHIELDED'), 4000); } continue; }
      if (balls.some(b => at.distanceTo(b.p) < b.r + 0.1)) { q.t = 9; hit(q, at); } else if (q.y < 0.03) { q.t = 9; bits.add(at, COLORS[q.k], 0.05, 1); } } q.t += dt; }
    shots.list = shots.list.filter(q => q.t < 3); drawShots();
  }
  function drawShots() { const { m, N, list } = shots; for (let i = 0; i < N; i++) { const q = list[i]; o3.position.set(q ? q.x : 0, q ? q.y : -50, q ? q.z : 0); o3.rotation.set(0, 0, 0); o3.scale.setScalar(q ? 0.07 : 0); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); if (q) m.setColorAt(i, C.set(COLORS[q.k])); } m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  function hit(q, at) {
    giga.stick(at, COLORS[q.k]); bits.add(at, COLORS[q.k], 0.04, 2); if (Math.random() < 0.5) audio.noise(0.05, 500, 0.15);
    if (S.victim && S.state === 'feed') { if (++S.hits >= B.free) letGo(); return; } if (S.state === 'hunt' && ++S.hits >= B.free) { S.victim = null; S.idle = 0; return go('stalk'); }
    if (S.phase === 1) { if (!S.toldShell) { S.toldShell = true; H.hint(L.SHELL, L.SHELL2); } return; }
    S.weak ??= []; if (!S.weak.includes(q.k) && S.weak.length < L.WEAK.length) { S.weak.push(q.k); const n = T.SAUCES[q.k]; giant(L.WEAK[S.weak.length - 1](n[0].toUpperCase() + n.slice(1))); }      // each sauce, the first time it hurts
    const w = 1 - S.used[q.k]; S.used[q.k] = Math.min(0.92, S.used[q.k] + 0.022); S.lastKind = q.k; if (w < 0.4 && !(S.t < S.toldUsed)) { S.toldUsed = S.t + 5; H.hint(L.USED(T.SAUCES[q.k]), L.USED2(T.SAUCES[fresh()])); if (H.sim.has('m_sauce')) said('Server', L.TRY(T.SAUCES[fresh()]), 4000); }
    const n = w * (S.state === 'stun' ? 2 : 1); pressure(); if (S.phase === 2) { S.meat = Math.max(0, S.meat - n * B.sauce); if (S.meat <= 0 && !S.next) { S.next = { t: 0.8, n: 3 }; } } else if (S.phase === 3 && S.state !== 'limp') { S.dizzy += n * 3.4; if (S.dizzy >= 100) { limp(); note(L.DOWN, 'big'); } }
  }
  const fresh = () => KINDS.slice().sort((a, b) => S.used[a] - S.used[b])[0];

  // ---------- On its back ----------
  function mount() { S.ride = { n: S.eaten, k: 0, calm: rnd(2.4, 3.4), bite: 0 }; S.held = false; S.warn = 0; if (!S.street) go('ride', { left: 'flail', right: 'flail' }); else go('limp', { left: 'limp', right: 'limp' }); S.tug = 0; audio.pick(); aimAtSpot(); if (!S.street) { ceil.smash(S.x, S.z, 5); ceil.smash(me.x, me.z, 3); } if (!S.tongs) return issue(); if (!S.toldRide) { S.toldRide = true; note(L.RIDE, 'big', 6000); } }
  // ---------- The approved way to eat the shrimp ----------
  const tongs = buildTongs(), spare = buildTongs(), strip = new THREE.Mesh(torn, wet()), threads = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1, 1, 6).translate(0, 0.5, 0), wet({ vertexColors: false, color: i % 3 ? 0xffe4d8 : 0xff9d84 })); m.visible = false; scene.add(m); return { m, a: i * 2.4, r: 0.05 + i % 4 * 0.04, at: 0.4 + (i * 0.37 % 1) * 0.21 }; });
  // The sauce gun. A caterer brings it when the fight starts; the band shows the sauce it is set to.
  const gun = new THREE.Group(), band = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.045, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: COLORS.cocktail, roughness: 0.4 })); {
    const steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd4, metalness: 0.85, roughness: 0.3 }), part = (geo, x, y, z, m = steel) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); gun.add(o); };
    part(new THREE.CylinderGeometry(0.03, 0.03, 0.17, 16).rotateX(Math.PI / 2), 0, 0.05, -0.08); part(new THREE.ConeGeometry(0.013, 0.06, 10).rotateX(-Math.PI / 2), 0, 0.05, -0.195);
    part(new THREE.BoxGeometry(0.026, 0.075, 0.032), 0, 0.005, -0.02, new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.6 })); band.position.set(0, 0.05, -0.05); gun.add(band); gun.scale.setScalar(0.75); gun.visible = false; H.rightArm.add(gun);
  }
  const hasGun = () => !!S && !!S.gun && S.ready && !S.over && S.phase < 4 && !S.ride && !S.sick;
  // At the start, the caterer runs over with it, says their piece, and goes back to panicking where they were.
  // Phase 2: a caterer runs up with the sauce gun, the way HR came with the tongs. The fight waits.
  const offer = gun.clone(); offer.visible = false; offer.scale.setScalar(1.2); offer.rotation.x = 1.3; offer.position.set(0, -0.3, 0.03);
  function handGun(who) {
    const c = H.caterer, p = pos(c), home = { x: p.x, z: p.z }; armOf(c).add(offer);
    const set = SHOTS.slice().sort((u, v) => dist(v.hr, S) - dist(u.hr, S))[0];      /* where HR stood for the tongs: clear, and as far from it as there is */
    p.set(set.hr.x, 0, set.hr.z); S.film = true; S.eye = V3(set.cam.x, 1.6, set.cam.z); const key = W.roomLights[0], was = { c: key.color.getHex(), i: key.intensity, p: key.position.clone() }, hadTray = H.tray.visible; key.color.set(0xffeedd); key.intensity = 20; key.position.set(set.cam.x + 0.6, 2.7, set.cam.z); H.tray.visible = false; S.unlight = () => { key.color.set(was.c); key.intensity = was.i; key.position.copy(was.p); H.tray.visible = hadTray; }; me.x = set.cam.x; me.z = set.cam.z; me.yaw = Math.atan2(-(set.hr.x - me.x), -(set.hr.z - me.z)); me.pitch = -0.1; c.group.visible = true; calm(c); c.flee = false; c.yaw = Math.atan2(me.x - p.x, me.z - p.z); c.group.rotation.set(0, c.yaw, 0);
    H.pose(c, false, 1.3); offer.visible = true; S.giving = true; audio.pick(); const head = live(c), look = { get x() { return head.x; }, get y() { return head.y - 0.45; }, get z() { return head.z; } };      /* low enough to see what they're holding out */
    H.say((who ? L.GUN.save(who) : L.GUN.start).map(([who, t, act]) => [who, t, look, act === 'give' ? () => { offer.visible = false; S.gun = true; H.pose(c, false); audio.pick(); audio.noise(0.08, 1400, 0.2); return null; } : null]), () => { offer.visible = false; S.gun = true; H.pose(c, false); S.giving = false; S.gift = { t: 2.3, home }; S.film = undefined; S.eye = null; S.unlight?.(); S.unlight = null; });
  }
  function gift(dt) {      // the caterer, going back to panicking
    const g = S.gift; if (!g) return; const c = H.caterer, p = pos(c);
    g.t += dt;
    H.steer(c, g.home.x, g.home.z, 4.2, dt); H.animate(c, dt); if (Math.hypot(p.x - g.home.x, p.z - g.home.z) < 0.5 || g.t > 9) S.gift = null;
  }
  tongs.g.position.set(0, 0.026, -0.05); tongs.g.visible = spare.g.visible = strip.visible = false; H.rightArm.add(tongs.g); scene.add(spare.g, strip);
  // HR has come back for this. Two places with nothing in front of them, and where to stand to see it.
  const SHOTS = [{ hr: { x: -5.4, z: -4.2 }, cam: { x: -4.1, z: -5.8 } }, { hr: { x: 6.4, z: -25.2 }, cam: { x: 5, z: -23.7 } }];
  function issue() {
    const h = H.hr, set = SHOTS.slice().sort((a, b) => dist(b.hr, S) - dist(a.hr, S))[0], face = { x: set.hr.x, y: 1.2, z: set.hr.z, fov: 58 }, back = { x: 0, y: 0, z: 0, fov: 58 }, key = W.roomLights[0]; S.back = back;
    pos(h).set(set.hr.x, 0, set.hr.z); h.flee = false; calm(h); h.group.visible = true; h.group.rotation.set(0, h.yaw = Math.atan2(set.cam.x - set.hr.x, set.cam.z - set.hr.z), 0);
    for (const p of S.crowd) { const c = { x: (set.hr.x + set.cam.x) / 2, z: (set.hr.z + set.cam.z) / 2 }, d = dist(pos(p), c); if (d < 2.4 && !p.held) { const a = Math.atan2(pos(p).x - c.x, pos(p).z - c.z); pos(p).x = c.x + Math.sin(a) * 2.8; pos(p).z = c.z + Math.cos(a) * 2.8; resolve(pos(p), 0.35); } }
    const close = () => { S.film = true; S.eye = V3(set.cam.x, 1.6, set.cam.z); me.x = set.cam.x; me.z = set.cam.z; me.yaw = Math.atan2(-(set.hr.x - me.x), -(set.hr.z - me.z)); me.pitch = -0.2; key.color.set(0xffeedd); key.intensity = 20; key.position.set(set.cam.x + 0.6, 2.7, set.cam.z); }, wide = () => { S.film = false; S.eye = null; key.intensity = 0; aimAtSpot(); }; S.wide = wide;
    H.say(L.TONGS.map(([who, t, act]) => [who, t, act === 'toss' ? { get x() { return S?.film === false ? back.x : face.x; }, get y() { return S?.film === false ? back.y : face.y; }, get z() { return S?.film === false ? back.z : face.z; }, fov: 58 } : face, act === 'toss' ? () => { S.toss = S.t; audio.noise(0.25, 1800, 0.2); return () => S.t - S.toss < 1.6; } : () => { armOf(h).rotation.x = 0; close(); return null; }]), () => { wide(); S.film = undefined; S.toss = null; S.tongs = true; spare.g.visible = false; H.pose(h, false); h.flee = true; if (!S.toldRide) { S.toldRide = true; note(L.RIDE, 'big', 6000); } }, true);
  }
  const armOf = p => p.group.userData.arms[1], ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, FWD = V3(0, 0, -1), SHOULDER = V3(0.32, -0.34, 0.12); let bent = false;
  // Your right hand, once everything else has been placed. One pull: reach (to .22), take hold and lean back (to .62), it gives, and in it goes (.95).
  // Chef, raving: both arms straight up over his head, waving. Done last in the frame, so nothing undoes it.
  const cheer = (U, t) => U.arms.forEach((a, i) => { const s = i ? 1 : -1, out = 0.3 + 0.22 * Math.sin(t * 9 + i * Math.PI), d = V3(s * Math.sin(out), Math.cos(out), 0.12 * Math.sin(t * 6 + i)).normalize(); a.scale.y = 1; a.position.set(s * 0.31 + d.x * 0.28, 1.36 + d.y * 0.28, 0.03 + d.z * 0.28); a.quaternion.setFromUnitVectors(UPWARD, d); });
  function arms(dt) {
    if (S?.rave && !S.meal && H.mode() === 'dialog') cheer(H.chef.group.userData, S.t);
    if (S?.giving && offer.visible) { const m = armOf(H.caterer), a = 1.25; m.scale.y = 1; m.rotation.set(-a, 0, 0); m.position.set(0.31, 1.36 - 0.28 * Math.cos(a), 0.03 + 0.28 * Math.sin(a)); }      /* holding the gun out to you */
    gun.visible = hasGun() && !S.cut && S?.sip == null; capStep(dt); if (gun.visible) band.material.color.set(COLORS[S.kind]);
    if (S?.sip != null) {      // up, the stopper out, then drink
      const k = S.t - S.sip, a = ease(k / 0.6), c = ease((k - UNCORK - 0.2) / 1.1), r = ease((k - 0.35) / 0.4) * (1 - ease((k - 0.85) / 0.4)), stop = abs.children[0]; H.leftArm.visible = bent = true; H.leftArm.position.lerp(V3(-0.05, -0.2 + c * 0.05, -0.36), a); H.leftArm.rotation.set(a * 0.7 + c * 1.1, 0, -a * 0.25);
      const arm = H.rightArm; if (r > 0) { arm.visible = true; camera.updateMatrixWorld(true); H.leftArm.updateMatrixWorld(true); arm.position.lerp(arm.parent.worldToLocal(stop.getWorldPosition(V3())).add(V3(0.01, -0.035, 0.06)), r); arm.rotation.set(0.5 * r, 0, 0.3 * r); }
      if (k > 0.75 && stop.visible) { stop.visible = false; const p = stop.getWorldPosition(V3()), side = V3(Math.cos(me.yaw), 0, -Math.sin(me.yaw)); cap.position.copy(p); cap.visible = true; S.cap = { v: side.multiplyScalar(1.6).add(V3(0, 2.6, 0)), t: 0 }; audio.noise(0.05, 3200, 0.35); audio.pick(); }
      return;
    }
    if (S?.phase === 6) { const arm = H.rightArm, mine = !S.put && !S.over; bent = true; strip.visible = spare.g.visible = false; tongs.g.visible = mine; tongs.open(0.25); if (mine && S.back?.at) { S.back.tongs.visible = false; arm.visible = true; arm.position.lerp(V3(0.24, -0.25, -0.42), 1 - (S.reach || 0)); arm.rotation.set(0.12, 0.1, 0); if (S.reach) arm.position.lerp(camera.worldToLocal(V3(rack().x, rack().y + 0.1, rack().z)).add(V3(0.05, 0, 0.35)), S.reach); } return; }
    const arm = H.rightArm, on = !!S?.ride && !S.over, eating = on && !!S.tongs && !S.cut;      /* a real true or false: three.js draws anything whose visible isn't exactly false */ tongs.g.visible = on && (S.tongs || S.toss != null && S.t - S.toss > 1.05); if (!on) { strip.visible = spare.g.visible = false; for (const t of threads) t.m.visible = false; if (bent) { bent = false; arm.rotation.set(0, 0, 0); H.leftArm.rotation.set(0, 0, 0); S && (S.grip = 0); } return; }
    bent = true; camera.updateMatrixWorld(true); if (S.back && S.film === false) { const c = camera.position, t = giga.world(SPOTS[S.ride.n].at); S.back.x = me.x + t.x - c.x; S.back.z = me.z + t.z - c.z; S.back.y = t.y - c.y + me.h; } const rest = V3(0.13, -0.15, -0.72), u = S.tug || 0, tip = rest.clone(); let grip = 0.7;
    if (S.toss != null) {
      const k = S.t - S.toss, h = H.hr, mine = camera.localToWorld(V3(0.17, -0.2, -0.5)); armOf(h).rotation.x = k < 0.2 ? -2.9 * ease(k / 0.2) : -2.9 + 1.7 * ease((k - 0.2) / 0.15); spare.g.visible = k < 1.05; spare.open(0.2);
      if (k < 0.6) { const hand = V3(0.4, k < 0.2 ? 1.2 + 0.8 * ease(k / 0.2) : 2, 0.3).applyAxisAngle(UPWARD, h.group.rotation.y).add(h.group.position), q = Math.max(0, (k - 0.2) / 0.4); spare.g.position.lerpVectors(hand, camera.localToWorld(V3(0.25, 0.3, 0.1)), q * q); spare.g.rotation.set(q * 8, q * 3, 0.4); }
      else if (k < 1.05) { if (S.film) { S.wide(); } const q = (k - 0.6) / 0.45; spare.g.position.lerpVectors(camera.localToWorld(V3(0.9, 1.1, -2.4)), mine, q); spare.g.rotation.set(q * 9, q * 3, 0.4); } else if (!S.caught) { S.caught = true; audio.tone(2300, 0.09, 'triangle', 0.2, 1900); audio.tone(3100, 0.06, 'triangle', 0.12); } if (k >= 1.05) grip = Math.max(0, Math.sin((k - 1.05) * 40)) * 0.7;
    }
    const n = S.ride.n, spot = giga.world(SPOTS[n].at).clone(), grab = camera.worldToLocal(spot.clone()), mouthAt = V3(0.01, -0.13, -0.34), back = rest.clone().lerp(grab, 0.3).add(V3(0, 0.12, 0)); if (grab.length() > 1.8) grab.setLength(1.8);
    if (eating) { if (u < 0.22) { tip.lerpVectors(rest, grab, ease(u / 0.22)); grip = u < 0.17 ? 1 : 1 - (u - 0.17) / 0.05; } else if (u < 0.62) { const k = (u - 0.22) / 0.4; tip.lerpVectors(grab, back, 0.75 * k ** 1.4); tip.x += Math.sin(S.t * 47) * 0.012 * k; tip.y += Math.sin(S.t * 39) * 0.012 * k; grip = 0.16; } else if (u < 0.72) { tip.lerpVectors(grab.clone().lerp(back, 0.75), back.clone().add(V3(0.05, 0.12, 0.1)), Math.sin((u - 0.62) / 0.1 * Math.PI / 2)); grip = 0.16; } else if (u < 0.95) { tip.lerpVectors(back.clone().add(V3(0.05, 0.12, 0.1)), mouthAt, ease((u - 0.72) / 0.2)); grip = 0.16; } else { tip.lerpVectors(mouthAt, rest, ease((u - 0.95) / 0.05)); grip = 0.16 + (u - 0.95) * 10; } }
    const dir = tip.clone().sub(SHOULDER).normalize(); arm.visible = true; arm.position.copy(tip).addScaledVector(dir, -(tongs.length + 0.03)); arm.quaternion.setFromUnitVectors(FWD, dir);
    // Not pulling? Then both hands are on the shell, and they stay where they took hold however much it moves
    const off = S.toss != null || S.film || !S.tongs ? 0 : S.warn < 0 || !S.held && u < 0.62 ? 1 : 0; S.grip = clamp((S.grip || 0) + (off ? 1 : -1) * dt * 7, 0, 1); const gk = ease(S.grip), q0 = new THREE.Quaternion(), tremble = S.warn ? 0.006 : 0;
    for (const [a, side] of [[H.leftArm, -1], [arm, 1]]) { const k = side < 0 ? Math.max(gk, S.tongs && !S.film ? 0.999 : 0) : gk; if (!k) { if (side < 0) a.rotation.set(0, 0, 0); continue; } const hold = camera.worldToLocal(spot.clone()).add(V3(side * 0.4, -0.22, 0.28)); if (hold.length() > 1.5) hold.setLength(1.5); hold.x += Math.sin(S.t * 53 + side) * tremble; hold.y += Math.sin(S.t * 61 + side) * tremble; const from = V3(side * 0.34, -0.42, 0.1), way = hold.clone().sub(from).normalize(); q0.setFromUnitVectors(FWD, way).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -0.45)); a.visible = true; a.position.lerp(hold.addScaledVector(way, -0.07), k); a.quaternion.slerp(q0, k); }
    if (gk > 0.5) grip = 0.05; tongs.open(grip);
    // What is between them, and what is still holding on to it
    strip.visible = eating && u > 0.22 && u < 0.94; const tw = camera.localToWorld(tip.clone()); if (strip.visible) { const size = 0.19 * (u < 0.62 ? 0.75 + 0.5 * (u - 0.22) : 1) * (u > 0.9 ? 1 - (u - 0.9) * 14 : 1); strip.position.copy(tw); strip.scale.setScalar(size); strip.up.set(0, 1, 0); if (u < 0.72) strip.lookAt(spot); else strip.rotation.set(0.5 + Math.sin(S.t * 9) * 0.12, S.yaw + 1.2, 0.3); strip.translateZ(size * 0.35); }
    threads.forEach(({ m, a, r, at }) => { m.visible = eating && u > 0.24 && u < at; if (!m.visible) return; const root = giga.world([SPOTS[n].at[0] + Math.cos(a) * r * 1.6, SPOTS[n].at[1] - 0.04, SPOTS[n].at[2] + Math.sin(a) * r * 1.6]).clone(), end = tw.clone().add(V3(Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5)), l = root.distanceTo(end); m.position.copy(root); m.quaternion.setFromUnitVectors(V3(0, 1, 0), end.sub(root).normalize()); const w = 0.03 / (1 + l * 2.2) * (1 - 0.5 * u / at); m.scale.set(w, l, w); });
  }
  function tugging(dt, r) {
    const was = S.tug || 0, u = S.held && S.warn >= 0 || was > 0.62 ? was + dt / 0.84 : Math.max(0, was - dt * 2), past = k => was < k && u >= k, p = giga.world(SPOTS[r.n].at);
    if (past(0.22)) { audio.tone(2100, 0.05, 'triangle', 0.1, 1700); audio.noise(0.08, 420, 0.3); } if (u > 0.3 && u < 0.6 && Math.random() < dt * 14) audio.noise(0.05, rnd(500, 900), 0.12);
    if (past(0.62)) { audio.rip(); r.rips = (r.rips || 0) + 1; r.hole = r.k; meat.spray(p, 0xffffff, 5, 0.06, 3); S.shake = Math.max(S.shake, 0.16); } if (past(0.93)) audio.chomp(); S.tug = u >= 1 ? 0 : u; giga.hole(r.n, r.hole || 0);
  }
  function aimAtSpot() { const q = SPOTS[S.ride.n], e = giga.world(q.eye), t = giga.world(q.at); me.x = e.x; me.z = e.z; me.yaw = Math.atan2(-(t.x - e.x), -(t.z - e.z)); me.pitch = Math.atan2(t.y - e.y, Math.hypot(t.x - e.x, t.z - e.z)); }
  function unride(thrown) { S.ride = null; S.warn = 0; const a = S.yaw + Math.PI + rnd(-0.6, 0.6); me.x = clamp(S.x + Math.sin(a) * 4.4, -12.6, 12.6); me.z = clamp(S.z + Math.cos(a) * 4.4, -26.6, S.street ? 12 : -1.4); resolve(me, 0.32); if (thrown) { go('stalk'); S.dizzy = 35; hurt(B.thrown, S); } }
  function riding(dt) {
    const r = S.ride; pressure(); S.yawWas ??= S.yaw; if (!S.street) { ceil.smash(camera.position.x, camera.position.z, 2.6); S.yaw += dt * 0.4 * (r.n ? -1 : 1); const ox = S.x, oz = S.z, v = S.warn < 0 ? 4 : 1.3; S.x += Math.sin(S.yaw) * v * dt; S.z += Math.cos(S.yaw) * v * dt; pushOut(S, 1.35); S.moved += Math.hypot(S.x - ox, S.z - oz); trample(); } me.yaw += S.yaw - S.yawWas; S.yawWas = S.yaw;
    r.calm -= dt; S.wild = 0; if (r.calm <= 0 && S.warn === 0) { S.warn = B.warn; audio.tone(120, 0.7, 'sawtooth', 0.35, 420); }
    if (S.warn > 0) { if ((S.warn -= dt) <= 0) { S.warn = -B.buck; audio.rumble(); } } else if (S.warn < 0) { S.wild = 1; S.shake = Math.max(S.shake, 0.3); if (S.held && S.warn > -B.buck + 0.3) { S.wild = 0; note(L.THROWN, 'bad big', 5000); return unride(true); } if ((S.warn += dt) >= 0) { S.warn = 0; r.calm = rnd(2.2, 3.6); } }
    if (S.held && S.warn >= 0) r.k += dt / B.bite; tugging(dt, r); { const e = camera.position, t = giga.world(SPOTS[r.n].at), k = Math.min(1, dt * (S.held ? 5 : 1.5)); me.yaw += turn(me.yaw, Math.atan2(-(t.x - e.x), -(t.z - e.z))) * k; me.pitch += (Math.atan2(t.y - e.y, Math.hypot(t.x - e.x, t.z - e.z)) - me.pitch) * k; }
    giga.spots.forEach((q, i) => { q.visible = i === r.n; }); if (r.k < 1) return;
    S.eaten++; H.flash(0.2); audio.thud(); audio.rip(); meat.spray(giga.world(SPOTS[r.n].at), 0xffffff, 18, 0.16, 6); giga.hole(r.n, 1); r.hole = 0; S.tug = 0; giga.spots[r.n].visible = false;
    if (S.eaten === 1) { Object.assign(r, { n: 1, k: 0, calm: 2.5 }); S.warn = 0; aimAtSpot(); note(L.BITE1, 'big'); } else if (S.eaten === 2) { Object.assign(r, { n: 2, k: 0, calm: 3.5 }); S.warn = 0; toStreet(); } else { S.ride = null; dropCeo(); }
  }
  const mouth = () => { const d = aimDir(); return { x: camera.position.x + d.x * 0.35, y: camera.position.y - 0.2, z: camera.position.z + d.z * 0.35 }; };

  // ---------- Scenes ----------
  const cut = steps => { S.cut = { steps, i: 0, t: 0 }; S.held = false; lane.visible = circle.visible = false; };      // [seconds, each frame (0 to 1), once at the start]
  function cutStep(dt) { const c = S.cut, [len, each, first] = c.steps[c.i]; if (!c.t) first?.(); c.t += dt; each?.(Math.min(1, c.t / len), dt); if (S && S.cut === c && c.t >= len) { c.t = 0; if (++c.i >= c.steps.length) { S.cut = null; c.done?.(); } } }
  function toStreet() {
    const a = { x: S.x, z: S.z, yaw: S.yaw }, car = W.car, seat = (k = 0) => { S.yawWas = S.yaw; aimAtSpot(); const a = S.yaw + Math.PI; me.yaw = a + turn(a, Math.atan2(-(car.position.x - me.x), -(car.position.z - me.z))) * k; me.pitch = -0.05 - 0.4 * k * Math.min(1, 9 / Math.max(1, Math.abs(car.position.x - me.x))); }; H.clearRoads(); go('ride', { left: 'flail', right: 'flail' }); note(L.STREET, 'big', 3500);
    const runTo = (f, t, k) => { const nx = f.x + (t.x - f.x) * k, nz = f.z + (t.z - f.z) * k; S.moved += Math.hypot(nx - S.x, nz - S.z); S.x = nx; S.z = nz; trample(); S.shake = 0.3; };
    cut([[1.5, k => { runTo(a, { x: 0, z: -7 }, k); S.yaw = a.yaw + turn(a.yaw, 0) * k; seat(); }], [0.6, k => { runTo({ x: 0, z: -7 }, { x: 0, z: 0 }, k); seat(); }], [1.1, k => { runTo({ x: 0, z: 0 }, STREET, k * k * (3 - 2 * k)); seat(Math.max(0, Math.min(1, (k - 0.2) * 2.4))); if (k > 0.3 && !S.horn) { S.horn = true; audio.horn(); } if (k > 0.3) car.position.set(-34 + (k - 0.3) / 0.7 * 31.4, 0, STREET.z); }, () => { openFront(); audio.thud(); }],
      [1.3, k => { S.roll = 0; car.position.set(-2.6 - 2.5 * Math.sin(k * 1.6), Math.sin(k * 3.14) * 0.9, STREET.z - k); car.rotation.set(0, k * 0.5, k * 3.1); S.x = STREET.x + Math.min(1, k * 3) * 1.6; seat(k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3); }, () => { audio.thud(); audio.rumble(); H.flash(0.5); S.shake = 1.4; S.street = true; go('limp', { left: 'limp', right: 'limp' }); bits.spray({ x: -2, y: 1, z: STREET.z }, 0xbfc8d0, 30, 0.12, 8); }]]);
    S.cut.done = () => { car.position.y = 0.95; note(L.CAR, 'big', 6000); S.warn = 0; S.yawWas = S.yaw; aimAtSpot(); };
  }
  function openFront() { S.open = true; for (const m of W.front.meshes) m.visible = false; stubs.visible = true; blockade.visible = false; drop(blockBox); gone.delete(blockBox); for (const b of W.front.boxes) drop(b); W.boxes.push(...stubBoxes); for (let i = 0; i < 40; i++) bits.add({ x: rnd(-4, 4), y: rnd(0.3, 5), z: 0.2 }, 0x4b2f2b, rnd(0.1, 0.4), 6, { vz: rnd(2, 8) }); }
  // The shopfront, left of the door, and the hole you leave in it
  const WALL = { x: -8.4, y: 1.75, z: 0.32 }, outline = new THREE.Group(); { const black = new THREE.MeshBasicMaterial({ color: 0x030204, side: THREE.DoubleSide, fog: false }), put = (geo, x, y, r = 0) => { const m = new THREE.Mesh(geo, black); m.position.set(x, y, 0); m.rotation.z = r; m.scale.z = 0.01; outline.add(m); }; put(new THREE.CircleGeometry(0.2, 9), 0, 0.78); put(new THREE.CapsuleGeometry(0.27, 0.5, 3, 9), 0, 0.22); for (const s of [-1, 1]) { put(new THREE.CapsuleGeometry(0.1, 0.55, 3, 7), s * 0.5, 0.62, -s * 0.85); put(new THREE.CapsuleGeometry(0.125, 0.6, 3, 7), s * 0.25, -0.55, s * 0.28); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, w = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.35 + i % 3 * 0.16), black); w.position.set(Math.sin(a) * 0.85, Math.cos(a) * 1.05, 0); w.rotation.z = -a + 0.3 * (i % 2 ? 1 : -1); outline.add(w); } outline.position.set(WALL.x, WALL.y, WALL.z); outline.visible = false; scene.add(outline); }
  let dummy = null, fly = null;
  const FILM = { x: -7.2, y: 2.5, z: 14.2, yaw: -0.52, pitch: 0.04 }, film = () => { const c = FILM; S.eye = V3(c.x, c.y, c.z); me.x = c.x; me.z = c.z; me.yaw = c.yaw; me.pitch = c.pitch; S.roll = 0; };
  // From your own eyes, hanging in its claw and looking up at it, back out to across the street
  const zoomOut = k => {
    const e = ease(k / 0.7), h = dummy.userData.head.getWorldPosition(V3()), m = giga.mouth(V3()), c = FILM, yaw = Math.atan2(-(m.x - h.x), -(m.z - h.z)), pitch = Math.atan2(m.y - h.y, Math.hypot(m.x - h.x, m.z - h.z));
    S.eye = V3(h.x + (c.x - h.x) * e, h.y + (c.y - h.y) * e, h.z + (c.z - h.z) * e); me.x = S.eye.x; me.z = S.eye.z; me.yaw = yaw + turn(yaw, c.yaw) * e; me.pitch = pitch + (c.pitch - pitch) * e; S.roll = 0; dummy.visible = e > 0.2;
  };
  function dropCeo() {
    fly = null;
    const c = H.ceo, f = V3(); giga.tip(0, f); giga.lose(0);      /* you ate through it: the claw comes off, and the CEO with it */ const eye = { x: me.x, z: me.z }, fall = { x: S.x + 4.6, z: S.z - 0.6 }; S.eye = V3(me.x, 4.7, me.z); S.ceo = 'fall'; S.crowd.push(c); S.street = true;
    const look = p => { const d = Math.hypot(p.x - me.x, p.z - me.z); me.yaw += turn(me.yaw, Math.atan2(-(p.x - me.x), -(p.z - me.z))) * 0.12; me.pitch += (Math.atan2(p.y - 4.6, d) - me.pitch) * 0.12; };
    cut([[1, k => { pos(c).set(f.x + (fall.x - f.x) * k, Math.max(0, (f.y - 1) * (1 - k * k)), f.z + (fall.z - f.z) * k); c.group.rotation.set(0, 2, 0); look({ ...fall, y: 1 }); }, () => { audio.noise(0.5, 400, 0.7); meat.spray(f, 0xffffff, 20, 0.18, 5); note(L.FREE, 'big', 4500); }],
      [2.6, k => { c.group.rotation.y = Math.atan2(me.x - fall.x, me.z - fall.z); look({ ...fall, y: 1.4 }); }, () => { audio.hush = true; }],
      // Seen from across the street, always from the same place: it, you, and the wall, left to right the other way round
      [2.3, k => { S.pose = { left: 'limp', right: k < 0.8 ? 'aim' : 'rear' }; dangle(dummy, 1); zoomOut(k * 2.3 / 1.6); flail(dummy.userData, S.t * 15); dummy.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(S.t * 15 + i * 3) * 0.7; }); }, () => { S.me = dummy = H.myself(); scene.add(dummy); S.film = true; S.x = 1.8; S.z = 8.4; S.yaw = Math.atan2(WALL.x - S.x, WALL.z - S.z); go('ride', { left: 'limp', right: 'grab' }); W.roomLights.forEach((l, i) => { l.color.set(i ? 0xffc890 : 0xcfdcff); l.intensity = 60; l.position.set(i ? 2.5 : -7.5, 4.6, i ? 12 : 5); }); giant(L.ENOUGH); audio.bad(); }],
      [0.28, () => { film(); S.pose = { left: 'limp', right: 'aim' }; dangle(dummy, 1); flail(dummy.userData, S.t * 15); }, () => { audio.noise(0.35, 700, 0.6); }],
      [0.62, k => { film(); S.pose = { left: 'limp', right: 'aim' }; fly ??= { ...dummy.position }; const spin = k * 12.57, cx = fly.x + (WALL.x - fly.x) * k, cy = fly.y + 1 + (WALL.y - fly.y - 1) * k + Math.sin(k * 3.14) * 1.1, cz = fly.z + (WALL.z - fly.z) * k; dummy.rotation.set(spin, Math.PI, 0); dummy.position.set(cx, cy - Math.cos(spin), cz + Math.sin(spin)); flail(dummy.userData, S.t * 15); }, () => audio.noise(0.6, 1100, 0.45)],
      [1.9, () => film(), () => { dummy.visible = false; outline.visible = true; S.shake = 1.1; audio.thud(); audio.rumble(); audio.noise(0.5, 300, 0.8); for (let i = 0; i < 34; i++) bits.add({ x: WALL.x + rnd(-0.9, 0.9), y: WALL.y + rnd(-1, 1), z: WALL.z + 0.3 }, [0x6b3a30, 0x4b2f2b, 0x8a5a4c][i % 3], rnd(0.05, 0.2), 4, { vz: rnd(1, 5) }); }],
      [2.2, null, () => { audio.thud(); ui.fade(true); S.eye = null; S.film = undefined; outline.visible = false; scene.remove(dummy); S.me = null; W.roomLights[1].intensity = 0; S.roll = 0; S.shake = 0; audio.still = false; wreck(); }], [2, k => { if (k > 0.35) lit = true; }, () => { ui.fade(false); H.ring(3600); }]]);
    S.cut.done = bartender;
  }
  // Where everybody is while you lie there
  function wreck() {
    const c = H.ceo, b = H.bartender; Object.assign(me, { x: -9.6, z: -8, yaw: 0.1, pitch: 0.25 }); S.low = true; S.x = 6; S.z = -16; S.yaw = 1.2; S.ceo = 'free'; pos(c).set(5, 0, -4); c.group.rotation.set(0, 0, 0); c.mind = 0; go('in'); for (const p of S.crowd) if (p.group.visible && pos(p).z > -1) pos(p).set(rnd(0, 6), 0, rnd(-24, -20));
    pos(b).set(-9.9, 0, -9.7); pos(H.busboy).set(2.5, 0, -2.8); b.group.rotation.y = 0.15; b.yaw = 0.15; cigs.start(); lit = false; W.absynth.visible = false; W.roomLights[0].color.set(0xffa040); W.roomLights[0].position.set(-9.5, 1.5, -9); W.roomLights[0].intensity = 2.4; for (const q of S.crowd) up(q); H.dim(true); H.glow(true);
  }
  function bartender() {
    const b = H.bartender, spot = { x: -9.9, y: 2.27, z: -9.7, fov: 44 }, hands = { x: -9.9, y: 2.1, z: -9.7, fov: 72 }; lit = true;      /* you are on the floor: this is how far up you look */
    H.say(L.BAR.map(([who, t, act]) => [who, t, act === 'drink' || act === 'bottle' ? hands : spot, act ? () => { if (act === 'smoke') { cigs.drag(); return () => !cigs.done; } if (act === 'bottle') { abs.visible = true; abs.children[0].visible = true; audio.ding(); S.got = S.t; got.hidden = false; } if (act === 'drink') { S.sip = S.t; return () => { if (S.t - S.sip > 1.1 + UNCORK && !S.gulp) { S.gulp = true; audio.gulp(); } return S.t - S.sip < 2.4 + UNCORK; }; } } : null]), () => { S.sip = null; if (!S.trashed) drink(); S.low = false; ascend(); }, S.retry);
  }
  // You, from the outside, for five seconds. A click skips it.
  function ascend() {
    const b = H.bartender, home = { x: -9.6, z: -8 }, up = k => k * k * (3 - 2 * k), me2 = H.myself(), U = me2.userData, light = W.roomLights[0]; let rise = 0; S.me = me2; me2.position.set(home.x, 0, home.z); scene.add(me2); aura.g.position.set(home.x, 0, home.z); H.glow(false);
    b.group.rotation.y = b.yaw = Math.atan2(home.x - pos(b).x, home.z - pos(b).z); light.color.set(0xeaffc8); light.position.set(home.x + 1, 2.6, home.z + 1.6);
    const film = (t, k, burst) => {      // the camera comes round from low on one side and ends up in front
      const a = 1.75 - t * 0.23, d = 2.9 + Math.max(0, burst) * 0.28, y = 0.75 + t * 0.2; rise = up(clamp((t - 1.5) / 1.7, 0, 1)) * 0.55 + (t > 1.5 ? Math.sin(t * 2.2) * 0.03 : 0); S.eye = V3(home.x + Math.sin(a) * d, y, home.z + Math.cos(a) * d); const ty = 1.2 + rise * 0.8; me.yaw = Math.atan2(S.eye.x - home.x, S.eye.z - home.z); me.pitch = Math.atan2(ty - y, d);
      me2.position.y = rise; me2.rotation.y = 0.75; const o = up(clamp((t - 1.9) / 1, 0, 1)), bow = up(clamp(1 - (t - 0.5) / 1.6, 0, 1)); U.arms.forEach((m, i) => { const s = i ? 1 : -1, w = o * 1.15; m.rotation.set(0, 0, s * w); m.position.set(s * (0.31 + 0.24 * Math.sin(w)), 1.36 - 0.28 * Math.cos(w), 0.03); }); U.head.rotation.x = bow * 0.6 - o * 0.4; U.waist.rotation.x = bow * 0.25 - o * 0.12; U.legs.forEach((m, i) => { m.rotation.x = rise * 0.2 * (i ? 1 : -0.5); });
      light.intensity = 3 + k * 26 + (burst > 0 ? 30 * Math.exp(-burst * 4) : 0); aura.step(S.t, k, rise, burst, S.eye);
    };
    S.show = true; audio.hush = true; cut([[2, (k, dt) => film(k * 2, k * 0.55, -1), () => { H.dim(false); audio.angels(); }], [3.4, k => { film(2 + k * 3.4, 0.55 + Math.min(0.45, k * 2), k * 3.4); b.gaze = null; }, () => { H.flash(0.55); S.shake = 0.5; note('TRANSCENDENTLY TRASHED', 'holy', 3300); }]]);
    S.cut.skip = true; S.cut.done = () => { S.show = false; S.eye = null; scene.remove(me2); S.me = null; aura.g.visible = false; Object.assign(me, home); resolve(me, 0.32); lastStep(); };
  }
  function lastStep() { const b = H.bartender; H.dim(false); H.glow(false); W.roomLights[0].intensity = 0; S.phase = 4; audio.hush = false; audio.boss = 2; pos(b).set(SPOTS_BAR[0].x, 0, SPOTS_BAR[0].z); S.x = 6; S.z = -16; S.yaw = Math.atan2(me.x - S.x, me.z - S.z); me.yaw = Math.atan2(-(S.x - me.x), -(S.z - me.z)); me.pitch = 0.15; H.clearRoads(); go('stalk'); S.cool = 2; S.idle = 0; card(4); }
  function drink() { const s = H.sim.s; S.trashed = true; S.sick = 0; s.ineb = B.trashed; s.nausea = 0; abs.visible = false; audio.gulp(); setTimeout(() => audio.gulp(), 250); H.flash(0.5); if (S.phase === 4) audio.angels(true); $('hud').classList.add('trashed'); }
  // He is somewhere at the side, holding a lighter up
  function callBack() { const b = H.bartender, q = SPOTS_BAR.filter(p => dist(p, me) > 2).sort((a, c) => dist(a, me) + (dist(a, S) < 4.5 ? 20 : 0) - dist(c, me) - (dist(c, S) < 4.5 ? 20 : 0))[0]; pos(b).set(q.x, 0, q.z); b.group.visible = true; S.need = true; S.bell = 0; audio.ding(); }
  function refill() { S.need = false; const t = bark('AGAIN'); if (t) said('Bartender', t, 4500); drink(); note(L.BACK, 'big', 4000); }

  // ---------- Shrimp Vacuum, maximum power ----------
  function inhale(dt) {
    const s = H.sim.s, t = giga.world([0, 2.4, 0]), d = t.clone().sub(camera.position), far = d.length(), on = aimDir().dot(d.normalize()) > 0.6, can = S.held && S.trashed && !S.sick; S.pulling = can && on && far < B.reach;
    if (can && !S.pulling && !(S.t < S.toldFar)) { S.toldFar = S.t + 2.5; H.hint(far < B.reach ? L.AIM : L.FAR); } if (S.held && !S.trashed && !S.sick && !(S.t < S.toldFar)) { S.toldFar = S.t + 2.5; H.hint(L.SOBER, L.SOBER2); }
    if (!S.pulling) { s.nausea = Math.max(0, s.nausea - 10 * dt); return; } pressure(); if (S.victim && (S.hits += dt * 8) > B.free) letGo();
    const was = S.left; S.left = Math.max(0, S.left - dt * 100 / B.inhale * clamp(1.5 - far / B.reach, 0.6, 1.2)); s.nausea = Math.min(100, s.nausea + B.queasy * dt); S.shake = Math.max(S.shake, 0.12); if (['stalk', 'stun'].includes(S.state) && far > 4) { S.x += (me.x - S.x) / far * 0.9 * dt; S.z += (me.z - S.z) / far * 0.9 * dt; }
    if ((S.suck = (S.suck || 0) - dt) <= 0) { S.suck = 0.045; if ((S.nth = (S.nth || 0) + 1) % 3 === 0) audio.suck(); const big = Math.random() < 0.2, p = giga.bite(camera.position); if (Math.random() < 0.35) meat.add(p, 0xffffff, rnd(0.07, 0.15), 4, { life: 3 }); (big ? bits : meat).add(p, big ? 0xc93a20 : [0xffffff, 0xffe9e0, 0xffd8cc][Math.floor(rnd(0, 3))], big ? rnd(0.26, 0.42) : rnd(0.18, 0.36), 0, { to: mouth, dur: 0.35 + far * 0.06, done: () => Math.random() < 0.5 && audio.chomp() }); }
    giga.strip(1 - S.left / 100); if (S.victim?.held && !giga.has(1)) letGo(); if (!S.legless && !giga.legsLeft()) { S.legless = true; letGo(); if (S.state !== 'stun') go('stun', { right: 'limp' }); S.shake = 0.9; audio.thud(); audio.rumble(); note(L.LEGLESS, 'big', 5000); } for (const m of L.LEFT) if (was > m[0] && S.left <= m[0]) { giant(m[1]); const p = giga.bite(camera.position); bits.spray(p, 0xc93a20, 16, 0.22, 6); audio.thud(); } if (S.left <= 0) finish(); else sickCheck();
  }
  // Only the head is left. Then it turns out somebody was in there.
  const squeak = t => { note(t, 'squeak', 3600); audio.squeak(t.length); };
  function finish() {
    letGo(); go('in'); const s = H.sim.s, husk = giga.head.clone(), sc = giga.g.scale.x * 1; S.was = Math.floor(s.shrimp); S.need = S.held = false; audio.hush = true; giga.head.getWorldPosition(husk.position); giga.head.getWorldQuaternion(husk.quaternion); husk.scale.setScalar(sc); husk.traverse(o => { if (o.userData.dead) o.visible = true; if (o.userData.alive) o.visible = false; });      /* X for eyes */ scene.add(husk); S.husk = husk; giga.g.visible = false; $('toasts').replaceChildren();
    const y0 = husk.position.y, floorY = 0.62 * sc, roll = husk.rotation.z, yaw0 = husk.rotation.y, watch = (p, k = 0.14) => { me.yaw += turn(me.yaw, Math.atan2(-(p.x - me.x), -(p.z - me.z))) * k; me.pitch += (Math.atan2(p.y - 1.64, Math.max(0.6, dist(p, me))) - me.pitch) * k; };
    // Stand well back from it, on whichever side there is room and nothing in between
    const from = { x: me.x, z: me.z }, base = Math.atan2(me.x - husk.position.x, me.z - husk.position.z), seat = Array.from({ length: 24 }, (_, i) => { const t = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.26, q = { x: husk.position.x + Math.sin(t) * 4.8, z: husk.position.z + Math.cos(t) * 4.8 }, o = { ...q }; resolve(q, 0.45); q.x = clamp(q.x, -13.3, 13.3); q.z = clamp(q.z, -27.3, -0.9); const mid = { x: (q.x + husk.position.x) / 2, z: (q.z + husk.position.z) / 2 }, m2 = { ...mid }; resolve(m2, 0.6); return { q, cost: dist(q, o) * 3 + dist(mid, m2) * 2 + i * 0.03 }; }).sort((a, b) => a.cost - b.cost)[0].q;
    const step = k => { const e = k * k * (3 - 2 * k); me.x = from.x + (seat.x - from.x) * e; me.z = from.z + (seat.z - from.z) * e; };
    const d = Math.max(0.5, dist(husk.position, seat)), out = { x: (seat.x - husk.position.x) / d, z: (seat.z - husk.position.z) / d }, a = { x: husk.position.x, z: husk.position.z }, b = { x: a.x + out.x * Math.min(2, d * 0.5), z: a.z + out.z * Math.min(2, d * 0.5) };
    cut([[0.9, k => { step(k); husk.position.y = y0 + (floorY - y0) * k * k; husk.rotation.z = roll + k * 0.25; husk.rotation.y = yaw0 + turn(yaw0, Math.atan2(out.x, out.z) + 0.7) * k; watch(husk.position); }],
      [1.9, k => watch(husk.position), () => { audio.thud(); audio.noise(0.4, 300, 0.6); S.shake = 0.7; bits.spray(husk.position, 0xc93a20, 14, 0.14, 3); }],
      [1.5, k => { husk.rotation.z = roll + 0.25 + Math.sin(k * 46) * 0.07 * k; husk.position.x = a.x + Math.sin(k * 61) * 0.04 * k; watch(husk.position); if (Math.random() < 0.12) audio.noise(0.05, 500 + k * 900, 0.35); }],
      [0.85, k => { S.x = a.x + (b.x - a.x) * k; S.z = a.z + (b.z - a.z) * k; S.lift = floorY * 1.6 * (1 - k) + Math.sin(k * 3.14) * 1.2; S.yaw = Math.atan2(out.x, out.z); watch({ x: S.x, y: S.lift + 0.2, z: S.z }, 0.2); }, () => {
        giga.strip(0); giga.heal(); giga.clean(); giga.armor(3); giga.g.scale.setScalar(B.mini); giga.g.visible = true; S.phase = 5; S.state = 'mini'; S.pose = { left: 'rear', right: 'rear' }; S.ceo = S.ceo === 'claw' ? 'free' : S.ceo; audio.noise(0.25, 1400, 0.8); audio.tone(300, 0.25, 'sine', 0.4, 1400); bits.spray({ x: a.x, y: floorY * 1.8, z: a.z }, 0xffb7a0, 20, 0.11, 5); bits.spray({ x: a.x, y: floorY * 1.8, z: a.z }, 0xc93a20, 12, 0.16, 5); }],
      [1.6, k => watch({ x: S.x, y: 0.35, z: S.z }, 0.12), () => { S.lift = 0; audio.tone(1300, 0.06, 'triangle', 0.15); squeak(L.MINI[0]); }]]);
    S.cut.done = () => { audio.hush = false; audio.boss = 3; S.st = 0; S.mini = { n: 1, back: 0, dir: { x: 0, z: 0 } }; S.warned = 0; };
  }
  // It still thinks it's the size it was
  function miniStep(dt) {
    const m = S.mini, s = H.sim.s; s.nausea = Math.max(0, s.nausea - 10 * dt); S.st += dt; S.angry = 1;
    if (m.back > 0) { m.back -= dt; S.x += m.dir.x * 2.6 * dt; S.z += m.dir.z * 2.6 * dt; S.lift = Math.max(0, Math.sin(Math.max(0, m.back) / 0.5 * 3.14)) * 0.25; if (m.back <= 0) { S.lift = 0; S.st = 0; S.pose = { left: 'rear', right: 'rear' }; } }
    else if (S.st < 0.9) face(me, 6, dt); else {
      face(me, 5, dt); S.pose = { left: 'aim', right: 'aim' }; const v = 3 * dt; S.x += Math.sin(S.yaw) * v; S.z += Math.cos(S.yaw) * v; S.moved += v * 7;
      if (away2() < 0.62) { const d = Math.max(0.1, away2()); m.dir = { x: (S.x - me.x) / d, z: (S.z - me.z) / d }; m.back = 0.5; audio.tone(1900, 0.07, 'triangle', 0.22, 1500); audio.noise(0.04, 3000, 0.2); if (m.n < L.MINI.length) squeak(L.MINI[m.n++]); }
    }
    const p = { x: S.x, z: S.z }; resolve(p, 0.25); S.x = clamp(p.x, -13.5, 13.5); S.z = clamp(p.z, -27.5, 4);
  }
  const canEat = () => { if (S.phase !== 5 || S.cut || away2() > 2.5) return false; const v = V3(S.x - camera.position.x, 0.28 - camera.position.y + (S.lift || 0), S.z - camera.position.z); return aimDir().dot(v.normalize()) > 0.86; };
  function lastBite() {
    const s = H.sim.s, p0 = { x: S.x, y: S.lift || 0, z: S.z }, yaw = S.yaw; S.held = false; audio.hush = true; audio.pick(); $('toasts').replaceChildren();
    cut([[1.5, k => { const m = mouth(), e = Math.min(1, k * 1.6), q = e * e * (3 - 2 * e), d = aimDir(); S.x = p0.x + (camera.position.x + d.x * 1.15 - p0.x) * q; S.z = p0.z + (camera.position.z + d.z * 1.15 - p0.z) * q; S.lift = p0.y + (m.y - 0.3 - p0.y) * q; S.yaw = yaw + turn(yaw, Math.atan2(me.x - S.x, me.z - S.z)) * q; S.wild = 0.5; me.pitch += (0 - me.pitch) * 0.12; }, () => { S.pose = { left: 'flail', right: 'flail' }; squeak(L.LAST); }],
      [0.35, k => { const m = mouth(); S.x += (m.x - S.x) * 0.4; S.z += (m.z - S.z) * 0.4; S.lift += (m.y - S.lift) * 0.4; giga.g.scale.setScalar(B.mini * (1 - 0.7 * k)); }], [1.7, null, () => { giga.g.visible = false; audio.chomp(); audio.gulp(); H.flash(0.15); }], [2.8, null, () => { s.shrimp = S.was + 1; s.peak = Math.max(s.peak, s.shrimp); audio.fanfare(); note(`${ui.fmt(s.shrimp)} shrimp.`, 'big', 5000); }]]); S.cut.done = tidy;
  }
  // The last thing anybody asks of you in here
  function tidy() {
    const h = H.hr, lines = W.platters.map((p, i) => ({ p, i })).filter(o => !o.p.room), up = lines.filter(o => !tables.find(q => q.p === o.p).broken), shot = SHOTS.map(q => ({ ...q, near: (up.length ? up : lines).map(o => ({ ...o, d: dist(o.p, q.cam) })).sort((a, c) => a.d - c.d)[0] })).sort((a, c) => a.near.d - c.near.d)[0], set = shot, key = W.roomLights[0];
    S.phase = 6; go('tidy'); S.held = false; audio.boss = 0; audio.hush = true;
    cut([[0.6, null, () => ui.fade(true)], [0.5, null, () => {
      // Every table went over? Somebody has stood this one back up
      for (const q of tables) if (q.p === shot.near.p && q.broken) { q.broken = false; q.g.rotation.set(0, 0, 0); q.g.position.y = 0; if (gone.delete(q.box)) W.boxes.push(q.box); }
      S.x = 0; S.z = 99; S.lift = 0; if (S.husk) S.husk.visible = false; S.back = shot.near.p; h.flee = false; calm(h); h.group.visible = true; pos(h).set(set.hr.x, 0, set.hr.z); Object.assign(me, { x: set.cam.x, z: set.cam.z, yaw: Math.atan2(-(set.hr.x - set.cam.x), -(set.hr.z - set.cam.z)), pitch: -0.1 });
      for (const p of S.crowd) { const c = { x: (set.hr.x + set.cam.x) / 2, z: (set.hr.z + set.cam.z) / 2 }, d = dist(pos(p), c); if (d < 2.6) { const a = Math.atan2(pos(p).x - c.x, pos(p).z - c.z); pos(p).x = c.x + Math.sin(a) * 3; pos(p).z = c.z + Math.cos(a) * 3; resolve(pos(p), 0.35); } }
      key.color.set(0xffeedd); key.intensity = 20; key.position.set(set.cam.x + 0.6, 2.7, set.cam.z); $('toasts').replaceChildren(); ui.fade(false); }]]);
    S.cut.done = () => H.say(L.TIDY.map(([who, t]) => [who, t, { x: set.hr.x, y: 1.45, z: set.hr.z, fov: 58 }]), () => { S.tidy = true; }, true);
  }
  const rack = () => S.back.at.tongs, canPut = () => { if (S.phase !== 6 || !S.tidy || S.cut || dist(rack(), me) > 2.7) return false; const t = rack(), v = V3(t.x - camera.position.x, t.y - camera.position.y, t.z - camera.position.z); return aimDir().dot(v.normalize()) > 0.86; };
  function putBack() { S.held = false; cut([[0.4, k => { S.reach = ease(k); }], [1.5, null, () => { S.reach = 0; S.put = true; audio.pick(); audio.tone(2300, 0.09, 'triangle', 0.16, 1900); }]]); S.cut.done = win; }

  // ---------- Every frame ----------
  function move(dt) {
    if (S.grab) { if (S.grab.stage === 'lift') { const p = giga.grip(1, V3()), m = giga.mouth(V3()); me.x = p.x; me.z = p.z; S.grab.at = p; me.yaw += turn(me.yaw, Math.atan2(-(m.x - p.x), -(m.z - p.z))) * Math.min(1, dt * 5); me.pitch += (Math.atan2(m.y - p.y, Math.hypot(m.x - p.x, m.z - p.z)) - me.pitch) * Math.min(1, dt * 5); } else if (S.push) { me.x += S.push.x * dt; me.z += S.push.z * dt; if ((S.push.t -= dt) <= 0) S.push = null; resolve(me, 0.32); } return; }
    if (S.ride || S.cut || S.sick > 0) { if (S.sick > 0) S.sick -= dt; if (S.ride && !S.cut) { const e = giga.world(SPOTS[S.ride.n].eye); me.x = e.x; me.z = e.z; } if (S.sick <= 0) S.sick = 0; return; } const K = H.keys; let f = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0), s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0); const l = Math.hypot(f, s) || 1, v = (K.ShiftLeft || K.ShiftRight ? 5.6 : 3.4) * (S.pulling ? 0.6 : 1), sn = Math.sin(me.yaw), cs = Math.cos(me.yaw);
    me.x += (-sn * f + cs * s) / l * v * dt; me.z += (-cs * f - sn * s) / l * v * dt; if (S.push) { me.x += S.push.x * dt; me.z += S.push.z * dt; if ((S.push.t -= dt) <= 0) S.push = null; } const d = away2(), r = S.phase === 5 ? 0.3 : S.phase === 4 && S.left < 35 ? 1 : 1.45; if (d < r && S.state !== 'charge') { me.x = S.x + (me.x - S.x) / (d || 1) * r; me.z = S.z + (me.z - S.z) / (d || 1) * r; }
    resolve(me, 0.32); resolve(me, 0.32); if (me.z < 0.2) me.x = clamp(me.x, -13.65, 13.65); else me.x = clamp(me.x, -24, 24); me.z = clamp(me.z, -27.65, S.open ? 13.6 : -0.5);
  }
  const canClimb = () => S.phase === 3 && S.state === 'limp' && !S.ride && !S.cut && away2() < 4.6, canDrink = () => S.need && dist(me, pos(H.bartender)) < 2.6;
  function step(dt, talking) {
    if (!S || S.over) return; if (S.card) { S.card.t += dt; S.t += dt; pose(dt); return; } S.t += dt; gift(dt);
    if (talking) { if (S.rave && !S.meal) H.chef.wild = true; else if (H.chef.wild && !S.meal) calm(H.chef); if (S.point) face(me, 3, dt); if (S.state === 'enter') think(dt); if (S.fled && !S.ready && !S.rally) { coworkers(dt); } if (S.phase === 3) smoke(); if (S.phase === 6) H.hr.group.rotation.y = H.hr.yaw = Math.atan2(me.x - pos(H.hr).x, me.z - pos(H.hr).z); ceil.step(dt); pose(dt); return; }
    if (S.cut) { cutStep(dt); if (!S) return; ceil.step(dt); fire(dt); pose(dt); return; }
    if (S.phase === 4) H.sim.s.ineb = S.trashed ? B.trashed : H.sim.s.ineb; else H.sim.s.nausea = Math.max(0, H.sim.s.nausea - B.settle * dt);
    if (S.state !== 'feed') S.idle += dt; move(dt); if (S.open && !S.ride) { H.traffic(dt); if (!S || S.over) return; } if (S.phase === 5) miniStep(dt); else if (S.phase === 6) H.hr.group.rotation.y = H.hr.yaw = Math.atan2(me.x - pos(H.hr).x, me.z - pos(H.hr).z); else think(dt); if (!S || S.over) return; coworkers(dt); if (S.ride) riding(dt); if (S.phase === 4) inhale(dt); fire(dt); ceil.step(dt);
    if (S.next && (S.next.t -= dt) <= 0) { const n = S.next.n; S.next = null; S.phase = n; letGo(); if (n === 3) { limp(); S.st = -2; } else go('stun', { right: 'limp' }); S.idle = 0; giant(L.PHASE[n]); card(n); if (n === 2 && !S.gun && !S.giving) S.wantGun = true; }
    if (S.wantGun && !S.card && !S.cut && !S.next && H.mode() === 'play') { const who = S.wantGun; S.wantGun = false; handGun(who === true ? null : who); }
    if (H.sim.has('staff_plate') && (S.water -= dt) <= 0 && H.sim.s.nausea > 45) { S.water = 20; H.sim.s.nausea = Math.max(0, H.sim.s.nausea - 35); audio.noise(0.4, 1600, 0.4); bits.spray({ x: me.x - Math.sin(me.yaw), y: 1.7, z: me.z - Math.cos(me.yaw) }, 0x9fdcff, 14, 0.04, 3); said('Caterer', bark('WATER'), 3500); }
    if (S.need) { if ((S.bell -= dt) <= 0) { S.bell = 3; audio.ding(); } } tips(dt); pose(dt);
  }
  // Nudges for anyone who is stuck
  function tips(dt) { if (S.phase > 5) return; S.tip += dt; if (S.mark !== S.phase + ':' + (S.phase === 1 ? S.armor : S.phase === 3 ? S.eaten : Math.ceil((S.phase === 2 ? S.meat : S.left) / 25))) { S.mark = S.phase + ':' + (S.phase === 1 ? S.armor : S.phase === 3 ? S.eaten : Math.ceil((S.phase === 2 ? S.meat : S.left) / 25)); S.tip = 0; } if (S.tip > 28 && !S.ride) { S.tip = 6; note(bark('TIP' + S.phase), 'big', 8000); } }
  function smoke() { const b = H.bartender; b.group.rotation.y = Math.atan2(me.x - pos(b).x, me.z - pos(b).z); }
  // Arms in the air, from the moment the wall goes until it is over. HR does not do this, and neither does Chef.
  const calm = p => { p.wild = false; H.pose(p, false); }, UPWARD = V3(0, 1, 0);
  const flail = (U, t) => U.arms.forEach((a, i) => { const s = i ? 1 : -1, out = 0.5 + 0.55 * Math.sin(t + i * 2.1), fore = 0.55 * Math.sin(t * 0.83 + i * 1.4), d = V3(s * Math.sin(out), Math.cos(out) * Math.cos(fore), Math.cos(out) * Math.sin(fore)); a.position.set(s * 0.29 + d.x * 0.28, 1.36 + d.y * 0.28, 0.03 + d.z * 0.28); a.quaternion.setFromUnitVectors(UPWARD, d); });
  function panic(dt) {
    const all = new Set([...S.crowd, ...S.runners, ...H.cleaners, H.caterer, H.server, ...(S.ceo === 'claw' ? [H.ceo] : [])]); let n = 0;
    for (const p of all) {
      if (p === H.hr || p === H.caterer && (S.gift || S.giving) || p === H.ceo && S.ceo !== 'claw' || !S.boomed || S.show || S.phase === 6) { if (p.wild) calm(p); continue; } if (!p.group.visible) continue; p.wild = true; n++; p.fret ??= rnd(0, 6.28); const t = S.t * (11 + p.fret % 3) + p.fret * 5;
      flail(p.group.userData, t);
      if (S.state === 'enter' && !p.held && p !== H.ceo) { pos(p).y = Math.abs(Math.sin(t * 0.6)) * 0.12; p.group.rotation.y = p.yaw + Math.sin(t * 0.31) * 0.7; }
    }
    if (n && Math.random() < dt * (S.ready ? 0.5 : 4)) audio.tone(rnd(620, 1150), rnd(0.15, 0.35), 'triangle', S.ready ? 0.025 : 0.05, rnd(420, 900));
  }
  // By the waist, between the fingers, swinging a little
  const dangle = (g, i) => { const t = giga.grip(i, V3()); g.rotation.set(0, giga.heading(i), Math.sin(S.t * 5) * 0.1); g.position.copy(t).sub(V3(0, 1.04, 0).applyEuler(g.rotation)); };
  // For each claw: 0 free, 1 about to take somebody, 2 has them
  const holding = () => { const busy = S.victim?.held ? 1 : -1, r = [S.ceo === 'claw' || busy === 0 ? 2 : S.pose.left === 'grab' || S.state === 'enter' && S.st > 5 ? 1 : 0, S.meal || busy === 1 || dummy && !fly && S.film ? 2 : S.pose.right === 'grab' ? 1 : 0]; return r; };
  function pose(dt) {
    const g = giga.g, c = S.state, moved = S.moved; S.eye ??= null;
    giga.pose(dt, S.t, { hold: holding(), moved: S.moved, left: S.pose.left, right: S.point ? 'aim' : S.pose.right, angry: S.angry, pitch: c === 'windup' ? 0.16 : c === 'rear' ? -0.18 : c === 'charge' ? 0.2 : 0, roll: c === 'limp' ? 0.16 : 0, y: (c === 'limp' ? -0.75 : c === 'stun' ? -0.3 : 0) - (S.phase === 4 ? Math.max(0, (0.75 - S.left / 100)) * 2.6 : 0), splay: c === 'limp' ? 1 : c === 'stun' ? 0.5 : 0, wild: S.ride ? S.wild || 0 : S.cut && S.wild || 0, jaw: c === 'feed' || c === 'charge' || S.chew, look: clamp(turn(S.yaw, Math.atan2(me.x - S.x, me.z - S.z)), -0.7, 0.7), nod: S.phase === 4 ? 0.2 : 0, quick: c === 'charge' ? 12 : 7 }); S.moved = 0;
    g.position.set(S.x, S.lift || 0, S.z); g.rotation.y = S.yaw; g.updateMatrixWorld(true); bits.step(dt); meat.step(dt);
    const hang = (p, i) => { dangle(p.group, i); if (p.group.userData.legs) p.group.userData.legs.forEach?.((l, n) => { l.rotation.x = Math.sin(S.t * 9 + n * 3) * 0.6; }); };
    if (S.meal) { hang(H.chef, 1); H.chef.wild = true; flail(H.chef.group.userData, S.t * 13); const q = pos(H.chef), f = S.meal.from, a = ease((S.st - 2.5) / 0.35), m = giga.mouth(), e = ease((S.st - 3.7) / 0.5); q.lerpVectors(V3(f.x, f.y, f.z), q, a); q.lerp(V3(m.x, m.y - 1.3, m.z), e); H.chef.group.scale.setScalar(1 - 0.45 * e); }
    if (S.hat && !S.hat.still) { S.hat.v -= 9 * dt; hat.position.y += S.hat.v * dt; hat.position.x -= 0.9 * dt; hat.rotation.x += 4 * dt; hat.rotation.z += 2 * dt; if (hat.position.y < 0.16) { hat.position.y = 0.16; hat.rotation.set(1.5, 0, 0.6); S.hat.still = true; audio.noise(0.08, 500, 0.25); } }
    if (S.ceo === 'claw') { hang(H.ceo, 0); if (S.lifted) { S.lifted.t += dt; const f = S.lifted.from; pos(H.ceo).lerpVectors(V3(f.x, f.y, f.z), pos(H.ceo).clone(), ease(S.lifted.t / 0.45)); } heldAt.x = pos(H.ceo).x; heldAt.y = pos(H.ceo).y + 1.4; heldAt.z = pos(H.ceo).z; } if (!S.ready) { const w = giga.head.getWorldPosition(V3()); headAt.x = w.x; headAt.y = w.y; headAt.z = w.z; } if (S.victim?.held) hang(S.victim, S.phase === 4 && !giga.arms[1].s.visible ? 0 : 1);
    if (!got.hidden && (S.t - S.got > 6 || S.sip != null || !S.low)) got.hidden = true; if (S.phase >= 3) { const f = cigs.step(dt, lit || S.need, S.need); if (S.low) W.roomLights[0].intensity = 1.9 + f * 0.8; } panic(dt); giga.glow(!!S.ride); if (S.phase !== 3 || S.eaten > 2) giga.spots.forEach(s => { s.visible = false; }); else if (!S.ride) giga.spots.forEach((s, i) => { s.visible = i === S.eaten; });
    S.drag = (S.drag || 0) + (Math.min(1, moved / Math.max(dt, 0.001) / 4) - (S.drag || 0)) * Math.min(1, dt * 6); hangOn(dt);
    // What is about to happen, drawn on the floor
    lane.visible = c === 'windup' && !S.card; if (lane.visible) { const f = front(10); lane.position.set(f.x, 0.03, f.z); lane.scale.set(3, 1, 17); lane.rotation.y = S.yaw; lane.material.opacity = 0.2 + 0.25 * Math.abs(Math.sin(S.t * 12)); } circle.visible = c === 'rear' && !S.card; if (circle.visible) { const f = front(2.6); circle.position.set(f.x, 0.035, f.z); circle.scale.setScalar(2.35); }
    const marks = !S.ready || S.cut ? [] : S.need ? [{ x: pos(H.bartender).x, y: 2.5, z: pos(H.bartender).z }] : S.phase === 1 ? props.filter(p => !p.broken).map(p => { const d = dist(p, me) || 1; return { x: p.x + (me.x - p.x) / d * 0.85, y: 2.2, z: p.z + (me.z - p.z) / d * 0.85 }; }) : S.phase === 6 ? S.tidy ? [{ ...rack(), y: 1.45 }] : [] : S.phase === 5 ? [{ x: S.x, y: 1.05, z: S.z }] : canClimb() || S.phase === 3 && c === 'limp' && !S.ride ? [{ x: S.x, y: 5.4, z: S.z }] : [];
    for (const b of bowls) b.g.visible = !!b.p.broken && S.ready; if (!marks.length && tired() && !S.cut) { const b = nearBowl(); marks.push({ x: b.at.x, y: b.at.y + 0.95, z: b.at.z }); }
    arrows.forEach((a, i) => { const m = marks[i]; a.visible = !!m; if (m) { a.position.set(m.x, m.y + Math.sin(S.t * 5) * 0.12, m.z); a.rotation.y = S.t * 2; a.scale.setScalar(S.phase >= 5 ? 0.35 : 1); } });
    for (const p of props) if (p.broken && p.t < 0.75) { p.t += dt; lying(p); if (p.t >= 0.75) { audio.thud(); S.shake = Math.max(S.shake, 0.6); bits.spray({ x: p.x + Math.sin(p.dir) * 2, y: 0.4, z: p.z + Math.cos(p.dir) * 2 }, p.color, 14, 0.13, 4); } }
    if (S.shake > 0) S.shake -= dt;
  }
  const tired = () => S.ready && !S.ride && (S.phase === 2 || S.phase === 3 && S.state !== 'limp') && S.used[S.kind] > 0.55, nearBowl = () => bowls.filter(b => b.k === fresh()).sort((a, b) => dist(a.at, me) - dist(b.at, me))[0];
  // The only health bar in the game, and what to do right now
  function goal() {
    if (S.sick > 0) return L.DO.sick; if (S.need) return L.DO.need; if (S.victim) return S.state === 'feed' ? S.phase === 4 ? L.DO.pull : L.DO.free : L.DO.hunt; if (S.phase === 5) return L.DO.mini; if (S.phase === 6) return S.tidy ? L.DO.tidy : ''; if (S.ride) return S.warn ? L.DO.hang : L.DO.bite;
    if (S.phase === 1) return S.state === 'windup' || S.state === 'charge' ? L.DO.dodge : S.state === 'stun' ? L.DO.reel : `${L.DO.lure} (${3 - S.armor} of 3)`; if (S.phase === 2) return S.state === 'shield' ? L.DO.round : S.used[S.kind] > 0.55 ? L.DO.swap(KINDS.indexOf(fresh()) + 1, T.SAUCES[fresh()]) : L.DO.sauce; if (S.phase === 3) return S.state === 'limp' ? L.DO.climb : L.DO.tire; return H.sim.s.nausea > 72 ? L.DO.ease : S.legless ? L.DO.finish : L.DO.inhale;
  }
  const health = () => S.phase < 2 ? 80 + S.armor / 3 * 20 : S.phase === 2 ? 60 + S.meat * 0.2 : S.phase === 3 ? 45 + 15 * (1 - (S.eaten + (S.ride?.k || 0)) / 3) : S.phase === 5 ? 100 : S.left * 0.45;
  function hud() {
    const on = S.ready && !S.over, talk = H.mode() === 'dialog'; { const film = !!S.show || !!S.film || !!S.boomed && !S.ready; $('hud').classList.toggle('cine', film); if (film) H.hold.visible = false; } $('boss').hidden = !on || talk || S.phase === 6; bottle.visible = false      /* the old squeeze bottle: the sauce gun does its job now */; bottle.glass.color.set(COLORS[S.kind]); ui.prompt(''); ui.objective(on && !talk && !S.cut && !S.card ? goal() : ''); $('sauces').hidden = !on || talk || !!S.cut || S.phase > 3 || !!S.ride || !S.gun; if (!on) return;
    $('bosshp').style.width = health() + '%'; const n = S.crowd.filter(p => p.group.visible && p !== H.ceo).length, t = `${L.LEFTOVER}: ${n}${S.ceo === 'eaten' || S.ceo === 'free' && !H.ceo.group.visible ? '' : ' and the CEO'}`; if ($('bosswho').textContent !== t) $('bosswho').textContent = t; $('bosshp').parentElement.dataset.n = S.phase === 1 ? 'SHELL' : S.phase === 2 ? 'MEAT' : S.phase === 3 ? 'WEAK POINTS' : S.phase === 5 ? 'THIS ONE' : 'WHAT\'S LEFT';
    const al = $('bossalert'), a = S.cut || S.card || talk ? '' : S.grab ? S.grab.stage === 'down' ? L.ALERT.down : L.ALERT.mash('■'.repeat(Math.round(S.grab.mash * 10)) + '□'.repeat(10 - Math.round(Math.min(1, S.grab.mash) * 10))) : S.state === 'reach' ? L.ALERT.reach : S.warn > 0 ? L.ALERT.warn : S.warn < 0 ? L.ALERT.hold : S.state === 'feed' ? L.ALERT.feed(S.victim ? name(S.victim) : 'somebody', Math.max(1, Math.ceil(B.feed - S.st))) : S.state === 'windup' ? L.ALERT.charge : ''; al.hidden = !a; const shown = H.touch ? touchText(a) : a; if (al.textContent !== shown) al.textContent = shown;
    ui.prompt(S.cut || S.card || talk ? '' : canPut() ? 'Put the tongs back' : canEat() ? 'Eat it' : canClimb() ? 'Climb it' : canDrink() ? 'Take the bottle' : bowlAhead() ? `Take ${T.SAUCES[bowlAhead().k]}${S.kind === bowlAhead().k ? ' (fill up)' : ''}` : '');  if (S.trashed) $('tier').textContent = 'TRANSCENDENTLY TRASHED';
    for (const k of KINDS) { const r = $('sauce-' + k), i = r.querySelector('i'); r.classList.toggle('on', S.kind === k); i.style.width = S.tank[k] + '%'; i.style.background = { cocktail: '#d2452f', lemon: '#f2d64b', horseradish: '#e9e2c8' }[k]; i.style.opacity = 1 - S.used[k] * 0.75; const w = S.phase > 1 && S.used[k] > 0.55 ? 'It\'s used to this' : ''; if (r.dataset.tired !== w) r.dataset.tired = w; }
    let mark = null; if (!S.cut && !S.card && !talk) { if (S.phase === 6) mark = S.tidy ? [rack(), 1.5, 'TONGS', 0] : null; else if (S.need) mark = [pos(H.bartender), 2.2, 'BARTENDER', 2]; else if (S.phase === 3 && S.state === 'limp' && !S.ride) mark = [S, 3.5, 'CLIMB IT', 0]; else if (S.phase === 1 && !['windup', 'charge', 'stun'].includes(S.state)) { const p = props.filter(p => !p.broken).sort((a, b) => dist(a, me) - dist(b, me))[0]; mark = [p, 2.8, 'STAND IN FRONT OF THIS', 0]; } else if (tired()) { const b = nearBowl(); mark = [b.at, b.at.y + 0.5, T.SAUCES[b.k].toUpperCase(), 0]; } else mark = [S, S.phase === 5 ? 0.9 : 3.2, S.phase === 5 ? 'IT\'S DOWN HERE' : 'IT\'S OVER HERE', 0, true]; }
    const q = mark && H.onScreen(mark[0].x, mark[1], mark[0].z); ui.guide(q && !(mark[4] && !q.side) ? { x: q.x, y: q.y, urgent: mark[3], text: `${q.side < 0 ? '◀ ' : ''}${mark[2]} ${Math.round(dist(mark[0], me))} m${q.side > 0 ? ' ▶' : ''}` } : null);
  }
  clear();
  return {
    get on() { return !!S; }, get S() { return S; }, giga, props, tables, topple, bowls, ice, start, clear, step, hud, card, get trashed() { return !!S?.trashed; }, get canFinish() { return !!S?.phase; },
    skip() { if (!S?.cut?.skip) return false; const d = S.cut.done; S.cut = null; $('toasts').replaceChildren(); d(); return true; },      // Escape, in a cutscene that a click would skip
    press() { if (!S || S.over) return; if (S.card) return uncard(); if (S.grab) return struggle(); if (S.cut?.skip && S.cut.t + (S.cut.i ? 2 : 0) > 0.8) { const d = S.cut.done; S.cut = null; $('toasts').replaceChildren(); return d(); } if (S.cut || S.sick) return; if (S.phase === 6) return canPut() ? putBack() : undefined; if (canEat()) return lastBite(); if (canClimb()) return mount(); if (canDrink()) return refill(); const b = bowlAhead(); if (b) return takeSauce(b); S.held = true; }, release() { if (S) S.held = false; },
    key(code) { const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(code); if (i >= 0 && S) { S.kind = KINDS[i]; audio.pick(); } }, wheel(d) { if (S) { S.kind = KINDS[(KINDS.indexOf(S.kind) + d + 3) % 3]; audio.pick(); } },
    view(cam) { if (!S) return; if (S.eye) cam.position.copy(S.eye); else if (S.ride) { const e = giga.world(SPOTS[S.ride.n].eye); cam.position.copy(e); } else if (S.grab) { if (S.grab.stage === 'lift' && S.grab.at) cam.position.set(S.grab.at.x, S.grab.at.y + 0.35, S.grab.at.z); else { cam.position.y = 0.3; cam.rotation.z += 0.45; } } else if (S.low) cam.position.y = 0.75; if (S.shake > 0 && !ui.steady) { const k = 0.07 * Math.min(1, S.shake); cam.position.x += Math.sin(S.t * 71) * k; cam.position.y += Math.sin(S.t * 83) * k; } if (S.roll && !ui.steady) cam.rotation.z += S.roll; if (S.sick > 0) cam.rotation.x -= 0.7 * Math.sin(Math.min(1, (1.7 - S.sick) * 1.3) * 3.14); },
    phase(n) { S.phase = n; S.next = null; S.gun = n >= 2; if (n > 1) { S.armor = 0; giga.armor(0); } if (n > 2) S.meat = 0; go('stun'); },      // for testing
    arms, crash, bartender, wreck, openFront,
    /* it is over: nothing left to point at */ quiet() { cigs.off(); for (const a of [...arrows, lane, circle, bottle, abs, giga.g, tongs.g, spare.g, strip]) a.visible = false; for (const t of threads) t.m.visible = false; for (const f of friends) f.g.visible = false; for (const p of [...H.people, ...H.STAFF]) if (p.wild) calm(p); if (S) { S.eye = null; S.roll = S.shake = S.sick = 0; S.low = false; } },
  };
}
