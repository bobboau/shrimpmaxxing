// The shrimp who talk. They live in a scene of their own, which is drawn over the finished picture, so drink never touches them.
import * as THREE from '../vendor/three.webgpu.js';
import { textSign, SIGNS } from './world.js';

// Where they are hiding, how drunk you must be (tier), and the box they stand on, if any: [height, width, colour]
export const SPOTS = {
  kevin: { room: 'hall', tier: 2, x: 11.9, z: -0.75, yaw: -2.5, crate: [0.5, 0.55, 0x8a6a45] },
  doug: { room: 'hall', tier: 2, x: 13.2, z: -27, y: 0.36, yaw: -0.8 },
  tony: { room: 'patio', tier: 2, x: -108.1, z: -13.6, y: 1.25, yaw: 1.3 },
  marguerite: { room: 'patio', tier: 2, x: -92.5, z: -15.9, yaw: -0.8 },
  maurice: { room: 'vip', tier: 2, x: 93.6, z: -15.4, yaw: 0.8, crate: [0.95, 0.42, 0x2a1016] },
  gerald: { room: 'vip', tier: 2, x: 102.4, z: -4.45, yaw: Math.PI + 0.35 },
  denise: { room: 'kitchen', tier: 3, x: 95.7, z: -56.05, yaw: 0.35 },
  leonard: { room: 'roof', tier: 3, x: -206.2, z: -56.62, y: 0.75, yaw: Math.PI },
  susan: { room: 'roof', tier: 3, x: -195.2, z: -48.1, y: 1, yaw: -1.2 },
  priya: { room: 'kitchen', tier: 3, x: 107.4, z: -46.2, yaw: -2, crate: [0.62, 0.55, 0x9aa3a8] },
  lorraine: { room: 'exec', tier: 3, x: -91.2, z: -44.6, yaw: -2.4, crate: [0.5, 0.5, 0x4a2614] },
  wendell: { room: 'exec', tier: 3, x: -109.2, z: -55.6, yaw: 0.8, crate: [1.05, 0.6, 0x6b7076] },
};
const SHELL = { kevin: 0xffb09a, doug: 0xe89a7c, tony: 0xd9543a, marguerite: 0xc58ad0, maurice: 0xf0c9a0, gerald: 0xb9b3ad, denise: 0xff9fb8, priya: 0x86b8dc, leonard: 0xd8b48a, susan: 0xff8f7a, lorraine: 0xf2b8c6, wendell: 0xa8c48a };

export function buildFolk(W, scene) {
  const stage = new THREE.Scene(); stage.add(new THREE.HemisphereLight(0xfff4ea, 0x8a7f96, 2.1)); const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(0.6, 1.4, 1); stage.add(key);
  // Stood on its tail, facing +z, with the origin at its feet
  const FAN = [22 * 8 * 6, 22 * 8 * 6 + 36];               // the tail fan curls up in front of them like this, so it goes, and they get feet instead
  const stood = kind => { const g = W.kinds[kind].clone(), p = g.attributes.position, k = FAN[0] - 1; for (let i = FAN[0]; i < FAN[1]; i++) p.setXYZ(i, p.getX(k), p.getY(k), p.getZ(k)); const c = g.attributes.color; for (let i = 0; i < p.count; i++) if (c.getX(i) + c.getY(i) + c.getZ(i) < 0.03) p.setXYZ(i, p.getX(k), p.getY(k), p.getZ(k));      /* its own little black eyes go too: they get big ones */ return g.applyMatrix4(new THREE.Matrix4().makeRotationZ(2)).scale(3.2, 3.2, 3.2).rotateY(-Math.PI / 2).translate(0, 0.15, 0); }, warmBody = stood('peel'), coolBody = stood('live');
  const folk = {};
  for (const id in SPOTS) {
    const s = SPOTS[id], g = new THREE.Group(), top = new THREE.Group(), mats = []; g.add(top); stage.add(g); g.visible = false;
    const M = (color, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.45, transparent: true, ...o }); mats.push(m); return m; };
    const add = (geo, m, x, y, z, to = top) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
    const skin = M(0xffffff, { vertexColors: true, emissive: SHELL[id], emissiveIntensity: 0.22 }); skin.color.set(SHELL[id]).multiplyScalar(1.7); add(['gerald', 'priya'].includes(id) ? coolBody : warmBody, skin, 0, 0, 0);
    const foot = M(SHELL[id]); foot.color.multiplyScalar(0.75); for (const a of [-0.7, 0, 0.7]) { const o = add(new THREE.SphereGeometry(0.03, 12, 8), foot, Math.sin(a) * 0.045, 0.008, Math.cos(a) * 0.045 + 0.02, g); o.scale.set(0.62, 0.25, 1.5); o.rotation.y = a; }
    const white = M(0xffffff, { roughness: 0.2 }), black = M(0x0c0a10, { roughness: 0.2 }), eyes = new THREE.Group(); eyes.position.set(0, 0.268, 0.045); top.add(eyes);
    for (const k of [-1, 1]) { add(new THREE.SphereGeometry(0.03, 16, 12), white, k * 0.045, 0, 0, eyes); add(new THREE.SphereGeometry(0.0145, 12, 10), black, k * 0.043, 0, 0.0205, eyes); }
    const tie = (m, w) => { add(new THREE.SphereGeometry(0.013, 10, 8), m, 0, 0.196, 0.052); const t = add(new THREE.ConeGeometry(w, 0.11, 4), m, 0, 0.135, 0.056); t.scale.z = 0.3; };
    const ring = (m, r, t, y = 0.2) => { const o = add(new THREE.TorusGeometry(r, t, 8, 28).rotateX(Math.PI / 2), m, 0, y, 0.006); o.rotation.x = 0.25; return o; };
    const beads = (m, n, r, size) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; add(new THREE.SphereGeometry(size, 10, 8), m, Math.sin(a) * r, 0.192 - Math.cos(a) * 0.022, 0.01 + Math.cos(a) * r); } };
    if (id === 'kevin') {
      ring(M(0x2d7bff), 0.058, 0.004); const b = textSign(['HELLO', 'KEVIN'], 0.1, 0.066, { size: 130, bg: '#fff', fg: '#14315e' }); SIGNS.splice(SIGNS.indexOf(b), 1); b.material.transparent = true; mats.push(b.material); b.position.set(0, 0.14, 0.075); top.add(b);
    }
    if (id === 'doug') { tie(M(0xb3202a), 0.022); add(new THREE.BoxGeometry(0.15, 0.1, 0.04), M(0x5a3216), 0.13, 0.05, 0.03, g); add(new THREE.TorusGeometry(0.022, 0.005, 6, 14, Math.PI), M(0x3a1f0c), 0.13, 0.1, 0.03, g); }
    if (id === 'tony') { const gold = M(0xf0c040, { metalness: 0.75, roughness: 0.25, emissive: 0x4a3200 }); ring(gold, 0.062, 0.009, 0.194); add(new THREE.CylinderGeometry(0.02, 0.02, 0.007, 18).rotateX(Math.PI / 2), gold, 0, 0.165, 0.074); for (const k of [-1, 1]) { const b = add(new THREE.BoxGeometry(0.052, 0.011, 0.012), black, k * 0.045, 0.304, 0.066); b.rotation.z = k * 0.35; } }
    if (id === 'marguerite') { beads(M(0xfff6ee, { roughness: 0.15 }), 16, 0.06, 0.0095); const felt = M(0x2a1830); add(new THREE.CylinderGeometry(0.125, 0.125, 0.008, 28), felt, 0, 0.318, -0.005); add(new THREE.CylinderGeometry(0.052, 0.062, 0.055, 20), felt, 0, 0.345, -0.005); }
    if (id === 'maurice') {
      const bow = M(0x6a1030); for (const k of [-1, 1]) { const c = add(new THREE.ConeGeometry(0.022, 0.042, 4), bow, k * 0.022, 0.196, 0.058); c.rotation.z = k * Math.PI / 2; } add(new THREE.SphereGeometry(0.009, 8, 6), bow, 0, 0.196, 0.062);
      const gold = M(0xe8c46a, { metalness: 0.7, roughness: 0.25, emissive: 0x3a2800 }); add(new THREE.TorusGeometry(0.034, 0.0045, 8, 24), gold, 0.045, 0, 0.026, eyes); const c = add(new THREE.CylinderGeometry(0.0018, 0.0018, 0.11, 6), gold, 0.08, -0.058, 0.024, eyes); c.rotation.z = 0.1;
    }
    if (id === 'gerald') {
      const hat = add(new THREE.ConeGeometry(0.048, 0.12, 20), M(0x2fa7a0), 0.012, 0.37, 0); hat.rotation.z = -0.2; add(new THREE.SphereGeometry(0.014, 10, 8), M(0xffd24a), 0.024, 0.43, 0);
      const card = M(0xb08a5a); add(new THREE.BoxGeometry(0.2, 0.1, 0.14), card, -0.17, 0.05, 0.02, g); const leaf = M(0x3f9a4a); for (const a of [-0.5, 0, 0.5]) { const l = add(new THREE.ConeGeometry(0.014, 0.1, 6), leaf, -0.2 + a * 0.03, 0.14, 0.02, g); l.rotation.z = -a; } add(new THREE.BoxGeometry(0.06, 0.075, 0.008), white, -0.13, 0.12, 0.03, g);
    }
    if (id === 'denise') {
      const scarf = M(0x7a4fc0); ring(scarf, 0.055, 0.015, 0.2);
      const kid = new THREE.Group(); kid.position.set(-0.24, 0, 0.06); g.add(kid); const b = add(W.kinds.live, skin, 0, 0.036, 0, kid); b.rotation.set(Math.PI / 2, 0, 0.6); b.scale.setScalar(1.25); const sheet = add(new THREE.SphereGeometry(0.062, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffe9b0, { roughness: 0.95 }), -0.012, 0.006, 0, kid); sheet.scale.set(1, 0.95, 0.8); s.kid = sheet;
    }
    if (id === 'leonard') { const tweed = M(0x6f6a4e), cup = M(0xf4f1e8); ring(M(0x4f6f8a), 0.056, 0.014); add(new THREE.SphereGeometry(0.066, 20, 8, 0, 6.3, 0, 1.5), tweed, 0, 0.3, -0.005).scale.y = 0.55; add(new THREE.CylinderGeometry(0.05, 0.055, 0.008, 20), tweed, 0, 0.304, 0.035); add(new THREE.CylinderGeometry(0.024, 0.019, 0.05, 16), cup, 0.13, 0.026, 0.04, g); add(new THREE.TorusGeometry(0.014, 0.004, 6, 14), cup, 0.158, 0.028, 0.04, g); }
    if (id === 'susan') { const red = M(0x2f9a8a), bag = M(0x7a3a24); ring(red, 0.057, 0.011); const bow = [-1, 1].map(k => { const c = add(new THREE.ConeGeometry(0.02, 0.045, 5), red, k * 0.022, 0.33, 0.02); c.rotation.z = k * Math.PI / 2; return c; }); add(new THREE.SphereGeometry(0.01, 8, 6), red, 0, 0.33, 0.022); add(new THREE.BoxGeometry(0.09, 0.07, 0.035), bag, -0.12, 0.036, 0.04, g); add(new THREE.TorusGeometry(0.03, 0.004, 6, 16, Math.PI), bag, -0.12, 0.072, 0.04, g); }
    if (id === 'lorraine') { const wool = M(0xc98a2e); ring(wool, 0.06, 0.016, 0.185); ring(wool, 0.066, 0.015, 0.16); const bun = M(0xe8e4dc); add(new THREE.SphereGeometry(0.036, 14, 10), bun, 0, 0.335, -0.02); const card = add(new THREE.BoxGeometry(0.17, 0.2, 0.006), M(0xfff6e4), 0.14, 0.13, 0.06); card.rotation.y = -0.35; for (const [x, y, w] of [[0.14, 0.2, 0.1], [0.12, 0.15, 0.05]]) { const l = add(new THREE.BoxGeometry(w, 0.008, 0.002), M(0xb3202a), x, y, 0.066); l.rotation.y = -0.35; } add(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), M(0x2040c0), -0.08, 0.16, 0.06).rotation.z = 0.5; }
    if (id === 'wendell') { const green = M(0x1f9a4a, { opacity: 0.85 }), strap = M(0x1b4a2a); ring(strap, 0.062, 0.007, 0.3); const v = add(new THREE.CylinderGeometry(0.085, 0.085, 0.006, 24, 1, false, -1.1, 2.2), green, 0, 0.302, 0.02); v.rotation.x = 0.25; const m = M(0xd5dade, { metalness: 0.7, roughness: 0.3 }); add(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 18).rotateX(Math.PI / 2), m, 0.095, 0.14, 0.06); add(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8), m, 0.095, 0.17, 0.06); add(new THREE.BoxGeometry(0.1, 0.13, 0.02), M(0x7a2430), -0.1, 0.09, 0.05); }
    if (id === 'priya') { const frame = M(0x14202e); for (const k of [-1, 1]) add(new THREE.TorusGeometry(0.035, 0.005, 8, 24), frame, k * 0.045, 0, 0.028, eyes); add(new THREE.BoxGeometry(0.02, 0.005, 0.005), frame, 0, 0, 0.032, eyes); const c = add(new THREE.BoxGeometry(0.09, 0.12, 0.008), M(0x7a5230), 0.1, 0.12, 0.05); c.rotation.set(-0.3, -0.3, 0); const p = add(new THREE.BoxGeometry(0.076, 0.1, 0.003), white, 0.099, 0.122, 0.0565); p.rotation.copy(c.rotation); }
    let y = s.y || 0;
    if (s.crate) { const [h, w, color] = s.crate, b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ color, roughness: 0.7 })); b.position.set(s.x, h / 2, s.z); scene.add(b); W.boxes.push({ x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - w / 2, z1: s.z + w / 2, tall: false }); y = h; }
    g.position.set(s.x, y, s.z); g.rotation.y = s.yaw; folk[id] = { id, ...s, y, g, top, eyes, mats, seen: 0, blink: Math.random() * 4 };
  }
  // Compile everything once, at the title, so nobody's entrance is a stutter
  return { stage, folk, step(dt, clock, me, there, scared, held) {
    let any = false;
    for (const f of Object.values(folk)) {
      f.seen = held === f ? 1 : Math.max(0, Math.min(1, f.seen + (there(f) ? dt : -dt) * 1.1)); f.g.visible = f.seen > 0; if (!f.g.visible) continue; any = true;
      for (const m of f.mats) m.opacity = f.seen; if (held === f) continue;
      const px = f.g.position.x, pz = f.g.position.z, to = Math.atan2(me.x - px, me.z - pz), near = Math.hypot(me.x - px, me.z - pz) < (px > 200 ? 20 : 5), d = Math.atan2(Math.sin((near ? to : f.yaw) - f.g.rotation.y), Math.cos((near ? to : f.yaw) - f.g.rotation.y)); f.g.rotation.y += d * Math.min(1, dt * 4);
      const fear = scared === f ? 1 : 0; f.top.rotation.set(Math.sin(clock * 1.7 + f.x) * 0.03 - (near ? 0.12 : 0), 0, Math.sin(clock * 1.1 + f.x) * 0.04 + fear * Math.sin(clock * 43) * 0.018); f.top.scale.y = 1 + Math.sin(clock * 2.3 + f.z) * 0.012;
      if ((f.blink -= dt) < 0) f.blink = 1.5 + Math.random() * 4; f.eyes.scale.y = f.blink < 0.11 ? 0.12 : 1; if (f.kid) f.kid.scale.y = 0.95 + Math.sin(clock * 1.6) * 0.07;
    }
    return any;
  } };
}
