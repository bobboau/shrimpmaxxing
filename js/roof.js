// The roof and the loading dock: what is up there, what is out there, and what is in the crate.
import * as THREE from '../vendor/three.webgpu.js';

export const ROOF = { cx: -200, cz: -50, w: 16, d: 13, rail: 0.75, edge: -56.5, street: -24, walk: -76 };
export const DOCK = { cx: 100, cz: -90, w: 13, d: 11, crate: { x: 98, z: -91.4 }, door: { x: 102.2, z: -56.45 } };

export function buildRoof(W, scene, { box, mat, sign, room, rand }) {
  const R = ROOF, D = DOCK, far = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  // ---- The roof ----
  room('roof', R.cx, R.cz, R.w, R.d, { wall: 0x4a4440, floor: 0x3d3f45, open: true, h: R.rail, light: 0x9db4ff, food: [['aged', -2.9, -1.4], ['smoked', 2.9, -1.4]] });
  const s = R.cz + R.d / 2;
  for (const k of [-1, 1]) box(R.cx + k * 1.95, 1.45, s + 0.75, 2.7, 2.9, 1.5, mat(0x55504c)); box(R.cx, 2.75, s + 0.75, 1.3, 0.5, 1.5, mat(0x55504c), false); box(R.cx, 1.3, s + 1.45, 1.4, 2.6, 0.1, mat(0x151318), false);
  sign(['Do not feed the seagulls.', 'They have been spoken to.'], 1.9, 0.46, R.cx - 2.1, 1.75, s - 0.02, Math.PI, { size: 46 });
  box(R.cx + 5.6, 0.5, R.cz + 1.6, 2, 1, 1.5, mat(0x9aa0a6, { metalness: 0.5, roughness: 0.5 })); const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24), mat(0x2b2e33)); fan.position.set(R.cx + 5.95, 1.03, R.cz + 1.6); scene.add(fan);
  for (const [x, z, h] of [[-5.9, 3.2, 1.1], [3.4, -4.9, 0.8], [6.9, -3.6, 1.3]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, h, 14), mat(0x7b8086, { metalness: 0.6, roughness: 0.4 })), c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 14), mat(0x6b7076)); p.position.set(R.cx + x, h / 2, R.cz + z); c.position.set(R.cx + x, h + 0.1, R.cz + z); scene.add(p, c); W.boxes.push({ x0: R.cx + x - 0.15, x1: R.cx + x + 0.15, z0: R.cz + z - 0.15, z1: R.cz + z + 0.15, tall: false }); }
  box(R.cx, R.street / 2 - 0.1, R.cz, R.w + 0.6, -R.street - 0.1, R.d + 0.6, mat(0x2c2a30), false);      // the building you are on top of
  // The city: every window is somebody else's party
  const skin = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0d1020'; g.fillRect(0, 0, 64, 128); for (let y = 4; y < 126; y += 8) for (let x = 4; x < 62; x += 8) { const r = rand(); g.fillStyle = r < 0.3 ? '#ffd98a' : r < 0.36 ? '#9fc4ff' : '#171b2e'; g.fillRect(x, y, 4, 5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const spots = []; for (let i = 0; i < 90 && spots.length < 46; i++) { const a = rand() * 6.283, d = 34 + rand() * 38, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < 0 && z > -52 && Math.abs(x) < 48 || spots.some(o => Math.hypot(o.x - x, o.z - z) < 8.5) || x > -4 && x < 46 && z < 0) continue; spots.push({ x, z, w: 6 + rand() * 4, h: 15 + rand() * 26 }); }
  const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), far({ map: skin }), spots.length), m = new THREE.Matrix4(); spots.forEach((o, i) => city.setMatrixAt(i, m.makeScale(o.w, o.h, o.w).setPosition(R.cx + o.x, R.street + o.h / 2, R.cz + o.z))); city.frustumCulled = false; scene.add(city);
  const flat = (w, d, x, y, z, color) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), far({ color })); o.position.set(x, y, z); scene.add(o); return o; };
  flat(170, 60, R.cx, R.street - 0.1, -87, 0x15161d); flat(170, 4, R.cx, R.street, R.walk, 0x4b4d57); flat(170, 12, R.cx, R.street - 0.05, R.walk - 8, 0x202229); for (let i = 0; i < 24; i++) flat(2.4, 0.2, R.cx - 70 + i * 6, R.street, R.walk - 8, 0x8a7d45);
  for (let i = 0; i < 9; i++) { const x = R.cx - 60 + i * 15, l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), far({ color: 0xffe2a8 })), p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5, 6), far({ color: 0x2b2d35 })); l.position.set(x, R.street + 5, R.walk + 1.6); p.position.set(x, R.street + 2.5, R.walk + 1.6); scene.add(l, p); const g = flat(6, 4, x, R.street + 0.02, R.walk, 0x7a6f58); g.material.transparent = true; g.material.opacity = 0.6; }
  // The marina. Every boat has a light on, except the big one in the middle, which is the boat.
  flat(46, 46, R.cx + 23, R.street + 0.1, -121, 0x10264a);
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const glow = (geo, color, opacity, x, y, z) => { const o = new THREE.Mesh(geo, far({ map: halo, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); o.position.set(x, y, z); scene.add(o); return o; };
  const boat = (x, z, k, color) => {
    const y = R.street + 0.1, put = (geo, c, px, py, pz) => { const o = new THREE.Mesh(geo, far({ color: c })); o.position.set(x + px * k, y + py * k, z + pz * k); scene.add(o); return o; };
    put(new THREE.BoxGeometry(3.4 * k, 0.8 * k, 1.3 * k), color ? 0x8f9bb4 : 0x56607a, 0, 0.4, 0); put(new THREE.BoxGeometry(1.5 * k, 0.7 * k, 1 * k), color ? 0xc4ccdc : 0x6d7894, -0.3, 1.1, 0); put(new THREE.CylinderGeometry(0.05 * k, 0.05 * k, 3 * k, 6), 0x7d879c, 0.6, 2.2, 0);
    const lamp = put(new THREE.SphereGeometry(0.28 * k, 12, 8), color || 0x3a4256, 0.6, 3.8, 0);
    if (color) { glow(new THREE.PlaneGeometry(4.5, 4.5), color, 0.85, x + 0.6 * k, y + 3.8 * k, z + 0.4); glow(new THREE.PlaneGeometry(1.6, 9).rotateX(-Math.PI / 2), color, 0.6, x + 0.6 * k, y + 0.06, z + 5.5); }
    return lamp;
  };
  for (const [x, z, k, c] of [[6, -106, 0.9, 0xffe2a0], [11.5, -114, 1, 0xff8a6a], [15.5, -104, 0.9, 0xfff0c8], [30, -105, 0.95, 0x8affb0], [33.5, -115, 1, 0xffe2a0], [38, -107, 0.9, 0xff8a6a], [18, -126, 1, 0xfff0c8], [28, -127, 1, 0xffe2a0]]) boat(R.cx + x, z, k, c);
  W.boatLight = boat(R.cx + 23, -112, 1.8, 0);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3.2, 28, 18), far({ color: 0xf4eed8 })); moon.position.set(R.cx - 34, 34, -118); scene.add(moon);
  W.view = { x: R.cx + 22, y: R.street - 1.5, z: -112 };      // only visible from the railing
  // Whoever is on the sidewalk
  const w = new THREE.Group(), coat = far({ color: 0xffc93a }), dark = far({ color: 0x2a2430 }); for (const [g, mt, y] of [[new THREE.CapsuleGeometry(0.34, 0.8, 4, 10), coat, 1.05], [new THREE.SphereGeometry(0.22, 12, 8), far({ color: 0xd9a882 }), 1.85], [new THREE.BoxGeometry(0.4, 0.6, 0.25), dark, 0.3]]) { const o = new THREE.Mesh(g, mt); o.position.y = y; w.add(o); }
  w.position.set(R.cx, R.street, R.walk); w.visible = false; scene.add(w); W.walker = { g: w, dir: 1, wait: 8 };

  // ---- Seagulls ----
  const gull = () => {
    const g = new THREE.Group(), body = new THREE.Group(), white = mat(0xf6f7fa, { roughness: 0.6, emissive: 0x2b3040 }), grey = mat(0x9aa4b2, { roughness: 0.7, emissive: 0x1a1e28 }), yellow = mat(0xf2b01c, { emissive: 0x3a2600 }), black = mat(0x15151a, { roughness: 0.3 }); g.add(body);
    const add = (geo, mt, x, y, z, to = body) => { const o = new THREE.Mesh(geo, mt); o.position.set(x, y, z); to.add(o); return o; };
    const b = add(new THREE.SphereGeometry(0.15, 20, 14), white, 0, 0.27, 0); b.scale.set(0.78, 0.8, 1.45); b.rotation.x = -0.15; add(new THREE.ConeGeometry(0.075, 0.2, 10).rotateX(-Math.PI / 2), white, 0, 0.27, -0.26).scale.y = 0.4;
    const head = new THREE.Group(); head.position.set(0, 0.42, 0.17); body.add(head); add(new THREE.SphereGeometry(0.085, 18, 12), white, 0, 0, 0, head); add(new THREE.ConeGeometry(0.025, 0.12, 10).rotateX(Math.PI / 2), yellow, 0, -0.015, 0.125, head); add(new THREE.SphereGeometry(0.01, 8, 6), mat(0xc8321e), 0, -0.03, 0.15, head); add(new THREE.CylinderGeometry(0.055, 0.085, 0.16, 12), white, 0, 0.34, 0.14);
    for (const k of [-1, 1]) { add(new THREE.SphereGeometry(0.016, 10, 8), black, k * 0.065, 0.018, 0.045, head); const l = add(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 6), yellow, k * 0.045, 0.08, 0.01); add(new THREE.BoxGeometry(0.05, 0.008, 0.07), yellow, k * 0.045, 0.004, 0.03); l.name = 'leg'; }
    const wings = [-1, 1].map(k => { const p = new THREE.Group(); p.position.set(k * 0.1, 0.31, 0); body.add(p); const a = add(new THREE.SphereGeometry(0.2, 14, 8), grey, k * 0.2, 0, -0.02, p); a.scale.set(1.15, 0.08, 0.6); const t = add(new THREE.ConeGeometry(0.075, 0.26, 8).rotateZ(-k * Math.PI / 2), black, k * 0.5, 0, -0.04, p); t.scale.y = 0.16; return { p, k }; });
    const loot = new THREE.Mesh(W.kinds.aged, mat(0xffffff, { vertexColors: true })); loot.position.set(0, -0.03, 0.2); loot.scale.setScalar(1.7); loot.visible = false; head.add(loot);
    scene.add(g); return { g, body, head, wings, loot };
  };
  const shade = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthWrite: false })); scene.add(shade);
  const P = (x, y, z, yaw) => ({ x: R.cx + x, y, z: R.cz + z, yaw }), rail = R.rail, PERCH = [P(-3.5, rail, -6.64, 0), P(2.6, rail, -6.64, 0.3), P(8.14, rail, -2, -1.5), P(-8.14, rail, 1.2, 1.5), P(-8.14, rail, -4, 1.5), P(8.14, rail, 4.4, -1.8), P(-2.4, 2.9, 7, Math.PI), P(1.9, 2.9, 7, Math.PI)];
  W.perches = PERCH; W.gulls = [0, 1, 2].map(i => { const o = gull(), p = PERCH[[0, 3, 5][i]]; o.g.position.set(p.x, p.y, p.z); o.g.rotation.y = p.yaw; return Object.assign(o, { at: p, state: 'sit', t: 0, look: i, seen: 0, from: new THREE.Vector3() }); }); W.gullShade = shade;

  // ---- The loading dock ----
  room('dock', D.cx, D.cz, D.w, D.d, { wall: 0x6e6a64, floor: 0x55565a, light: 0xffc98a, back: 'BACK TO THE KITCHEN', sign: ['All deliveries must be signed for.', 'All deliveries are final.'], food: [] });
  const n = D.cz - D.d / 2, metal = mat(0xd8dadd, { metalness: 0.3, roughness: 0.5 }); box(D.cx - 2, 1.5, n + 0.04, 3.2, 3, 0.1, mat(0x0c0c10), false); for (const k of [-1, 1]) box(D.cx - 2 + k * 1.7, 1.55, n + 0.12, 0.22, 3.1, 0.24, metal, false); box(D.cx - 2, 3.08, n + 0.12, 3.62, 0.26, 0.24, metal, false); box(D.cx - 2, 0.06, n + 0.5, 3, 0.12, 0.9, mat(0xd8c25a), false);
  for (const [x, y, z, w, t] of [[4.6, 0.4, -4, 1.1, 'NAPKINS'], [5.5, 0.4, -2.9, 0.9, 'NAPKINS'], [4.7, 1.15, -4, 0.8, 'TOOTHPICKS'], [-5.4, 0.45, 1.2, 1.1, 'LIMES'], [-5.5, 0.45, 2.6, 1, 'MORE NAPKINS']]) { box(D.cx + x, y, D.cz + z, w, 0.8, w, mat(0xa67c4e), y < 1); sign([t], w * 0.7, 0.2, D.cx + x, y, D.cz + z + w / 2 + 0.005, 0, { size: 70, bg: '#a67c4e', fg: '#3a2614' }); }
  // Its door, in the kitchen
  box(D.door.x, 1.1, D.door.z, 1.2, 2.2, 0.08, mat(0xa07a35, { metalness: 0.4, roughness: 0.5 }), false); sign(['LOADING DOCK'], 1.3, 0.3, D.door.x, 2.5, D.door.z + 0.05, 0, { size: 60 });
  // The crate, on a hand truck
  const crate = new THREE.Group(), wood = mat(0xb98a52), plank = mat(0x94683a), inner = new THREE.Group(); crate.add(inner);
  const part = (w, h, d, mt, x, y, z, to = inner) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); to.add(o); return o; };
  part(0.94, 0.86, 0.8, wood, 0, 0.62, 0); for (const y of [0.24, 1]) for (const [w, d, x, z] of [[1, 0.06, 0, 0.42], [1, 0.06, 0, -0.42], [0.06, 0.86, 0.49, 0], [0.06, 0.86, -0.49, 0]]) part(w, 0.12, d, plank, x, y, z); for (const x of [-0.47, 0.47]) for (const z of [-0.42, 0.42]) part(0.09, 0.9, 0.09, plank, x, 0.62, z);
  part(0.8, 0.05, 0.7, mat(0x34363c, { metalness: 0.6 }), 0, 0.14, 0, crate); for (const x of [-0.36, 0.36]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16).rotateZ(Math.PI / 2), mat(0x111114)); o.position.set(x, 0.11, 0.3); crate.add(o); }
  for (const [x, z, ry] of [[0, 0.456, 0], [0, -0.456, Math.PI], [0.526, 0, Math.PI / 2], [-0.526, 0, -Math.PI / 2]]) { const o = sign(['SHRIMP (1)'], 0.66, 0.2, x, 0.62, z, ry, { size: 100, bg: '#e9dfc8', fg: '#8a1c12' }); inner.add(o); }
  crate.position.set(D.crate.x, 0, D.crate.z); crate.visible = false; scene.add(crate); const b = { x0: 1e5, x1: 1e5 + 0.1, z0: 1e5, z1: 1e5 + 0.1, tall: false }; W.boxes.push(b); W.crate = { g: crate, inner, box: b, bump: 9 };
}
