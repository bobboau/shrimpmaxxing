// The Thief, and the crack in the kitchen wall.
import * as THREE from '../vendor/three.webgpu.js';

// Dressed to be overlooked, with pockets that aren't.
export function dressThief(W, scene, person) {
  const g = person.group, head = g.userData.head, cloth = new THREE.MeshStandardMaterial({ color: 0x75664e, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x14141a, roughness: 0.25 }), add = (geo, m, x, y, z, to = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  add(new THREE.CylinderGeometry(0.25, 0.37, 0.72, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0x75664e, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.78, 0);
  for (const k of [-1, 1]) { add(new THREE.SphereGeometry(0.13, 12, 10), cloth, k * 0.3, 0.82, 0.12).scale.set(0.8, 1.1, 0.8); for (let i = 0; i < 3; i++) { const t = add(new THREE.ConeGeometry(0.02, 0.07, 5), new THREE.MeshStandardMaterial({ color: 0xe8582c }), k * 0.3 + (i - 1) * 0.045, 0.97, 0.14); t.rotation.z = (i - 1) * 0.5; } }
  add(new THREE.CylinderGeometry(0.25, 0.25, 0.015, 24), cloth, 0, 0.1, 0, head); add(new THREE.CylinderGeometry(0.13, 0.155, 0.13, 20), cloth, 0, 0.17, 0, head); for (const k of [-1, 1]) add(new THREE.BoxGeometry(0.085, 0.05, 0.02), dark, k * 0.05, 0.022, 0.138, head);
  const loot = add(W.kinds.cocktail, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.5 }), 0.3, 1.22, 0.4); loot.scale.setScalar(2.6); loot.visible = false;
  const tray = add(new THREE.CylinderGeometry(0.4, 0.34, 0.04, 26), new THREE.MeshStandardMaterial({ color: 0xc9ccd4, metalness: 0.8, roughness: 0.3 }), 0, 1.16, 0.5), heap = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(W.kinds.cocktail, loot.material), r = 0.32 * Math.sqrt(i / 18); m.position.set(Math.cos(i * 2.4) * r, 0.05, Math.sin(i * 2.4) * r); m.rotation.set(1.4, i * 1.9, 0); m.scale.setScalar(1.3); tray.add(m); return m; }); tray.visible = false;
  // Their shadow, falling over what you are about to eat
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.filter = 'blur(5px)'; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(64, 92, 34, 40, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(64, 34, 17, 19, 0, 0, 7); x.fill(); x.fillRect(34, 24, 60, 7);
  const map = new THREE.CanvasTexture(c), shade = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, color: 0, transparent: true, opacity: 0, depthWrite: false })); shade.visible = false; shade.rotation.order = 'YXZ'; shade.renderOrder = 4; scene.add(shade);
  g.visible = false; return { loot, shade, tray, heap };
}

// It starts at the floor and it wasn't there before. `at`: wall, facing `yaw`.
export function buildCrack(W, scene) {
  const all = [], path = [[0.1, 0], [-0.12, 0.45], [0.16, 0.95], [-0.05, 1.35], [0.22, 1.8], [0.02, 2.3], [0.2, 2.75], [0.08, 3.3]], wide = [0.02, 0.06, 0.1, 0.07, 0.11, 0.06, 0.05, 0.01];
  const shape = (grow, pts) => { const s = new THREE.Shape(), a = pts.map(([x, y], i) => [x + wide[i] / 2 + grow, y]), b = pts.map(([x, y], i) => [x - wide[i] / 2 - grow, y]).reverse(); [...a, ...b].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ShapeGeometry(s); };
  for (const [x, z, yaw, color] of [[13.93, -15.8, -Math.PI / 2, 0xdff4ff], [95.75, -56.42, 0, 0xb06aff]]) {
    const g = new THREE.Group(), light = new THREE.MeshBasicMaterial({ color }), edge = new THREE.MeshBasicMaterial({ color: 0x0b090d }); g.position.set(x, 0, z); g.rotation.y = yaw;
    const a = new THREE.Mesh(shape(0.035, path), edge), b = new THREE.Mesh(shape(0, path), light); b.position.z = 0.012; g.add(a, b);
    for (const [y, dx, dy] of [[0.95, 0.55, 0.3], [1.35, -0.6, 0.22], [1.8, 0.5, -0.25], [2.3, -0.45, 0.35]]) { const l = Math.hypot(dx, dy), t = new THREE.Mesh(new THREE.PlaneGeometry(l, 0.03), edge); t.position.set(0.06 + dx / 2, y + dy / 2, 0.006); t.rotation.z = Math.atan2(dy, dx); g.add(t); }
    for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.03 + (i % 3) * 0.018, 0), new THREE.MeshStandardMaterial({ color: 0x8d8478, roughness: 1 })); r.position.set(-0.5 + i * 0.125, 0.03, 0.1 + (i * 7 % 5) * 0.05); g.add(r); }
    g.visible = false; scene.add(g); all.push({ g, light, color: new THREE.Color(color) });
  }
  let wait = 8, t = 9;
  return { at: { x: 13.9, y: 1.6, z: -15.8 },
    show(on) { for (const c of all) c.g.visible = on; },
    pass() { t = 0; },                                        // something goes by on the other side
    step(dt) { if (!all[0].g.visible) return; t += dt; if ((wait -= dt) < 0) { wait = 9 + Math.random() * 16; t = 0; } const k = t < 1.8 ? 1 - Math.sin(t / 1.8 * Math.PI) * 0.93 : 1; for (const c of all) c.light.color.copy(c.color).multiplyScalar(k); } };
}
