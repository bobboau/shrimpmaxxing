import * as THREE from '../vendor/three.webgpu.js';

// A curled, striped shrimp about 9 cm across, with a fanned tail. Vertex coloured.
export function shrimpGeometry() {
  const R = 0.034, rings = 22, sides = 8, pos = [], col = [], idx = [];
  const pale = new THREE.Color(0xffd9c4), pink = new THREE.Color(0xf47c52), red = new THREE.Color(0xd23a1c), c = new THREE.Color();
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, a = -0.5 + t * 4.3;
    const stripe = 0.5 + 0.5 * Math.cos(t * 6 * Math.PI * 2);
    const r = (0.0165 * (1 - t) ** 0.55 + 0.0045) * (i === 0 ? 0.35 : 1) * (1 + 0.07 * stripe);
    const cx = Math.cos(a) * R, cy = Math.sin(a) * R;
    for (let k = 0; k < sides; k++) {
      const b = k / sides * Math.PI * 2, out = Math.cos(b) * r, z = Math.sin(b) * r;
      pos.push(cx + Math.cos(a) * out, cy + Math.sin(a) * out, z);
      c.copy(pale).lerp(pink, stripe * 0.75 * (0.6 + 0.4 * Math.cos(b))); if (t > 0.85) c.lerp(red, (t - 0.85) / 0.15);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) {
    const a = i * sides + k, b = i * sides + (k + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides);
  }
  const end = -0.5 + 4.3, ex = Math.cos(end) * R, ey = Math.sin(end) * R, dx = -Math.sin(end), dy = Math.cos(end);
  for (const s of [-1, 0, 1]) {
    const n = pos.length / 3, w = 0.007;
    for (const [f, sz, th] of [[0, -0.2, 0], [0, 0.2, 0], [1, s - 0.5, 0.002], [1, s + 0.5, 0.002]])
      { pos.push(ex + dx * f * 0.027 + dy * th, ey + dy * f * 0.027 - dx * th, sz * w * (f ? 1.6 : 1)); col.push(red.r, red.g, red.b); }
    idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// A flat splotch about 1 wide: a wobbly puddle, some droplets, and what it used to be.
export function splotchGeometry() {
  const pos = [], col = [], nor = [], c = new THREE.Color();
  const blob = (x, z, r, y, color, wobble) => {
    c.set(color); const n = 26, at = i => { const a = i / n * Math.PI * 2, k = r * (1 + wobble * (0.5 * Math.sin(a * 3 + x * 9) + 0.35 * Math.sin(a * 5 + 1) + 0.2 * Math.sin(a * 9 + 2))); return [x + Math.cos(a) * k, y, z - Math.sin(a) * k]; };
    for (let i = 0; i < n; i++) { pos.push(x, y, z, ...at(i), ...at(i + 1)); for (let k = 0; k < 3; k++) { col.push(c.r, c.g, c.b); nor.push(0, 1, 0); } }
  };
  blob(0, 0, 0.36, 0, 0x8d9436, 0.32); blob(0.04, -0.03, 0.22, 0.003, 0xb3b552, 0.3);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.42 + (i % 3) * 0.07; blob(Math.cos(a) * d, Math.sin(a) * d, 0.022 + (i % 4) * 0.011, 0, 0x8d9436, 0.1); }
  for (let i = 0; i < 8; i++) { const a = i * 2.1 + 0.5, d = 0.06 + i * 0.026; blob(Math.cos(a) * d, Math.sin(a) * d, 0.026, 0.007, i % 3 ? 0xf08a6a : 0xd8432a, 0.5); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

// Several simple shapes in one, each with its own colour: [geometry, colour, x, y, z, rotY, rotX]
function colored(parts) {
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), c = new THREE.Color();
  for (const [geo, color, x, y, z, ry = 0, rx = 0] of parts) {
    const g = geo.toNonIndexed(); g.applyMatrix4(m.makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z)); c.set(color);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
// A plate someone has finished with: smears, tails, a fork and a balled-up napkin.
export function messyPlateGeometry() {
  const parts = [[new THREE.CylinderGeometry(0.19, 0.13, 0.018, 28), 0x24508c, 0, 0, 0], [new THREE.CylinderGeometry(0.155, 0.155, 0.003, 28), 0xd9d2c4, 0, 0.0085, 0]], flat = (r, color, x, z, y) => parts.push([new THREE.CylinderGeometry(r, r, 0.003, 14), color, x, y, z]);
  flat(0.065, 0xb3271a, 0.03, 0.02, 0.0105); flat(0.035, 0xb3271a, -0.05, 0.05, 0.0107); flat(0.022, 0xe8c840, -0.03, -0.07, 0.0105); flat(0.014, 0xb3271a, 0.11, -0.03, 0.0106);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.025 + i * 0.011; parts.push([new THREE.ConeGeometry(0.017, 0.055, 5), i % 3 ? 0xe8582c : 0xf0896a, Math.cos(a) * r, 0.022 + (i % 2) * 0.008, Math.sin(a) * r, a * 1.7, Math.PI / 2]); }
  parts.push([new THREE.BoxGeometry(0.012, 0.006, 0.19), 0xc9ccd4, 0.1, 0.02, 0.05, 0.7], [new THREE.BoxGeometry(0.03, 0.006, 0.045), 0xc9ccd4, 0.035, 0.02, -0.027, 0.7], [new THREE.IcosahedronGeometry(0.04, 0), 0xffffff, -0.09, 0.035, -0.02]);
  return colored(parts);
}

// One model for each kind of shrimp, all about the size of the plain one.
// The same shrimp, gone bad: whatever colour it started, it turns a sickly olive green with dark rot blotches, so it never passes for a good one.
const SPOILED = new Map();
export function spoiled(geo) {
  if (SPOILED.has(geo)) return SPOILED.get(geo); const g = geo.clone(), c = g.attributes.color, p = g.attributes.position, k = new THREE.Color();
  if (c) for (let i = 0; i < c.count; i++) {
    k.fromBufferAttribute(c, i); const lum = 0.3 * k.r + 0.59 * k.g + 0.11 * k.b, x = p.getX(i), y = p.getY(i), n = Math.sin(x * 211 + y * 157) * Math.sin(y * 173 - x * 97), s = 0.75 + 0.35 * Math.min(1, lum);
    if (n > 0.3) c.setXYZ(i, 0.2, 0.17, 0.1); else c.setXYZ(i, 0.45 * s, 0.6 * s, 0.16 * s);      // olive green, with brown-black rot
  }
  SPOILED.set(geo, g); return g;
}
export function shrimpKinds(base = shrimpGeometry()) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), white = new THREE.Color(0xffffff), R = 0.034;
  const place = (p, dir, s = 1) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()), V(s, s, s)), spin = (x, y, z, rz = 0, s = 1, ry = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), V(s, s, s));
  const join = parts => {                                    // [geometry, colour, matrix]: shapes with colours of their own are tinted
    const pos = [], nor = [], col = [], c = new THREE.Color(), v = new THREE.Color();
    for (const [geo, color, m] of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); c.set(color); const own = geo.attributes.color && g.attributes.color, P = g.attributes.position.array, N = g.attributes.normal.array;
      for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); } for (let i = 0; i < P.length / 3; i++) { v.copy(own ? v.fromBufferAttribute(own, i) : white).multiply(c); col.push(v.r, v.g, v.b); }
    }
    const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g;
  };
  // The same body, pushed about: fn(how far along, colour) gives how much fatter it gets there. The tail stays as it is.
  const body = fn => { const g = base.clone(), p = g.attributes.position, n = base.attributes.normal, c = g.attributes.color, k = new THREE.Color(); for (let i = 0; i < 184; i++) { const d = fn(Math.floor(i / 8) / 22, k.fromBufferAttribute(c, i), i); p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); c.setXYZ(i, k.r, k.g, k.b); } g.computeVertexNormals(); return g; };
  const noise = i => { const x = Math.sin(i * 127.1 + 3) * 43758.5453; return x - Math.floor(x); }, on = (a, r = R) => V(Math.cos(a) * r, Math.sin(a) * r, 0), thick = a => 0.0165 * (1 - (a + 0.5) / 4.3) ** 0.55 + 0.0045;
  const cone = (r, h) => new THREE.ConeGeometry(r, h, 5).translate(0, h / 2, 0), ball = r => new THREE.SphereGeometry(r, 8, 6);
  const alive = (shell, limb) => {                           // legs, feelers and eyes
    const out = []; for (let i = 0; i < 6; i++) for (const z of [-1, 1]) { const a = 0.25 + i * 0.38, p = on(a, R - thick(a) * 0.7); p.z = z * 0.005; out.push([cone(0.0021, 0.027 - i * 0.002), limb, place(p, V(-Math.cos(a) + 0.35, -Math.sin(a) - 0.5, z * 0.95))]); }
    const head = on(-0.5); for (const z of [-1, 1]) out.push([ball(0.0052), 0x0c0a10, spin(head.x + 0.009, head.y - 0.003, z * 0.0125)], [cone(0.0013, 0.1), limb, place(V(head.x + 0.003, head.y - 0.004, z * 0.006), V(0.25, -1, z * 0.45))], [cone(0.0013, 0.06), limb, place(V(head.x, head.y - 0.004, z * 0.004), V(-0.35, -1, z * 0.25))]);
    out.push([cone(0.006, 0.03), shell, place(V(head.x + 0.004, head.y + 0.002, 0), V(-0.1, -1, 0))]); return out;
  };
  const flecks = (n, color, size) => Array.from({ length: n }, (_, i) => { const a = -0.3 + noise(i) * 3.4, b = noise(i + 40) * 6.283, t = thick(a) * 1.04, p = on(a, R + Math.cos(b) * t); p.z = Math.sin(b) * t; return [new THREE.BoxGeometry(size, size * 0.35, size * 0.7), color, place(p, V(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)))]; });
  const shell = hue => body((t, c) => { const ridge = (t * 7) % 1; c.set(hue).multiplyScalar(0.72 + 0.4 * ridge); return 0.0035 * ridge; }), crumb = body((t, c, i) => { c.set(0xdb8f2c).multiplyScalar(0.7 + 0.55 * noise(i + 9)); return 0.002 + 0.0085 * noise(i); });
  const stick = new THREE.CylinderGeometry(0.0026, 0.0026, 0.27, 6), char = body((t, c) => { const burnt = (t * 5) % 1 < 0.28 ? 0.28 : 1; c.multiply(new THREE.Color(0xffa070)).multiplyScalar(burnt); return 0; });
  return {
    cocktail: base,
    fried: join([[crumb, 0xffffff]]),
    scampi: join([[base, 0xffd866], ...flecks(16, 0x3f8a2e, 0.0062), ...flecks(7, 0xfff3c4, 0.005)]),
    peel: join([[shell(0xd0a58a), 0xffffff], ...alive(0xb98d74, 0xa8684e)]),
    skewer: join([...[-0.07, 0, 0.07].map((y, i) => [char, 0xffffff, spin(0, y, 0, i * 0.12 - 0.1, 0.95)]), [stick, 0xd9b27a, spin(0.004, 0.012, 0)], [cone(0.0026, 0.02), 0xd9b27a, spin(0.004, 0.147, 0)], [ball(0.014), 0xf2d64b, spin(0.004, 0.125, 0)], [ball(0.013), 0xc7301f, spin(0.004, -0.108, 0)]]),
    grilled: join([[char, 0xffffff]]),                       // one off a skewer
    flambe: join([[char, 0xffb07a]]),                        // the fire is added on top: see fire.js
    live: join([[shell(0x86a9c2), 0xffffff], ...alive(0x6d93ad, 0x9ccbe0)]),
    aged: join([[body((t, c, i) => { c.set(0x7a3a1c).multiplyScalar(0.6 + 0.7 * noise(i + 70)); return -0.0015 + 0.003 * noise(i + 5); }), 0xffffff], ...flecks(22, 0xe8c060, 0.0052), ...flecks(9, 0xf4ede0, 0.004)]),
    smoked: join([[body((t, c, i) => { const burnt = (t * 4) % 1 < 0.2 ? 0.4 : 1; c.set(0xc8863a).multiplyScalar(burnt * (0.75 + 0.4 * noise(i + 31))); return 0; }), 0xffffff], ...flecks(12, 0x2a1408, 0.006)]),
    gilded: join([[body((t, c, i) => { c.set(0xffc93a).multiplyScalar(0.75 + 0.55 * noise(i + 20)); return 0.0012 * noise(i + 3); }), 0xffffff], ...flecks(14, 0xfff0a8, 0.006)]),
    revised: join([[base, 0x8ff0c4], [base, 0xffb0c8, spin(-0.006, -0.004, 0, Math.PI, 0.9, 0.5)], ...alive(0x8ff0c4, 0xb79cff)]),      // Chef has had another go
    proto: join([[base, 0xb79cff], [base, 0x8ff0c4, spin(-0.006, -0.004, 0, Math.PI, 0.9, 0.5)]]),      // Chef isn't finished
  };
}

// A chef's hat, with nobody under it
export function buildToque() {
  const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), put = (geo, y) => { const o = new THREE.Mesh(geo, white); o.position.y = y; g.add(o); return o; };
  put(new THREE.CylinderGeometry(0.15, 0.142, 0.17, 20), 0.085); put(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 20), 0.245); put(new THREE.SphereGeometry(0.2, 20, 10), 0.325).scale.y = 0.5; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, p = put(new THREE.SphereGeometry(0.075, 10, 8), 0.305); p.position.x = Math.sin(a) * 0.145; p.position.z = Math.cos(a) * 0.145; } return g;
}
