// Getting things into the freezer: the door, the cold behind it, and the four people it takes.
import * as THREE from '../vendor/three.webgpu.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const DOCK = { x: 102.2, z: -56.6 }, GAP = 100.8, MID = -51.2, FRONT = -49.5, BACK = -54.6, DOOR = { x: 94, z: -56.44 };
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// Hands at `x` across and `a` up from hanging straight down
function arm(p, i, a, x) {
  const at = i ? 0.31 : -0.31, m = p.group.userData.arms[i], half = 0.28, c = Math.max(-0.9, Math.min(0.9, (x - at) / (2 * half))), cos = Math.sqrt(1 - c * c);
  m.rotation.set(-a, 0, Math.asin(c)); m.position.set(at + half * c, 1.36 - half * cos * Math.cos(a), 0.03 + half * cos * Math.sin(a));
}
const rest = (p, i) => { const m = p.group.userData.arms[i]; m.rotation.set(0, 0, 0); m.position.set(i ? 0.31 : -0.31, 1.08, 0.03); };

export function buildCrew(W, scene, { makePerson, textSign, resolve, bump, audio, jolt, nudge, cook }) {
  const put = (to, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  const black = mat(0x17181b, { roughness: 0.5 }), steel = mat(0xc9ced4, { metalness: 0.8, roughness: 0.3 }), glass = mat(0xaee0f0, { transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false });
  const label = (g, text, y, z, w = 0.36) => { const s = textSign([text], w, 0.1, { bg: '#17181b', fg: '#f4efe2', size: 92 }); s.position.set(0, y, z); s.rotation.y = Math.PI; g.add(s); };
  function worker(look) { const group = makePerson(look); group.rotation.order = 'YXZ'; group.visible = false; scene.add(group); const { waist } = group.userData, up = waist.children[0]; return { group, up, yaw: 0, hop: 0, late: 0, on: false }; }
  // The one who pushes: sealed suit, hood with a window, air on their back
  const lead = worker({ suit: 0xe8c11c, skin: 0xd9a882, hair: 0x2a1c12 }); {
    const suit = mat(0xe8c11c), u = lead.up, head = lead.group.userData.head;
    put(u, new THREE.CapsuleGeometry(0.28, 0.4, 6, 18), suit, 0, 1.1, 0); put(head, new THREE.SphereGeometry(0.23, 24, 18), suit, 0, 0.02, -0.03).scale.set(1, 1.12, 1);
    put(head, new THREE.BoxGeometry(0.27, 0.17, 0.05), black, 0, 0.02, 0.17); put(head, new THREE.BoxGeometry(0.23, 0.13, 0.05), mat(0x9fd6ea, { roughness: 0.08, metalness: 0.4 }), 0, 0.02, 0.178);
    put(head, new THREE.CylinderGeometry(0.05, 0.05, 0.07, 16).rotateX(Math.PI / 2), black, 0, -0.13, 0.17);
    for (const x of [-0.1, 0.1]) put(u, new THREE.CapsuleGeometry(0.075, 0.36, 4, 12), steel, x, 1.16, -0.32); label(u, 'CATERING', 0.86, -0.3);
  }
  // The three who stand by: helmet, face shield, padding, and a catch pole each
  const poles = [0x4a3226, 0xc98d62, 0xf0cdb0].map((skin, n) => {
    const p = worker({ suit: 0xf1f1ee, skin, hair: 0x1c1512, legs: 0x3a4048 }), u = p.up, head = p.group.userData.head, pad = mat(0x2f4a3a);
    put(u, new THREE.CapsuleGeometry(0.265, 0.26, 6, 18), pad, 0, 1.16, 0); for (const y of [1.06, 1.2, 1.34]) put(u, new THREE.TorusGeometry(0.262, 0.018, 8, 24).rotateX(Math.PI / 2), black, 0, y, 0);
    put(head, new THREE.SphereGeometry(0.178, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xff7a1a, { roughness: 0.35 }), 0, 0.045, -0.01); put(head, new THREE.CylinderGeometry(0.17, 0.17, 0.26, 20, 1, true, -1.1, 2.2), glass, 0, -0.05, 0.03);
    for (const x of [-0.11, 0.11]) put(p.group, new THREE.BoxGeometry(0.15, 0.36, 0.06), black, x, 0.32, 0.1); label(u, 'CATERING', 1.2, -0.275);
    const pole = new THREE.Group(); pole.position.set(0, 1.02, 0.1); u.add(pole); p.pole = pole; put(pole, new THREE.CylinderGeometry(0.018, 0.018, 1.75, 10).rotateX(Math.PI / 2), steel, 0, 0, 0.75); put(pole, new THREE.CylinderGeometry(0.028, 0.028, 0.5, 10).rotateX(Math.PI / 2), black, 0, 0, 0.12);
    put(pole, new THREE.TorusGeometry(0.17, 0.011, 8, 28).rotateX(Math.PI / 2), black, 0, 0, 1.79); return p;
  });
  for (const p of [lead, ...poles]) for (const a of p.group.userData.arms) put(a, new THREE.CapsuleGeometry(0.085, 0.14, 4, 12), black, 0, -0.24, 0);
  // What you see when the door is open
  const c = document.createElement('canvas'); c.width = 256; c.height = 384; { const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#27475c'); g.addColorStop(0.5, '#0d1e2b'); g.addColorStop(1, '#31566b'); x.fillStyle = g; x.fillRect(0, 0, 256, 384); x.fillStyle = '#02060a'; x.fillRect(62, 60, 132, 262); x.strokeStyle = 'rgba(190,228,244,.5)'; x.lineWidth = 4; for (const y of [100, 165, 230]) for (const s of [0, 1]) { x.beginPath(); x.moveTo(s ? 256 : 0, y - 26); x.lineTo(s ? 194 : 62, y); x.stroke(); } }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 2.2), new THREE.MeshBasicMaterial({ map })); inside.position.set(DOOR.x, 1.1, -56.492); inside.visible = false; scene.add(inside);
  const m = document.createElement('canvas'); m.width = m.height = 64; { const x = m.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const soft = new THREE.CanvasTexture(m), fog = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xd8f0fa, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return { s, t: -i * 0.16, x: 0 }; });
  const dish = new THREE.Group(); put(dish, new THREE.CylinderGeometry(0.13, 0.1, 0.02, 24), mat(0xffffff, { roughness: 0.3 }), 0, 0, 0); { const s = put(dish, W.kinds.cocktail, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.5 }), 0, 0.05, 0); s.scale.setScalar(1.8); } dish.visible = false; scene.add(dish);

  let phase = null, t = 0, open = 0, want = 0, path = [], dir = 0, speed = 0, knock = 0, chef = null, back = null, cookBack = false; const crate = { x: 0, z: 0 }, focus = { x: 0, y: 1, z: 0, fov: 52 };
  const go = (p, x, z, v, dt, look) => {              // round the counters by the gap in the middle
    const g = p.group.position, cross = (g.z < MID) !== (z < MID); let tx = x, tz = z; if (cross) { const side = g.z < MID ? -53 : FRONT; if (Math.abs(g.x - GAP) > 0.9 && Math.abs(g.z - MID) > 1) { tx = GAP; tz = side; } else { tx = GAP; tz = g.z < MID ? FRONT : -53; } }
    const dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d > 1e-4) { g.x += dx / d * s; g.z += dz / d * s; } if (p.group.visible && g.z > -55.9) resolve(g, 0.3);
    const moving = s > v * dt * 0.5; p.step = (p.step || 0) + (moving ? dt : 0); p.hop = Math.max(0, p.hop - dt); g.y = (moving ? Math.abs(Math.sin(p.step * 10)) * 0.05 : 0) + Math.sin(Math.min(1, p.hop / 0.35) * Math.PI) * 0.14;
    p.yaw = look && !(moving && Math.hypot(look.x - g.x, look.z - g.z) > 3.2) ? Math.atan2(look.x - g.x, look.z - g.z) : moving ? Math.atan2(dx, dz) : p.yaw; p.group.rotation.y += turn(p.group.rotation.y, p.yaw) * Math.min(1, dt * 9); return Math.hypot(x - g.x, z - g.z);
  };
  const slot = (side, behind) => ({ x: crate.x - Math.sin(dir) * behind + Math.cos(dir) * side, z: crate.z - Math.cos(dir) * behind - Math.sin(dir) * side }), RING = [[-1.5, 0.75], [1.5, 0.75], [0.15, 2.5]], DOORWAY = [[92.75, -54.2], [95.75, -54.4], [94.5, -53.2]];
  const flinch = k => { for (const p of poles) p.hop = 0.35 * k; }, all = () => [lead, ...poles];
  const place = () => { W.crate.g.position.set(crate.x, 0, crate.z); W.crate.g.rotation.y = dir + Math.PI; W.crate.g.visible = true; };
  const shut = hard => { want = 0; if (hard) { open = 0; audio.thud(); jolt(0.3); } else audio.noise(0.2, 300, 0.2); };
  return {
    focus, lead, poles, get phase() { return phase; }, get open() { return open; }, get who() { return phase ? [chef, cookBack && cook] : []; }, get busy() { return ['enter', 'ready', 'push', 'wait', 'rush'].includes(phase); },
    // The crew come in and close round the crate. Both of these say when they are finished.
    start(x, z) {
      this.clear(); Object.assign(crate, { x, z }); phase = 'enter'; t = 0; cookBack = true; path = z > MID ? [[GAP, FRONT], [GAP, BACK], [94, BACK]] : [[94, BACK]]; if (Math.abs(x - GAP) < 0.8 && path.length > 1) path.shift();
      dir = Math.atan2(path[0][0] - x, path[0][1] - z); all().forEach((p, i) => { p.late = i * 0.45; p.on = false; }); place(); return () => phase === 'enter';
    },
    stow() { if (phase === 'ready' || phase === 'enter') { phase = 'push'; t = 0; speed = 0; knock = 1.1; } return () => ['push', 'wait', 'rush', 'inside'].includes(phase); },
    // Chef takes the finished one in alone
    carry(p) { this.clear(); chef = p; back = { x: p.group.position.x, z: p.group.position.z }; p.hop = 0; phase = 'carry'; t = 0; return () => ['carry', 'in'].includes(phase) || phase === 'home' && open > 0.02; },
    clear() { if (chef) { chef.group.position.set(back.x, 0, back.z); for (const i of [0, 1]) rest(chef, i); chef.group.visible = true; } if (phase && cookBack) cook.group.position.set(cook.home.x, 0, cook.home.z); chef = null; cookBack = false; phase = null; open = want = 0; inside.visible = dish.visible = false; for (const p of all()) p.group.visible = false; for (const f of fog) f.s.visible = false; },
    step(dt) {
      if (!phase) return; t += dt; open += Math.max(-dt * 1.7, Math.min(dt * 2.2, want - open));
      if (chef) {
        const g = chef.group.position;
        if (phase === 'carry') { if (go(chef, 94, g.x > 94.4 ? -55 : -58, 2.3, dt) < 4.2) want = 1; Object.assign(focus, { x: g.x, y: 1.25, z: g.z }); if (g.z < -57.2 || t > 14) { phase = 'in'; t = 0; } }
        else if (phase === 'in') { if (t < 1.1) g.z = -58; else if (go(chef, 94, -55, 1.8, dt) < 0.1) { shut(false); phase = 'home'; t = 0; } Object.assign(focus, { x: 94, y: 1.25, z: -56 }); }
        else if (go(chef, back.x, back.z, 2.3, dt) < 0.08 || t > 14) { g.x = back.x; g.z = back.z; g.y = 0; for (const i of [0, 1]) rest(chef, i); chef = null; this.clear(); }
        return;
      }
      go(cook, ...(phase === 'leave' && t > 1 ? [cook.home.x, cook.home.z] : [92.7, -52.2]), 2, dt, crate);      // the cook gives them room
      if (phase === 'push') {
        knock -= dt; speed += ((knock < 0.12 ? 0.3 : 2.3) - speed) * Math.min(1, dt * 5); const [x, z] = path[0], dx = x - crate.x, dz = z - crate.z, d = Math.hypot(dx, dz), s = Math.min(d, speed * dt); if (d > 1e-3) { crate.x += dx / d * s; crate.z += dz / d * s; dir += turn(dir, Math.atan2(dx, dz)) * Math.min(1, dt * 6); }
        if (knock < 0) { knock = 1.5; bump(1.1); flinch(1); } if (d < 0.12) { path.shift(); if (!path.length) { phase = 'wait'; t = 0; } } if (crate.z < -52 && crate.x < 98.5) want = 1;
      } else if (phase === 'wait') { want = 1; dir += turn(dir, Math.PI) * Math.min(1, dt * 5); if (t > 0.9) { phase = 'rush'; t = 0; speed = 0; bump(1.6); flinch(1.2); lead.hop = 0.35; } }      // then it goes by itself, and takes one of them along
      else if (phase === 'rush') { speed = Math.min(7, speed + dt * 12); crate.x += (94 - crate.x) * Math.min(1, dt * 8); crate.z -= speed * dt; if (crate.z < -59.5) { phase = 'inside'; t = 0; W.crate.g.visible = false; } }
      if (this.busy) place();
      for (const [i, p] of all().entries()) {
        const g = p.group.position; if (!p.on) { if (phase === 'enter' && (p.late -= dt) > 0) continue; p.on = true; g.set(DOCK.x, 0, DOCK.z); p.group.rotation.y = p.yaw = 0; p.group.visible = true; }
        if (phase === 'leave') { if (t > i * 0.4 && p.group.visible && go(p, DOCK.x, g.z < -55.2 && Math.abs(g.x - DOCK.x) < 0.5 ? DOCK.z - 0.2 : -55.4, 2.4, dt, t < i * 0.4 + 0.3 ? DOOR : null) < 0.15 && g.z < -56.4) p.group.visible = false; continue; }
        if (p === lead) { if (phase === 'rush') { g.x = crate.x; g.z = crate.z + 0.95; p.group.rotation.y = p.yaw = Math.PI; } else if (phase === 'inside') { if (t < 1.3) g.z = -59; else go(p, 94, -54.9, 2.6, dt); } else { const q = slot(0, 0.95); go(p, q.x, q.z, phase === 'enter' ? 3.6 : 4.5, dt, crate); } continue; }
        const n = i - 1, q = ['wait', 'rush', 'inside'].includes(phase) ? { x: DOORWAY[n][0], z: DOORWAY[n][1] } : slot(...RING[n]); go(p, q.x, q.z, phase === 'enter' ? 3.6 : 3.4, dt, phase === 'rush' || phase === 'inside' ? DOOR : crate);
      }
      if (phase === 'enter') { const near = all().every((p, i) => { const q = i ? slot(...RING[i - 1]) : slot(0, 0.95); return p.on && Math.hypot(q.x - p.group.position.x, q.z - p.group.position.z) < (i && t > 3.4 ? 3.4 : 0.7); }); if (near || t > 7) { phase = 'ready'; t = 0; } }
      if (phase === 'inside' && t > 1.4 && lead.group.position.z > -55.1) { shut(true); flinch(1); phase = 'leave'; t = -2.6; }
      if (phase === 'leave' && t > 9 || phase === 'leave' && t > 0 && all().every(p => !p.group.visible)) { cook.group.position.set(cook.home.x, 0, cook.home.z); cookBack = false; this.clear(); return; }
      const early = phase === 'enter' && t < 2.2; Object.assign(focus, early ? { x: lead.on ? lead.group.position.x : DOCK.x, y: 1.25, z: lead.on ? lead.group.position.z : DOCK.z } : ['inside', 'leave'].includes(phase) ? { x: 94, y: 1.15, z: -56 } : { x: crate.x, y: 0.95, z: Math.max(-56, crate.z) });
      if (this.busy) nudge(crate.x, crate.z, 1.35); for (const p of all()) if (p.group.visible) nudge(p.group.position.x, p.group.position.z, 0.7);
    },
    // Poses and the door, after everything else has had its say
    draw(dt, clock) {
      if (!phase) return; inside.visible = open > 0.01;
      if (open > 0.01) { const a = open * 1.75, d = W.freezerDoor; d.position.set(DOOR.x - 0.75 + 0.75 * Math.cos(a), 1.1, DOOR.z + 0.75 * Math.sin(a)); d.rotation.set(0, -a, 0); }
      for (const f of fog) { f.t += dt; if (f.t > 2.4) { f.t = 0; f.x = Math.random() - 0.5; } const k = Math.max(0, f.t) / 2.4; f.s.visible = f.t > 0 && open > 0.2; f.s.position.set(DOOR.x + f.x * (1.1 + k), 0.2 + (1 - k) * 0.5 * Math.abs(f.x), -56.3 + k * 1.9); f.s.scale.setScalar(0.5 + k * 1.1); f.s.material.opacity = 0.3 * open * Math.sin(k * Math.PI); }
      if (chef) { const g = chef.group; g.rotation.y = chef.yaw; g.userData.waist.rotation.x = 0; const held = phase === 'carry'; for (const i of [0, 1]) held ? arm(chef, i, 1.15, i ? 0.09 : -0.09) : rest(chef, i); dish.visible = held; dish.position.set(g.position.x + Math.sin(g.rotation.y) * 0.56, g.position.y + 1.2, g.position.z + Math.cos(g.rotation.y) * 0.56); dish.rotation.y = g.rotation.y; return; }
      const push = this.busy && phase !== 'enter'; for (const i of [0, 1]) push ? arm(lead, i, 1.25, i ? 0.24 : -0.24) : rest(lead, i); lead.group.userData.waist.rotation.x = push ? 0.16 : 0;
      poles.forEach((p, n) => { const calm = phase === 'leave' && t > 0, s = Math.sin(clock * 2.3 + n * 2) * 0.04; arm(p, 0, 1.25, -0.02); arm(p, 1, 0.75, 0.02); p.pole.rotation.x = calm ? -0.9 : 0.02 + s + (p.hop > 0 ? 0.12 : 0); p.pole.rotation.y = s; p.group.userData.waist.rotation.x = calm ? 0 : 0.1; });
    },
  };
}
