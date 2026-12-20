// The Executive suite: a boardroom with one number on the wall. Also the elevator that goes up to it.
import * as THREE from '../vendor/three.webgpu.js';

export const SUITE = { cx: -100, cz: -50, w: 20, d: 13, table: -53.1, seats: [-104, -102, -98, -96], chart: { x: -100, y: 2.85, z: -56.3 } };

export function buildSuite(W, scene, { box, mat, sign, room }) {
  const S = SUITE, n = S.cz - S.d / 2, wood = mat(0x4a2614, { roughness: 0.25 }), gold = mat(0xd9ad4a, { metalness: 0.7, roughness: 0.3 });
  room('exec', S.cx, S.cz, S.w, S.d, { h: 4.2, wall: 0x6a4a38, floor: 0x35486a, light: 0xffe2b8, loo: 'WASHROOM', looLabel: 'Executive washroom: private, but the board will see you go in', food: [['revised', -3.6, 0.6], ['gilded', 3.6, 0.6]] });
  // The table, with a panel down the front so that nobody has to think about legs
  box(S.cx, 0.82, S.table, 11, 0.09, 1.3, wood); box(S.cx, 0.4, S.table + 0.5, 10.6, 0.8, 0.08, mat(0x35190c), false);
  for (const x of [S.cx - 5.3, S.cx + 5.3]) box(x, 0.4, S.table, 0.12, 0.8, 1.1, wood, false);
  for (const x of [...S.seats, S.cx]) { box(x, 1.15, S.table - 1.42, 0.78, 1.5, 0.12, mat(0x17100d, { roughness: 0.35 }), false); if (x !== S.cx) { box(x + 0.34, 0.88, S.table - 0.1, 0.24, 0.02, 0.32, mat(0xf4f1e8), false); box(x - 0.36, 0.93, S.table - 0.1, 0.07, 0.13, 0.07, mat(0xbfe3f2, { roughness: 0.1 }), false); } }
  [['THE CHAIR', 1], ['TREASURER', 0], ['MEMBER', 2], ['MEMBER', 3]].forEach(([t, i]) => sign([t], 0.5, 0.12, S.seats[i], 0.94, S.table + 0.42, 0, { size: 84, bg: '#e8c46a', fg: '#20140a' }));
  // The fifth member
  const ficus = new THREE.Group(); ficus.position.set(S.cx, 0.45, S.table - 0.85); scene.add(ficus); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.46, 18), mat(0x9a5b3a)); p.position.y = 0.23; ficus.add(p); for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(0x2f6b38)); l.scale.set(1, 0.35, 0.6); l.position.set(Math.cos(i * 2.4) * 0.22, 0.62 + i * 0.045, Math.sin(i * 2.4) * 0.22); l.rotation.set(0.5, i * 2.4, 0.4); ficus.add(l); } }
  sign(['FICUS', '(voting)'], 0.5, 0.2, S.cx, 0.98, S.table + 0.42, 0, { size: 100, bg: '#e8c46a', fg: '#20140a' });
  for (const [x, t] of [[-108.2, 'EST. 1987'], [-92.6, 'PEOPLE']]) { box(x, 2.3, n + 0.05, 1.5, 1.1, 0.06, gold, false); sign(t === 'PEOPLE' ? ['OUR VALUES', 'People', '(see appendix)'] : ['OUR FOUNDER', 'was also surprised.'], 1.34, 0.94, x, 2.3, n + 0.1, 0, { size: 52, bg: '#efe6d2', fg: '#3a2a1a' }); }
  // The chart. One line, going up, and it is you.
  const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  box(S.chart.x, S.chart.y, n + 0.05, 5.5, 2.15, 0.08, mat(0x111318), false); const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 1.99), new THREE.MeshBasicMaterial({ map })); screen.position.set(S.chart.x, S.chart.y, n + 0.1); scene.add(screen);
  let shown = '';
  W.chart = text => {
    if (text === shown) return; shown = text; g.fillStyle = '#0b1626'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#22344e'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(40, i * 64); g.lineTo(984, i * 64); g.stroke(); }
    g.textAlign = 'left'; g.font = 'bold 34px Georgia, serif'; g.lineWidth = 5;
    for (const [color, name, y0, fn] of [['#6f7f95', 'Revenue', 200, k => 70 * k + 8 * Math.sin(k * 19)], ['#6f7f95', 'Morale', 250, k => 95 * Math.sqrt(k)]]) { g.strokeStyle = g.fillStyle = color; g.beginPath(); for (let i = 0; i <= 60; i++) g[i ? 'lineTo' : 'moveTo'](50 + i * 11.6, y0 + fn(i / 60)); g.stroke(); g.fillText(name, 762, y0 + fn(1) + 10); }
    g.strokeStyle = '#ff8a6a'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 80; i++) g[i ? 'lineTo' : 'moveTo'](50 + i * 11, 340 - 262 * (Math.exp(i / 80 * 4) - 1) / (Math.exp(4) - 1)); g.stroke(); g.fillStyle = '#ff8a6a'; g.beginPath(); g.moveTo(930, 40); g.lineTo(900, 96); g.lineTo(962, 92); g.fill();
    g.fillStyle = '#ffd9c8'; g.font = 'bold 44px Georgia, serif'; g.fillText('SHRIMP', 60, 76); g.font = 'bold 76px Georgia, serif'; g.fillText(text, 60, 156); map.needsUpdate = true;
  };
  W.chart('0');
}

// The smoker on the roof. It gives off a cloud every few seconds; take a shrimp while you can see it.
export function buildSmoker(W, scene, { mat, box }) {
  const p = W.platters.find(p => p.type === 'smoked'), drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.5, 24).rotateZ(Math.PI / 2), mat(0x2a2c30, { metalness: 0.6, roughness: 0.5 })); drum.position.set(p.x - 0.2, 0.75, p.z - 1.35); scene.add(drum); box(p.x - 0.2, 0.2, p.z - 1.35, 1.1, 0.4, 0.5, mat(0x3a3c42));
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 14), mat(0x1c1d20)); pipe.position.set(p.x + 0.35, 1.5, p.z - 1.35); scene.add(pipe);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 2, 32, 32, 31); f.addColorStop(0, 'rgba(255,255,255,0.9)'); f.addColorStop(0.5, 'rgba(255,255,255,0.4)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c), puffs = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xc9ccd6, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return { s, x: (i * 0.618 % 1) * 2 - 1, y: (i * 0.37 % 1), k: i * 0.21 }; });
  let t = 0;
  W.smoke = (dt, T) => {
    t = (t + dt) % (T.clear + T.smoke); const u = t - T.clear, k = u < 0 ? Math.max(0, -0.1) : Math.min(1, u / 0.45) * Math.min(1, (T.smoke - u) / 0.4); p.smoky = u > 0.3 && u < T.smoke - 0.25;
    for (const o of puffs) { o.s.material.opacity = k * 0.62; o.s.visible = k > 0.01; const r = (Math.max(0, u) * 0.35 + o.k) % 1; o.s.position.set(p.x + o.x * 0.95 + Math.sin(t * 1.3 + o.k * 9) * 0.1, 1.02 + o.y * 0.5 + r * 0.35, p.z + Math.sin(o.k * 17) * 0.45); o.s.scale.setScalar(0.75 + r * 0.6); }
  };
}
