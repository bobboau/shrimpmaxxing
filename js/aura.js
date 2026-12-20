// What Angelic Absynth does to a person, seen from outside. Everything here glows and nothing here casts light.
import * as THREE from '../vendor/three.webgpu.js';

const glow = (o = {}) => new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o });
// A tongue of light: bright at the root, gone at the tip
function tongue(w, h, root, tip) {
  const pos = [], col = [], idx = [], n = 8, a = new THREE.Color(root), b = new THREE.Color(tip), c = new THREE.Color();
  for (let i = 0; i <= n; i++) { const t = i / n, k = (1 - t) ** 1.4 * Math.min(1, t * 7 + 0.15), half = w * Math.sin(Math.min(1, t * 1.6 + 0.25) * Math.PI / 2) * (1 - t) ** 0.8; c.copy(a).lerp(b, t).multiplyScalar(k); for (const [x, m] of [[-half, 0], [0, 1], [half, 0]]) { pos.push(x, t * h, 0); col.push(c.r * m, c.g * m, c.b * m); } if (i < n) for (const s of [0, 1]) { const q = i * 3 + s; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
export function buildAura(scene) {
  const g = new THREE.Group(), rays = new THREE.Group(), flames = [], rings = []; g.visible = false; scene.add(g); g.add(rays); rays.position.y = 1.15;
  const outer = tongue(0.34, 2.5, 0x2fae62, 0x0c5a3a), inner = tongue(0.22, 2.1, 0xbfa24a, 0x3fae5a), ray = tongue(0.16, 4.2, 0x8a7a44, 0x1c5a3a);
  for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(i % 2 ? inner : outer, glow({ opacity: 0.55 })), a = i / 22 * Math.PI * 2; m.position.set(Math.sin(a) * 0.36, 0, Math.cos(a) * 0.36); m.rotation.y = a; g.add(m); flames.push({ m, i }); }
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(ray, glow({ opacity: 0.6 })); m.rotation.z = i / 12 * Math.PI * 2; rays.add(m); }
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: [0xfff0b0, 0x8dffb0, 0xffffff][i], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.y = 0.04; g.add(m); rings.push(m); }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 10, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe68a })); g.add(halo);
  const N = 60, motes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.022), new THREE.MeshBasicMaterial({ color: 0xe8ffd8 }), N), o = new THREE.Object3D(); motes.frustumCulled = false; g.add(motes);
  return { g,
    // k: how far it has come on, 0 to 1. rise: how far off the floor they are. burst: seconds since it went off, or less than nothing.
    step(t, k, rise, burst, cam) {
      g.visible = k > 0; if (!g.visible) return; const on = Math.min(1, k * 1.4);
      for (const { m, i } of flames) { m.position.y = rise * 0.8; m.scale.set(0.6 + on * 0.6, (0.15 + 0.85 * on) * (0.72 + 0.28 * Math.sin(t * (9 + i % 5) + i * 2.4)), 1); m.material.opacity = on * (0.4 + 0.2 * Math.sin(t * 13 + i)); m.rotation.y = i / 22 * Math.PI * 2 + Math.sin(t * 3 + i) * 0.3; }
      const b = Math.max(0, burst); rays.visible = burst > 0; rays.rotation.y = Math.atan2(cam.x - g.position.x, cam.z - g.position.z); rays.position.y = 1.15 + rise; rays.children.forEach((m, i) => { m.rotation.z = i / 12 * Math.PI * 2 + t * 0.35; m.scale.set(1, Math.min(1, b * 3) * (0.75 + 0.25 * Math.sin(t * 5 + i * 1.9)), 1); });
      rings.forEach((m, i) => { const a = b - i * 0.22; m.visible = a > 0 && a < 1.1; m.scale.setScalar(0.4 + a * 5.5); m.material.opacity = Math.max(0, 0.9 - a * 0.85); });
      halo.visible = burst > 0.15; halo.position.set(0, 1.98 + rise + 0.25 * Math.max(0, 0.5 - b) + Math.sin(t * 2.4) * 0.015, 0); halo.scale.setScalar(Math.min(1, b * 2.5)); halo.rotation.z = 0.12;
      for (let i = 0; i < N; i++) { const p = (t * (0.28 + i % 5 * 0.07) + i * 0.618) % 1, a = i * 2.4 + p * 5, r = 0.95 - 0.5 * p; o.position.set(Math.sin(a) * r, p * 2.7, Math.cos(a) * r); o.rotation.set(t * 3 + i, t * 2, 0); o.scale.setScalar(on * Math.sin(p * Math.PI) * (0.6 + i % 3 * 0.5)); o.updateMatrix(); motes.setMatrixAt(i, o.matrix); } motes.instanceMatrix.needsUpdate = true;
    } };
}
