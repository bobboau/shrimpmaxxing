// The Gigashrimp: the model and how it moves. It faces +z. What it wants is in boss.js.
import * as THREE from '../vendor/three.webgpu.js';
import { fleshMaterial, wet, woundGeometry } from './meat.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.4, ...o });
export const SIZE = 1.18;
// Tail to neck: [z, y, radius]
const SPINE = [[-4.1, 0.62, 0.5], [-3.45, 1.2, 0.74], [-2.6, 1.72, 0.95], [-1.6, 2.02, 1.1], [-0.55, 2.2, 1.17], [0.35, 2.65, 1.1], [0.95, 3.4, 0.95]];
// What can be eaten off its back, and where your head is while you do it
export const SPOTS = [{ at: [0, 2.72, -2.75], eye: [0, 3.7, -3.7] }, { at: [0, 3.42, -0.75], eye: [0, 4.45, -1.8] }, { at: [1.02, 3.5, 0.95], eye: [0.4, 4.75, -0.05] }];

export function buildGiga(scene) {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.scale.setScalar(SIZE); g.position.y = -60; g.add(tilt); scene.add(g);
  const red = mat(0xc93a20, { metalness: 0.12, emissive: 0x3d0d05 }), dark = mat(0x8c2012, { metalness: 0.12, emissive: 0x2a0804 }), pale = mat(0xff9a6a, { emissive: 0x3a1a0c }), flesh = fleshMaterial(), rose = mat(0xf08f80, { roughness: 0.2, emissive: 0x2a0c0a }), eyeM = mat(0x0a0608, { roughness: 0.05 }), rage = new THREE.MeshBasicMaterial({ color: 0x40100a });
  const put = (to, geo, m, x, y, z, sx = 1, sy = sx, sz = sx) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); to.add(o); return o; };
  const ball = new THREE.SphereGeometry(1, 30, 22), dome = new THREE.SphereGeometry(1, 34, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), fleshy = new THREE.SphereGeometry(1, 40, 28).rotateX(Math.PI / 2), ring = new THREE.TorusGeometry(1, 0.045, 8, 40, Math.PI * 1.3), spike = new THREE.ConeGeometry(1, 1, 10);
  const segs = [], shells = SPINE.map(([z, y, r], i) => {
    const a = SPINE[Math.max(0, i - 1)], b = SPINE[Math.min(6, i + 1)], lean = -Math.atan2(b[1] - a[1], b[0] - a[0]), s = new THREE.Group(); s.position.set(0, y, z); s.rotation.x = lean; tilt.add(s); segs.push(s);
    put(s, fleshy, flesh, 0, 0, 0, r * 0.93, r * 0.93, r * 0.8); for (const k of [-0.35, 0.1]) put(s, new THREE.TorusGeometry(r * 0.9, 0.05, 8, 36), rose, 0, 0, k * r);
    const shell = new THREE.Group(); s.add(shell); put(shell, dome, i % 2 ? red : dark, 0, 0, 0, r * 1.08, r * 1.08, r * 0.92);
    for (const k of [-0.45, 0.35]) { const o = put(shell, ring, pale, 0, 0, k * r * 0.9, r * 1.0); o.rotation.z = -Math.PI * 0.15; }
    for (const x of [-1, 1]) { const o = put(shell, spike, dark, x * r * 1.02, -r * 0.2, -r * 0.1, r * 0.16, r * 0.5, r * 0.16); o.rotation.z = -x * 2.4; } return shell;
  });
  // Tail fan
  const fan = new THREE.Group(); fan.position.set(0, 0.5, -4.45); tilt.add(fan); for (let i = -2; i <= 2; i++) { const o = put(fan, ball, i ? red : dark, i * 0.32, 0, -0.55 + Math.abs(i) * 0.12, 0.24, 0.06, 0.72); o.rotation.y = -i * 0.36; }
  // Head
  const head = new THREE.Group(); head.position.set(0, 4.15, 1.35); tilt.add(head);
  put(head, ball, red, 0, 0, 0.1, 0.74, 0.72, 1.05); put(head, ball, dark, 0, 0.2, -0.28, 0.82, 0.68, 0.72); const beak = put(head, spike, dark, 0, 0.5, 1.25, 0.15, 1.5, 0.15); beak.rotation.x = 1.36; for (let i = 0; i < 4; i++) put(head, spike, pale, 0, 0.68 - i * 0.04, 0.35 + i * 0.3, 0.06, 0.2, 0.06);
  const xM = new THREE.MeshBasicMaterial({ color: 0x000000 }); const eyes = [-1, 1].map(x => { const e = new THREE.Group(); e.position.set(x * 0.5, 0.42, 0.62); e.rotation.z = -x * 0.5; head.add(e); put(e, new THREE.CylinderGeometry(0.08, 0.12, 0.36, 12), rose, 0, 0.12, 0); put(e, ball, eyeM, 0, 0.4, 0, 0.23).userData.alive = true; const o = put(e, new THREE.TorusGeometry(0.2, 0.035, 8, 28), rage, 0, 0.4, 0.13); o.userData.alive = true; put(e, ball, new THREE.MeshBasicMaterial({ color: 0xffffff }), x * 0.06, 0.48, 0.2, 0.035).userData.alive = true;
    for (const r of [0.785, -0.785]) { const b = put(e, new THREE.BoxGeometry(0.5, 0.09, 0.015), xM, 0, 0.4, 0.1); b.rotation.z = r + x * 0.5; b.visible = false;      /* undo the stalk's lean */ b.userData.dead = true; }      /* the X, for when it is dead */ return o; });
  const jaws = [-1, 1].map(x => { const j = new THREE.Group(); j.position.set(x * 0.3, -0.45, 0.75); head.add(j); const o = put(j, spike, pale, 0, -0.22, 0.1, 0.12, 0.6, 0.12); o.rotation.x = Math.PI - 0.4; return j; });
  for (let i = 0; i < 6; i++) { const o = put(head, spike, rose, (i - 2.5) * 0.13, -0.62, 0.72, 0.045, 0.75, 0.045); o.rotation.x = Math.PI - 0.3; }
  const feelers = [-1, 1].map(x => { const f = new THREE.Group(); f.position.set(x * 0.28, 0.3, 1); head.add(f); const c = new THREE.CatmullRomCurve3([[0, 0, 0], [x * 0.5, 0.9, 0.9], [x * 1.3, 1.2, 0], [x * 2, 0.7, -1.8], [x * 2.5, 0, -3.6]].map(p => new THREE.Vector3(...p))); put(f, new THREE.TubeGeometry(c, 36, 0.035, 6), pale, 0, 0, 0); const s = new THREE.CatmullRomCurve3([[0, 0, 0], [x * 0.3, 0.6, 1], [x * 0.7, 0.4, 2], [x * 0.9, -0.4, 2.6]].map(p => new THREE.Vector3(...p))); put(f, new THREE.TubeGeometry(s, 24, 0.028, 6), pale, 0, 0, 0); return f; });
  // Ten legs, in pairs
  const legs = []; for (let i = 0; i < 5; i++) for (const x of [-1, 1]) { const l = new THREE.Group(); l.position.set(x * 0.72, 1.55 + (i > 2 ? 0.12 : 0), -2.3 + i * 0.68); l.rotation.order = 'YXZ'; tilt.add(l); const a = put(l, new THREE.CapsuleGeometry(0.12, 1, 4, 10), red, x * 0.48, 0.26, 0); a.rotation.z = -x * 1.1; const k = new THREE.Group(); k.position.set(x * 0.95, 0.5, 0); l.add(k); const b = put(k, spike, dark, x * 0.28, -1.02, 0, 0.12, 2.15, 0.12); b.rotation.z = Math.PI + x * 0.26; legs.push({ l, k, x, i }); }
  // Arms. Left (+x) has the CEO. Right is for everything else.
  const arms = [1, -1].map(x => {
    const s = new THREE.Group(), e = new THREE.Group(), c = new THREE.Group(), jaw = new THREE.Group(), tip = new THREE.Group(); s.position.set(x * 0.9, 3.05, 1); s.rotation.order = e.rotation.order = 'YXZ'; tilt.add(s); s.add(e); e.add(c); c.add(jaw); c.add(tip); e.position.z = 1.35; c.position.z = 1.25; jaw.position.set(0, -0.1, 0.45); tip.position.set(0, -0.05, 1.15);
    put(s, ball, flesh, 0, 0, 0, 0.3); const a = put(s, new THREE.CapsuleGeometry(0.21, 1, 6, 14), red, 0, 0, 0.68); a.rotation.x = Math.PI / 2; put(e, ball, flesh, 0, 0, 0, 0.26); const b = put(e, new THREE.CapsuleGeometry(0.23, 0.85, 6, 14), dark, 0, 0, 0.6); b.rotation.x = Math.PI / 2;
    put(c, ball, red, 0, 0, 0.35, 0.46, 0.42, 0.72); const up = put(c, ball, red, 0, 0.2, 1.12, 0.2, 0.2, 0.78); up.rotation.x = 0.12; put(jaw, ball, dark, 0, -0.1, 0.62, 0.17, 0.16, 0.72); for (let i = 0; i < 4; i++) { const t = put(c, spike, pale, 0, 0.02, 0.85 + i * 0.22, 0.05, 0.14, 0.05); t.rotation.x = Math.PI; } return { s, e, c, jaw, tip, x, pose: [0.5, 0.25, -0.7, -0.2, 0.3] };
  });
  // The parts worth eating
  const spots = SPOTS.map(({ at }) => { const m = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: 0xff5f8a, transparent: true, opacity: 0.9 })); m.position.set(...at); m.scale.setScalar(0.34); m.visible = false; tilt.add(m); return m; });
  // Bites
  const gash = woundGeometry(), gore = wet(), Z = new THREE.Vector3(0, 0, 1), wounds = Array.from({ length: 70 }, () => { const w = new THREE.Mesh(gash, gore); w.visible = false; tilt.add(w); return w; });
  const holes = SPOTS.map(({ at }, i) => { const w = new THREE.Mesh(gash, gore); w.position.set(...at); w.position.y -= 0.06; w.rotation.set(-Math.PI / 2, 0, i * 2); if (i === 2) w.rotation.set(-1.1, 0.5, 0); w.visible = false; tilt.add(w); return w; }); let cut = 0;
  // Sauce that has stuck
  const N = 110, splat = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 }), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), C = new THREE.Color(); splat.count = 0; splat.frustumCulled = false; splat.setColorAt(0, C.set(0xffffff)); tilt.add(splat); let nth = 0;
  // How it holds its arms: shoulder across, shoulder down, elbow across, elbow down, claw open. Mirrored for the other side.
  const POSE = { rest: [0.5, 0.2, -0.75, -0.25, 0.25], rear: [0.75, -0.95, -0.5, -0.5, 0.8], tuck: [0.35, 0.1, -0.5, -0.1, 0.1], aim: [-0.05, 0.05, -0.1, -0.05, 0.9], shut: [-0.05, 0.05, -0.1, -0.05, 0], shield: [-0.35, 0.3, -0.45, -0.15, 0.2], feed: [0.35, -0.6, -1.5, -0.55, 0.2], limp: [1, 0.75, -0.2, 0.15, 0.5], flail: [0.9, -0.5, -0.2, -0.4, 0.9], grab: [0.1, 0.82, -0.2, 0.06, 0.9] };
  // Holding somebody: the claw turns on its side and levels out, so there is a finger on each side of their waist and they fit between
  const GRIP = [0, -0.235, 1.2], qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), fw = new THREE.Vector3(), sd = new THREE.Vector3(), ud = new THREE.Vector3(), basis = new THREE.Matrix4();
  const turnClaw = (a, want, k) => {
    a.hold = (a.hold || 0) + ((want ? 1 : 0) - (a.hold || 0)) * k; if (a.hold < 0.01) { a.c.quaternion.identity(); return; } a.e.updateWorldMatrix(true, false); a.e.getWorldQuaternion(qa); fw.set(0, 0, 1).applyQuaternion(qa); fw.y = 0; if (fw.lengthSq() < 0.01) fw.set(0, 0, 1).applyQuaternion(g.quaternion); fw.normalize();
    ud.set(fw.z, 0, -fw.x).multiplyScalar(a.x); sd.crossVectors(ud, fw); qb.setFromRotationMatrix(basis.makeBasis(sd, ud, fw)).premultiply(qa.invert()); a.c.quaternion.identity().slerp(qb, a.hold); a.yaw = Math.atan2(fw.x, fw.z);
  };
  let walk = 0, look = 0; const at = { pitch: 0, roll: 0, y: 0 };
  const world = (p, out = new THREE.Vector3()) => tilt.localToWorld(out.set(...p));
  return {
    g, tilt, head, spots, arms, legs, POSE, world, flesh,
    grip: (i, out = new THREE.Vector3()) => arms[i].c.localToWorld(out.set(...GRIP)), heading: i => arms[i].yaw ?? g.rotation.y,
    tip: (i, out = new THREE.Vector3()) => arms[i].tip.getWorldPosition(out), mouth: (out = new THREE.Vector3()) => head.localToWorld(out.set(0, -0.5, 1)),
    // Where it can be hit
    balls: () => [...SPINE.map(([z, y, r]) => ({ p: world([0, y, z]), r: r * SIZE * g.scale.x / SIZE * 1.05 })), { p: head.getWorldPosition(new THREE.Vector3()), r: 0.95 * g.scale.x }],
    armor(n) { shells.forEach((s, i) => { s.visible = i === 0 || Math.ceil(i / 2) > 3 - n; }); },      // three layers, from the tail up
    shellAt: n => world([0, SPINE[n * 2 - 1][1] + 0.6, SPINE[n * 2 - 1][0]]),
    stick(p, color) { const q = tilt.worldToLocal(V.copy(p)), s = 0.1 + Math.random() * 0.13; splat.setMatrixAt(nth, M.compose(q.clone(), Q.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, 0)), new THREE.Vector3(s, s * 0.55, s))); splat.setColorAt(nth, C.set(color)); nth = (nth + 1) % N; splat.count = Math.max(splat.count, nth); splat.instanceMatrix.needsUpdate = true; splat.instanceColor.needsUpdate = true; },
    // How much of it has been inhaled, 0 to 1. The tail goes first, then the legs, then the arm that isn't busy. The head goes last, talking.
    strip(k) {
      fan.visible = k < 0.06; segs.forEach((s, i) => { const f = Math.max(0, Math.min(1, (k - 0.04 - i * 0.115) / 0.16)); s.scale.setScalar(1 - f * 0.97); s.visible = f < 1; });
      legs.forEach(({ l }, i) => { l.visible = k < 0.1 + i * 0.045; }); arms[1].s.visible = k < 0.78; arms[0].s.visible = k < 0.88; splat.visible = k < 0.12;
    },
    legsLeft: () => legs.filter(({ l }) => l.visible).length,
    // Takes a bite out of the side facing `from`, and says where it came off
    bite(from) {
      const left = segs.map((s, i) => [s, i]).filter(([s]) => s.visible), [s, i] = left.length ? left[Math.floor(Math.random() * left.length)] : [head, -1], rad = i < 0 ? 0.8 : SPINE[i][2] * 0.95, at = s.getWorldPosition(new THREE.Vector3()), d = from.clone().sub(at).normalize();
      d.x += (Math.random() - 0.5) * 1.1; d.y += (Math.random() - 0.5) * 1.1; d.z += (Math.random() - 0.5) * 1.1; const p = at.clone().addScaledVector(d.normalize(), rad * SIZE * s.scale.x), w = wounds[cut++ % wounds.length], q = 0.2 + Math.random() * 0.2; s.add(w); w.position.copy(s.worldToLocal(p.clone())); w.quaternion.setFromUnitVectors(Z, w.position.clone().normalize()); w.rotateZ(Math.random() * 6); w.scale.set(q * 1.4, q * 1.4, q * 0.75); w.visible = true; return p;
    },
    heal() { for (const w of [...wounds, ...holes]) w.visible = false; arms.forEach(a => a.c.visible = true); },
    // A claw eaten through: gone, down to the elbow
    lose(i) { arms[i].c.visible = false; },
    has: i => arms[i].s.visible && arms[i].c.visible,
    // How far into one of the weak points you have got, 0 to 1
    hole(i, k) { const w = holes[i]; w.visible = k > 0; w.scale.setScalar(0.14 + 0.36 * Math.sqrt(k)); w.scale.z *= 1.3; },
    glow(riding) { for (const s of spots) { s.material.opacity = riding ? 0.16 : 0.9; s.material.depthWrite = !riding; } },
    clean() { splat.count = nth = 0; },
    // o: { moved, left, right, angry, pitch, roll, y, wild, jaw }
    pose(dt, t, o) {
      walk += (o.moved || 0) * 2.1; const k = Math.min(1, dt * (o.quick || 7)), wild = o.wild || 0;
      for (const { l, x, i } of legs) { const a = walk + i * 1.25 + (x > 0 ? Math.PI : 0); l.rotation.y = Math.sin(a) * 0.32 * (o.moved ? 1 : 0.12) + (i - 2) * -x * 0.16; l.rotation.z = x * (Math.max(0, Math.cos(a)) * 0.26 * (o.moved ? 1 : 0) + (o.splay || 0) * 0.55 + wild * Math.sin(t * 21 + i * 2) * 0.35); }
      arms.forEach((a, i) => { const to = POSE[i ? o.right : o.left] || POSE.rest; for (let n = 0; n < 5; n++) a.pose[n] += (to[n] - a.pose[n]) * k; const [sy, sx, ey, ex, open] = a.pose, j = wild * Math.sin(t * 17 + i * 2) * 0.6; a.s.rotation.set(sx + Math.sin(t * 1.4 + i) * 0.05 + j, a.x * sy, 0); a.e.rotation.set(ex + j * 0.5, a.x * ey, 0); const h = o.hold?.[i] || 0; a.shut = (a.shut || 0) + ((h > 1 ? 1 : 0) - (a.shut || 0)) * Math.min(1, dt * 16); a.jaw.rotation.x = (open + Math.sin(t * 2.2 + i * 2) * 0.05) * (1 - a.shut) + (0.45 + Math.sin(t * 3 + i) * 0.012) * a.shut; turnClaw(a, h, Math.min(1, dt * 9)); });
      at.pitch += ((o.pitch || 0) - at.pitch) * k; at.roll += ((o.roll || 0) - at.roll) * k; at.y += ((o.y || 0) - at.y) * k; tilt.rotation.set(at.pitch + wild * Math.sin(t * 13) * 0.13, wild * Math.sin(t * 9) * 0.22, at.roll + wild * Math.sin(t * 15 + 1) * 0.16); tilt.position.y = at.y + Math.abs(Math.sin(walk)) * 0.09 * (o.moved ? 1 : 0) + Math.sin(t * 1.8) * 0.03;
      head.rotation.set(Math.sin(t * 1.1) * 0.06 + (o.nod || 0), look += ((o.look || 0) - look) * k, 0); feelers.forEach((f, i) => f.rotation.set(Math.sin(t * 1.7 + i) * 0.14, Math.sin(t * 1.3 + i * 2) * 0.12, 0)); jaws.forEach((j, i) => { j.rotation.z = (i ? 1 : -1) * (0.15 + Math.abs(Math.sin(t * (o.jaw ? 14 : 2.4))) * (o.jaw ? 0.6 : 0.18)); }); fan.rotation.x = Math.sin(t * 2) * 0.12;
      rage.color.setHex(0x40100a).lerp(C.set(0xff2a10), o.angry || 0); spots.forEach(s => { if (s.visible) s.scale.setScalar(0.32 + 0.06 * Math.sin(t * 7)); }); g.updateMatrixWorld(true);
    },
  };
}
