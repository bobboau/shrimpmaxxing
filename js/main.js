import { drunkVision } from './drunk.js';
import * as THREE from '../vendor/three.webgpu.js';
import { Sim, TUNE, DRINKS, UPGRADES, TIER, SHRIMP, ROOMS } from './sim.js';
import { ROOF, DOCK } from './roof.js';
import { burn } from './fire.js';
import { spoiled } from './shapes.js';
import { buildWorld, textSign, makePerson, mopModel, SIGNS, ROOM, MIRROR, SIDE, HIP } from './world.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { splotchGeometry, messyPlateGeometry } from './shapes.js';
import * as T from './talk.js';
import { REMARKS } from './talk.js';
import { buildEnding } from './ending.js';
import { buildFolk } from './folk.js';
import { buildBench } from './bench.js';
import { SUITE } from './suite.js';
import { dressThief, buildCrack } from './thief.js';
import { buildCrew } from './crew.js';
import { buildBoss } from './boss.js';
import { TOUCH, TURN, touchControls } from './touch.js';

const TEST = new URLSearchParams(location.search).has('test');
const rnd = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.floor(Math.random() * a.length)];
const canvas = document.getElementById('view');
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0b16); scene.fog = new THREE.Fog(0x0a0b16, 22, 60);
const camera = new THREE.PerspectiveCamera(72, 1, 0.03, 120); camera.rotation.order = 'YXZ'; scene.add(camera);
const W = buildWorld(scene);
let vision = null; const CALM = matchMedia('(prefers-reduced-motion: reduce)');
let renderer, sim, mode = 'title', clock = 0, floorMess = [], usedPots = {}, lastSave = 0, talk = null, chat = null, mirrorDone = null, npcMess = 0, flash = 0;
const me = { x: 0, z: 3.2, yaw: 0, pitch: 0, bob: 0, h: 1.64 };
const keys = {}, mouse = { eat: false, sip: false };
let watch = { count: 0, hr: 0 };

// ---------- People ----------
const LOOKS = [
  { suit: 0x2b3048, style: 'short' }, { suit: 0x6b2339, skin: 0x8d5b3d, hair: 0x15100c, style: 'long' }, { suit: 0x2f4a3d, skin: 0xe8bd98, hair: 0x7a4a20, style: 'bob' },
  { suit: 0x1f2226, skin: 0x5f3b26, hair: 0x0c0a09 }, { suit: 0x4a3a66, skin: 0xd9a882, hair: 0xb08b4f, style: 'long' }, { suit: 0x35465c, skin: 0xc68a5e, hair: 0x222222, style: 'bob' },
  { suit: 0x54413a, skin: 0xf0cdb0, hair: 0x999999 }, { suit: 0x23304f, skin: 0xa8714b, hair: 0x1a1a1a },
  { suit: 0x5a5230, skin: 0x6e4630, hair: 0x120d0a, style: 'bob' }, { suit: 0x3d3d46, skin: 0xeac3a2, hair: 0xa8502a, style: 'long' }, { suit: 0x27504f, skin: 0xb57d55, hair: 0x2a1a10 }, { suit: 0x702f2f, skin: 0xf0d0b5, hair: 0x3a3a3a, style: 'bob' },
];
const people = LOOKS.map((l, i) => addPerson(l, rnd(-9, 10), rnd(-24, -5), i === 7 ? 'guest' : 'guest'));
const hr = addPerson({ suit: 0x111111, skin: 0xe0b594, hair: 0x5a2c18, style: 'bob', badge: true }, 6, -17, 'hr'); people.push(hr);
const boat = addPerson({ suit: 0x1d4e7a, skin: 0xe3b48f, hair: 0xd8c9a0 }, 3.2, -7.6, 'boat'); people.push(boat);
const bartender = addPerson({ suit: 0x17110c, skin: 0xb98360, hair: 0x2c2c2c }, -12.5, -12, 'staff'); bartender.group.rotation.y = Math.PI / 2;
const busboy = addPerson({ suit: 0xd8d8d8, skin: 0x9c6844, hair: 0x17120f }, -8.5, -8.2, 'staff'); busboy.group.rotation.y = -Math.PI / 2;
function addPerson(look, x, z, kind) {
  const group = makePerson(look); group.position.set(x, 0, z); group.rotation.order = 'YXZ'; scene.add(group);
  const eye = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), new THREE.MeshBasicMaterial({ color: 0xff4d4d, depthTest: false })); eye.rotation.x = Math.PI; eye.position.y = 2.05; eye.visible = false; group.add(eye);
  return { group, kind, eye, yaw: rnd(0, 6.28), goal: null, wait: rnd(0, 6), phase: rnd(0, 6) };
}
// The caterer waits behind the STAFF ONLY door and carries out full platters
const DOOR = { x: 13.3, z: -12 }, caterer = addPerson({ suit: 0xf2f2f2, skin: 0xd9a882, hair: 0xffffff }, 40, -12, 'staff');
const tray = new THREE.Group(); { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 28), new THREE.MeshStandardMaterial({ color: 0xc9ccd4, metalness: 0.8, roughness: 0.3 })); tray.add(t); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(W.shrimpGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.5 })); const r = 0.34 * Math.sqrt(i / 26); m.position.set(Math.cos(i * 2.4) * r, 0.05 + 0.1 * (1 - r * 2.6), Math.sin(i * 2.4) * r); m.rotation.set(-1.5, 0, i); m.scale.setScalar(1.5); tray.add(m); } }
tray.position.set(0, 1.18, 0.5); caterer.group.add(tray);
const server = addPerson({ suit: 0x5b1d2a, skin: 0xc98f66, hair: 0x4a2c18, style: 'bob' }, -10.3, -16.6, 'staff'); server.yaw = server.group.rotation.y = 1.2;
const cleaners = [addPerson({ suit: 0xb9c2c9, skin: 0xe3b48f, hair: 0x6a4326, style: 'bob' }, 5, -6.5, 'staff'), addPerson({ suit: 0xb9c2c9, skin: 0x7a4c30, hair: 0x18120e }, -4, -24.5, 'staff')];
const ceo = addPerson({ suit: 0x0d1220, skin: 0xe8c0a0, hair: 0xd9d9d9 }, 13, -25.2, 'staff'); ceo.yaw = ceo.group.rotation.y = -1.2; ceo.group.position.y = 0.36;
const STAFF = [ceo, bartender, busboy, caterer, server, ...cleaners];
// Sweat, for later
for (const p of [busboy, caterer, ...cleaners]) { p.skin = p.group.userData.flesh.color.clone(); p.sweat = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9fdcff })); d.scale.y = 1.7; d.visible = false; p.group.userData.head.add(d); return d; }); } for (const p of STAFF) p.home = { x: p.group.position.x, y: p.group.position.y, z: p.group.position.z, yaw: p.group.rotation.y };
// People who live in the other rooms and stay there
const driver = addPerson({ suit: 0x3f5a3a, legs: 0x2a2c33, skin: 0xb98260, hair: 0x2a2a2a, style: 'short' }, DOCK.crate.x + 2, DOCK.crate.z + 0.2, 'staff');
const chef = addPerson({ suit: 0x8c0410, legs: 0x1f2026, skin: 0xd9a882, hair: 0x4a3a32, toque: true }, 104.2, -52.6, 'staff');
const locals = [chef, addPerson({ suit: 0xe6e6e6, skin: 0x8d5b3d, hair: 0xffffff }, 93.6, -53.2, 'staff'), addPerson({ suit: 0xe6e6e6, skin: 0xf0cdb0, hair: 0xffffff }, 97.5, -47, 'staff'),
  addPerson({ suit: 0x39424f, skin: 0xc68a5e, hair: 0x2a2a2a }, -105.6, -13.4, 'guest'), addPerson({ suit: 0x5b4436, skin: 0xf0cdb0, hair: 0x8a5a2a, style: 'long' }, -96, -6.4, 'guest'),
  addPerson({ suit: 0x14141c, skin: 0xe8bd98, hair: 0xbfbfbf }, 95.2, -13.6, 'guest'), addPerson({ suit: 0x3a1030, skin: 0x8d5b3d, hair: 0x1a1210, style: 'bob' }, 101.2, -6.6, 'guest'), addPerson({ suit: 0x7a1c2c, skin: 0xd9a882, hair: 0x111111 }, 104.6, -13.8, 'guest'), driver];
// The board. They sit, and they look at you.
const BOARD = [[0x1a1d2a, 0xe8bd98, 0xd8d8d8, 'short'], [0x2b2320, 0x8d5b3d, 0x2a2a2a, 'bob'], [0x22303a, 0xf0cdb0, 0x9a9a9a, 'short'], [0x301c2c, 0xc68a5e, 0xbfbfbf, 'long']].map(([suit, skin, hair, style], i) => addPerson({ suit, skin, hair, style }, SUITE.seats[[0, 1, 2, 3][i]], SUITE.table - 0.95, 'board')); locals.push(...BOARD);
for (const p of locals) { p.local = true; p.home = { x: p.group.position.x, z: p.group.position.z }; } [null, null, null, ...T.SMOKERS, ...T.VIPS, T.ATTENDANT, null, T.BOARD[1], T.BOARD[0]].forEach((t, i) => { if (t) locals[i].talks = t; });
const bench = buildBench(W, scene), benchNow = () => (room() === 'kitchen' && sim.s.qdone.quick && sim.s.quest?.id === 'tails') ? 'pot' : (room() === 'kitchen' && sim.s.qdone.quick && sim.s.bench?.at(-1)) || null;
const solidPeople = [...people, ...STAFF, ...locals];
function hangAround(dt) {
  for (const p of locals) {
    if (p === intro?.p || homing.has(p) && p !== chat?.p) continue; const g = p.group; p.phase += dt; if (p.kind === 'board') { faceMe(p); g.rotation.y = p.yaw; g.position.y = -0.4; continue; } if (chat?.p === p) faceMe(p); else if (p === chef && benchNow()) p.yaw = 0; else if (near(g.position, 2.6) && p.kind === 'staff') faceMe(p); else if ((p.wait -= dt) < 0) { p.wait = rnd(3, 9); p.yaw = rnd(0, 6.28); }
    g.rotation.y += Math.atan2(Math.sin(p.yaw - g.rotation.y), Math.cos(p.yaw - g.rotation.y)) * Math.min(1, dt * 5); g.position.y = Math.abs(Math.sin(clock * 6.18 + p.phase)) * 0.015;
  }
}
// ---------- Live shrimp that got out ----------
// Which model a shrimp gets: peeling it or letting it burn out changes that
const modelOf = h => { const g = W.kinds[!h?.type || h.type === 'peel' && !h.shell ? 'cocktail' : h.type] || W.shrimpGeo; return h?.bad ? spoiled(g) : g; };      // a bad one is its own model, wherever it is
const loose = Array.from({ length: TUNE.loose }, (_, i) => { const m = new THREE.Mesh(W.kinds.live, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.3, emissive: 0x10202c })); m.scale.setScalar(3.4); m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return { m, x: 96 + i * 1.6, z: -47 - i, yaw: i, gone: 0, hop: i }; });
function runLoose(dt) {
  if (room() !== 'kitchen') return; const R = W.rooms.kitchen;
  for (const l of loose) {
    l.m.visible = l.gone <= 0; if (l.gone > 0) { if ((l.gone -= dt) <= 0) { l.x = R.cx - 3.4 + rnd(-1.5, 1.5); l.z = R.cz + 0.5; } continue; }
    const dx = l.x - me.x, dz = l.z - me.z, d = Math.hypot(dx, dz), scared = d < 2.4; l.hop += dt * (scared ? 16 : 5);
    if (scared) l.yaw = Math.atan2(dx, dz) + Math.sin(l.hop * 0.6) * 0.8; else if (Math.random() < dt * 0.7) l.yaw = rnd(0, 6.28);
    const v = scared ? TUNE.looseSpeed * (0.55 + 0.45 * Math.sin(l.hop * 0.35) ** 2) : 0.5, q = { x: l.x + Math.sin(l.yaw) * v * dt, z: l.z + Math.cos(l.yaw) * v * dt }; resolve(q, 0.15); l.x = q.x; l.z = q.z;
    l.m.position.set(l.x, 0.16 + Math.abs(Math.sin(l.hop)) * 0.12, l.z); l.m.rotation.set(0, l.yaw - Math.PI / 2, 0.8);      // head first
  }
}

// ---------- Things in your hands ----------
const hold = new THREE.Group(); camera.add(hold);
const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
const handLight = new THREE.PointLight(0xffe8d0, 0.5, 1.6, 1.5); handLight.position.set(0, 0.15, -0.15); camera.add(handLight);
const arm = side => { const g = new THREE.Group(); const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.074, 1.25, 14), std(0x3b3f4a)); sl.rotation.x = -1.2; sl.position.set(0, -0.232, 0.613); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 14), std(0xf6f6f6)); cuff.rotation.x = -1.2; cuff.position.set(0, -0.005, 0.03); const palm = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.024, 0.07), std(0xc9c9c4)); palm.position.z = -0.02; g.add(sl, cuff, palm); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.045, 3, 8), std(0xc9c9c4)); f.rotation.x = 1.35; f.position.set(-0.024 + i * 0.016, -0.002, -0.075); g.add(f); } const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.035, 3, 8), std(0xc9c9c4)); th.rotation.set(1.2, 0, side * 0.8); th.position.set(-side * 0.04, 0.012, -0.03); g.add(th); g.position.set(side * 0.26, -0.24, -0.5); hold.add(g); return g; };
const leftArm = arm(-1), rightArm = arm(1);       // neutral gloves and sleeves until the mirror
// The plate exists twice: in your hand, and on the table in front of your chair.
function makePlate(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const shrimp = [];
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.016, 32), std(0xffffff, { roughness: 0.25 })));
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(W.shrimpGeo, std(0xffffff, { vertexColors: true })); m.position.set(Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), 0.021 + (i > 5 ? 0.02 : 0), Math.sin(i * 2.4) * 0.028 * Math.sqrt(i)); m.rotation.set(-1.5, 0, i * 1.7); m.scale.setScalar(0.95); g.add(m); shrimp.push(m); }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.03, 16), std(0xffffff)); cup.position.set(0.095, 0.02, -0.05); g.add(cup);
  const dip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.004, 16), std(0xffffff)); dip.position.set(0.095, 0.035, -0.05); g.add(dip);
  const fork = makeFork(); fork.position.set(-0.07, 0.02, 0.02); fork.rotation.y = 0.5; g.add(fork);
  const trash = []; for (let i = 0; i < 10; i++) { const nap = i % 3 === 0, t = new THREE.Mesh(nap ? new THREE.IcosahedronGeometry(0.021, 0) : new THREE.ConeGeometry(0.008, 0.032, 5), std(nap ? 0xf2efe6 : 0xe8552d)), a = i * 2.4; t.position.set(Math.cos(a) * 0.085, 0.024 + (i > 6 ? 0.012 : 0), Math.sin(a) * 0.085); t.rotation.set(nap ? i : 1.5, i * 1.3, i * 0.7); t.visible = false; g.add(t); trash.push(t); }      // what your pockets can't hold
  return { g, shrimp, cup, dip, fork, trash };
}
function makeFork() { const g = new THREE.Group(), m = std(0xdfe2e8, { metalness: 0.8, roughness: 0.25 }), b = (w, d, x, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.005, d), m); o.position.set(x, 0, z); g.add(o); }; b(0.009, 0.13, 0, 0.06); b(0.026, 0.02, 0, -0.012); for (const x of [-0.011, -0.0037, 0.0037, 0.011]) b(0.0035, 0.045, x, -0.04); return g; }
const ladle = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), std(0xdfe2e8, { metalness: 0.8, side: THREE.DoubleSide })), h = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.005, 0.17), std(0xdfe2e8, { metalness: 0.8 })), f = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.004, 14), std(0xffffff)); b.position.z = -0.2; h.position.z = -0.1; f.position.z = -0.2; ladle.add(b, h, f); ladle.userData.fill = f; ladle.position.y = 0.04; ladle.visible = false; rightArm.add(ladle); }
const pocketCup = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.036, 16), std(0xffffff)), f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 16), std(0xffffff)); f.position.y = 0.018; pocketCup.add(c, f); pocketCup.userData.fill = f; pocketCup.position.set(0.04, 0.05, -0.04); pocketCup.scale.setScalar(1.35); leftArm.add(pocketCup); }
const SAUCE_COLOR = { cocktail: 0x9c1b10, lemon: 0xf2d64b, horseradish: 0xefe9d6 }, DIPPED = { cocktail: 0xd86a52, lemon: 0xfff3a6, horseradish: 0xf3efe0 };

// ---------- Reaching ----------
// An arm visits a list of stops: {at: 0..1, w: world point or l: camera-space point, tip: what is at the hand's end, do: what happens there}.
// The rules change instantly; `view` is what your hands show, and catches up when the hand arrives.
const reachL = { arm: leftArm, path: null }, reachR = { arm: rightArm, path: null }, view = { plate: false, tongs: null, n: 0, cup: null, glass: false };
const TIP = { hand: new THREE.Vector3(0, 0.05, -0.09), tongs: new THREE.Vector3(0, 0.03, -0.22), fork: new THREE.Vector3(0, 0.04, -0.2), ladle: new THREE.Vector3(0, 0.03, -0.2), plate: new THREE.Vector3(0.03, 0.03, -0.1) };
const MOUTH = new THREE.Vector3(0.01, -0.12, -0.24), P1 = new THREE.Vector3(), P2 = new THREE.Vector3();
function reach(r, dur, stops, extra = {}) {
  if (r.path) for (const s of r.path.stops) if (!s.done) { s.done = true; s.do?.(r.path); }       // interrupted: finish what it was doing
  r.path = { t: 0, dur, stops, from: r.arm.position.clone(), show: 0, ...extra }; return r.path;
}
const TV = new THREE.Vector3(), swing = (r, p) => { const sx = r === reachR ? 0.42 : -0.42, out = p.z < -0.45 ? Math.min(1, (-p.z - 0.45) / 0.3) : 0; return Math.atan2(sx - p.x, 0.1 - p.z) * out; };
function moveArm(r, base, dt) {
  r.arm.rotation.y = 0;
  const p = r.path; if (!p) { r.arm.position.copy(base); return; } p.t += dt / p.dur;
  const spot = (s, out) => { if (s.l) out.copy(s.l); else { const w = s.w(); camera.worldToLocal(out.set(w.x, w.y, w.z)); if (out.length() > 1.45) out.setLength(1.45); } return out.sub(TV.copy(TIP[s.tip || 'hand']).applyAxisAngle(UP, swing(r, out))); };
  let a = 0, i = 0; while (i < p.stops.length && p.t >= p.stops[i].at) { const s = p.stops[i]; if (!s.done) { s.done = true; s.do?.(p); } a = s.at; i++; }
  if (p.t >= 1) { r.path = null; r.arm.position.copy(base); return; }
  const from = i ? spot(p.stops[i - 1], P1) : P1.copy(p.from), b = i < p.stops.length ? p.stops[i].at : 1, to = i < p.stops.length ? spot(p.stops[i], P2) : P2.copy(base);
  const k = (p.t - a) / (b - a); r.arm.position.lerpVectors(from, to, k * k * (3 - 2 * k)); r.arm.position.y += Math.sin(k * Math.PI) * 0.03; r.arm.rotation.y = swing(r, r.arm.position);
}
const worldOf = o => o.getWorldPosition(new THREE.Vector3());
const activePlate = () => sim.s.seat ? tablePlate : handPlate, cupSpot = () => worldOf(activePlate().g.visible ? activePlate().cup : pocketCup), plateSpot = () => worldOf(activePlate().g);
const ANIM = {
  plate: at => reach(reachL, 0.55, [{ at: 0.5, w: () => at, tip: 'plate', do: () => view.plate = sim.s.havePlate }]),
  tongs: at => reach(reachR, 0.5, [{ at: 0.5, w: () => at, do: () => view.tongs = sim.s.tongs }]),
  serve(pile) { const tip = sim.s.tongs !== null ? 'tongs' : 'hand'; reach(reachR, 0.46, [{ at: 0.36, w: () => pile, tip, do: p => p.show = 1 }, { at: 0.72, w: plateSpot, tip, do: p => { p.show = 0; view.n = sim.s.plate.length; } }], (({ type, shell, lit, bad } = {}) => ({ type, shell, lit, bad }))(sim.s.plate.at(-1))); },
  sauce(at, kind) { ladle.userData.fill.material.color.set(SAUCE_COLOR[kind]); reach(reachR, 1, [{ at: 0.35, w: () => at, tip: 'ladle', do: p => p.full = true }, { at: 0.7, w: cupSpot, tip: 'ladle', do: p => { p.full = false; view.cup = sim.s.cup; } }], { ladle: true }); },
  glass: at => reach(reachL, 0.55, [{ at: 0.5, w: () => at, do: () => view.glass = true }]),
  mop: () => reach(reachR, TUNE.scrubTime * 1.02, [{ at: 0.3, l: new THREE.Vector3(0.02, -0.2, -0.62) }, { at: 0.72, l: new THREE.Vector3(0.4, -0.2, -0.56) }], { mop: true }),
  mess: at => reach(reachR, 0.26, [{ at: 0.5, w: () => at }]),
  eat(d, pile) {
    if (d.type === 'skewer' && kebab) { kebab.ate = true; return reach(reachR, 0.34, [{ at: 0.5, l: new THREE.Vector3(0.4, -0.3, -0.36), do: p => p.show = null }], { show: 0 }); }      // already chewed: just get rid of the stick
    const tip = fork.visible ? 'fork' : 'hand', dur = Math.min(1.05, 0.96 / d.rate), next = pile || (d.src === 'plate' ? plateSpot : null), dip = d.dip && (view.cup || pocketCup.visible || sim.has('m_sauce'));
    const stops = []; if (dip) stops.push({ at: 0.3, w: cupSpot, tip, do: p => p.sauce = d.dip });
    stops.push({ at: dip ? 0.62 : 0.4, l: MOUTH, tip, do: p => { p.show = 0; audio.chomp(); } }); if (next) stops.push({ at: 0.84, w: next, tip, do: p => p.show = null });
    reach(reachR, dur, stops, { show: d.n, bad: d.bad, type: d.type, shell: d.shell, lit: d.lit });
  },
};
const handPlate = makePlate(leftArm, 0.03, 0.026, -0.08), tablePlate = makePlate(scene, 0, 0.79, 0); tablePlate.g.scale.setScalar(1.25);
const pile = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.014, 28), std(0xf4f1e8, { roughness: 0.3 })), rim = new THREE.Mesh(new THREE.TorusGeometry(0.127, 0.004, 6, 28).rotateX(Math.PI / 2), std(0x2f4f9c)); rim.position.y = 0.006; g.add(p, rim); g.position.x = (i % 3 - 1) * 0.004; g.position.z = (i % 2) * 0.005; g.visible = false; handPlate.g.add(g); return g; });      // dirty plates under the top one
const fork = makeFork(); fork.position.set(0, 0.03, -0.13); fork.rotation.x = 0.2; rightArm.add(fork);
const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.1, 16), std(0xe8a020, { transparent: true, opacity: 0.85, roughness: 0.1 })); glass.position.set(-0.1, 0.1, -0.05); leftArm.add(glass); const glassFire = new THREE.Group(); glassFire.position.y = 0.03; glass.add(glassFire);
const tongs = new THREE.Group(); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.006, 0.22), std(0xd5d8de, { metalness: 0.9, roughness: 0.2 })); t.position.set(s * 0.014, 0.03, -0.12); t.rotation.y = s * 0.09; tongs.add(t); } rightArm.add(tongs);
const myBag = new THREE.Group(); { const black = std(0x2a2e35, { roughness: 0.28, side: THREE.DoubleSide }), b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 2), black), neck = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 9, 1, true), black); { const p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.07 * Math.sin(p.getX(i) * 60) * Math.cos(p.getY(i) * 50 + p.getZ(i) * 40); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.95, p.getZ(i) * k); } b.geometry.computeVertexNormals(); } b.position.y = -0.17; neck.position.y = -0.03; myBag.add(b, neck); } myBag.position.set(-0.1, 0.07, -0.27); myBag.visible = false; leftArm.add(myBag);
const myMop = mopModel(); myMop.visible = false; scene.add(myMop);
const inHand = [0, 1].map(i => { const m = new THREE.Mesh(W.shrimpGeo, std(0xffffff, { vertexColors: true, emissive: 0x000000 })); m.position.set(i * 0.06 - 0.01, 0.07, -0.2); m.rotation.set(-0.4, 0.4, 0.6); m.scale.setScalar(1.5); rightArm.add(m); return m; });

// ---------- Eating a skewer ----------
// Up to your mouth sideways, then the stick comes out through your teeth and everything on it stays behind, one piece at a time.
const kebabs = [0, 1].map(() => {
  const g = new THREE.Group(), add = (geo, color, y, at, o = {}) => { const m = new THREE.Mesh(geo, std(color, o)); m.position.y = y; m.userData = { at, base: new THREE.Color(color) }; g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.0026, 0.0026, 0.347, 6), 0xd9b27a, -0.0265, null); add(new THREE.ConeGeometry(0.0026, 0.02, 5), 0xd9b27a, 0.157, null);
  const bits = [add(new THREE.SphereGeometry(0.013, 12, 8), 0xc7301f, -0.108, 0.1), ...[-0.07, 0, 0.07].map((y, i) => { const m = add(W.kinds.grilled, 0xffffff, y, 0, { vertexColors: true }); m.rotation.y = i * 0.5; m.scale.setScalar(0.95); return m; }), add(new THREE.SphereGeometry(0.014, 12, 8), 0xf2d64b, 0.125, 0)];
  g.visible = false; camera.add(g); return { g, bits };
});
const KEBAB = { size: 1.125, mouth: new THREE.Vector3(0, -0.15, -0.31), way: new THREE.Vector3(-0.98, 0.03, -0.06).normalize(), grip: -0.19, start: -0.13, lift: 0.22 };
KEBAB.turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), KEBAB.way);
let kebab = null, munch = 0;      // where it started from, and what is already gone
function pullSkewer(dt) {
  const s = sim.s, on = s.pull !== null && s.hand.length > 0; munch = Math.max(0, munch - dt * 7);
  if (!on) { if (kebab) { kebab.out += dt; if (!kebab.ate || kebab.out > 0.16) { kebab = null; for (const k of kebabs) k.g.visible = false; return; } } else return; }
  if (on && (!kebab || kebab.ate)) {
    if (reachR.path) { for (const t of reachR.path.stops) if (!t.done) { t.done = true; t.do?.(reachR.path); } reachR.path = null; }
    rightArm.updateMatrix(); kebab = { arm: rightArm.position.clone(), out: 0, gone: 0, ate: false, from: inHand.map(m => { m.updateMatrix(); const p = new THREE.Vector3(), q = new THREE.Quaternion(); M4.multiplyMatrices(rightArm.matrix, m.matrix).decompose(p, q, S); return { p, q }; }) };
  }
  // First the lift, then a steady pull. `slid` is how much of the stick has come out.
  const p = on ? s.pull : 1, up = THREE.MathUtils.smoothstep(p, 0, KEBAB.lift), k = Math.max(0, (p - KEBAB.lift) / (1 - KEBAB.lift)), long = (0.15 - KEBAB.start) * KEBAB.size, slid = long * k + kebab.out * 1.4, at = KEBAB.start + slid / KEBAB.size;
  kebabs.forEach((b, i) => {
    b.g.visible = on ? i < s.hand.length : b.g.visible; if (!b.g.visible) return; const h = s.hand[i], f = kebab.from[i];
    P1.copy(KEBAB.mouth).addScaledVector(KEBAB.way, -at * KEBAB.size); P1.y += i * 0.03 + munch * 0.004; P1.z -= i * 0.02; b.g.position.lerpVectors(f.p, P1, up); b.g.quaternion.slerpQuaternions(f.q, KEBAB.turn, up); b.g.scale.setScalar(KEBAB.size);
    b.bits.forEach((m, j) => { const left = up < 1 ? 1 : THREE.MathUtils.clamp((m.position.y - at) / 0.018 + 0.6, 0, 1); m.visible = left > 0; m.scale.setScalar((j % 4 ? 0.95 : 1) * Math.sqrt(left)); if (h) { m.material.color.copy(m.userData.base); if (j % 4) m.material.color.multiply(P_C.copy(inHand[i].material.color)); } });
  });
  const gone = kebabs[0].bits.filter(m => !m.visible).length; if (gone > kebab.gone) { kebab.gone = gone; munch = 1; audio.chomp(); }
  // Your hand has hold of the end of it
  P2.copy(KEBAB.mouth).addScaledVector(KEBAB.way, (KEBAB.grip - 0.005 - at) * KEBAB.size); const yaw = 0.75 * up, c = Math.cos(yaw), n = Math.sin(yaw); P2.x -= -0.085 * n; P2.z -= -0.085 * c; P2.y -= 0.012;
  rightArm.rotation.y = yaw; rightArm.position.lerpVectors(kebab.arm, P2, up);
}
const P_C = new THREE.Color(), BAD_C = new THREE.Color();
// A bad shrimp looks the same on the platter, on your plate and in your hand. Sniff Test makes it greener, then makes it glow.
const badColor = () => sim?.has('sniff2') ? 0xc8ffb0 : sim?.has('sniff1') ? 0xb8e09a : 0xffffff, badGlow = () => sim?.has('sniff2') ? 0x1f8a22 : 0x000000;      // the model is already bad: Sniff Test only makes it greener

// ---------- Mess ----------
const MAXMESS = 500, pileOf = (geo, color) => { const m = new THREE.InstancedMesh(geo, std(color), MAXMESS); m.frustumCulled = false; scene.add(m); return m; };
const litter = { tail: pileOf(new THREE.ConeGeometry(0.026, 0.07, 5).rotateX(Math.PI / 2), 0xe8582c), napkin: pileOf(new THREE.BoxGeometry(0.12, 0.012, 0.1), 0xf4f4f4), puke: pileOf(splotchGeometry(), 0xffffff) };
Object.assign(litter.puke.material, { vertexColors: true, roughness: 0.25, side: THREE.DoubleSide });
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function drop(x, z, kind = 'tail') { if (floorMess.length >= MAXMESS) floorMess.shift(); floorMess.push({ x, z, r: Math.random() * 6.28, kind }); messDirty = true; }
let messDirty = true;
function drawMess() {
  if (!messDirty) return; messDirty = false; const n = { tail: 0, napkin: 0, plate: 0, puke: 0 };
  for (const m of floorMess) {
    if (m.kind === 'plate') { if (n.plate < 60) dirtyPlates.setMatrixAt(n.plate++, M4.makeRotationY(m.r).setPosition(m.x, m.y, m.z)); }
    else if (m.kind === 'puke') { const k = 0.35 + 0.75 * (m.n ?? TUNE.worth.puke) / TUNE.worth.puke; litter.puke.setMatrixAt(n.puke++, M4.compose(V.set(m.x, 0.006 + n.puke * 0.0004, m.z), Q.setFromAxisAngle(UP, m.r), S.set(k, 1, k))); }
    else litter[m.kind].setMatrixAt(n[m.kind]++, M4.compose(V.set(m.x, 0.02, m.z), Q.setFromAxisAngle(UP, m.r), S.set(1, 1, 1)));
  }
  for (const [k, mesh] of [['tail', litter.tail], ['napkin', litter.napkin], ['puke', litter.puke], ['plate', dirtyPlates]]) { if (!n[k]) mesh.setMatrixAt(n[k]++, M4.makeScale(0, 0, 0)); mesh.count = n[k]; mesh.instanceMatrix.needsUpdate = true; }
}
const dirtyPlates = new THREE.InstancedMesh(messyPlateGeometry(), std(0xffffff, { vertexColors: true }), 60); dirtyPlates.frustumCulled = false; scene.add(dirtyPlates);
// ---------- Throwing things away ----------
// Whatever you throw flies in an arc and only becomes mess, or goes in the bin, when it lands.
const THROWN = { shrimp: [6, () => W.shrimpGeo, 0xffffff, 1.5], tail: [18, () => new THREE.ConeGeometry(0.012, 0.045, 5), 0xe8552d, 1], napkin: [12, () => new THREE.IcosahedronGeometry(0.032, 0), 0xf2efe6, 1], plate: [10, () => messyPlateGeometry(), 0xffffff, 1] };
const airPool = Object.fromEntries(Object.entries(THROWN).map(([k, [n, geo, color, scale]]) => { const g = geo(); return [k, Array.from({ length: n }, () => { const m = new THREE.Mesh(g, std(color, { vertexColors: !!g.attributes.color })); m.visible = false; m.scale.setScalar(scale); scene.add(m); return m; })]; }));
let airborne = [];
function launch(kind, from, to, o = {}) {
  const m = airPool[kind].find(m => !airborne.some(a => a.m === m)); if (!m) return o.land?.(to);      /* out of things to throw: it lands at once */ const long = Math.max(0, Math.hypot(to.x - from.x, to.z - from.z) - 2.6);      // the long shots hang in the air
  if (o.geo) m.geometry = o.geo; if (o.color !== undefined) m.material.color.set(o.color); airborne.push({ m, from: { ...xyz(from) }, to: { ...xyz(to) }, t: -(o.wait || 0), dur: (o.dur || 0.5) * (1 + long * 0.14), up: (o.up ?? 0.35) + long * 0.16, land: o.land, flat: kind === 'plate', bounce: o.bounce, spin: kind === 'plate' ? 16 : rnd(8, 15) * (Math.random() < 0.5 ? -1 : 1) });
}
const xyz = p => ({ x: p.x, y: p.y, z: p.z });
function fly(dt) {
  if (!airborne.length) return; const done = [];
  for (const a of airborne) {
    a.t += dt; a.m.visible = a.t >= 0; if (a.t < 0) continue; const k = Math.min(1, a.t / a.dur), p = a.m.position;
    p.set(a.from.x + (a.to.x - a.from.x) * k, a.from.y + (a.to.y - a.from.y) * k + Math.sin(k * Math.PI) * a.up, a.from.z + (a.to.z - a.from.z) * k);
    a.flat ? a.m.rotation.set(0.35 * Math.sin(k * Math.PI), a.t * a.spin, 0) : a.m.rotation.set(a.t * a.spin, a.t * 6, a.t * a.spin * 0.6);
    if (k < 1) continue;
    if (a.bounce) { audio.noise(0.05, 650, 0.28); const q = { x: a.to.x + (a.to.x - a.from.x) * 0.12, y: a.to.y, z: a.to.z + (a.to.z - a.from.z) * 0.12 }; resolve(q, 0.2); a.from = a.to; a.to = q; a.t = 0; a.dur = 0.2; a.up = 0.09; a.bounce = false; } else done.push(a);
  }
  if (done.length) { airborne = airborne.filter(a => !done.includes(a)); for (const a of done) { a.m.visible = false; a.land?.(a.to); } }
}
// A platter's pile. Each shrimp has its place: whoever eats takes a good one from the top, or the top bad one when it was a bad one they got,
// and a shrimp that goes bad turns where it lies. So the bad ones show the odds, and stay put.
function drawPile(p) {
  const b = p.badPile, all = p.full, n = Math.max(1, Math.ceil(all * p.left / (p.room === 'exec' && sim ? sim.stock(p.type, 'exec') / sim.suiteGrow * TUNE.suite.most : full(p))))      /* the board's piles look as big as they are */, nb = sim && p.left > 0 && p.bad > 0 ? Math.min(n, b.instanceMatrix.count, Math.max(1, Math.round(n * sim.oddsBad(p)))) : 0;
  b.visible = p.pile.visible; b.material.color.set(badColor()); b.material.emissive.set(badGlow());
  let gone = p.gone, sl = p.badSlots, ch = !gone || p.badKey === null; p.badKey = 0;
  if (!gone || all - gone.size < n) { gone = p.gone = new Set(); sl = p.badSlots = []; ch = true; }      // filled up again: every one back where it was
  while (sl.length > nb && all - gone.size > n) { const i = Math.max(...sl); sl.splice(sl.indexOf(i), 1); gone.add(i); ch = true; }      // a bad one was eaten
  while (sl.length > nb) { sl.splice(sl.indexOf(Math.max(...sl)), 1); ch = true; }
  for (let i = all - 1; i >= 0 && all - gone.size > n; i--) if (!gone.has(i) && !sl.includes(i)) { gone.add(i); ch = true; }      // good ones eaten, from the top
  for (let i = all - 1; i >= 0 && all - gone.size > n; i--) if (!gone.has(i)) { gone.add(i); sl.includes(i) && sl.splice(sl.indexOf(i), 1); ch = true; }
  if (sl.length < nb) { const top = []; for (let i = all - 1; i >= 0 && top.length < 60; i--) if (!gone.has(i)) top.push(i); for (let k = 0; sl.length < nb && k < 60; k++) { const i = top[Math.floor(Math.random() * top.length)]; if (i !== undefined && !sl.includes(i)) { sl.push(i); ch = true; } } }
  if (!ch) return; p.pile.count = all; const A = p.pile.instanceMatrix.array, B = p.pile.base; A.set(B); for (const i of gone) A.fill(0, i * 16, i * 16 + 16);
  sl.forEach((i, j) => { b.instanceMatrix.array.set(B.subarray(i * 16, i * 16 + 16), j * 16); A.fill(0, i * 16, i * 16 + 16); }); b.count = sl.length; b.instanceMatrix.needsUpdate = p.pile.instanceMatrix.needsUpdate = true;
}
// A shrimp you don't want: over to your right, so you can watch it go
function throwShrimp(items, auto) {
  const go = () => items.forEach((h, i) => {
    const from = reachR.path?.vac || !rightArm.visible ? { x: me.x, y: me.h - 0.3, z: me.z } : worldOf(inHand[i % 2]), a = me.yaw - rnd(0.45, 0.75), clear = [2.1, 1.6, 1.1, 0.7].find(d => !blocked(me.x, me.z, me.x - Math.sin(a) * d, me.z - Math.cos(a) * d)) || 0.6, to = { x: me.x - Math.sin(a) * clear, y: 0.04, z: me.z - Math.cos(a) * clear }; resolve(to, 0.22);
    launch('shrimp', from, to, { dur: 0.55, up: 0.45, wait: i * 0.06, bounce: true, color: h.bad ? badColor() : 0xffffff, geo: modelOf(h), land: p => drop(p.x, p.z) });
  });
  audio.noise(0.12, 1100, 0.14); if (auto && reachR.path) return go();
  const h = items[0]; reach(reachR, 0.42, [{ at: 0.34, l: new THREE.Vector3(0.1, -0.08, -0.36) }, { at: 0.6, l: new THREE.Vector3(0.36, 0.0, -0.72), do: p => { go(); p.show = 0; } }], { show: items.length, bad: h.bad, type: h.type, shell: h.shell, lit: h.lit });
}
// Emptying your pockets, and then your plate, into a bin or a busboy
function pour(n, onPlate, at) {
  const top = { x: at.x, y: at.y, z: at.z }, hands = n - onPlate, many = (k, max) => k > 0 ? Math.min(max, Math.max(2, Math.ceil(k / 2))) : 0; let w = 0;
  const some = (count, from, start) => { for (let i = 0; i < count; i++) { const f = from(), last = i === count - 1; launch(i % 3 ? 'tail' : 'napkin', { x: f.x + rnd(-0.04, 0.04), y: f.y, z: f.z + rnd(-0.04, 0.04) }, { x: top.x + rnd(-0.12, 0.12), y: top.y, z: top.z + rnd(-0.12, 0.12) }, { wait: w = start + i * 0.035, dur: rnd(0.32, 0.44), up: 0.28, land: () => { if (i % 3 === 0 || last) audio.noise(0.05, 1400 + Math.random() * 1200, 0.14); } }); } };
  const mine = worldOf(rightArm), plate = handPlate.g.visible ? plateSpot() : mine;
  some(many(hands, 12), () => ({ ...xyz(mine), y: mine.y + 0.06 }), 0.12); some(many(onPlate, 12), () => ({ ...xyz(plate), y: plate.y + 0.04 }), 0.16);
  const over = { x: at.x, y: at.y + 0.35, z: at.z }; if (sim.s.mop === null && hands > 0) reach(reachR, 0.75, [{ at: 0.25, w: () => over }, { at: 0.45, w: () => ({ ...over, y: over.y - 0.1 }) }, { at: 0.62, w: () => over }]);
  if (onPlate > 0) reach(reachL, 0.75, [{ at: 0.3, w: () => over, tip: 'plate' }, { at: 0.65, w: () => over, tip: 'plate' }], { tipping: true });
}
const s0drunk = () => sim.s.ineb >= TUNE.steady;
// The whole pile goes in after the trash, one at a time
function throwStack(n, b) { const f = handPlate.g.visible ? plateSpot() : worldOf(leftArm); for (let i = 0; i < n; i++) launch('plate', { x: f.x, y: f.y + i * 0.016, z: f.z }, { x: b.x, y: b.y, z: b.z }, { wait: 0.2 + i * 0.09, dur: 0.42, up: 0.36, land: () => audio.noise(0.07, 3400 + i * 150, 0.24) }); }
function throwPlate(b) {
  const from = handPlate.g.visible ? plateSpot() : worldOf(leftArm);
  launch('plate', from, { x: b.x, y: 0.72, z: b.z }, { dur: 0.48, up: 0.4, land: () => { audio.noise(0.09, 3800, 0.3); audio.noise(0.16, 420, 0.3); } });
  reach(reachL, 0.4, [{ at: 0.3, l: new THREE.Vector3(-0.2, -0.1, -0.72) }]); audio.noise(0.14, 900, 0.14);
}
function dropPlate(x, y, z, n) { if (floorMess.filter(m => m.kind === 'plate').length >= 60) floorMess.splice(floorMess.findIndex(m => m.kind === 'plate'), 1); floorMess.push({ x, y, z, n, r: Math.random() * 6.28, kind: 'plate' }); messDirty = true; }
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 2.9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); beam.position.set(W.barItems.welcome.x, 2.6, W.barItems.welcome.z); beam.visible = false; scene.add(beam);
const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), new THREE.MeshBasicMaterial({ color: 0xffe98a, depthTest: false })); arrow.rotation.x = Math.PI; arrow.renderOrder = 9; arrow.visible = false; scene.add(arrow);

// ---------- Seeing ----------
function blocked(ax, az, bx, bz, low) {               // low: count tables and other things you can see over
  for (const b of W.boxes) {
    if (!b.tall && !low) continue; let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az; let hit = true;
    for (const [o, d, lo, hi] of [[ax, dx, b.x0, b.x1], [az, dz, b.z0, b.z1]]) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { hit = false; break; } } else { let a = (lo - o) / d, c = (hi - o) / d; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) { hit = false; break; } }
    }
    if (hit) return true;
  } return false;
}
function look() {
  let count = 0, h = 0;
  for (const p of [...people, ...locals]) {
    if (p.local && p.kind === 'staff') continue;        // the kitchen doesn't judge
    const g = p.group.position, dx = me.x - g.x, dz = me.z - g.z, d = Math.hypot(dx, dz);
    const sees = !outside() && d < 10 && (d < 1 || (Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz) / d > 0.35) && !blocked(g.x, g.z, me.x, me.z);
    p.eye.visible = sees && !!sim.s.run; if (sees) { count++; if (p.kind === 'hr') h++; }
  } watch = { count, hr: h };
}
const room = () => sim?.s.room || 'hall', outside = () => room() === 'hall' && (me.z > 0 || Math.abs(me.x) > ROOM.x1);      // the side streets run back past the party, so z alone won't do
const near = (o, r) => Math.hypot(me.x - o.x, me.z - o.z) < r;
// The platter you are standing at, and the one you are eating from: the one you look at, or any you reach while holding a click that began on one
const nearPlatter = () => sim.s.seat ? null : W.platters.find(p => p.left > 0 && Math.abs(me.x - p.x) < 2.6 && Math.abs(me.z - p.z) < 1.75) || null;
let grazing = false; const platterHere = () => { const p = nearPlatter(); return p && (target?.platter === p || grazing && mouse.down) ? p : null; };
const context = () => ({ table: !!sim.s.seat, platter: platterHere(), watch, chatting: !!chat, holding: mouse.down });

// ---------- Dialogue ----------
[T.DAD, T.NETWORKER, T.FRIEND, ...T.COWORKERS].forEach((w, i) => people[i].talks = w); boat.talks = T.BOAT;
const CAST = { HR: hr, 'The Boat Owner': boat, Bartender: bartender, Busboy: busboy, Caterer: caterer, Server: server, Chef: chef, 'The Driver': driver, 'The CEO': ceo, Cook: locals[2] }; for (const p of [...people, ...locals]) if (p.talks) CAST[p.talks.name] ??= p;
function say(lines, done, skip) { talk = { lines, i: 0, done, skip, behind: { x: me.x + Math.sin(me.yaw) * 1.8, y: 0, z: me.z + Math.cos(me.yaw) * 1.8 } }; mode = 'dialog'; deafen(400); mouse.eat = mouse.sip = mouse.sipFresh = false; showTalk(); }
function showTalk() { const [who, text, , act] = talk.lines[talk.i]; talk.face = null; const h = act?.(); talk.hold = typeof h === 'function' ? h : null; if (!text) return ui.dialog(null);      /* nothing is said: you just watch */ ui.dialog({ who, text, hint: talk.hold ? '' : 'Click to continue  ·  Q to skip' }); audio.pick(); }
// Escape goes to the end. A scene made to be skipped just ends; any other first does whatever its remaining lines would have done (a crate taken away, a dent in a door), without the waiting.
function skipTalk() { if (!talk) return; if (!talk.skip) for (let i = talk.i + 1; i < talk.lines.length; i++) { const a = talk.lines[i][3]; if (typeof a === 'function') try { a(); } catch (e) { console.warn(e); } } const d = talk.done; talk = null; mode = 'play'; ui.dialog(null); d?.(); }
function waiting() { if (!talk?.hold) return false; if (talk.hold()) return true; talk.hold = null; const [who, text] = talk.lines[talk.i]; if (!text || talk.lines[talk.i][4]) { nextLine(); return true; } ui.dialog({ who, text, hint: 'Click to continue' }); return false; }      // something is happening that you should see to the end
function nextLine() { if (waiting()) return; if (++talk.i < talk.lines.length) return showTalk(); const d = talk.done; talk = null; mode = 'play'; ui.dialog(null); d?.(); }

// ---------- People who want to talk ----------
// Someone picks you, calls out, and walks over. Keep away from them long enough and they give up.
let nextTalk = 15, hunter = null; const bags = new Map();
function deal(key, list) { let b = bags.get(key); if (!b?.length) bags.set(key, b = list.slice().sort(() => Math.random() - 0.5)); return b.pop(); }
function callOff(wait) { if (hunter) { hunter.goal = null; hunter.wait = rnd(2, 5); hunter.rest = clock + 60; } hunter = null; const [a, b] = TUNE.talk.every[sim.tier], shy = TUNE.talk.shyBelow; nextTalk = wait ?? rnd(a, b) * (sim.has('nod') ? 1.5 : 1) * (1 + Math.max(0, shy - sim.s.social) / 25); }
function hunting(dt) {
  const s = sim.s; if (window.__game.noTalk || s.step < 8 || chat || mode !== 'play') return;
  if (intro?.state === 'come') { if (hunter) callOff(8); return; }
  if (s.run || outside() || room() !== 'hall' || (sim.has('aura') && sim.tier === 3)) { if (hunter) callOff(8); return; }
  if (!hunter) {
    if ((nextTalk -= dt * sim.visitors) > 0) return;
    const far = p => Math.hypot(p.group.position.x - me.x, p.group.position.z - me.z), ready = people.filter(p => p.talks && !p.dine && p !== intro?.p && p !== sick?.p && !(p.rest > clock) && far(p) < 17 && far(p) > 2.5);
    const friend = ready.find(p => p.talks === T.FRIEND), others = ready.filter(p => p !== friend);
    hunter = friend && s.concern > 0 && Math.random() < 0.35 + s.concern * 0.15 ? friend : pickOne(others); if (!hunter) { nextTalk = 4; return; }
    hunter.chase = TUNE.talk.chase[sim.tier]; hunter.say = pickOne(sim.familiar >= TUNE.regular.notice ? T.REGULAR : hunter.talks.hey); hunter.goal = null; hunter.side = 0; audio.ding();
    if (!s.dodged) { s.dodged = true; ui.toast('Someone wants to talk. Listen, or keep away until they give up.', 'big', 5500); } return;
  }
  const p = hunter, g = p.group.position, dx = me.x - g.x, dz = me.z - g.z, d = Math.hypot(dx, dz);
  if (d < (s.seat ? 1.7 : 1.15)) { startChat(p, true); return; }
  if ((p.chase -= dt) < 0 || d > 20) { ui.toast(`${p.talks.name} gave up. You're free.`); callOff(); return; }
  steer(p, me.x, me.z, TUNE.talk.speed[sim.tier], dt);
}
// Walk straight at something; when furniture is in the way, go round it.
function steer(p, tx, tz, speed, dt) {
  const g = p.group.position; p.side = Math.max(0, Math.abs(p.side || 0) - dt) * Math.sign(p.side || 1);
  const a = Math.atan2(tx - g.x, tz - g.z) + (p.side ? Math.sign(p.side) * 1.35 : 0), v = speed * dt, ox = g.x, oz = g.z;
  g.x += Math.sin(a) * v; g.z += Math.cos(a) * v; resolve(g, 0.35); if (Math.hypot(g.x - ox, g.z - oz) > 1e-4) p.yaw = Math.atan2(g.x - ox, g.z - oz);
  // Blocked: pick a side and stick with it, a bit further each time, before trying the other.
  if (!p.side && Math.hypot(g.x - ox, g.z - oz) < v * 0.55) { if (clock - (p.stuckAt ?? -9) > 6) p.tries = 0; p.stuckAt = clock; if (p.tries % 4 === 0) p.flip = p.tries ? -p.flip : Math.random() < 0.5 ? 1 : -1; p.side = p.flip * (0.5 + 0.35 * (p.tries % 4)); p.tries++; }
}
function animate(p, dt) { let dy = p.yaw - p.group.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.group.rotation.y += dy * Math.min(1, dt * 8); p.group.position.y = Math.abs(Math.sin(p.phase * 10)) * 0.05; }
// ---------- Guests who are eating ----------
// Fetch a plate, find a chair, eat, leave the plate. Share a table with one and you will be having a conversation.
let nextDiner = 2, sitting = 0, tableWait = 0;
const taken = (t, c) => (sim.s.seat?.t === t && sim.s.seat.c === c) || people.some(p => p.dine?.t === t && p.dine.c === c);
function pickChair() {
  const mine = sim.s.seat?.t, free = W.tables.flatMap((t, ti) => t.chairs.map((_, ci) => ({ t: ti, c: ci }))).filter(f => !taken(f.t, f.c)), beside = free.find(f => f.t === mine);
  if (beside && Math.random() < Math.min(0.75, 0.25 * sim.visitors)) return beside;
  const empty = W.tables.map((_, ti) => ti).filter(ti => ti !== mine && !taken(ti, 0) && !taken(ti, 1));          // always leave you one to yourself
  return pickOne(free.filter(f => f.t !== mine && !(empty.length <= 1 && empty.includes(f.t))));
}
function pose(p, sit, reachA = 0, carryA = 0) {
  const { legs, shins, arms } = p.group.userData; for (const l of legs) { l.rotation.x = sit ? -Math.PI / 2 : 0; l.scale.y = sit ? 0.62 : 1; l.position.y = sit ? 0.76 : 0.42; l.position.z = sit ? 0.25 : 0; } for (const s of shins) s.visible = !!sit;
  [carryA, reachA].forEach((a, i) => { arms[i].rotation.set(-a, 0, 0); arms[i].position.x = i ? 0.31 : -0.31; arms[i].position.y = 1.36 - 0.28 * Math.cos(a); arms[i].position.z = 0.03 + 0.28 * Math.sin(a); });
}
// Bend at the hip. One hand goes down for it, the other rests on a thigh. k: 0 upright, 1 fingers on the floor.
function bow(p, k) {
  const { legs, arms, waist } = p.group.userData, a = k * 1.2;
  waist.rotation.x = a; waist.position.set(0, HIP - 0.17 * k, -0.12 * k);
  for (const l of legs) { l.scale.y = 1 - 0.2 * k; l.position.set(l.position.x, 0.42 - 0.085 * k, -0.04 * k); l.rotation.x = -0.1 * k; }
  arms.forEach((m, i) => { const r = i ? a * 1.25 : a * 0.5, l = i ? 0.28 + 0.12 * k : 0.28; m.scale.y = l / 0.28; m.rotation.x = -r; m.position.y = 1.36 - l * Math.cos(r); m.position.z = 0.03 + l * Math.sin(r); });
}
function plateFor(p) {
  if (p.plate) return p.plate; const g = new THREE.Group(), add = (r, y, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.75, 0.016, 24), std(c)); m.position.y = y; g.add(m); }; add(0.18, 0, 0x24508c); add(0.15, 0.004, 0xd9d2c4);
  g.food = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(W.shrimpGeo, std(0xffffff, { vertexColors: true })); m.position.set(Math.cos(i * 2.4) * 0.028 * Math.sqrt(i) * 1.5, 0.03, Math.sin(i * 2.4) * 0.028 * Math.sqrt(i) * 1.5); m.rotation.set(-Math.PI / 2, 0, i * 1.7); m.scale.setScalar(1.1); g.add(m); return m; });
  p.group.add(g); return p.plate = g;
}
function endDine(p) {
  const d = p.dine, c = d.sat && W.tables[d.t].chairs[d.c]; if (c) { p.group.position.set(c.x + 0.75, 0, c.z + c.out * 0.3); resolve(p.group.position, 0.35); }
  p.dine = null; p.fed = clock + 45; p.goal = null; p.wait = rnd(0.5, 3); pose(p, false); p.group.position.y = 0; if (p.plate) p.plate.visible = false;
}
function dining(dt) {
  if (!sim || window.__game.noTalk) return; const s = sim.s; if (s.step < 1) return;
  if ((nextDiner -= dt) < 0) {
    nextDiner = rnd(3, 8); const pl = pickOne(W.platters.filter(p => p.left > 10 && !p.room)), p = pickOne(people.filter(p => p.talks && p !== boat && !p.dine && p !== hunter && p !== intro?.p && p !== chat?.p && p !== sick?.p && !(p.fed > clock) && !(p.talks === T.FRIEND && s.step < 8)));
    if (pl && p && people.filter(p => p.dine).length < TUNE.diners) { p.goal = null; p.dine = { state: 'fetch', pl, x: pl.x + rnd(-1.9, 1.9), z: pl.z + (Math.random() < 0.5 ? 1.25 : -1.25), time: 0, n: 0, want: 5 + Math.floor(rnd(0, 4)), t: -1, c: -1 }; }
  }
  // Nobody sits at a table with you in silence
  const q = s.seat && mode === 'play' && !chat && !s.run && people.find(p => p.dine?.sat && p.dine.state === 'eat' && p.dine.t === s.seat.t && p.dine.met !== sitting);
  if (!q) tableWait = 0; else if ((tableWait += dt) > 0.9) { q.dine.met = sitting; tableWait = 0; startChat(q, true); }
}
function diner(p, dt) {
  const d = p.dine, g = p.group.position, pl = plateFor(p), face = y => { p.yaw = y; p.group.rotation.y += Math.atan2(Math.sin(y - p.group.rotation.y), Math.cos(y - p.group.rotation.y)) * Math.min(1, dt * 8); };
  pl.visible = d.state !== 'fetch'; pl.food.forEach((m, i) => m.visible = i < d.n); d.sat ? pl.position.set(0, 1.09, 0.52) : pl.position.set(-0.2, 1.27, 0.52);
  if (chat?.p === p) { if (!d.sat) { faceMe(p); face(p.yaw); } return; } d.time += dt;
  const go = (x, z) => { steer(p, x, z, 1.45, dt); animate(p, dt); return Math.hypot(x - g.x, z - g.z) < 0.35; };
  if (d.state === 'fetch') { if (go(d.x, d.z)) { d.state = 'load'; d.time = 0; } else if (d.time > 25) endDine(p); }
  else if (d.state === 'load') {
    g.y = 0; face(d.pl.z > g.z ? 0 : Math.PI); const k = Math.min(d.want, Math.floor(d.time / 0.35)); pose(p, false, 1.05 + Math.sin(d.time * 9) * 0.35, 1.4);
    if (!d.n) pl.food.forEach((m, i) => { m.geometry = W.kinds[d.pl.type]; burn(m, d.pl.type === 'flambe' && i % 2 ? 0.6 : 0); });
    if (k > d.n && d.pl.left > 0) { d.n = k; sim.takeBad(d.pl, 1); d.pl.left--; }
    if (d.time > d.want * 0.35 + 0.5) { const c = pickChair(); if (!c || !d.n) { if (d.time > 12 || !d.n) { if (d.n) dropPlate(g.x, 0.01, g.z, TUNE.worth.plate); endDine(p); } return; } Object.assign(d, c, { state: 'walk', time: 0 }); pose(p, false, 0, 1.4); }
  } else if (d.state === 'walk') {
    const st = sim.s.seat; if (st && st.t === d.t && st.c === d.c) { const o = 1 - d.c; d.c = -1; if (!taken(d.t, o)) d.c = o; else { const c = pickChair(); if (!c) { dropPlate(g.x, 0.01, g.z, TUNE.worth.plate); endDine(p); return; } Object.assign(d, c); } }   // you took their chair
    const c = W.tables[d.t].chairs[d.c]; if (go(c.x + 0.75, c.z + c.out * 0.3)) Object.assign(d, { state: 'sit', time: 0, sat: true, fx: g.x, fz: g.z }); else if (d.time > 25) { dropPlate(g.x, 0.01, g.z, TUNE.worth.plate); endDine(p); }
  } else {
    const c = W.tables[d.t].chairs[d.c]; face(c.yaw + Math.PI); const k = d.state === 'sit' ? Math.min(1, d.time / 0.5) : 1; g.set(d.fx + (c.x - d.fx) * k, -0.28 * k, d.fz + (c.z - c.out * 0.04 - d.fz) * k);
    if (d.state === 'sit') { pose(p, true, 0.5, 0.9); if (k === 1) { d.state = 'eat'; d.time = 0; d.gap = rnd(2, 4); } return; }
    const b = d.time / d.gap, lift = b > 0.75 ? Math.sin((b - 0.75) * 4 * Math.PI) : 0; pose(p, true, 0.75 + lift * 1.25, 0.75); p.group.userData.head.rotation.x = 0.25 + lift * 0.15;      // fork up, head down
    if (b >= 1) { d.time = 0; d.gap = rnd(2.5, 5); if (--d.n < 0) { dropPlate(c.x + rnd(-0.1, 0.1), 0.79, c.z - c.out * 0.55, TUNE.worth.plate + 3); endDine(p); } }
  }
}
// ---------- Other people's problems ----------
// Now and then a guest bolts for a bathroom. Many don't make it.
let sick = null, nextSick = 40;
function queasyGuests(dt) {
  if (!sim || sim.s.step < 8) return;
  if (!sick) {
    if ((nextSick -= dt) > 0 || window.__game.noTalk) return; nextSick = rnd(...TUNE.guestPuke);
    if (floorMess.filter(m => m.kind === 'puke').length >= TUNE.maxPuddles) return;
    const p = pickOne(people.filter(p => p.talks && !p.dine && p !== hunter && p !== intro?.p && p !== chat?.p)); if (!p) return;
    sick = { p, t: rnd(2, 6), say: pickOne(T.SICK), state: 'run', door: pickOne(W.doors) }; p.goal = null; return;
  }
  const { p } = sick, g = p.group.position; sick.t -= dt;
  if (sick.state === 'run') {
    steer(p, sick.door.x, sick.door.z + 0.6, 2.7, dt); animate(p, dt);
    if (Math.hypot(sick.door.x - g.x, sick.door.z + 0.6 - g.z) < 0.8) { sick.state = 'after'; sick.t = 0.5; sick.say = ''; }      // made it
    else if (sick.t < 0) { sick.state = 'puke'; sick.t = 1.3; sick.done = false; }
  } else if (sick.state === 'puke') {
    bow(p, 0.6 * Math.sin(Math.min(1, (1.3 - sick.t) / 1.3) * Math.PI)); g.y = 0;
    if (!sick.done && sick.t < 0.75) { sick.done = true; splat(g.x, g.z, p.group.rotation.y); if (near(g, 12)) { audio.noise(0.5, 500, 0.5); audio.tone(150, 0.4, 'sawtooth', 0.08, 70); } }
    if (sick.t < 0) { bow(p, 0); sick.state = 'after'; sick.t = 2.8; sick.say = pickOne(T.SICK_AFTER); }
  } else if (sick.t < 0) { p.wait = 1; sick = null; }
}
// ---------- Cleaning staff, who cannot keep up ----------
const FLUSH = new THREE.Color(0xff3b2a);
let stress = 0;                                          // 0: coping. 1: there is more of it than there is of them.
const wild = () => 1 + TUNE.litter.grow * Math.max(0, Math.log10((sim?.s.peak || 1) / TUNE.litter.from));      // the party gets messier as the night goes on
const inHall = m => m.z < 0 && Math.abs(m.x) < 14;
function muchLitter() { for (let i = 0; i < TUNE.litter.start; i++) guestLitter(); }
// People use the side rooms while you are somewhere else
const SIDEROOMS = ['patio', 'vip', 'kitchen', 'exec']; let roomMess = 0;
function roomLitter(id) {
  const r = W.rooms[id]; if (!sim.s.open[id] || room() === id) return;
  if (floorMess.filter(m => Math.abs(m.x - r.cx) < r.w / 2 && Math.abs(m.z - r.cz) < r.d / 2).length >= TUNE.litter.rooms) return;
  const p = Math.random() < 0.65 && pickOne(W.platters.filter(p => p.room === id)), k = Math.random(), q = p ? { x: p.x + rnd(-2.6, 2.6), z: p.z + rnd(0.9, 2) * (Math.random() < 0.7 ? 1 : -1) } : { x: r.cx + rnd(-0.44, 0.44) * r.w, z: r.cz + rnd(-0.42, 0.42) * r.d };
  resolve(q, 0.15); if (k < 0.1) dropPlate(q.x, 0.01, q.z, TUNE.worth.plate + Math.floor(rnd(0, 4))); else drop(q.x, q.z, k < 0.45 ? 'napkin' : 'tail');
}
function guestLitter() {
  const k = Math.random(), g = pickOne(people).group.position;
  if (k < (sim?.s.time < 1 ? 0.1 : 0.08 * Math.min(1, wild() - 1))) { const t = pickOne(W.tables), a = Math.random() * 6.28, r = rnd(0.1, 0.42); if (floorMess.filter(m => m.kind === 'plate').length < 45) dropPlate(t.x + Math.cos(a) * r, 0.79, t.z + Math.sin(a) * r, TUNE.worth.plate + Math.floor(rnd(0, 4))); }
  else { const q = { x: g.x + rnd(-1.2, 1.2), z: g.z + rnd(-1.2, 1.2) }; resolve(q, 0.1); if (q.z < -0.3) drop(q.x, q.z, k < 0.4 ? 'napkin' : 'tail'); }
}
function cleaning(dt) {
  const L = TUNE.litter; stress += (Math.max(0, Math.min(1, (floorMess.filter(inHall).length - L.calm) / (L.panic - L.calm))) - stress) * Math.min(1, dt);
  for (const p of [busboy, caterer, ...cleaners]) {                           // red faces and sweat
    p.group.userData.flesh.color.copy(p.skin).lerp(FLUSH, stress * 0.5);
    p.sweat.forEach((d, i) => { d.visible = stress > 0.3 + i * 0.12; const k = (clock * (0.9 + stress) + i * 0.27) % 1, a = i * 1.9 + 0.6; d.position.set(Math.cos(a) * (0.16 + k * 0.1), 0.1 + k * 0.16 - k * k * 0.42, Math.sin(a) * (0.16 + k * 0.1)); });
  }
  if (window.__game.noTalk) return;
  for (const p of [busboy, ...cleaners]) if (!p.task && !homing.has(p) && p !== scene2?.p && p !== intro?.p && p !== chat?.p) sweep(p, dt);
}
function sweep(p, dt) {
  const g = p.group.position, L = TUNE.litter; p.phase += dt; p.load ??= 0;
  if (p.mutter > 0) p.mutter -= dt;
  const mutter = lines => { p.line = pickOne(lines); p.mutter = 2.8; };
  if (p.bend > 0) {                                                           // down on one item
    p.bend -= dt; const low = p.aim?.y > 0.5 ? 0.45 : 1; bow(p, low * Math.min(1, 1.7 * Math.sin(Math.PI * Math.min(1, Math.max(0, p.bend / p.bendFor)))) * (1 - 0.03 * stress * (1 + Math.sin(clock * 31)))); g.y = 0;
    if (p.bend <= 0) { bow(p, 0); const i = floorMess.indexOf(p.aim); if (i >= 0) { floorMess.splice(i, 1); messDirty = true; p.load++; } p.aim = null; if (!(p.mutter > 0) && Math.random() < 0.25 + stress * 0.3) mutter(T.CLEANERS[stress < 0.3 ? 0 : stress < 0.7 ? 1 : 2]); }
    return;
  }
  const full = p.load >= L.load;
  if (full) { const b = W.bins.reduce((a, c) => Math.hypot(c.x - g.x, c.z - g.z) < Math.hypot(a.x - g.x, a.z - g.z) ? c : a); p.aim = null; p.to = b; }
  else if (!p.aim || !floorMess.includes(p.aim)) {
    const near2 = m => Math.hypot(m.x - g.x, m.z - g.z) + (p === busboy ? Math.hypot(m.x - p.home.x, m.z - p.home.z) : 0), others = [busboy, ...cleaners].map(c => c.aim);
    let best = null, d = p === busboy ? 13 : 99; for (let i = 0; i < 25 && floorMess.length; i++) { const m = pickOne(floorMess), k = near2(m); if (k < d && m.z < 0 && Math.abs(m.x) < 14 && !others.includes(m) && !(m.kind === 'puke' && sim.s.quest?.id === 'mop')) { best = m; d = k; } }
    p.aim = best; p.to = best; p.walk = 0; if (!best) return;
  }
  p.walk = (p.walk || 0) + dt; steer(p, p.to.x, p.to.z, L.speed * (1 + stress * 0.7), dt); animate(p, dt);
  const d = Math.hypot(p.to.x - g.x, p.to.z - g.z);
  if (full ? d < 0.95 : d < (p.aim.y > 0.5 ? 1.3 : 0.6)) {
    p.walk = 0; if (full) p.load = 0; else { p.bendFor = p.bend = L.bend * (p.aim.kind === 'puke' ? 2.2 : 1); p.yaw = p.group.rotation.y = Math.atan2(p.to.x - g.x, p.to.z - g.z); if (p.aim.kind === 'puke') mutter(T.CLEANERS_PUKE); }
  } else if (p.walk > 14) { p.aim = null; p.walk = 0; if (full) p.load = 0; }
  else if (p.load && Math.random() < dt * 0.14 * stress) { p.load--; drop(g.x, g.z, Math.random() < 0.5 ? 'napkin' : 'tail'); }   // hands shaking, drops some
}
// ---------- Staff who like you ----------
const calm = () => sim.s.step >= 8 && !sim.s.run && mode === 'play' && !outside();
// Staff come in by the door of whatever room you are in. In the main hall they are already there.
const wayIn = () => { const r = W.rooms[room()]; return r ? { x: r.exit.x, z: r.exit.z - 0.9 } : null; };
const HOUSE = { patio: 'scampi', vip: 'skewer' };      // what Table Service brings you there
const wantsPlate = () => { const s = sim.s; return sim.has('staff_plate') && calm() && sim.tier < 2 && !s.plate.length && !s.hand.length && (!s.havePlate || s.dirty) && !s.seat; };
// Anybody who has finished with you walks back to where they belong: their post, or the door if that is in another room. Nobody blinks out while you can see them.
const homing = new Map(), onView = p => { const g = p.group.position, at = { x: g.x, y: 1.3, z: g.z }; return Math.hypot(g.x - me.x, g.z - me.z) < 16 && offCenter(at) < 1.1 && !blocked(me.x, me.z, g.x, g.z); };
function walkHome(p) {
  p.goal = p.task = p.aim = null; p.bend = p.side = 0; bow(p, 0); const g = p.group.position, r = room(); if (r === 'hall' && !p.home) { p.wait = rnd(0.5, 2); return; }      // a guest, at the party: they just carry on
  const post = { x: p.home?.x, z: p.home?.z }, path = r !== 'hall' && !p.local ? [wayIn()] : p === caterer ? [DOOR] : p === bartender ? (g.z > -12 ? [{ x: -10.2, z: -6.4 }, { x: -12.4, z: -6.5 }, post] : [{ x: -10.2, z: -16.3 }, { x: -12.4, z: -16.3 }, post]) : cleaners.includes(p) ? [] : [post];      // the bar has an open end each side
  homing.set(p, { path, t: 0, where: r });
}
function homeStep(dt) {
  for (const [p, h] of homing) {
    if (p === chat?.p || p === intro?.p || p === scene2?.p) { if (p !== chat?.p) homing.delete(p); continue; } const g = p.group.position; p.phase += dt; h.t += dt;
    if (h.where !== room() || h.path.length && h.t > 25 && !onView(p) || h.t > 90) { goHome(p); continue; }
    const to = h.path[0]; if (!to) { homing.delete(p); g.y = 0; if (h.where !== 'hall' || p === caterer) goHome(p); else if (p.home && !cleaners.includes(p)) { g.set(p.home.x, p.home.y || 0, p.home.z); p.yaw = p.home.yaw ?? p.yaw; } continue; }
    steer(p, to.x, to.z, 2, dt); animate(p, dt); if (Math.hypot(to.x - g.x, to.z - g.z) < (h.path.length > 1 ? 0.5 : 0.25)) h.path.shift();
  }
  for (const p of [bartender]) if (!homing.has(p) && p !== scene2?.p) p.group.rotation.y += Math.atan2(Math.sin(p.yaw - p.group.rotation.y), Math.cos(p.yaw - p.group.rotation.y)) * Math.min(1, dt * 5);
}
// Walk over when wanted, do the thing, walk back.
function errand(p, dt, wanted, act) {
  if (homing.has(p) || p === intro?.p || p === chat?.p) return;
  const g = p.group.position; p.phase += dt;
  if (!p.task) { if (!(p.pause > clock) && wanted()) { p.task = 'go'; p.t = 0; p.bend = 0; p.aim = null; bow(p, 0); p.where = room(); const w = wayIn(); if (w) g.set(w.x, 0, w.z); } else return; }
  if (p.where && p.where !== room()) { p.task = p.where = null; g.set(p.home.x, 0, p.home.z); p.yaw = p.group.rotation.y = p.home.yaw; return; }      // you left; so do they
  p.t += dt; const to = p.task === 'go' ? me : wayIn() || p.home; steer(p, to.x, to.z, 3, dt); animate(p, dt);
  if (p.task === 'go') { if (near(g, sim.s.seat ? 2 : 1.4)) { act(); p.task = 'back'; p.t = 0; p.pause = clock + 8; } else if (!wanted() || p.t > 20) { p.task = 'back'; p.t = 0; p.pause = clock + 8; } }
  else if (Math.hypot(to.x - g.x, to.z - g.z) < 0.5 || p.t > 20) { p.task = p.where = null; g.set(p.home.x, 0, p.home.z); p.yaw = p.group.rotation.y = p.home.yaw; }
}
function helpers(dt) {
  const s = sim.s;
  const loose = () => s.carry - sim.saving - (sim.forChef ? s.stack.reduce((a, n) => a + n, 0) : 0);      /* while you collect tails for Chef, he leaves your plates too */
  errand(busboy, dt, () => sim.has('staff_trash') && calm() && loose() >= 8, () => { const g = busboy.group.position; pour(loose(), sim.onPlate, { x: g.x, y: 1.05, z: g.z }); if (!sim.forChef) throwStack(s.stack.length, { x: g.x, y: 1.05, z: g.z }); const n = sim.deposit(true, sim.forChef); ui.toast(`Busboy: "${sim.saving ? s.stack.length ? 'I\'ll leave you the tails and the plates. Chef asked.' : 'I\'ll leave you the shrimp tails. Chef asked.' : 'I\'ll take that.'}" +${n} mess banked.`); });
  errand(server, dt, () => sim.has('staff_refill') && calm() && !s.drink && s.lastKind && s.banked >= sim.price(s.lastKind), () => { if (sim.order(s.lastKind) === 'ok') { const g = server.group.position; ANIM.glass({ x: g.x, y: 1.2, z: g.z }); ui.toast(`Server: "${pickOne(['Another.', 'You looked empty.', 'Don\'t get up.'])}"`); } });
}
// Locking in a staff upgrade: the person it is about walks up and has a word.
const SCENES = {
  staff_name: [bartender, [['Bartender', 'You\'ve cleaned more of this floor than the company that cleans this floor.'], ['You', 'Thank you.'], ['Bartender', 'Twenty percent off, from now on. Call me by my name.'], ['You', 'What\'s your name?'], ['Bartender', 'Let\'s not ruin it.']]],
  staff_trash: [busboy, [['Busboy', 'You\'ve got napkins in your pocket.'], ['You', 'They\'re for the deal.'], ['Busboy', 'Give them here. I\'ll run them to the bin, and you keep the points.'], ['You', 'Why would you do that?'], ['Busboy', 'Just trying to get ahead of this mess.']]],
  staff_bags: [bartender, [['Bartender', 'You\'re carrying that in your pockets.'], ['You', 'And on a plate.'], ['Bartender', 'There are garbage bags behind the bar. Take this roll. Take another when it runs out.'], ['You', 'I can go behind the bar?'], ['Bartender', 'You can reach behind the bar. Let\'s start there.']]],
  staff_bins: [cleaners[0], [['Cleaner', 'We had a meeting about you. We\'ve decided you can move the bins.'], ['You', 'I\'ve been drinking.'], ['Cleaner', 'We know. We looked at everyone here, and your judgment was still the best.'], ['You', 'Where do you want them?'], ['Cleaner', 'The fact that you ask these questions is why we\'re putting you in charge.']]],
  staff_plate: [caterer, [['Caterer', 'The kitchen has a chart. A chart of where the shrimp goes. You are the chart.'], ['You', 'Is that good?'], ['Caterer', 'It goes up. From now on, we\'ll bring the plates to you.'], ['You', 'With sauce?'], ['Caterer', 'We know your sauce.']]],
  staff_us: [busboy, [['Busboy', 'We had another vote.'], ['You', 'What about?'], ['Busboy', 'You. It was unanimous. One of the cleaners cried.'], ['Busboy', 'From now on you empty a platter, and it\'s full again before you\'ve wiped your mouth.']]],
  staff_mop: [caterer, [['Caterer', 'We held a vote. No one wants to mop the puddles.'], ['You', 'I don\'t mind them.'], ['Caterer', 'We know. We\'d like that to carry on. Five times what you\'re getting.'], ['You', 'Five times!?'], ['Caterer', 'They said I could go up to ten. ...I probably shouldn\'t have told you that.']]],
  staff_refill: [server, [['Server', 'I\'ve been told to keep your glass full.'], ['You', 'By who?'], ['Server', 'The staff. They appreciate all the help you\'ve been giving them.'], ['You', 'Is that a good idea?'], ['Server', 'The more you drink, the more you seem to clean. The drinks still cost you the same as before.'], ['Server', 'You just don\'t have to go to the bar for a refill. You do need to go to the bar to change your drink, though.']]],
};
let scene2 = null;
function staffScene(id) {
  const [p, lines] = SCENES[id]; homing.delete(p); p.bend = 0; p.aim = null; bow(p, 0); ui.menu(null); lock(); callOff(15); release(); mouse.sip = mouse.sipFresh = mouse.fresh = false; keys.KeyW = keys.KeyA = keys.KeyS = keys.KeyD = false;
  // Start them a few steps away, somewhere with a clear walk to you, in front of you if possible
  let spot = null; for (let i = 0; i < 16 && !spot; i++) for (const d of [3.6, 2.6]) { const a = me.yaw + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, q = { x: me.x + Math.sin(a) * d, z: me.z + Math.cos(a) * d }, was = { ...q }; resolve(q, 0.35); if (Math.hypot(q.x - was.x, q.z - was.z) < 0.02 && q.z < -0.5 && clearWalk(q, me)) { spot = q; break; } }
  if (p === caterer) { job = null; tray.visible = false; } p.task = null; const g = p.group.position; if (spot) g.set(spot.x, 0, spot.z); else g.set(me.x - Math.sin(me.yaw), 0, me.z - Math.cos(me.yaw));
  p.yaw = p.group.rotation.y = Math.atan2(me.x - g.x, me.z - g.z); scene2 = { p, lines, t: 0 }; sim.s.memory = 'Making friends with the staff'; mode = 'scene'; audio.good();
}
function clearWalk(a, b) { for (let k = 0; k < 0.75; k += 0.1) { const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (W.boxes.some(q => x > q.x0 - 0.3 && x < q.x1 + 0.3 && z > q.z0 - 0.3 && z < q.z1 + 0.3)) return false; } return true; }
function sceneStep(dt) {
  const { p, lines } = scene2, g = p.group.position; p.phase += dt; scene2.t += dt;
  if (!near(g, sim.s.seat ? 1.9 : 1.35) && scene2.t < 4) { steer(p, me.x, me.z, 1.7, dt); animate(p, dt); return; }
  g.y = 0; scene2 = null; say(lines, () => walkHome(p));
}
// ---------- Catering ----------
let job = null; const full = p => sim ? sim.stock(p.type, p.room) : TUNE.roomStock[p.type] || TUNE.stock;
function catering(dt) {
  for (const p of W.platters) { p.age += dt; if (TUNE.rare[p.type]) p.age = 0; sim?.rot(p, dt); if (sim?.refill(p.type) === Infinity) { p.left = 0; p.wait = null; continue; } if (p.room === 'exec') continue;      /* the board's caterers see to those */ if (p.room) { if (p.left <= 0 || sim.freshness(p) <= 0.02) { if (p.left > 0 || (p.wait = (p.wait ?? sim.refill(p.type)) - dt) < 0) { p.wait = null; p.left = full(p); p.age = 0; p.bad = 0; if (near(p, 8)) audio.ding(); } } continue; } if (p.left > 0 && (p.nib = (p.nib ?? rnd(0, TUNE.nibble)) - dt) < 0) { p.nib = TUNE.nibble; p.left--; } }
  const g = caterer.group.position; caterer.phase += dt; if (homing.has(caterer)) return;
  if (!job) {
    // First make sure there is a fresh one of each kind somewhere, then deal with whatever is empty or ancient
    const hall = W.platters.filter(p => !p.room), limit = p => p.type === 'fried' ? TUNE.coldAt : TUNE.spoilFrom, worst = (a, b) => (a.left <= 0 ? -1e3 : -a.age) - (b.left <= 0 ? -1e3 : -b.age);
    const short = ['fried', 'cocktail'].map(t => hall.filter(p => p.type === t)).filter(l => !l.some(p => p.left > 15 && limit(p) - p.age > TUNE.freshLead)).map(l => l.sort(worst)[0])[0];
    const p = short || hall.filter(p => p.left <= 0 || p.age > TUNE.oldAt).sort((a, b) => a.left - b.left)[0], plate = !p && wantsPlate(); if (!p && !plate) return;
    job = { p, plate, where: plate ? room() : null, back: false, t: plate ? -2 : -TUNE.kitchen };
  }
  if (job.where && job.where !== room()) { job = null; tray.visible = false; g.set(40, 0, -12); return; }
  const door = job.plate && wayIn() || DOOR;
  if (job.t < 0) { if ((job.t += dt) < 0) return; g.set(door.x, 0, door.z); tray.visible = true; const k = job.plate ? HOUSE[room()] || 'cocktail' : job.p?.type || 'cocktail'; tray.children.forEach((m, i) => { if (i) { m.geometry = modelOf({ type: k, shell: true, lit: 1 }); burn(m, k === 'flambe' && i % 3 === 1 ? 1 : 0); m.visible = k !== 'skewer' || i % 3 === 1; } }); }
  job.t += dt; const { p } = job; if (job.plate && !job.back && (!wantsPlate() || job.t > 25)) job.back = true;
  const to = job.back ? door : job.plate ? me : { x: Math.max(p.x - 1.2, Math.min(p.x + 1.2, g.x)), z: p.z + (g.z > p.z ? 1.15 : -1.15) };
  steer(caterer, to.x, to.z, TUNE.catererSpeed, dt); animate(caterer, dt);
  if (job.plate && !job.back) { if (near(g, sim.s.seat ? 2 : 1.4)) { sim.servedPlate(HOUSE[room()]); sim.s.plainNow = false; ANIM.plate({ x: g.x, y: 1.2, z: g.z }); audio.ding(); ui.toast('Caterer: "Your usual."'); tray.visible = false; job.back = true; job.t = 0; } return; }
  if (Math.hypot(to.x - g.x, to.z - g.z) < 0.6 || job.t > 30) {
    if (job.back) { job = null; g.set(40, 0, -12); } else { p.left = TUNE.stock; p.age = 0; p.bad = 0; tray.visible = false; job.back = true; job.t = 0; if (near(p, 5)) audio.ding(); }
  }
}
function startChat(p, caught) {
  const s = sim.s; s.memory = `Talking to ${p.talks.name.replace(/^The /, 'the ').replace(/^Someone/, 'someone')}`;
  chat = { p, wait: 0, replies: 0, left: TUNE.talk.exchanges[sim.tier] + (caught ? 0 : 2), caught }; if (hunter) { if (hunter === p) p.goal = null; hunter = null; } release(); mouse.fresh = mouse.sip = mouse.sipFresh = false; faceMe(p); mode = 'chat'; nextChat();
}
function nextChat() {
  if (chat.left-- <= 0) { const p = chat.p; ui.toast(`${p.talks.name}: "${pickOne(p.talks.bye)}"`); endChat(false); return; }
  const odd = REMARKS[sim.tier], c = !chat.replies && odd && chat.p.talks !== T.FRIEND && Math.random() < 0.6 ? deal('odd' + sim.tier, odd) : deal(chat.p.talks.lines, chat.p.talks.lines);
  chat.options = [[c[1], 1], [c[2], 0.4], [c[3], -1]].sort(() => Math.random() - 0.5); chat.text = c[0]; chat.wait = 1.2 + c[0].length * 0.028; chat.sel = 0; drawChat();
}
function ask(p, who, text, options) { release(); mouse.fresh = mouse.sip = mouse.sipFresh = false; chat = { p, who, custom: true, text, options, sel: 0, wait: 0.6 + text.length * 0.02 }; mode = 'chat'; drawChat(); }      // a question with consequences
// Clicks that were already on their way don't count: not until the replies have finished sliding in, or a new conversation has opened.
let deafUntil = 0; const deafen = ms => deafUntil = performance.now() + ms, listening = () => performance.now() >= deafUntil;
function drawChat() { if (chat.custom) return ui.dialog({ who: chat.who, text: chat.text, sel: chat.sel, options: chat.wait > 0 ? [] : chat.options.map(o => o[0]), hint: chat.wait > 0 ? '(listening)' : 'Move the mouse up or down to choose, click to say it' }); const bye = chat.replies ? '(Wrap it up)' : '(Just walk off)'; ui.dialog({ who: chat.p.talks.name, text: chat.text, sel: chat.sel, options: chat.wait > 0 ? [] : [...chat.options.map(o => o[0]), bye], hint: chat.wait > 0 ? '(listening)' : 'Move the mouse up or down to choose, click to say it' }); }
// Drunk, the highlight slides off a good reply by itself and sticks to a bad one. You can hold it there, or be quick.
const fumbling = () => chat && !chat.custom ? Math.max(0, Math.min(1, (sim.s.ineb - TUNE.fumble.from) / (TUNE.fumble.full - TUNE.fumble.from))) : 0;
const goodness = () => chat.sel < 3 ? chat.options[chat.sel][1] : -1;
function notch() { const F = TUNE.fumble, k = fumbling(), q = goodness(); return F.notch * (q >= 1 ? 1 - F.loose * k : q > 0 ? 1 - F.loose * k * 0.4 : 1 + F.sticky * k); }
function nudge(px) { chat.slide = (chat.slide || 0) + px; if (Math.abs(chat.slide) > notch()) { const d = Math.sign(chat.slide), was = chat.sel; choose(d); chat.slide = 0; if (chat.sel !== was) chat.pull = 0; } }
function drift(dt) {
  const k = fumbling(), q = goodness(); if (k > 0 && q > 0 && listening()) {
    if (!chat.pull || (chat.pullT -= dt) < 0) { chat.pull = chat.sel === 0 ? 1 : Math.random() < 0.5 ? 1 : -1; chat.pullT = rnd(0.5, 1.4); }
    nudge(chat.pull * TUNE.fumble.pull * k * (q >= 1 ? 1 : 0.4) * (0.6 + 0.4 * Math.sin(clock * 5)) * dt);
  }
  ui.lean(k > 0 ? (chat.slide || 0) / notch() * 9 : 0, k > 0.5 ? Math.sin(clock * 9) * 2 * k : 0);
}
function choose(d) { if (!chat || chat.wait > 0) return; const n = Math.max(0, Math.min(chat.custom ? chat.options.length - 1 : 3, chat.sel + d)); if (n !== chat.sel) { chat.sel = n; chat.slide = 0; drawChat(); } }
function confirm() { if (!chat || chat.wait > 0) return; chat.sel === 3 && !chat.custom ? endChat(!chat.replies) : answer(chat.sel); }
function answer(i) {
  if (!chat || chat.wait > 0 || !chat.options[i]) return;
  if (chat.custom) { const act = chat.options[i][1]; chat = null; ui.dialog(null); mode = 'play'; act?.(); return; }
  let [text, q] = chat.options[i];
  if (sim.tier === 3 && Math.random() < 0.2) { text = 'That\'s shrimp.'; q = Math.min(q, 0); }
  else if (sim.tier === 2 && Math.random() < 0.15 && q > 0.5) { text = text.replace(/s(?!h)/g, 'sh'); q = 0.4; }
  const d = sim.reply(q, chat.p.talks.name); chat.replies++; ui.toast(`You: "${text}"  ${d >= 0 ? '+' : ''}${d.toFixed(0)}`, d < 0 ? 'bad' : ''); d > 0 ? audio.ding() : audio.bad(); if (mode === 'chat') nextChat();
}
function endChat(rude) { if (!chat) return; if (rude) { const s = sim.s; if (sim.has('irish')) ui.toast('You are no longer there. Nobody can say when that started.'); else if (sim.has('call') && s.time >= s.callAt) { s.callAt = s.time + TUNE.callRecharge; ui.toast('You: "Sorry, I have to take this." There is no call.'); } else { sim.score(-TUNE.bolt, 'bolt'); ui.toast('You left mid-sentence.', 'bad'); } }
  if (!chat.custom && !chat.p.local) { hunter = chat.p; callOff(); } chat = null; ui.dialog(null); if (mode === 'chat') mode = 'play'; }

// ---------- Tutorial and the deal ----------
const GOALS = [
  'Go inside. Stay on the sidewalk.', '', 'Click to eat a shrimp with your fork. One click, one shrimp.', 'Finish your plate. Then click to get up.',
  'You can\'t politely refuse. Click to eat it.', 'Get to a bathroom! They\'re along the back wall. Hold Shift to run.',
  'Go to the bar and take the cocktail.', 'Right click to drink it.',
];
// The next step of polite eating: what to do, and where.
function ritual() {
  const s = sim.s, p = W.platters.filter(p => p.room === (room() === 'hall' ? null : room())).sort((a, b) => (b.left > 0) - (a.left > 0) || Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
  if (s.seat) return s.plate.length || s.hand.length ? ['Finish your plate.'] : ['Click to get up.'];
  if (!s.havePlate || (s.dirty && !s.plate.length && !s.hand.length && !sim.free('plate'))) return [s.tongs === null && !sim.free('tongs') ? 'Get a clean plate and the tongs.' : 'Get a clean plate.', p.at.plates];
  const picked = s.sauced && !(s.dirty && !s.plate.length && !s.hand.length);      // a reused plate starts over
  if (s.tongs === null && s.plate.length < 5 && !picked && !(s.dirty && s.plate.length) && !sim.free('tongs')) return ['Pick up the tongs.', p.at.tongs];
  if (s.plate.length < 5 && !picked && !(s.dirty && s.plate.length)) return ['Fill your plate with shrimp. Hold click to keep going.', { x: p.x, y: 1.3, z: p.z }];
  if (sim.tongsBusy()) return ['Put the tongs back.', p.at.tongs];
  if (!picked && !sim.has('m_sauce')) return ['Pick one sauce, or skip it. Then sit down at a table.', p.at.cocktail];
  if (sim.free('seat')) return ['Eat. Anywhere you like.'];
  const t = W.tables.slice().sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; return ['Sit down at a table, like a person.', { x: t.x, y: 0.9, z: t.z }];
}
const HR = 'HR', BOAT = 'The Boat Owner', BAR = 'Bartender', BUS = 'Busboy', YOU = 'You';
// The Boat Owner comes up behind you. They only ever jump to a spot you can't see, from a spot you can't see.
let sneak = null;
const inView = g => (g.x - me.x) * -Math.sin(me.yaw) + (g.z - me.z) * -Math.cos(me.yaw) > 0.35 * Math.hypot(g.x - me.x, g.z - me.z) && !blocked(g.x, g.z, me.x, me.z);
function lurk(far) {
  if (inView(boat.group.position)) return;
  for (let d = far; d > 0.9; d -= 0.4) for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.1, -1.1]) { const q = { x: me.x + Math.sin(me.yaw + a) * d, z: me.z + Math.cos(me.yaw + a) * d }, was = { ...q }; resolve(q, 0.35); if (Math.hypot(q.x - was.x, q.z - was.z) < 0.02 && q.z < -0.5 && Math.abs(q.x) < 13.5 && q.z > -27.5 && !inView(q) && clearWalk(q, me)) { boat.group.position.set(q.x, 0, q.z); return; } }
}
function sneakUp(p, dt) {
  sneak.t += dt; const g = p.group.position, ox = g.x - me.x, oz = g.z - me.z, od = Math.hypot(ox, oz); if (od < 0.85 && od > 1e-3) { const k = Math.min(0.85 - od, dt * 3) / od; g.x += ox * k; g.z += oz * k; resolve(g, 0.35); }      // personal space
  const bx = me.x + Math.sin(me.yaw) * 1.15, bz = me.z + Math.cos(me.yaw) * 1.15;
  if (Math.hypot(bx - g.x, bz - g.z) > 0.25) { steer(p, bx, bz, sneak.t > 5 ? 4.2 : 2.6, dt); animate(p, dt); } else { faceMe(p); g.y = 0; p.group.rotation.y += Math.atan2(Math.sin(p.yaw - p.group.rotation.y), Math.cos(p.yaw - p.group.rotation.y)) * Math.min(1, dt * 8); }
}
function tutorial() {
  const s = sim.s, n = s.step;
  if (n === 0 && me.z < -0.9 && !outside()) { s.step = 1; welcome(); }
  else if (n === 1 && s.seat) s.step = 2;
  else if (n === 2 && s.shrimp >= 1) s.step = 3;
  else if (n === 3 && !s.seat && !s.plate.length && !s.hand.length && s.shrimp < 5) s.step = 1;
  else if (n === 3 && !s.seat && !s.plate.length && !s.hand.length) {
    if (!sneak) { sneak = { t: 0 }; boat.goal = null; lurk(5); }
    const g = boat.group.position; if (!near(g, 1.5) || (inView(g) && sneak.t < 6)) { if (sneak.t > 9 && !near(g, 1.5)) { lurk(1.3); sneak.t = 6; } return; }
    sneak = null; faceMe(boat);
    s.memory = 'Being handed something'; save('tutorial');
    say([[BOAT, 'We got the boat!'], [BOAT, 'Celebrate with me. I\'ve been saving this one.'], ['', '(They are holding out a shrimp. It is grey. They are watching you very closely.)']], () => { s.step = 4; goads = 0; nextAside = TUNE.goad[0]; s.hand = [{ bad: true }]; s.active = null; s.cooldown = 0; });
  }
}
// HR meets you at the door and explains how shrimp is eaten here. Only the polite way; nothing about drinking.
function welcome() {
  const p = W.platters[0].at, ch = W.tables[0].chairs[0], at = o => ({ x: o.x, y: o.y ?? 0.8, z: o.z }); sim.s.memory = 'Being welcomed by HR'; hr.goal = null; hr.wait = 3;
  say([[HR, 'Welcome to the holiday party. I\'m from HR. I\'ve noted that you came.'],
    [HR, 'There is an approved way to eat the shrimp.'],
    [HR, 'Take a clean plate. It comes with a fork.', at(p.plates)],
    [HR, 'Pick up the tongs.', at(p.tongs)],
    [HR, 'Use them to fill your plate with shrimp.', { x: W.platters[0].x, y: 1.1, z: W.platters[0].z }],
    [HR, 'Once you have your shrimp, put the tongs back. Other people need them.', at(p.tongs)],
    [HR, 'Choose a sauce. One per plate. It\'s optional, but the shrimp go down faster with it.', at(p.cocktail)],
    [HR, 'Then find a chair and sit down. Use the fork. One shrimp at a time, until the plate is empty.', at(ch)],
    [HR, 'When you\'re finished, get up and leave the plate where it is.'],
    [HR, 'The catering staff will see to it. They\'re marvelous, really. I think they enjoy having something to do.'],
    [HR, 'Then take a clean plate and start again.'],
    [HR, 'You will also notice a bar.', { x: -12.2, y: 1.7, z: -12 }],
    [HR, 'HR was invited to share its perspective on the bar. We were thanked for our perspective.'],
    [HR, 'The bar is therefore a resource, and you are empowered to engage with it at a level that aligns with our shared values.'],
    [HR, 'We won\'t be monitoring that. We\'ll simply be present, with a notepad, in a supportive capacity.'],
    [HR, 'Many colleagues find that water also aligns with our shared values. They tend to have very short files.'],
    [YOU, 'How many can I have?'],
    [HR, 'Drinks? We did propose a number. It was a very popular slide. Then it was a different slide.'],
    [YOU, 'No, shrimp. How many shrimp can I have?'],
    [HR, 'Oh, shrimp! The shrimp is unlimited... You DID read the email, right?'],
    [HR, 'It is company policy that you are responsible for reading all emails! There was an email about it.'],
    [HR, 'That aside, that\'s kind of a weird question... You think you can eat this party out of shrimp!? I\'d like to see you try!'],
    [HR, 'Per company policy, I am extending a warm, non-denominational, non-seasonal, non-specific good-will sentiment toward your calendar Q4 end.']]);
}
function theDeal() {
  busboy.task = busboy.aim = null; busboy.bend = 0; bow(busboy, 0); busboy.group.position.set(busboy.home.x, 0, busboy.home.z);
  const bx = me.x + Math.sin(me.yaw) * 1.8, bz = me.z + Math.cos(me.yaw) * 1.8;      // whatever you did, the floor behind you is a disgrace
  for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 1.1; drop(bx + Math.cos(a) * r, bz + Math.sin(a) * r, i % 3 ? 'tail' : 'napkin'); }
  say([[BAR, 'That\'s enough for you, pal.'], [BUS, 'Boss, we\'re drowning in trash out here. There\'s too much garbage! I\'ve never seen this level of filth.'], [BUS, 'These "people" are animals!'], ['', '', 'behind', () => { const t = clock; return () => clock - t < 2; }],
    [YOU, 'Hey... I could help you clean... and you don\'t cut me off?'], [BAR, '...'], [BAR, 'Ten mess, one beer. Thirty gets you liquor. A plate counts for more than a shrimp tail. I\'ve had worse arrangements.'],
    [BUS, 'See garbage, click garbage. Anybody\'s, not just yours. Bins have the green signs.']], () => { sim.s.deal = true; sim.s.memory = 'Making a deal about garbage'; save('deal'); });
}

// ---------- Getting between rooms ----------
function travel(to) {
  const from = sim.s.room, at = to === 'hall' ? (W.portals.find(p => p.to === from) || W.portals.find(p => p.to === 'kitchen')).out : from === 'dock' ? { x: DOCK.door.x, z: DOCK.door.z + 1.25, yaw: Math.PI } : W.rooms[to].enter; if (to === 'hall') putCrate(true);
  endChat(false); callOff(8); release(); mouse.sip = mouse.sipFresh = mouse.fresh = false; mode = 'cut'; ui.fade(true); audio.pick();
  setTimeout(() => { ui.fade(false); if (mode !== 'cut') return; mode = 'play'; sim.s.room = to; if (to === 'kitchen' && from !== 'dock' && sim.s.qdone.quick) { sim.s.bench = [...(sim.s.bench || []), bench.next(sim.s.bench)].slice(-bench.ids.length); sim.s.benched = false; } sim.s.tongs = sim.s.mop = null; Object.assign(me, at, { pitch: -0.05 }); if (sim.s.crate?.held) { sim.s.crate.room = to; moveCrate(me.x - Math.sin(me.yaw) * 0.95, me.z - Math.cos(me.yaw) * 0.95); } lightRoom(); if (to !== 'hall') sim.s.memory = `Finding ${ROOMS[to].name}`; if (to !== 'hall' && !sim.s['been_' + to]) { sim.s['been_' + to] = true; if (to === 'dock') dockScene(); else arrive(to); } }, TEST ? 30 : 450);
}
function lightRoom() { const R = W.rooms[room()]; W.roomLights.forEach((l, i) => { l.intensity = R ? 34 : 0; if (R) { l.color.set(R.color); l.position.set(R.cx + (i ? 1 : -1) * R.w * 0.24, 2.9, R.cz + 0.6); } else l.position.set(0, -20, 0); }); }
// ---------- Being shown into a new room ----------
// Somebody comes to find you, says their piece, and takes you through the door. Go in by yourself and they follow.
let intro = null, introAt = 0;
const introsOn = () => !window.__game.noTalk || window.__game.intros, GUIDE = { patio: () => CAST[T.FRIEND.name], vip: () => CAST[T.NETWORKER.name], kitchen: () => busboy, roof: () => boat, exec: () => hr };
function introLines(id, lines) {
  const spot = { chart: () => ({ ...SUITE.chart, fov: 46 }), ficus: () => ({ x: SUITE.cx, y: 1.2, z: SUITE.table - 0.85 }), loo: () => { const d = W.roomDoors.find(d => d.room === 'exec'); return { x: d.x, y: 1.3, z: d.z }; }, door: () => { const p = W.portals.find(p => p.to === id); return { x: p.x, y: 1.4, z: p.z }; }, loose: () => { const l = loose.find(l => l.gone <= 0) || loose[0]; return { x: l.x, y: 0.15, z: l.z }; }, view: () => W.view, gull: () => { const g = W.gulls[0].g.position; return { x: g.x, y: g.y + 0.3, z: g.z }; } };
  return lines.map(([who, text, at]) => { const p = at && !spot[at] && W.platters.find(p => p.type === at); return [who === 'FRIEND' ? T.FRIEND.name : who, text, p ? { x: p.x, y: 1.1, z: p.z } : at === 'door' && room() !== 'hall' ? undefined : spot[at]?.()]; });
}
function goHome(p) { homing.delete(p); p.goal = null; p.wait = rnd(2, 6); p.task = null; if (p.home) { p.group.position.set(p.home.x, 0, p.home.z); p.yaw = p.group.rotation.y = p.home.yaw ?? 0; } else { const q = { x: rnd(-4, 8), z: rnd(-20, -8) }; resolve(q, 0.35); p.group.position.set(q.x, 0, q.z); } }
const nameOf = p => p === hr ? 'HR' : p === busboy ? 'Busboy' : p === hr ? 'HR' : p.talks.name, away = () => room() !== 'hall' || outside();
// The CEO doesn't start without you. Whoever has come for you lets go once you are in the main hall.
let brought = null;
function broughtBack() {
  const p = intro.p, inside = () => { if (p === hr) { const q = { x: me.x + 1.1, z: me.z - 0.3 }; resolve(q, 0.35); hr.group.position.set(q.x, 0, q.z); hr.goal = null; hr.wait = 20; } else goHome(p); intro = null; brought = true; };
  if (room() !== 'hall') { intro.state = 'bring'; intro.done = inside; travel('hall'); return; }
  mode = 'cut'; ui.fade(true); audio.pick(); intro.state = 'bring'; const mine = intro; setTimeout(() => { ui.fade(false); if (mode !== 'cut' || intro !== mine) return; mode = 'play'; Object.assign(me, { x: 0, z: -2.6, yaw: 0, pitch: -0.05 }); resolve(me, 0.32); inside(); }, TEST ? 30 : 450);
}
const BUSY = ['quick', 'crate'];                          // jobs you do in one go. The rest go on in the background, and somebody can still come for you
// Chef can't leave the kitchen, so the busboy comes to get you for the delivery. Once: after that you know about it.
const crateCall = () => crateDue() && !chefOwes() && sim.s.called !== true && !['kitchen', 'dock'].includes(sim.s.room) ? 'crate' : null;
const tooSober = id => !sim.roomOpen(id === 'crate' ? 'kitchen' : id), toldSober = id => tooSober(id) && (id === 'crate' ? sim.s.called === 'sober' : sim.s.nudged === id || sim.s.nudged === true && id === 'kitchen');
function introducing(dt) {
  const s = sim.s; if (!introsOn() || s.step < 8) return;
  if (intro?.state === 'bring') { if (!away()) intro.done?.(); else { goHome(intro.p); intro = null; } return; }
  if (intro?.speech && !away()) { goHome(intro.p); intro = null; return; }      // you walked back by yourself
  if (intro?.state === 'lead') { const p = intro.p; if (room() === 'kitchen') p.group.position.set(me.x + 1.15, 0, me.z - 0.75); intro = null; introAt = clock + 20; walkHome(p); return; }      // in you go; they go back to work
  if (intro?.id === 'crate' && intro.state === 'come' && !crateCall()) { const p = intro.p; intro = null; if (room() === 'kitchen') { s.called = true; goHome(p); } else walkHome(p); return; }      // you went by yourself
  if (clock < quiet) return; if (s.speech && away() && !intro?.speech && !s.run && !chat) {
    if (intro) goHome(intro.p); callOff(25); const k = s.room === 'vip' || s.room === 'kitchen' ? s.room : 'hr', p = k === 'hr' ? hr : k === 'vip' ? CAST[T.ATTENDANT.name] : busboy; bow(p, 0); p.bend = 0; p.aim = p.goal = p.task = null;
    intro = { id: 'speech', speech: true, p, talk: T.FETCH[s.room] || T.FETCH[k], state: 'come', t: 0, where: room() }; const w = k === 'hr' && outside() ? { x: 0, z: 0.8 } : k === 'vip' ? null : wayIn(); if (w) p.group.position.set(w.x, 0, w.z); audio.hush = true; audio.ding();
  }
  if (intro?.state === 'leave') {
    const p = intro.p, w = wayIn(); intro.t += dt; intro = null; introAt = clock + 20; walkHome(p); return;
  }
  if (!intro) {
    const id = [unseen(), crateCall()].find(id => id && !toldSober(id)); if (!id || s.speech || s.run || BUSY.includes(s.quest?.id) || s.mop !== null || chat || outside() || clock < introAt) return;
    const sober = tooSober(id), p = id === 'crate' ? busboy : GUIDE[id](); if (p === sick?.p) return;
    callOff(25); if (p.dine) endDine(p); bow(p, 0); p.bend = 0; p.aim = p.goal = p.task = null; homing.delete(p); intro = { id, p, sober, talk: id === 'crate' ? T.CRATE.call : null, state: 'come', t: 0, where: room() }; const w = wayIn(); if (w) p.group.position.set(w.x, 0, w.z); audio.ding();
  }
  const { p, id } = intro, g = p.group.position; if (s.run) { p.phase += dt; return; }
  if (intro.where !== room()) { intro.where = room(); const w = wayIn(); if (w) g.set(w.x, 0, w.z); else goHome(p); }
  intro.t += dt; p.phase += dt; p.gaze = me; aside = { p, say: (intro.talk || T.INTROS[id]).hey, t: 1, name: nameOf(p) };
  if (!near(g, s.seat ? 2 : 1.4)) { if (intro.t > (intro.speech ? 10 : 25)) { const q = { x: me.x + Math.sin(me.yaw) * 1.3, z: me.z + Math.cos(me.yaw) * 1.3 }; resolve(q, 0.35); g.set(q.x, 0, q.z); } steer(p, me.x, me.z, 3.3, dt); animate(p, dt); return; }
  if (chat || s.pull !== null) return; g.y = 0; aside = null; release(); mouse.fresh = false; if (s.pushing !== null) putBin(true); putCrate(); if (s.mop !== null) dropMop();
  intro.state = 'talk'; if (intro.speech) return say(intro.talk.lines, () => { const seat = s.seat; if (seat) { sim.stand(true); offChair(seat); } broughtBack(); });
  if (intro.sober) return say(introLines(id, (intro.talk || T.INTROS[id]).sober), () => { if (id === 'crate') s.called = 'sober'; else s.nudged = id; intro = null; walkHome(p); });
  say(introLines(id, (intro.talk || T.INTROS[id]).come), () => { const seat = s.seat; if (seat) { sim.stand(true); offChair(seat); } if (id === 'crate') { s.called = true; intro.state = 'lead'; } travel(id === 'crate' ? 'kitchen' : id); });
}
function arrive(to) {
  const I = T.INTROS[to]; if (!introsOn()) { save('room-' + to); return; }
  const bare = I.none && !sim.s.qdone.quick, a = I.inside.findIndex(l => l[2] === 'revised'), b = I.inside.findIndex(l => l[2] === 'gilded');      // you turned Chef down, so there is nothing on the tables
  const led = intro?.id === to && intro.state === 'talk', p = GUIDE[to](); if (p.dine) endDine(p); if (p === sick?.p) sick = null; bow(p, 0); p.bend = 0; p.aim = p.goal = p.task = null; if (intro && intro.p !== p) goHome(intro.p);
  if (to === 'roof') Object.assign(me, { x: ROOF.cx + 5, z: ROOF.edge + 0.75, yaw: -0.3 });      // at the railing: from the door you can't see over it
  intro = { id: to, p, state: 'talk', where: to, t: 0 }; p.group.position.set(me.x + (to === 'vip' ? -1.15 : 1.15), 0, me.z - (to === 'roof' ? -0.1 : 0.75)); if (to === 'kitchen') runLoose(0.01);
  say([...(led ? [] : [['', `(${I.alone})`]]), ...introLines(to, bare ? [...I.inside.slice(0, a), I.none, ...I.inside.slice(b + 1)] : I.inside)], () => { intro.state = 'leave'; intro.t = 0; ui.toast(bare ? I.noneTip : I.tip, 'big', 11000); save('room-' + to); });
}
// The doors themselves: shut and dark until they are yours, then ajar and lit. One you haven't been through yet pulses.
function lightDoors() {
  const s = sim?.s, next = s && mode !== 'title' && unseen(), beat = ui.steady ? 0.8 : 0.65 + 0.35 * Math.sin(clock * 3);
  for (const p of W.portals) { const on = !!s?.open[p.to] && mode !== 'title'; p.ajar(on, sim?.roomOpen(p.to)); if (on) { const k = p.to === next ? beat : 0.4; p.spill.material.opacity = 0.75 * k; p.haze.material.opacity = 0.6 * k; } }
  const lit = W.portals.find(p => p.to === next && sim.roomOpen(next)) || (s && room() === 'hall' && W.portals.filter(p => sim.roomOpen(p.to)).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]);
  W.doorLight.intensity = lit && !dark ? (lit.to === next ? 34 * beat : 10) : 0; if (lit) { W.doorLight.color.copy(lit.color); W.doorLight.position.set(lit.x - Math.sign(lit.x) * 1.5, 2.1, lit.z); }
}
function doorTo(p) {
  const r = ROOMS[p.to], s = sim.s;
  if (sim.roomOpen(p.to)) return travel(p.to);
  if (!s.open[p.to]) { const why = []; if (s.peak < r.peak) why.push(`${ui.fmt(r.peak)} shrimp`); if (sim.cirLevel < (r.cir || 0)) why.push(`cirrhosis level ${r.cir}`); hint(why.length ? `Not for you. Come back with ${why.join(' and ')}.` : sim.roomNeeds(p.to) ? chefAsking() ? 'Not yet. Chef needs you first.' : 'It\'s locked.' : `Not yet. Try ${ROOMS[r.then && s['been_' + r.seen] ? r.then : r.seen].name} first.`); }
  else hint(r.tier === 3 ? 'You still have some sense left. Come back Unhinged.' : 'You would never walk through this door sober. Come back Drunk.');
  audio.bad();
}
// ---------- Quests ----------
const busboyReady = () => { const s = sim.s; return s.deal && s.step >= 8 && !s.quest && !s.qdone.plates && s.peak >= TUNE.platesQuest.peak && s.rep >= TUNE.platesQuest.rep; };      // not until they have seen you clean a bit
// ---------- Who wants to see you ----------
// Staff look alike, so whoever you have to go back to, or who has something to ask, glows and has a name over them.
// Turn Chef down and nothing on screen mentions it until Chef asks again
const chefAsking = () => { const s = sim.s; return s.qdone.quick || s.peak >= s.chefNext && s.chefNo < T.CHEF_ASKS.length; };
const chefReady = () => { const s = sim.s; return s.room === 'kitchen' && !s.quest && !s.qdone.quick && s.peak >= s.chefNext && s.chefNo < T.CHEF_ASKS.length; };
const crateDue = () => { const s = sim.s; return s.deal && !s.quest && s.qdone.quick && !s.qdone.crate && s.peak >= TUNE.crate.peak && s.time >= (s.crateAt || 0); }, crateReady = () => crateDue() && sim.s.room === 'kitchen';
const mopReady = () => { const s = sim.s; return s.deal && s.step >= 8 && !s.quest && s.qdone.plates && !s.qdone.mop && s.time >= (s.mopAt || 0); };
const tailsDue = () => { const s = sim.s; return s.deal && !s.quest && s.qdone.crate && !!s.been_roof && !s.qdone.tails && s.peak >= TUNE.tails.peak && s.time >= (s.tailsAt || 0); }, tailsReady = () => tailsDue() && sim.s.room === 'kitchen';
// HR only asks once you have seen it happen. Refuse Chef and nobody asks: that route doesn't get help.
const thiefDue = () => { const s = sim.s; return s.deal && s.step >= 8 && !s.quest && !!s.lifted && s.qdone.quick && !s.qdone.thief && !crateDue() && !tailsDue() && s.time >= (s.thiefAt || 0); };
const QUESTS = { thief: { who: 'HR', tag: 'HR', p: () => hr, room: 'hall', text: 'Catch whoever is stealing shrimp', done: 'Go back to HR' }, tails: { who: 'Chef', tag: 'CHEF', p: () => chef, room: 'kitchen', text: 'Pick up tails, and bring them to Chef', done: 'Go back to Chef' }, crate: { who: 'Chef', tag: 'CHEF', p: () => chef, room: 'kitchen', text: 'Fetch the crate from the loading dock', done: 'Take the crate to Chef' }, mop: { who: 'the busboy', tag: 'BUSBOY', p: () => busboy, room: 'hall', text: 'Mop up puddles', done: 'Go back to the busboy' }, plates: { who: 'the busboy', tag: 'BUSBOY', p: () => busboy, room: 'hall', text: 'Pick up dirty plates', done: 'Go back to the busboy' }, quick: { who: 'Chef', tag: 'CHEF', p: () => chef, room: 'kitchen', text: 'Try Chef\'s prototypes', done: 'Go back to Chef' } };
function wantsYou() {
  const s = sim.s, q = s.quest, d = q && QUESTS[q.id]; if (d && q.id === 'tails' && q.n < q.want && sim.saving && intro?.state !== 'come' && (sim.spare <= 0 || sim.saving >= q.want - q.n || s.room === 'kitchen')) return { ...d, p: d.p(), says: 'WANTS THOSE TAILS' };
  if (heist?.state === 'run' && intro?.state !== 'come') return { p: thief, room: room(), tag: 'THIEF', says: 'IS GETTING AWAY' };
  if (d && intro?.state !== 'come') return q.n >= q.want ? { ...d, p: d.p(), ready: true } : null;
  if (intro?.state === 'come') return { p: intro.p, room: room(), tag: nameOf(intro.p).toUpperCase(), says: 'IS LOOKING FOR YOU' };
  if (busboyReady()) return { ...QUESTS.plates, p: busboy }; if (mopReady()) return { ...QUESTS.mop, p: busboy }; if (chefReady()) return { ...QUESTS.quick, p: chef }; if (crateReady()) return { ...QUESTS.crate, p: chef }; if (tailsReady()) return { ...QUESTS.tails, p: chef }; if (q?.id === 'tails' && sim.saving && (sim.spare <= 0 || sim.saving >= q.want - q.n || s.room === 'kitchen')) return { ...QUESTS.tails, p: chef, says: 'WANTS THOSE TAILS', ready: false, go: true }; if (chefOwes()) return { ...QUESTS.quick, p: chef, says: 'SAW THAT' }; if (thiefDue()) return { ...QUESTS.thief, p: hr }; return null;
}
const halo = new THREE.Group(); {
  const m = o => new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...o });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 2.6, 28, 1, true), m({ opacity: 0.16 })), ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 36).rotateX(Math.PI / 2), m({ opacity: 0.9 })); col.position.y = 1.3; ring.position.y = 0.03; halo.add(col, ring); halo.userData = { col, ring }; halo.visible = false; scene.add(halo);
}
let glowing = null, justDone = null;
function glow(p, k) { p.group.traverse(o => { const m = o.material, e = m?.emissive; if (!e) return; m.userData.dull ??= e.getHex(); if (k) e.setRGB(0.42 * k, 0.3 * k, 0.04 * k); else e.setHex(m.userData.dull); }); }
function showGiver() {
  const s = sim.s, on = ['play', 'chat'].includes(mode) && s.step >= 8 && !s.run, w = on ? wantsYou() : null, here = w && (s.room === w.room), q = s.quest, d = q && QUESTS[q.id], p = here && w.p.group.visible ? w.p : null;
  if (glowing && glowing !== p) glow(glowing, 0); glowing = p; halo.visible = !!p;
  if (p) { const b = 0.5 + 0.5 * Math.sin(clock * 4), g = p.group.position; glow(p, w.ready ? 0.55 + 0.45 * b : 0.5); halo.position.set(g.x, 0, g.z); halo.userData.ring.scale.setScalar(1 + (w.ready ? 0.16 * b : 0)); halo.userData.col.material.opacity = w.ready ? 0.13 + 0.1 * b : 0.08; }
  let tag = null; if (w && mode === 'play' && (w.ready || here)) {
    const door = here ? null : s.room === 'hall' ? W.portals.find(d => d.to === w.room) : W.rooms[s.room].exit, x = p ? p.group.position.x : door?.x, z = p ? p.group.position.z : door?.z;
    if (x !== undefined) { const at = onScreen(x, here ? 2.25 : 2.3, z), m = Math.round(Math.hypot(x - me.x, z - me.z)), name = here ? w.tag : `${w.tag} (${w.room === 'hall' ? 'AT THE PARTY' : 'IN THE ' + w.room.toUpperCase()})`; tag = { ...at, y: Math.max(16, at.y), text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}${w.ready ? `RETURN TO ${name}` : `${name} ${w.says || 'HAS A JOB'}`} ${m} m${at.side > 0 ? ' ▶' : ''}`, ready: w.ready }; }
  }
  ui.giver(tag);
  if (justDone && clock > justDone.until) justDone = null;
  ui.quest(s.step < 8 || s.run || mode === 'dialog' ? null : d ? { who: `For ${d.who}`, text: q.n >= q.want ? d.done : d.text, n: q.n, want: q.want } : justDone ? { who: `For ${justDone.who}`, text: justDone.text, n: justDone.want, want: justDone.want, over: true } : null);
}
// Enough puddles to practise on, spread about the hall and not under your feet
const puddles = () => floorMess.filter(m => m.kind === 'puke' && m.z < 0 && Math.abs(m.x) < 14);
function spill(n) {
  const spots = [[-3.5, -9.6], [3.2, -18.4], [-7.6, -10.6], [6.8, -12], [1.5, -24.6], [-2.6, -17.4], [4, -8.2]].filter(([x, z]) => Math.hypot(x - me.x, z - me.z) > 3.5 && !puddles().some(m => Math.hypot(m.x - x, m.z - z) < 2)).sort(() => Math.random() - 0.5);
  while (puddles().length < n && spots.length) { const [x, z] = spots.pop(), p = { x, z }; resolve(p, 0.4); drop(p.x, p.z, 'puke'); }
}
function teachMop() {
  // Only point at a mop, or a puddle, that you can see from here
  const clear = o => { const d = Math.hypot(o.x - me.x, o.z - me.z), k = 1 - 0.6 / d; return d > 1 && !blocked(me.x, me.z, me.x + (o.x - me.x) * k, me.z + (o.z - me.z) * k, true); };
  spill(TUNE.mopQuest.want); const m = W.mops.find(m => !m.room && clear(m)), p = puddles().sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0], mop = m && { x: m.x, y: 0.15, z: m.z, fov: Math.max(14, 130 / Math.hypot(m.x - me.x, m.z - me.z)) }, spot = { x: p.x, y: 0.02, z: p.z };
  say([[BUS, 'Mops are found in the yellow buckets. There\'s one by the restrooms and one by the patio door. Click one to take it.', mop], [BUS, 'Stand over a puddle and hold click until it\'s gone.', spot], [YOU, 'And then I find a bin?'], [BUS, 'There\'s nothing to carry. It goes back in the bucket. A dirty plate is five mess. A puddle is forty.'], [YOU, 'Why so much?'], [BUS, 'Have you seen it?', spot], [BUS, 'Press Q when you\'re done and the mop goes back. Three puddles right now. I\'ll be over here, facing the wall.']],
    () => { sim.startQuest('mop', TUNE.mopQuest.want); findMop = clock + 60; });
}
function talkHR() {
  const s = sim.s, q = s.quest, H = T.THIEF.hr; hr.goal = null; hr.wait = 6; faceMe(hr);
  if (q?.id === 'thief' && q.n < q.want) return say([['HR', deal('hr waiting', H.waiting)]]);
  if (q?.id === 'thief') return say(H.done, () => { const n = Math.floor(Math.min(s.peak * THIEF.bonus, THIEF.most)); sim.finishQuest(); sim.gain(n); audio.fanfare(); ui.toast(`You disposed of the evidence. +${ui.fmt(n)} shrimp.`, 'big', 7000); s.memory = 'Preventing losses'; nextThief = 20; save('q-thief'); });
  if (thiefDue()) return ask(hr, 'HR', H.ask, [['Who\'s taking it?', () => say(H.brief, () => { sim.startQuest('thief', THIEF.want); nextThief = 5; ui.toast('Catch the thief three times. They go after people with shrimp. Sprint with Shift.', 'big', 7000); })], ['I hadn\'t noticed.', () => { s.thiefAt = s.time + 120; }]]);
}
function talkBusboy() {
  const s = sim.s, q = s.quest;
  if (q?.id === 'plates' && q.n >= q.want) return say([[BUS, 'Twelve plates. I counted. Thank you!'], [BUS, 'There\'s wine behind the bar that isn\'t on the menu. Tell them I sent you.'], [BUS, 'And thanks for the shrimp tails. Chef wants every one of them.'], [YOU, 'The tails? What for?'], [BUS, 'Where I trained, the shrimp tails go out with the trash.'], [YOU, 'And here?'], [BUS, 'Here they have a different purpose.']], () => { sim.finishQuest('wine'); s.mopAt = s.time + TUNE.mopQuest.wait; s.memory = 'Earning the good wine'; save('q-plates'); });
  if (q?.id === 'plates') return say([[BUS, `${q.want - q.n} more plates. They're on the tables. They're always on the tables.`]]);
  if (busboyReady()) return ask(busboy, BUS, 'I have forty plates out there and two hands. If you bus twelve of them, I\'ll owe you something.', [['I\'ll bus the plates.', () => { sim.startQuest('plates', TUNE.platesQuest.want); ui.toast('Pick up 12 dirty plates.', 'big', 5000); }], ['Not right now.', null]]);
  if (q?.id === 'mop' && q.n >= q.want) return say([[BUS, 'You did it all!'], [YOU, 'Isn\'t that what you wanted?'], [BUS, 'It is. I\'d just never seen someone do it.'], [BUS, `The staff passed a hat. It\'s ${TUNE.mopQuest.pay} mess.`], [BUS, 'If it ever stops being worth your time, just stop. Nobody wants to go back to doing it.']], () => { dropMop(); sim.finishQuest(); s.banked += TUNE.mopQuest.pay; s.memory = 'Learning to mop'; save('q-mop'); });
  if (q?.id === 'mop') { if (s.mop === null) findMop = clock + 20; return say([[BUS, s.mop === null ? 'The mops are in the yellow buckets. I\'d hand you one, but I\'d have to touch it.' : `${q.want - q.n} to go. Stand over it and hold click. Breathe through your mouth.`]]); }
  if (mopReady()) return ask(busboy, BUS, 'People have started being sick on the floor. There\'s a mop. Nobody will make eye contact with it. If you mop up, it\'ll count as more mess.', [['I\'ll do it. How does it work?', teachMop], ['Not right now.', () => { s.mopAt = s.time + 60; }]]);
  if (stress > 0.6) return say([[BUS, pickOne(T.CLEANERS[2])]]); if (!s.deal) return say([[BUS, 'Do you know how many napkins are on this floor? I do.']]);
  const k = s.qdone.quick ? 'after' : s.been_kitchen ? 'seen' : 'before'; say(deal('busboy ' + k, T.BUSBOY[k]).map((l, i) => [i % 2 ? YOU : BUS, l]));
}
// Something in the freezer wants out. Each knock is [when, how hard].
let dented = false, knocks = [], knockT = 0, nextKnock = 25;
function rattle(list = [[0, 1], [0.32, 0.7], [0.85, 1.3]]) { knocks = list.map(k => [...k]); knockT = 0; }
function freezer(dt) {
  if (room() !== 'kitchen') { knocks = []; return; } const s = sim.s, d = W.freezerDoor; W.dent.visible = !!s.qdone.tails || dented; let x = 0, z = 0, turn = 0; knockT += dt;
  if (mode === 'play' && (s.quest?.id === 'quick' || s.qdone.quick) && !knocks.length && (nextKnock -= dt) < 0) { nextKnock = s.qdone.crate ? rnd(12, 26) : rnd(22, 50); rattle(s.qdone.crate ? pickOne([[[0, 0.9], [0.2, 0.9], [0.7, 1.3]], [[0, 0.7], [0.45, 0.7], [0.9, 0.7], [1.5, 1.6]]]) : pickOne([[[0, 0.6]], [[0, 0.5], [0.3, 0.8]], [[0, 0.8], [0.25, 0.5], [0.5, 1]]])); }
  for (const k of knocks) { const t = knockT - k[0]; if (t < 0) continue; if (!k[2]) { k[2] = true; audio.thud(); if (near(W.freezer, 12)) shake = Math.max(shake, 0.18 * k[1]); } const e = k[1] * Math.exp(-t * 5.5); z += e * 0.1 * Math.abs(Math.cos(t * 26)); x += e * 0.045 * Math.sin(t * 61); turn += e * 0.05 * Math.sin(t * 47); }
  if (knocks.length && knockT > knocks.at(-1)[0] + 1.2) { knocks = []; x = z = turn = 0; }
  d.position.set(94 + x, 1.1, -56.44 + z); d.rotation.set(0, turn * 0.5, turn);
}
const chefOwes = () => { const s = sim.s; return !!s.inhaled && !s.cellar.reserve && s.room === 'kitchen'; };
const RESERVE = [['Chef', 'And this is for you. My own reserve. I\'ve been saving it for someone who eats like that.'], ['Chef', 'The bartender will pour it. It goes down easy. The first glass does.']];
function giveReserve() { sim.s.cellar.reserve = true; audio.fanfare(); ui.toast(`CHEF'S RESERVE, at the bar for ${sim.price('reserve')} mess. It takes you straight to ${DRINKS.reserve.lift}% without making you sick. After that, it's liquor.`, 'big', 10000); }
// ---------- The shrimp who talk ----------
// Only once Chef's prototypes have been tried, and only while you are drunk enough. Everything waits while one is speaking to you.
const { stage: sober, folk, step: stepFolk } = buildFolk(W, scene); for (const id in folk) ui.names[id] = T.FOLK[id].name;
let quiet = -99, gulped = null, warm = 3, napkinTill = -99, callT = 0;
const folkThere = f => sim && (f.id !== 'susan' || sim.s.folk?.kevin) && sim.s.qdone.quick && sim.s.folk?.[f.id] !== 'eaten' && sim.s.room === f.room && sim.tier >= f.tier;
// Only Vibing lets you see them. `sight` is how long they last once you stop. You can hear them before that.
let missing = 0;      // counts down to noticing that the first one has gone
let sight = 0; const folkSeen = f => sight > 0 && folkThere(f), metAny = () => Object.keys(sim.s.folk || {}).length > 0;
// The first one you ever see: you stop, look at it, and talk to yourself
function firstSight() {
  const s = sim.s; if (s.sawFolk || metAny() || mode !== 'play' || s.run || intro || chat || gulped || raid || s.step < 8 || clock < quiet || !sim.onEdge) return;
  const f = Object.values(folk).filter(f => f.seen > 0.7 && Math.hypot(f.x - me.x, f.z - me.z) < TUNE.folk.notice && !blocked(f.x, f.z, me.x, me.z)).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; if (!f) return;
  s.sawFolk = f.id; release(); callOff(Math.max(nextTalk, 20)); audio.hush = true; const at = folkAt(f, 0.15);
  say([...T.SIGHT.before, ...T.SIGHT[f.id], ...T.SIGHT.after].map(l => [YOU, l, at]), () => { audio.hush = false; sight = Math.max(sight, TUNE.folk.linger * 2); me.yaw = Math.atan2(me.x - f.x, me.z - f.z); me.pitch = Math.atan2(f.y + 0.16 - me.h, Math.hypot(f.x - me.x, f.z - me.z)); s.memory = 'Seeing a shrimp clearly'; });
}
const folkAt = (f, up = 0.13) => ({ x: f.x, y: f.y + up, z: f.z, fov: Math.max(9, Math.min(60, 2 * Math.atan(0.42 / Math.hypot(f.x - me.x, f.y + up - me.h, f.z - me.z)) * 180 / Math.PI)) });
function meetFolk(f) {
  const t = T.FOLK[f.id], s = sim.s, at = folkAt(f, 0.06); release(); callOff(Math.max(nextTalk, 10));
  const gone = f.id === 'susan' && s.folk.kevin === 'eaten'; if (s.folk?.[f.id] === 'spared') return say([[t.name, gone ? t.lieAfter : t.after, at]]);
  const n = sim.folkWorth, p = { group: { position: { x: f.x, y: 0, z: f.z } } };
  const meet = () => { ask(p, t.name, t.beg, [[gone ? `"${t.lie}"` : f.id === 'susan' ? 'Tell her where Kevin is' : `Let ${t.name} be`, () => { sim.spareFolk(f.id); if (gone) audio.gulp(); say([gone ? ['', '(Susan goes back to looking.)', at] : [t.name, t.spared, at]], () => { napkinTill = clock + 5; s.memory = `Meeting ${t.name}`; save('folk-' + f.id); }); }], [`Eat ${t.name} (+${ui.fmt(n)} shrimp)`, () => eatFolk(f, n)]]); Object.assign(chat, { still: true, at, folk: f }); };
  if (t.open.length) say(t.open.map(l => [t.name, l, at]), meet); else meet();
}
// Nothing follows it: no cheer, no comment, no music. Five seconds.
function eatFolk(f, n) {
  quiet = clock + 0.9 + TUNE.folk.quiet; gulped = { f, t: 0, n, from: f.g.position.clone() }; audio.hush = true; callOff(Math.max(nextTalk, 14)); ANIM.mess({ x: f.x, y: f.y + 0.15, z: f.z });
}
function folkStep(dt) {
  if (gulped) {
    const g = gulped, f = g.f; g.t += dt; const k = Math.min(1, g.t / 0.9), e = k * k * (3 - 2 * k), m = V.set(0, -0.2, -0.22).applyMatrix4(camera.matrixWorld);
    f.g.position.lerpVectors(g.from, m, e); f.g.position.y += Math.sin(k * Math.PI) * 0.12; f.g.scale.setScalar(1 - 0.45 * e);
    if (k >= 1) { f.g.position.copy(g.from); f.g.scale.setScalar(1); f.seen = 0; gulped = null; audio.chomp(); sim.eatFolk(f.id, g.n); audio.still = true; }
  } else if (audio.still && clock >= quiet) audio.still = audio.hush = false;
  if (sim?.onEdge) sight = Math.max(sight, TUNE.folk.linger); else if (mode === 'play' && sight > 0 && (sight -= dt) <= 0 && sim.s.sawFolk && !sim.s.missedFolk && !sim.s.run && Object.values(folk).some(f => f.seen > 0.5)) missing = 1.2;      // long enough to watch it fade
  if (boss.on) missing = 0; if (missing > 0 && mode === 'play' && (missing -= dt) <= 0) { missing = 0; if (!sim.onEdge && !sim.s.run) { sim.s.missedFolk = true; say(T.SIGHT.lost.map(l => [YOU, l])); } }
  const on = stepFolk(dt, clock, me, f => warm > 0 || ending.on ? warm > 0 || ending.shows(f) : mode !== 'title' && mode !== 'mirror' && folkSeen(f), chat?.folk, gulped?.f); if (vision) vision.sober = on; if (warm > 0 && vision) warm--;
  let w = null;
  if (mode === 'play' && clock > quiet && sim && !boss.on && !sim.s.run && sim.s.qdone.quick) {
    const f = Object.values(folk).filter(f => folkThere(f) && !sim.s.folk?.[f.id]).map(f => [Math.hypot(f.x - me.x, f.z - me.z), f]).sort((a, b) => a[0] - b[0])[0];
    if (f && f[0] < TUNE.folk.hear) {
      callT += dt; const c = callT % 5.5, turn = Math.floor(callT / 5.5), call = T.FOLK[f[1].id].call; if (c < 3) { const at = onScreen(f[1].x, f[1].y + 0.42, f[1].z); w = { ...at, text: call[turn % call.length], k: (Math.min(1, c * 2, (3 - c) * 2) * (0.45 + 0.55 * (1 - f[0] / TUNE.folk.hear))).toFixed(2) }; }
    }
  }
  if (sim && !boss.on) firstSight();      /* not during the fight */
  ui.whisper(w); ui.showNapkin(clock < napkinTill && mode === 'play' ? sim.s.folk : null);
}
// ---------- Vendor Delivery ----------
const atCrate = () => ({ x: W.crate.g.position.x, y: 0.7, z: W.crate.g.position.z }), CUE = { dock: () => ({ x: DOCK.door.x, y: 1.4, z: DOCK.door.z }), crate: atCrate, freezer: () => W.freezer, crew: () => { const f = crew.focus; return { get x() { return f.x; }, get y() { return f.y; }, get z() { return f.z; }, get fov() { return Math.max(24, Math.min(58, 230 / Math.hypot(f.x - me.x, f.z - me.z))); } }; } };
const crew = buildCrew(W, scene, { makePerson, textSign, resolve, audio, cook: locals[1], bump: k => bumpCrate(k), jolt: k => { shake = Math.max(shake, k); }, nudge: (x, z, r) => { const dx = me.x - x, dz = me.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { me.x = x + dx / d * r; me.z = z + dz / d * r; resolve(me, 0.32); } } });
const DO = { lean: () => rattle([[0.2, 1], [0.5, 0.5]]), dent: () => { dented = true; audio.thud(); rattle([[0, 2]]); }, bump: () => bumpCrate(1.4), crew: () => { const { x, z } = W.crate.g.position; sim.s.crate = null; moveCrate(1e5, 1e5); knocks = []; return crew.start(x, z); }, stow: () => { knocks = []; return crew.stow(); }, carry: () => { knocks = []; return crew.carry(chef); }, two: () => rattle([[0.6, 0.8], [0.85, 0.6], [1.5, 1.2], [1.65, 1.1], [2.3, 1.5]]) };
const crateLines = list => list.map(([who, text, at, act]) => [who, text, CUE[at]?.(), act && DO[act]]);
const crateNear = () => { const c = sim.s.crate; return c && c.room === 'kitchen' && room() === 'kitchen' && (c.held || Math.hypot(c.x - chef.home.x, c.z - chef.home.z) < 3.6); };
function dockScene() { say(crateLines(T.CRATE.dock), () => { sim.s.signed = true; ui.toast('Click the crate to push it. Take it to Chef.', 'big', 6000); }); }
function bumpCrate(k) { W.crate.bump = 0; W.crate.hard = k; audio.thud(); shake = Math.max(shake, 0.16 * k); }
function moveCrate(x, z) { const C = W.crate, c = sim.s.crate, down = c && !c.held && c.room === room(); if (c) { c.x = x; c.z = z; } C.g.position.set(x, 0, z); C.g.visible = !!c && c.room === room(); Object.assign(C.box, down ? { x0: x - 0.5, x1: x + 0.5, z0: z - 0.46, z1: z + 0.46 } : { x0: 1e5, x1: 1e5 + 0.1, z0: 1e5, z1: 1e5 + 0.1 }); }
function takeCrate() { const s = sim.s; if (sim.tongsBusy()) return attempt('tongs'); if (!s.signed) return dockScene(); s.crate.held = true; s.tug = 1.6; moveCrate(s.crate.x, s.crate.z); release(); mouse.fresh = false; audio.noise(0.25, 220, 0.35); sim.questStep('crate'); }
function putCrate() { const s = sim.s; if (!s.crate?.held) return; s.crate.held = false; const q = { x: s.crate.x, z: s.crate.z }; resolve(q, 0.5); moveCrate(q.x, q.z); resolve(me, 0.32); audio.noise(0.15, 200, 0.4); }
// It leans toward the freezer, and takes you with it
let tugT = 0, tugX = 0, tugZ = 0, idleBump = 4;
function crateStep(dt) {
  const s = sim.s, c = s.crate, C = W.crate; C.bump += dt; { const e = (C.hard || 0) * Math.exp(-C.bump * 6), i = C.inner; i.position.set(e * 0.05 * Math.sin(C.bump * 55), Math.abs(e * 0.07 * Math.cos(C.bump * 24)), 0); i.rotation.z = e * 0.06 * Math.sin(C.bump * 38); }
  if (!c) { if (!crew.busy) C.g.visible = false; return; } if (C.g.visible !== (c.room === room()) || C.g.position.x !== c.x) moveCrate(c.x, c.z); if (c.room !== room()) return;
  if (!c.held) { if (mode === 'play' && (idleBump -= dt) < 0) { idleBump = rnd(3, 7); if (near(c, 9)) bumpCrate(rnd(0.5, 1)); } return; }
  if (mode !== 'play') return; if (s.run || s.seat || Math.hypot(c.x - me.x, c.z - me.z) > 2.6) return putCrate();
  if ((s.tug -= dt) < 0) { const [a, b] = TUNE.crate.tug, to = c.room === 'kitchen' ? W.freezer : W.rooms.dock.exit, dx = to.x - me.x, dz = to.z - me.z, d = Math.hypot(dx, dz) || 1; s.tug = rnd(a, b); tugT = 0.45; tugX = dx / d * 1.5; tugZ = dz / d * 1.5; bumpCrate(rnd(0.9, 1.5)); if (!s.tugged) { s.tugged = true; ui.toast(c.room === 'kitchen' ? 'It\'s pulling toward the freezer.' : 'It\'s pulling toward the kitchen.', 'big', 4500); } }
  if (tugT > 0) { tugT -= dt; me.x += tugX * dt; me.z += tugZ * dt; resolve(me, 0.32); }
  let q = null; for (const d of [1.1, 0.9, 0.75]) { const x = me.x - Math.sin(me.yaw) * d, z = me.z - Math.cos(me.yaw) * d; if (!blocked(me.x, me.z, x, z)) { q = { x, z }; break; } } if (!q) return;
  resolve(q, 0.5); const k = Math.min(1, dt * 10), x = c.x + (q.x - c.x) * k, z = c.z + (q.z - c.z) * k, went = Math.hypot(x - c.x, z - c.z); if (blocked(c.x, c.z, x, z)) return; moveCrate(x, z); C.g.rotation.y = me.yaw; if ((rumble += went) > 0.24) { rumble = 0; audio.noise(0.08, 120 + Math.random() * 50, 0.2); }
}
// ---------- The roof ----------
const someoneBelow = () => W.walker.g.visible && Math.abs(W.walker.g.position.x - me.x) < 10;
let raid = null, nextRaid = 7; const GULL = TUNE.gull, handSpot = () => { const f = camera.getWorldDirection(new THREE.Vector3()); return { x: me.x + f.x * 0.3 - f.z * 0.4, y: me.h - 0.35, z: me.z + f.z * 0.3 + f.x * 0.4 }; };
function raidTarget() {
  const s = sim.s; if (s.hand.length && (s.hand[0].held || !s.fromPlatter) || !s.hand.length && s.plate.length) return { at: handSpot, take: () => sim.robbed() };
  const p = W.platters.find(p => p.type === 'aged'); return p.left > 0 ? { at: () => ({ x: p.x, y: 1.1, z: p.z }), take: () => { if (p.left <= 0) return null; p.left--; return { type: 'aged' }; } } : null;
}
// How far off the middle of your view something is, in radians
const offCenter = v => { const f = camera.getWorldDirection(new THREE.Vector3()), d = new THREE.Vector3(v.x - camera.position.x, v.y - camera.position.y, v.z - camera.position.z).normalize(); return Math.acos(Math.max(-1, Math.min(1, f.dot(d)))); };
function flyOff(g, state) { const taken = W.gulls.map(o => o.at), free = W.perches.filter(p => !taken.includes(p) || p === g.at).sort((a, b) => Math.hypot(a.x - g.g.position.x, a.z - g.g.position.z) - Math.hypot(b.x - g.g.position.x, b.z - g.g.position.z)); g.at = state === 'away' ? free.at(-1) : free[0]; g.state = state; g.t = 0; g.from.copy(g.g.position); raid = raid?.g === g ? null : raid; }
function roofStep(dt) {
  const s = sim.s, w = W.walker; W.smoke(room() === 'roof' ? dt : 0, TUNE.smoke); if (room() !== 'roof') { w.g.visible = false; if (raid) flyOff(raid.g, 'shy'); return; }
  if (w.g.visible) { const p = w.g.position; p.x += w.dir * 2 * dt; p.y = ROOF.street + Math.abs(Math.sin(clock * 6)) * 0.08; if (Math.abs(p.x - ROOF.cx) > 36) { w.g.visible = false; w.wait = rnd(...TUNE.walker); } } else if ((w.wait -= dt) < 0) { w.dir = Math.random() < 0.5 ? -1 : 1; w.g.position.x = ROOF.cx - w.dir * 35; w.g.visible = true; }
  const t = !s.run && mode === 'play' && raidTarget();
  if (!raid && t && !reading && (nextRaid -= dt) < 0) { const g = W.gulls.filter(g => g.state === 'sit').sort((a, b) => offCenter(b.g.position) - offCenter(a.g.position))[0]; if (g) { nextRaid = rnd(...GULL.every); raid = { g, t: 0, seen: 0 }; g.state = 'raid'; g.t = 0; g.from.copy(g.g.position); audio.caw(); if (!s.raided) { s.raided = true; ui.toast('A seagull wants your shrimp. Look straight at it.', 'bad big', 5000); } } }
  let dark = 0;
  for (const g of W.gulls) {
    const p = g.g.position, air = g.state !== 'sit'; g.t += dt; let to = null, k = 0, up = 0;
    if (g.state === 'raid') {
      if (!t || raid?.g !== g) { flyOff(g, 'shy'); continue; }      // nothing to take, or a save was loaded mid-dive to = t.at(); k = Math.min(1, g.t / GULL.fly); up = 1.5; raid.t = g.t; dark = 0.5 * k;
      if (offCenter(p) < GULL.cone && g.t > 0.35 && k < 0.9) raid.seen += dt; if (raid.seen > GULL.stare) { flyOff(g, 'shy'); if ((s.stared = (s.stared || 0) + 1) < 4) ui.toast(['It saw you looking. It was just passing.', 'The seagull remembers it has somewhere to be.', 'The seagull is very interested in a pipe.'][s.stared - 1], '', 3500); continue; }
      if (k >= 1) { const got = t.take(); flyOff(g, 'away'); if (got) { g.loot.visible = true; g.loot.geometry = modelOf(got); audio.caw(); audio.noise(0.18, 900, 0.3); ui.toast(`A seagull took your ${SHRIMP[got.type || 'cocktail'].name.toLowerCase()}. Look at them and they stop.`, 'bad', 4500); } continue; }
    } else if (air) { to = g.at; k = Math.min(1, g.t / (g.state === 'away' ? 3.4 : 1.5)); up = g.state === 'away' ? 3.2 : 0.9; if (k >= 1) { g.state = 'sit'; g.t = 0; g.loot.visible = false; p.set(to.x, to.y, to.z); } }
    if (air && to) { const e = k * k * (3 - 2 * k), x = g.from.x + (to.x - g.from.x) * e, z = g.from.z + (to.z - g.from.z) * e; g.g.rotation.y += Math.atan2(Math.sin(Math.atan2(to.x - p.x, to.z - p.z) - g.g.rotation.y), Math.cos(Math.atan2(to.x - p.x, to.z - p.z) - g.g.rotation.y)) * Math.min(1, dt * 8); p.set(x, g.from.y + (to.y - g.from.y) * e + Math.sin(k * Math.PI) * up, z); }
    else g.g.rotation.y += Math.atan2(Math.sin(g.at.yaw - g.g.rotation.y), Math.cos(g.at.yaw - g.g.rotation.y)) * Math.min(1, dt * 4);
    const flap = air && g.state !== 'sit'; for (const { p: wing, k: side } of g.wings) { wing.rotation.z = flap ? side * Math.sin(clock * 13) * 0.65 : side * -1.2; wing.rotation.y = flap ? 0 : side * 1.25; wing.scale.setScalar(flap ? 1.35 : 0.8); }
    g.body.rotation.x = flap ? 0.18 : 0; if (!flap) { if ((g.look -= dt) < 0) { g.look = rnd(0.8, 3); g.turn = rnd(-1.1, 1.1); } g.head.rotation.y += ((g.turn || 0) - g.head.rotation.y) * Math.min(1, dt * 12); } else g.head.rotation.y = 0;
  }
  W.gullShade.material.opacity = dark; if (raid) W.gullShade.position.set(raid.g.g.position.x, 0.02, raid.g.g.position.z);
}
function talkChef() {
  const s = sim.s, q = s.quest;
  if (q?.id === 'crate' && crateNear()) { putCrate(); return say(crateLines(T.CRATE.done), () => { sim.finishQuest('moonshine'); s.memory = 'Signing for one shrimp'; save('q-crate'); }); }
  if (q?.id === 'crate') return say([['Chef', s.crate?.room === 'dock' && !s.signed ? T.CRATE.waiting : 'Where is it? It doesn\'t like being left.', s.crate?.room === 'kitchen' ? atCrate() : CUE.dock()]]);
  if (q?.id === 'tails') {
    const n = sim.saving, was = q.n; if (!n && q.n < q.want) return say([['Chef', deal('no tails', T.TAILS.none)]]); const g = chef.group.position; if (n) pour(n, 0, { x: g.x, y: 1.15, z: g.z + 0.9 }); sim.giveTails(); audio.gulp();
    if (q.n >= q.want) return say(crateLines(T.TAILS.done), () => { sim.finishQuest(); s.memory = 'The Ultimate Appetizer'; save('q-tails'); });
    const mark = T.TAILS.marks.find(([m]) => was < m && q.n >= m); return say([['Chef', deal('tails', T.TAILS.some)(q.n.toLocaleString('en-US'))], ...(mark ? [['', mark[1], W.freezer, () => rattle([[0.3, 0.9], [0.7, 1.2]])]] : [])], () => save('tails'));
  }
  if (tailsReady() && !chefOwes()) return ask(chef, 'Chef', T.TAILS.ask, [['What does it need?', () => say(crateLines(T.TAILS.brief(ui.fmt(Math.floor(s.shrimp)))), () => { sim.startQuest('tails', TUNE.tails.want); ui.toast('Pick up shrimp tails, loose or on dirty plates, and take them to Chef. Bins and the busboy will leave you the tails.', 'big', 7000); })], ['I\'m busy.', () => { s.tailsAt = s.time + TUNE.tails.wait; }]]);
  if (crateReady() && !chefOwes()) return ask(chef, 'Chef', T.CRATE.ask, [['What was delivered?', () => say(crateLines(T.CRATE.brief), () => { s.crate = { room: 'dock', ...DOCK.crate, held: false }; s.signed = false; s.open.dock = true; delete s.been_dock; sim.startQuest('crate', 1); })], ['I\'m busy.', () => { s.crateAt = s.time + TUNE.crate.wait; }]]);
  if (q?.id === 'quick' && q.n >= q.want) return say([['Chef', 'Thoughts?'], [YOU, 'One of them twitched.'], ['Chef', 'Which one?'], [YOU, 'Is that the feedback you need?'], ['Chef', 'That\'s the only feedback I need.'], ['Chef', 'Also, the fact you survived is a good sign.'], ['Chef', 'Tell the bar you\'re drinking from the top shelf. Say it was me. Don\'t say why.'], ['', '(Something bumps against the inside of the freezer door. Once, politely.)', W.freezer, () => rattle([[0.9, 0.8]])]], () => { sim.finishQuest('top'); s.memory = 'Giving quick feedback'; save('q-quick'); });
  if (chefOwes() && !chefReady()) return say([['Chef', 'You inhaled it. The whole tank. I\'ve only read about that.'], [YOU, 'Is that bad?'], ['Chef', 'It\'s the nicest thing anyone has done with my food.'], ...RESERVE], () => { giveReserve(); save('reserve'); });
  if (q?.id === 'quick') return say([['Chef', 'The counter. Three of them. They have numbers. Don\'t ask about the numbers.']]);
  if (benchNow() && benchNow() !== 'pot' && !s.benched) { s.benched = true; return say([['Chef', T.BENCH[benchNow()]]]); }
  if (s.qdone.tails) return say([['Chef', s.peak >= 1e9 ? T.TAILS.late : deal('resting', T.TAILS.idle)]]);
  if (s.qdone.crate) return say([['Chef', pickOne(T.CRATE.idle)]]); if (s.qdone.quick) return say([['Chef', pickOne(['I\'m writing it all down. It\'s all going in.', 'Do you hear that? No? Good.', 'It\'s nearly the size of an idea.'])]]);
  if (q || s.peak < s.chefNext || s.chefNo >= T.CHEF_ASKS.length) return say([['', '(Chef looks over, nods, and goes back to it.)']]);
  ask(chef, 'Chef', T.CHEF_ASKS[s.chefNo], [['What do you need?', () => say([['Chef', 'I\'m working on an appetizer. The... ULTIMATE appetizer! The appetizer to end all others! The one spoken of in culinary legend.'],
    ['Chef', 'Some say I\'m mad. Others, that I\'m a heretic. But you? ' + (s.inhaled ? 'I just saw you literally inhale an entire fishing boat\'s hold.' : 'I just saw you consume an entire fishing boat\'s hold.')],
    ['Chef', 'So I think you and I might be alike, in ways. I think you might be able to appreciate what I\'m trying to accomplish here.'],
    ['', '(The freezer door shakes.)', W.freezer, () => rattle([[0.9, 0.9], [1.25, 0.7], [1.8, 1.3], [2.5, 1.1]])],      // once you are looking
    ['Chef', 'I need someone with your... special abilities to help me test the early prototypes of my creation.'],
    ['Chef', 'There are three. Try them, and tell me how they feel.'], [YOU, 'How I feel, or how the shrimp feel?'], ['Chef', '...'], ['Chef', 'That\'s for you to decide.'], ...(chefOwes() ? RESERVE : [])], () => { if (chefOwes()) giveReserve(); sim.startQuest('quick', TUNE.chefWants); ui.toast('Try the three prototypes on Chef\'s counter.', 'big', 5500); })], ['I\'m busy.', () => { s.chefNo++; s.chefNext = s.peak * 2; }]]);
}
// Nobody stands between you and what you are being shown. Anyone who does steps aside; someone sitting down can't, so they are not drawn until it is over.
const aside0 = new Map(), hiddenNow = new Set(), fixed = [bartender, ceo, ...locals];
function inTheWay(p, x, z, to) {
  const dx = to.x - me.x, dz = to.z - me.z, L = Math.hypot(dx, dz) || 1, k = ((x - me.x) * dx + (z - me.z) * dz) / L, off = ((x - me.x) * dz - (z - me.z) * dx) / L, f = Math.max(0, Math.min(1, k / L));
  if (k < -0.2 || k > L + (to.who ? -0.2 : 0.7) || me.h + ((to.y ?? 1.5) - me.h) * f > (p.dine?.sat ? 1.7 : 2.3)) return null;      // to the top of a party hat
  const need = 0.5 + 0.35 * f; return Math.abs(off) < need ? { dx: dx / L, dz: dz / L, off, need } : null;
}
function part(to, dt, now) {
  to.who = (to.y ?? 1.5) > 0.9 && (to.y ?? 1.5) < 1.6 && solidPeople.find(p => Math.hypot(p.group.position.x - to.x, p.group.position.z - to.z) < 0.3);
  for (const p of solidPeople) {
    if (p === to.who || hiddenNow.has(p) || crew.who.includes(p)) continue; const g = p.group.position;
    if (!p.parting || !p.parting.ok(to)) {
      p.parting = null; const w = inTheWay(p, g.x, g.z, to); if (!w) continue;
      if (p.dine?.sat) { p.group.visible = false; hiddenNow.add(p); continue; }
      let q = null; for (const extra of [0.12, 0.5, 0.9]) for (const s of w.off < 0 ? [-1, 1] : [1, -1]) { if (q) break; const m = s * (w.need + extra) - w.off, c = { x: g.x + w.dz * m, z: g.z - w.dx * m }; resolve(c, 0.35); if (!inTheWay(p, c.x, c.z, to) && Math.hypot(c.x - me.x, c.z - me.z) > 0.45) q = c; }
      if (!q) { p.group.visible = false; hiddenNow.add(p); continue; }      // wedged in: same as sitting
      if (fixed.includes(p) && !aside0.has(p)) aside0.set(p, { x: g.x, z: g.z }); p.goal = null; p.parting = { ...q, ok: t => !inTheWay(p, q.x, q.z, t) };
    }
    const q = p.parting, dx = q.x - g.x, dz = q.z - g.z, d = Math.hypot(dx, dz), v = now || !inView(g) ? d : Math.min(d, dt * 3.2); if (d < 0.01) { p.parting = null; continue; }
    g.x += dx / d * v; g.z += dz / d * v;
  }
}
function unpart(dt) {                    // it's over: back to your posts
  for (const p of hiddenNow) p.group.visible = true; hiddenNow.clear(); for (const p of solidPeople) p.parting = null;
  for (const [p, h] of aside0) { const g = p.group.position, dx = h.x - g.x, dz = h.z - g.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * 1.6); if (d < 0.02 || d > 4) { aside0.delete(p); continue; } g.x += dx / d * v; g.z += dz / d * v; }
}
// ---------- The CEO has a few words ----------
let shake = 0, dark = false;
// A power cut: pitch black for a second, then just enough to make out shapes. The lights come back one at a time.
let outAt = -99, backAt = -99, lamps = null, lampsOn = 99; const LAMP = 0.16;
function setDark(on) { if (on === dark) return; dark = on; if (on) outAt = clock; else { backAt = clock; lampsOn = 0; } }
function renderLit() {
  const since = clock - (dark ? outAt : backAt); lamps ??= (() => { const all = []; scene.traverse(o => { if (o.isLight && o !== handLight && !o.isHemisphereLight && !(o.parent === scene && o.position.z > 0)) all.push(o); }); return all.sort((a, b) => a.getWorldPosition(new THREE.Vector3()).x - b.getWorldPosition(new THREE.Vector3()).x); })();
  const total = lamps.length * LAMP + 0.3; if (!dark && since > total) return vision.render();
  const sky = scene.children.find(o => o.isHemisphereLight), faint = 0.5, glow = dark ? since < 1 ? 0 : Math.min(faint, (since - 1) * 0.35) : faint + (1 - faint) * Math.min(1, since / total), n = dark ? 0 : Math.floor(since / LAMP);
  if (!dark && n > lampsOn) { lampsOn = n; audio.noise(0.03, 2600, 0.07); }
  const was = lamps.map(l => l.intensity), skyWas = sky.intensity, exposure = renderer.toneMappingExposure, hand = handLight.intensity;
  lamps.forEach((l, i) => { if (i >= n) l.intensity = 0; }); sky.intensity *= glow; handLight.intensity *= glow; renderer.toneMappingExposure *= dark ? since < 1 ? 0.06 : 0.75 : 0.75 + 0.25 * Math.min(1, since / total);
  vision.render(); lamps.forEach((l, i) => l.intensity = was[i]); sky.intensity = skyWas; handLight.intensity = hand; renderer.toneMappingExposure = exposure;
}
let cracked = true;
function speech() {
  if (sim.s.speech === TUNE.goal) { sim.s.speech = 0; callOff(12); release(); if (room() !== 'hall') Object.assign(me, { x: 0, z: -5, yaw: -0.5, pitch: 0 }); if (sim.s.seat) offChair(sim.s.seat); sim.s.room = 'hall'; lightRoom(); audio.hush = true; return boss.start(!!sim.s.bossSeen); }
  const n = sim.s.speech, here = room() === 'hall', at = here ? { x: ceo.home.x, y: 1.85, z: ceo.home.z } : { x: me.x - Math.sin(me.yaw) * 3, y: 2.9, z: me.z - Math.cos(me.yaw) * 3 }; sim.s.speech = 0; sim.s.heard[n] = true; callOff(12); release(); if (here) ceo.yaw = ceo.group.rotation.y = Math.atan2(me.x - ceo.home.x, me.z - ceo.home.z);
  if (here) {                                   // a spotlight, and nobody standing in the way
    const l = W.roomLights[0]; l.color.set(0xfff0d8); l.intensity = 16; l.position.set(11.4, 3.5, -24.6);
    part({ ...ceo.home, y: 1.5 }, 0, true);
  }
  cracked = n !== 5e8; audio.hush = true; sim.s.memory = 'Listening to a speech'; if (!here) ui.toast('The speakers crackle.', '', 2500);
  say(T.SPEECHES[n].map(([t, boom, act], i, all) => [t[0] === '(' ? '' : 'The CEO', t, n === 5e8 && here && t[0] === '(' ? crack.at : at, boom || act ? () => { if (act === 'crack') { cracked = true; audio.noise(0.7, 320, 0.6); } if (act === 'pass') crack.pass(); if (!boom) return; audio.rumble(); if (boom > 1) audio.thud(); shake = 1.4 + boom * 0.6; if (boom > 1) setDark(true); } : t.startsWith('(The lights') ? () => setDark(false) : null]), () => { audio.hush = false; cracked = true; setDark(false); lightRoom(); save('speech-' + n); });
}
// ---------- The Executive suite ----------
// The chart keeps up with you, and the board notices every time you have eaten half as much again.
let revisedAt = 0, coughAt = 0, chartT = 0, clap = 0;
function suiteStep(dt) {
  suiteCrewStep(dt); const s = sim.s; T.COUNT.now = Math.floor(s.shrimp).toLocaleString('en-US'); if (room() !== 'exec') { clap = 0; return; }
  if ((chartT -= dt) < 0) { chartT = 0.4; W.chart(T.COUNT.now); } if (!clap) clap = s.peak * 1.5;
  if (mode === 'play' && s.peak >= clap && clock > quiet) { clap = s.peak * 1.5; const t = deal('applause', T.APPLAUSE); ui.toast(t, '', 4500); if (t.includes('applauds')) for (let i = 0; i < 9; i++) setTimeout(() => audio.noise(0.04, 1500 + Math.random() * 900, 0.2), i * 95 + Math.random() * 40); }
}
// The board's caterers, one to a platter. Each waits by the wall with a full tray, and the moment their platter is empty, brings it more.
const suiteCrew = W.platters.filter(p => p.room === 'exec').map((p, i) => {
  const home = { x: p.x + (p.x < SUITE.cx ? -3 : 3), z: p.z + 2.3 }, c = addPerson(i ? { suit: 0xf2f2f2, skin: 0x8d5b3d, hair: 0x1a1410, style: 'bob' } : { suit: 0xf2f2f2, skin: 0xe8bd98, hair: 0x7a4a2a }, home.x, home.z, 'staff'), t = tray.clone(true);
  t.traverse(m => { if (m.isMesh) m.material = m.material.clone(); }); t.children.forEach((m, j) => { if (j) m.geometry = modelOf({ type: p.type }); }); c.group.add(t); return { c, p, home, t, go: false, back: false, wait: null, t0: 0 };
});
let suiteSaid = 0;
function suiteCrewStep(dt) {
  for (const k of suiteCrew) {
    const { c, p, home } = k, g = c.group.position, R = sim.refill(p.type); k.t.visible = !k.back;
    if (!k.go) {
      if (p.left <= 0 && R < Infinity && (k.wait ??= Math.max(0, R - 2)) !== null && (k.wait -= dt) <= 0) { k.go = true; k.back = false; k.wait = null; k.t0 = 0; }
      else { if (Math.hypot(home.x - g.x, home.z - g.z) > 0.3) steer(c, home.x, home.z, 2.2, dt); else { k.back = false; c.yaw = Math.atan2(p.x - g.x, p.z - g.z) + Math.sin(clock * 2.3 + p.x) * 0.5; } animate(c, dt); continue; }
    }
    k.t0 += dt; const to = { x: p.x + (home.x > p.x ? 0.9 : -0.9), z: p.z + 1.05 }; steer(c, to.x, to.z, 2.8, dt); animate(c, dt);      // they hurry
    if (Math.hypot(to.x - g.x, to.z - g.z) < 0.5 || k.t0 > 6) {
      p.left = full(p); p.age = 0; p.bad = 0; p.wait = null; k.go = false; k.back = true;
      if (room() === 'exec') { if (near(p, 9)) audio.ding(); if (!aside && clock > suiteSaid) { suiteSaid = clock + rnd(14, 24); const say = deal('suiteStaff', T.SUITE_STAFF); aside = { p: c, say, t: speakFor(say), name: 'Caterer', staff: true }; } }
    }
  }
}
// ---------- The Thief ----------
// Comes up behind you while you eat, and takes what you have. Looked at, they were never doing anything. What they get away with stays in their pockets until you catch them.
const thief = addPerson({ suit: 0x75664e, legs: 0x2c2a28, skin: 0xd2a57e, hair: 0x3a2c20 }, 0, 60, 'thief'), swag = dressThief(W, scene, thief), THIEF = TUNE.thief, crack = buildCrack(W, scene);
let heist = null, nextThief = 20, pat = 0, stall = null;
const plural = (n, type) => { const t = SHRIMP[type || 'cocktail'].name.toLowerCase(); return n === 1 ? `your ${t}` : `${n} ${t}${/shrimp$/.test(t) ? '' : 's'}`; };
function thiefOff(wait = THIEF.every) { heist = null; nextThief = rnd(...wait); thief.group.visible = swag.loot.visible = swag.tray.visible = swag.shade.visible = false; thief.group.position.set(0, 0, 60); if (aside?.p === thief) aside = null; }
const thiefSays = (text, t) => { aside = { p: thief, say: text, t: t || speakFor(text), name: 'Somebody' }; nextAside = Math.max(nextAside, 8); };
// The platter you are standing at, even if you have just emptied it
const yourPlatter = () => sim.s.seat ? null : W.platters.find(p => Math.abs(me.x - p.x) < 2.6 && Math.abs(me.z - p.z) < 1.75 && (p.left > 0 || sim.has('vacuum') && sim.refill(p.type) < Infinity)) || null;
function mark() {                                             // what there is to take
  const s = sim.s; if (s.hand.length && (s.hand[0].held || !s.fromPlatter) || !s.hand.length && s.plate.length) return () => { const it = sim.robbed(); return it && { n: 1, type: it.type, bad: it.bad, worth: sim.worth(it) }; };
  const p = yourPlatter(), all = sim.has('vacuum'); if (!p) return null; const grab = () => { const n = all ? p.left : Math.min(THIEF.take, p.left), bad = sim.takeBad(p, n) > 0; p.left -= n; return { n, all, type: p.type, bad, worth: n * SHRIMP[p.type].n }; }; grab.empty = p.left <= 0; return grab;
}
function bounds() { const r = W.rooms[room()]; return r ? { x0: r.cx - r.w / 2 + 0.7, x1: r.cx + r.w / 2 - 0.7, z0: r.cz - r.d / 2 + 0.7, z1: r.cz + r.d / 2 - 0.7 } : { x0: -13, x1: 13, z0: -25, z1: -1.2 }; }
function behindYou() { const b = bounds(); for (let i = 0; i < 24; i++) { const w = i < 8 ? 0.7 : 1.7, a = me.yaw + rnd(-w, w), d = rnd(3, 7), q = { x: me.x + Math.sin(a) * d, z: me.z + Math.cos(a) * d }; if (q.x < b.x0 || q.x > b.x1 || q.z < b.z0 || q.z > b.z1) continue; const at = { ...q }; resolve(q, 0.35); if (Math.hypot(at.x - q.x, at.z - q.z) < 0.05 && !blocked(me.x, me.z, q.x, q.z, true)) return q; } return null; }
function empties(why) { const s = sim.s, n = s.stash || 0; s.stash = 0; if (n) { sim.gain(n); ui.toast(`${why} +${ui.fmt(n)} shrimp.`, 'big', 5500); audio.fanfare(); } }
function runFrom() {                                          // a lap of the room, then the door
  const b = bounds(), far = [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1]].map(([x, z]) => ({ x, z })).sort((p, q) => Math.hypot(q.x - me.x, q.z - me.z) - Math.hypot(p.x - me.x, p.z - me.z)), near2 = far[1]; return [far[0], near2, wayIn() || { ...DOOR, x: DOOR.x - 0.6 }];
}
// Somebody else with shrimp, not too close to you
function victim() {
  const b = bounds(), all = room() === 'hall' ? people : locals; return pickOne(all.filter(p => { const g = p.group.position, d = Math.hypot(g.x - me.x, g.z - me.z); return p.group.visible && p !== hr && p !== driver && p !== sick?.p && p !== hunter && d > 2.5 && d < 15 && g.x > b.x0 - 1 && g.x < b.x1 + 1 && g.z > b.z0 - 1 && g.z < b.z1 + 1; }));
}
const whose = p => p.talks ? `${p.talks.name.replace(/^(The|A|An|Someone)( From)? /, m => m.toLowerCase())}'s shrimp`.replace('s\'s', 's\'') : 'somebody\'s shrimp';
function catchThief() {
  if (heist?.state !== 'run') return; const s = sim.s, from = heist.got.from, third = s.quest?.id === 'thief' && s.quest.n + 1 >= s.quest.want; sim.questStep('thief');
  if (from) { sim.score(THIEF.thanks, 'thanks'); ui.toast(`You gave back ${whose(from)}. +${THIEF.thanks} social.`, 'big', 5000); audio.good(); }
  if (third) { s.nabbed = true; release(); mouse.fresh = false; swag.loot.visible = swag.tray.visible = false; const g = thief.group.position, at = { x: g.x, y: 1.5, z: g.z }; return say(T.THIEF.third.map(([who, t]) => [who, t, at]), () => { empties('You got it all back.'); heist = { state: 'leave', t: 0, where: room() }; }); }
  swag.loot.visible = swag.tray.visible = false;
  if (!s.nabbed && !from) { s.nabbed = true; release(); mouse.fresh = false; const g = thief.group.position, at = { x: g.x, y: 1.5, z: g.z }; return say(T.THIEF.caught.map(([who, t]) => [who, t, at]), () => { empties('You got it all back.'); heist = { state: 'leave', t: 0, where: room() }; }); }
  heist = { state: 'leave', t: 0, where: room() }; thiefSays(deal('nabbed', T.THIEF.again)); empties('You got it all back.');
}
function thiefStep(dt) {
  const s = sim.s, p = thief, g = p.group.position; if (stall) { stall.t -= dt; if (s.run) stall.t = Math.min(stall.t, 2.5); if (stall.t < 0 || stall.where !== room()) stall = null; }
  if (mode !== 'play') { swag.shade.visible = false; return; } if (window.__game.noTalk && !window.__game.thieves) return;
  if (!heist) {
    if (s.peak < THIEF.from || s.step < 8 || s.run || chat || intro || hunter || reading || stall || s.speech || outside() || ['roof', 'dock'].includes(room())) return; const hired = s.qdone.thief, hunting = s.quest?.id === 'thief'; if (hunting && s.quest.n >= s.quest.want) return;
    const yours = hired ? yourPlatter() : mark(); if (!yours && (hired || !victim())) return;
    if ((nextThief -= dt) > 0) return; const v = !hired && (!yours || Math.random() < (hunting ? THIEF.othersHunt : THIEF.others)) && victim(), q = behindYou() || v && wayIn(); if (!q) { nextThief = 1.5; return; }
    g.set(q.x, 0, q.z); p.group.visible = true; p.yaw = p.group.rotation.y = Math.atan2(me.x - q.x, me.z - q.z); p.side = 0; heist = { state: hired ? 'give' : v ? 'eye' : 'sneak', v, t: 0, seen: 0, idle: 0, where: room() };
    if (hired) { swag.tray.visible = true; for (const m of swag.heap) m.geometry = W.kinds[yours.type]; } return;
  }
  const h = heist, d = Math.hypot(me.x - g.x, me.z - g.z), seen = d < 9 && offCenter({ x: g.x, y: 1.4, z: g.z }) < 0.8 && !blocked(me.x, me.z, g.x, g.z); h.t += dt; p.phase += dt;
  if (h.where !== room() || s.run && ['sneak', 'eye', 'give'].includes(h.state)) return thiefOff(THIEF.soon);      // what they have, they keep
  let dark = 0;
  if (h.state === 'sneak') {
    if (seen) {
      if (!h.seen) { p.yaw = Math.atan2(g.x - me.x, g.z - me.z) + 0.5; thiefSays(deal('casual', T.THIEF.casual), 2.6); } h.seen += dt; animate(p, 0.1 * dt); g.y = 0; p.group.rotation.y += Math.sin(clock * 1.6) * 0.004;
      if (h.seen > THIEF.seen) { h.state = 'leave'; h.t = 0; }
    } else {
      const take = mark(); if (!take || take.empty || chat) { if ((h.idle += dt) > (take?.empty ? THIEF.wait : THIEF.lurk)) { h.state = 'leave'; h.t = 0; } } const x = me.x + Math.sin(me.yaw) * 0.85, z = me.z + Math.cos(me.yaw) * 0.85, k = Math.hypot(x - g.x, z - g.z);
      if (k > 0.15) steer(p, x, z, THIEF.sneak, dt); else p.yaw = Math.atan2(me.x - g.x, me.z - g.z); animate(p, dt); g.y *= 0.3; dark = Math.max(0, Math.min(1, (4 - d) / 2.6)); if ((pat -= dt) < 0) { pat = 0.42; audio.noise(0.05, 260, 0.05 + 0.12 * dark); }
      if (d < 3.4 && !s.shadowed) { s.shadowed = true; ui.toast(T.THIEF.first, 'bad big', 5000); }
      if (d < 1.15 && (h.close = (h.close || 0) + dt) > 0.9 && take && !take.empty && !chat) {
        const got = take(); if (!got) return; s.lifted = (s.lifted || 0) + 1; swag.loot.geometry = modelOf(got); swag.loot.visible = !got.all; swag.tray.visible = !!got.all; for (const m of swag.heap) m.geometry = swag.loot.geometry; callOff(14); audio.noise(0.16, 1100, 0.35); dark = 0;
        if (got.bad) { if (got.all) s.stash = (s.stash || 0) + got.worth; const ds = room() === 'hall' ? W.doors : W.roomDoors.filter(o => o.room === room()), o = ds.slice().sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0]; heist = { state: 'sick', t: 0, where: room(), door: o }; thiefSays(deal('thief sick', T.THIEF.sick)); ui.toast(got.all ? 'Somebody took the whole platter, and ate a bad one.' : 'Somebody took the bad one, and ate it.', 'big', 5000); }
        else { s.stash = (s.stash || 0) + got.worth; heist = { state: 'run', t: 0, where: room(), path: runFrom(), got }; thiefSays(deal('thief run', T.THIEF.run), 12); ui.toast(`Somebody took ${got.all ? `the whole platter: ${plural(got.n, got.type).replace('your', '1')}` : plural(got.n, got.type)}. Run after them and click.`, 'bad big', 5500); }
      }
    }
  } else if (h.state === 'eye') {                              // somebody else's
    const o = h.v.group.position, k = Math.hypot(o.x - g.x, o.z - g.z); if (!h.v.group.visible || h.v === chat?.p || h.t > 14) { h.state = 'leave'; h.t = 0; } else { steer(p, o.x, o.z, 2.4, dt); animate(p, dt); }
    if (k < 1.05 || h.t > 5 && k < 3.6) {      // or across the table
      s.lifted = (s.lifted || 0) + 1; swag.loot.geometry = W.kinds.cocktail; swag.loot.visible = true; audio.noise(0.16, 1100, 0.35); callOff(14); heist = { state: 'run', t: 0, where: room(), path: runFrom(), got: { n: 1, type: 'cocktail', from: h.v } }; aside = { p: h.v, say: deal('robbed', T.THIEF.mine), t: 3.2, name: h.v.talks?.name || 'Somebody' }; nextAside = Math.max(nextAside, 8); ui.toast(`Somebody took ${whose(h.v)}. Run after them and click.`, 'bad big', 5000);
    }
  } else if (h.state === 'give') {                             // Loss Prevention
    const pl = yourPlatter(); if (!pl && (h.idle += dt) > 8 || h.t > 45) { h.state = 'leave'; h.t = 0; swag.tray.visible = false; } const x = me.x + Math.sin(me.yaw) * 0.85, z = me.z + Math.cos(me.yaw) * 0.85, k = Math.hypot(x - g.x, z - g.z);
    if (k > 0.2) steer(p, x, z, THIEF.sneak * 1.4, dt); else p.yaw = Math.atan2(me.x - g.x, me.z - g.z); animate(p, dt); g.y *= 0.3; dark = Math.max(0, Math.min(1, (4 - d) / 2.6)); if ((pat -= dt) < 0) { pat = 0.42; audio.noise(0.05, 260, 0.05 + 0.12 * dark); }
    if (pl && d < 1.4 && pl.left < full(pl) / 2) { pl.left = full(pl); pl.age = 0; pl.bad = 0; pl.wait = null; for (const m of swag.heap) m.geometry = W.kinds[pl.type]; swag.tray.visible = false; h.state = 'leave'; h.t = 0; thiefSays(deal('give', T.THIEF.give)); audio.ding(); ui.toast(`Loss Prevention left you ${full(pl)} ${SHRIMP[pl.type].name.toLowerCase()}.`.replace('flambe.', 'flambes.').replace('prototype.', 'prototypes.'), 'big', 4500); }
  } else if (h.state === 'run') {
    const to = h.path[0]; steer(p, to.x, to.z, THIEF.flee, dt); animate(p, dt); if (Math.hypot(to.x - g.x, to.z - g.z) < 0.8 || h.leg > 5) { h.path.shift(); h.leg = 0; } h.leg = (h.leg || 0) + dt;
    if (!h.path.length || h.t > 16 && !seen || h.t > 40) { ui.toast(s.stash ? `They got away. They have ${ui.fmt(s.stash)} of your shrimp in their pockets.` : 'They got away.', 'bad', 5500); return thiefOff(s.quest?.id === 'thief' ? THIEF.hunt : THIEF.every); }
  } else if (h.state === 'sick') {
    const o = h.door; steer(p, o.x, o.z + 0.5, 5, dt); animate(p, dt); if (Math.hypot(o.x - g.x, o.z + 0.5 - g.z) < 0.8 || h.t > 8) { stall = { d: o, t: THIEF.stall, where: room() }; audio.thud(); sim.questStep('thief'); thiefOff(THIEF.every); empties('They left their coat outside the bathroom. The pockets were yours.'); return; }
  } else {
    const w = wayIn() || { ...DOOR, x: DOOR.x - 0.6 }; steer(p, w.x, w.z, 2, dt); animate(p, dt); if (Math.hypot(w.x - g.x, w.z - g.z) < 0.7 || h.t > 40 || h.t > 2 && !seen) return thiefOff(s.quest?.id === 'thief' ? THIEF.hunt : s.lifted ? THIEF.every : THIEF.soon);
  }
  const f = swag.shade; f.visible = dark > 0.02; f.material.opacity = dark * 0.85; const pl = yourPlatter(), reach = pl ? 1.35 : 1.5; f.position.set(me.x - Math.sin(me.yaw) * reach, pl ? 1.2 : 0.03, me.z - Math.cos(me.yaw) * reach); f.rotation.y = me.yaw;
}
// ---------- The Shrimp Vacuum ----------
const inhaled = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(W.shrimpGeo, std(0xffffff, { vertexColors: true })); m.visible = false; m.scale.setScalar(1.4); scene.add(m); return { m, t: 1 }; }); let suckT = 0, tails = 0;
// Clear most of one platter of live shrimp in the kitchen this way and Chef takes notice
function inhaledHold(pl) {
  const s = sim.s; if (s.inhaled || pl.type !== 'live' || pl.vac <= full(pl) * TUNE.inhale) return;
  s.inhaled = true; ui.toast('You inhaled the whole platter. Chef has put everything down to look at you.', 'big', 6500); audio.fanfare();
}
function vacuuming(dt, ctx) {
  const pl = ctx.platter, on = mouse.eat && pl && sim.canVacuum && !chat; view.suck = on; if (!on) return false;
  mouse.fresh = false; const n = sim.vacuum(dt, pl); if (!(pl.left <= pl.vacLeft)) pl.vac = 0; pl.vac = (pl.vac || 0) + Math.min(n, pl.left); pl.left = Math.max(0, pl.left - n); pl.vacLeft = pl.left; inhaledHold(pl); tails += n / TUNE.vacuum.tailsPer; while (tails >= 1) { tails--; myTail(me.x + rnd(-0.9, 0.9), me.z + rnd(-0.9, 0.9)); }
  if ((suckT -= dt) < 0) { suckT = 0.07; if (clock % 0.14 < 0.07) audio.suck(); const f = inhaled.find(f => f.t >= 1); if (f) { f.t = 0; f.spin = rnd(-9, 9); f.from = { x: Math.max(pl.x - 0.9, Math.min(pl.x + 0.9, me.x + rnd(-0.6, 0.6))), y: 1.15, z: pl.z + rnd(-0.25, 0.25) }; f.m.geometry = W.kinds[pl.type]; burn(f.m, pl.type === 'flambe' ? 1 : 0); } }
  return true;
}
function flyShrimp(dt) { for (const f of inhaled) { f.m.visible = f.t < 1; if (f.t >= 1) continue; f.t += dt / 0.32; const k = f.t * f.t, c = camera.position; f.m.position.set(f.from.x + (c.x - f.from.x) * k, f.from.y + (c.y - 0.16 - f.from.y) * k + Math.sin(f.t * 3) * 0.12, f.from.z + (c.z - f.from.z) * k); f.m.rotation.set(f.t * f.spin, f.t * 7, 0); } }

// ---------- Interactions ----------
// Everything clickable is a sphere you look at. Small things win over big ones behind them.
const SAUCES = { cocktail: 'cocktail sauce', lemon: 'lemon', horseradish: 'horseradish' };
const WHY = {
  needtongs: 'Use the tongs. That\'s what they\'re for.', sauced: 'One sauce per plate. You made your choice.',
  noplate: 'You need a plate. You are not an animal.', tongs: 'You\'re still holding the tongs.', dirty: 'That plate has been used. Take a clean one.', full: 'Your plate is full.',
  trash: 'There\'s garbage on that plate. Take a clean one.',
  unfinished: 'Finish what\'s on your plate first.', have: 'You already have a clean plate.', lit: 'It is still on fire. Give it a moment.', empty: 'There\'s nothing on your plate.', manners: 'You\'re not an animal. Sit down.',
};
function attempt(r, sound = 'pick') { if (r === 'ok') audio[sound](); else hint(WHY[r], POINT.has(r)); return r; }
const POINT = new Set(['needtongs', 'noplate', 'tongs', 'dirty', 'manners', 'empty', 'trash']);
function targets() {
  const s = sim.s, list = [], add = (at, reach, label, act, o = {}) => list.push({ ...at, reach, label, act, ...o });
  if (s.pushing !== null) { const b = W.bins[s.pushing]; add({ x: b.x, y: 0.8, z: b.z, r: 1.6 }, 9, 'Put the bin down', () => putBin()); return list; }
  if (s.crate?.held) {
    add({ ...atCrate(), r: 1.5 }, 9, 'Put the crate down', () => putCrate()); const g = chef.group.position; if (s.room === 'kitchen') { add({ x: g.x, y: 1.35, z: g.z, r: 0.5 }, 3.4, 'Give Chef the crate', talkChef); const e = W.rooms.kitchen.exit; add({ x: e.x, y: 1.3, z: e.z, r: 0.7 }, 2.6, 'Not through the party', () => hint('You can\'t take that through the party.', false, 'Chef is right over there.')); } else { const e = W.rooms.dock.exit; add({ x: e.x, y: 1.5, z: e.z, r: 0.7 }, 3.2, 'Back to the kitchen', () => travel('kitchen')); } return list;
  }
  if (s.room === 'roof' && me.z < ROOF.edge + 1.5 && (s.run || s.bladder >= 20)) add({ x: Math.max(ROOF.cx - 7.6, Math.min(ROOF.cx + 7.6, me.x + ray.x * 0.7)), y: 0.7, z: ROOF.edge - 0.1, r: 0.5 }, 2.2, `Go off the edge (${someoneBelow() ? 'somebody is down there' : 'nobody is down there'})`, () => relieved('edge'));
  if (s.run) for (const p of W.pots) if (!usedPots[p.id] && s.step >= 8) add({ x: p.x, y: 0.8, z: p.z, r: 0.6 }, 2, `Use ${p.label}. Nobody would ever know.`, () => { usedPots[p.id] = 1; relieved('pot', p.label); });
  if (s.step >= 8) { if (s.room === 'hall') for (const p of W.portals) add({ x: p.x, y: 1.3, z: p.z, r: 0.85 }, 2.4, sim.roomOpen(p.to) ? `Go to ${ROOMS[p.to].name}` : s.open[p.to] ? p.to === 'roof' ? 'The roof: only if you\'re Unhinged' : 'STAFF ONLY' : `${ROOMS[p.to].name[0].toUpperCase() + ROOMS[p.to].name.slice(1).replace(/^he /, 'he ')}: closed to you`, () => doorTo(p)); else { const e = W.rooms[s.room].exit; add({ x: e.x, y: 1.3, z: e.z, r: 0.85 }, 2.4, s.room === 'dock' ? 'Back to the kitchen' : 'Back to the party', () => travel(s.room === 'dock' ? 'kitchen' : 'hall')); } }
  if (heist?.state === 'run') { const g = thief.group.position; add({ x: g.x, y: 1.2, z: g.z, r: 0.75 }, 2.6, 'Take it back', catchThief); }
  if (s.run || s.gender || s.step === 5) for (const d of [...W.doors, ...W.roomDoors]) add({ x: d.x, y: 1.4, z: d.z, r: 1 }, 2.6, doorLabel(d), () => enterDoor(d));
  if (s.step === 5) return list;
  if (!s.run && !gulped && s.step >= 8) for (const f of Object.values(folk)) if (folkSeen(f) && f.seen > 0.5) add({ x: f.x, y: f.y + 0.16, z: f.z, r: 0.34 }, 2.3, s.folk?.[f.id] ? `Talk to ${T.FOLK[f.id].name}` : 'Say hello', () => meetFolk(f));
  // Trash first, then the used plate under it: a second click, because the plate is worth keeping to carry more
  const addBins = () => {
    if (!s.deal && !sim.usedPlate) return; const shot = sim.has('shot') && (s.deal && s.carry || sim.usedPlate);
    const may = sim.has('staff_bins') && s.mop === null;
    for (const b of W.bins) { const d = Math.hypot(b.x - me.x, b.z - me.z), off = shot && d > 2.4, junk = s.carry - sim.saving, n = sim.banks(junk), more = (n > junk ? `, banked as ${n}` : '') + (sim.saving ? ' and keep the tails' : '');
      add({ x: b.x, y: 0.8, z: b.z, r: 0.5 }, shot ? TUNE.throwReach : 2.4, s.deal && s.carry && !(!junk && sim.usedPlate) ? !junk ? 'You only have tails. Chef wants those.' : off ? `Throw ${junk} mess from ${Math.round(d)} m${more}` : `Dump ${junk} mess${more}` : sim.usedPlate ? `Throw away your plate${s.deal ? `: ${sim.banks(sim.plateWorth - sim.plateTails)} mess${sim.plateTails ? ' and keep the tails' : ''}` : ''}` : 'The bin', () => useBin(b), { far: shot, ...(may && d <= 2.4 ? { alt: () => takeBin(b), hold: 0.4 } : {}) }); if (may && d <= 2.4) list.at(-1).label += '  ·  E: move it'; }
  };
  if (s.run || s.step === 4 || s.seat) return list;
  if (s.mop !== null) { const m = W.mops[s.mop]; add({ x: m.x, y: 0.5, z: m.z, r: 0.5 }, 2.4, 'Put the mop back', dropMop); }
  else if (s.deal) for (const m of W.mops) add({ x: m.x, y: 0.7, z: m.z, r: 0.5 }, 2.4, 'Take the mop', () => takeMop(m));
  if (s.mop !== null) { addBins(); if (s.quest?.id === 'mop' && s.quest.n >= s.quest.want) { const g = busboy.group.position; add({ x: g.x, y: 1.35, z: g.z, r: 0.42, body: true }, 3, 'Tell the busboy you\'re done', talkBusboy, { due: true }); } return list; }
  if (s.step >= 1) W.platters.forEach((p, i) => {
    if (Math.abs(me.x - p.x) > 4.6 || Math.abs(me.z - p.z) > 3) return;
    const a = p.at; add(a.plates, 2.4, s.havePlate && s.dirty ? 'Swap for a clean plate' : 'Take a plate', () => { if (attempt(sim.takePlate()) === 'ok') { s.plainNow = false; ANIM.plate(a.plates); } });
    if (!sim.free('tongs')) { if (s.tongs === null) add(a.tongs, 2.4, 'Pick up the tongs', () => { sim.useTongs(i); audio.pick(); ANIM.tongs(a.tongs); }); else if (s.tongs === i) add(a.tongs, 2.4, 'Put the tongs back', () => { sim.useTongs(i); audio.pick(); ANIM.tongs(a.tongs); }); }
    else add(a.tongs, 2.4, sim.has('m_tongs') ? 'Tongs: you never need them now' : 'Tongs: not needed at your inebriation level', () => { ui.toast(sim.has('m_tongs') ? 'You gave up tongs for good. Just grab the shrimp.' : 'Your inebriation level is high enough that you don\'t need the tongs. Just grab the shrimp. If you sober up, you\'ll need them again.', 'big', 6000); audio.pick(); });
    const sauceLabel = (k, n = ['cocktail', 'lemon', 'horseradish'].indexOf(k) + 1) => sim.has('m_sauce') ? s.active === k ? `You're using your own ${SAUCES[k]} (${n})` : `Switch to your own ${SAUCES[k]} (${n})` : sim.looseCup && !s.havePlate ? s.cup?.dips ? s.cup.kind === k ? `Top up your little cup of ${SAUCES[k]}` : `Swap to a little cup of ${SAUCES[k]}` : `Take a little cup of ${SAUCES[k]}` : !sim.looseCup && s.havePlate && s.sauced && !(sim.usedPlate) ? 'One sauce per plate' : `Fill your cup with ${SAUCES[k]}`;
    for (const k in SAUCES) add(a[k], 2.4, sauceLabel(k), () => { if (attempt(sim.fillSauce(k)) === 'ok' && !sim.has('m_sauce')) ANIM.sauce(a[k], k); });
    const along = (p.z - me.z) / ray.z, lookX = along > 0 && along < 4 ? me.x + ray.x * along : me.x;      // the part of the platter you are looking at
    const pile = { x: Math.max(p.x - 0.8, Math.min(p.x + 0.8, lookX)), y: 1.1, z: p.z, r: 0.62, platter: p }, serve = () => { const r = sim.serve(p.age, p.type, p); if (r === 'ok') { p.left--; audio.pick(); ANIM.serve({ x: pile.x + rnd(-0.15, 0.15), y: 1.12, z: pile.z + 0.22 * Math.sign(me.z - pile.z) }); } else if (r !== 'full' || !serving) attempt(r); serving = true; };
    const what = p.type === 'cocktail' ? '' : p.type === 'fried' && p.age > TUNE.coldAt ? `Cold fried shrimp (${TUNE.coldWorth} each, not ${SHRIMP.fried.n}): ` : `${SHRIMP[p.type].name}: `;
    if (p.left <= 0) add(pile, 2.4, sim.refill(p.type) === Infinity ? 'Empty. It comes from Chef. Chef had nobody to try it.' : TUNE.rare[p.type] ? `Empty. More in ${Math.ceil(Math.max(0, Math.min(p.wait ?? 99, sim.refill(p.type))))} seconds.` : 'Empty. Somebody is bringing more.', null);
    else if (sim.canVacuum) add(pile, 2.4, `${what}hold to inhale`, null, { eat: true, alt: serve, hold: 0.3 });
    else if (sim.tier >= 2) add(pile, 2.4, s.havePlate && s.plate.length < TUNE.plateMax ? `${what}Eat  ·  E: put some on your plate` : `${what}Eat`, null, { eat: true, alt: serve, hold: 0.3 });
    else if (s.plate.length < TUNE.plateMax || !sim.free('seat')) add(pile, 2.4, what + (sim.free('tongs') ? 'Grab a shrimp' : 'Serve a shrimp'), serve, { hold: 0.36 });
  });
  if (s.plate.length || s.hand.length || !sim.free('seat')) for (const [ti, t] of W.tables.entries()) t.chairs.forEach((c, ci) => { if (s.step >= 1 && s.havePlate && !people.some(p => p.dine?.sat && p.dine.t === ti && p.dine.c === ci)) add({ x: c.x, y: 0.7, z: c.z, r: 0.42 }, 2.6, 'Sit down', () => sitDown(ti, ci), { chair: true }); });
  if (s.room === 'hall' && me.x < -7) {
    const b = W.barItems;
    if (s.step === 6) add(b.welcome, 2.8, 'Take the Welcome Cocktail', () => { if (sim.tongsBusy()) return attempt('tongs'); sim.order('welcome'); ANIM.glass(b.welcome); s.step = 7; });
    else if (s.step >= 8) {
      add(b.beer, 2.8, s.deal ? `Beer, ${sim.price('beer')} mess: ${DRINKS.beer.note}` : 'Beer, free', () => buy('beer'));
      add(b.liquor, 2.8, `Well liquor, ${sim.price('liquor')} mess: ${DRINKS.liquor.note}`, () => buy('liquor')); for (const k of ['wine', 'top', 'reserve', 'moonshine']) if (s.cellar[k]) add(b[k], 2.8, `${DRINKS[k].name}, ${sim.price(k)} mess: ${DRINKS[k].note}`, () => buy(k)); if (sim.has('staff_bags')) add(b.bags, 2.8, s.bags >= TUNE.bagRoll ? 'You have a full roll of garbage bags' : `Take a roll of garbage bags (you have ${s.bags || 0})`, () => { if (s.bags >= TUNE.bagRoll) return hint('One roll at a time.'); s.bags = TUNE.bagRoll; audio.noise(0.25, 2600, 0.2); ANIM.mess(b.bags); ui.toast(`Garbage bags: ${s.bags}. Carry ${TUNE.bag} more while you have one.`, 'big', 5000); }); add(b.green, 4.6, 'What\'s the green bottle?', () => say([[BAR, 'I don\'t think that\'s happening.']]));
    }
  }
  if (s.step >= 8) {
    addBins();
    const person = p => ({ x: p.group.position.x, y: 1.35, z: p.group.position.z, r: 0.42, body: true }), done = s.quest && s.quest.n >= s.quest.want;
    if (!s.plate.length && !s.hand.length) for (const p of [...people, ...locals]) if (p.talks && p !== hunter && p !== sick?.p) add(person(p), 2.3, p === boat ? 'Ask about the boat' : `Talk to ${p.talks.name.replace(/^The /, 'the ').replace(/^Someone/, 'someone')}`, () => startChat(p));
    if (s.quest?.id === 'thief' || thiefDue()) add(person(hr), done || !s.quest ? 3 : 2.3, s.quest?.n >= s.quest?.want ? 'Tell HR you\'re done' : s.quest ? 'Talk to HR' : 'Ask HR what\'s wrong', talkHR, { due: done || !s.quest });
    const bus = !!(['plates', 'mop'].includes(s.quest?.id) && done || busboyReady() || mopReady());
    add(person(busboy), bus ? 3 : 2.3, ['plates', 'mop'].includes(s.quest?.id) && s.quest.n >= s.quest.want ? 'Tell the busboy you\'re done' : busboyReady() || mopReady() ? 'Ask the busboy what\'s wrong' : 'Talk to the busboy', talkBusboy, { due: bus });
    if (s.crate && s.crate.room === s.room) add({ ...atCrate(), r: 0.6 }, 2.5, s.signed ? 'Push the crate' : 'The crate', takeCrate);
    if (s.room === 'dock') add(person(driver), 2.3, s.signed ? 'Talk to the driver' : 'Sign for the crate', () => s.signed ? say([['The Driver', pickOne(T.CRATE.driver)]]) : dockScene());
    if (s.room === 'kitchen') {
      add({ ...CUE.dock(), r: 0.75 }, 2.4, 'The loading dock', () => s.quest?.id === 'crate' ? travel('dock') : hint('Locked. Nothing is being delivered.'));
      if (benchNow() && benchNow() !== 'pot' && !s.benched && (!s.quest || s.quest.id === 'tails' && !sim.saving) && !crateReady() && !tailsReady() && !chefOwes()) add({ x: 104.2, y: 1.05, z: -51.2, r: 0.45 }, 2.6, 'Ask Chef about this', talkChef);
      add(person(chef), 3.4, s.quest?.id === 'crate' && crateNear() ? 'Give Chef the crate' : s.quest?.id === 'quick' && s.quest.n >= s.quest.want ? 'Tell Chef how they feel' : s.quest?.id === 'tails' && sim.saving ? `Give Chef ${sim.saving} tail${sim.saving > 1 ? 's' : ''}` : crateReady() || tailsReady() ? 'Ask Chef what\'s wrong' : 'Talk to Chef', talkChef, { due: !!(s.quest?.id === 'quick' && done || s.quest?.id === 'crate' && crateNear() || s.quest?.id === 'tails' && sim.saving || !s.quest && (!s.qdone?.quick || crateReady() || tailsReady())) }); for (const c of locals.slice(1, 3)) add(person(c), 2.3, 'Talk to the cook', () => say([['Cook', pickOne(T.COOKS), { x: c.home.x, y: 1.5, z: c.home.z }]]));
      add({ ...W.freezer, r: 0.7 }, 2.4, 'The freezer', () => { rattle([[0, 0.5]]); hint('Locked. It\'s colder than it needs to be.'); });
      if (!s.hand.length) { loose.forEach(l => { if (l.gone <= 0) add({ x: l.x, y: 0.2, z: l.z, r: 0.42 }, 2.3, `Grab it! (${ui.fmt(SHRIMP.live.n * TUNE.looseWorth)})`, () => { if (sim.grab('live')) { l.gone = TUNE.looseBack; l.m.visible = false; audio.good(); ANIM.mess({ x: l.x, y: 0.2, z: l.z }); } }); });
        if (s.quest?.id === 'quick') W.protos.forEach((q, i) => { if (!(s.tried || {})[i]) add({ x: q.x, y: q.y, z: q.z, r: 0.3 }, 2.4, `Try number ${i + 1}`, () => { if (sim.grab('proto')) { s.tried = { ...s.tried, [i]: true }; s.trying = i; ANIM.mess(q); } }); }); }
    }
  }
  return list;
}
function buy(kind) {
  if (sim.tongsBusy()) return attempt('tongs');
  const r = sim.order(kind); if (r === 'ok') ANIM.glass(W.barItems[kind]); if (r === 'cutoff') theDeal(); else if (r === 'full') hint('Finish the drink you have.');
  else if (r === 'locked') hint('Bartender: "Let\'s start you on beer."'); else if (r === 'broke') { hint(`Bartender: "That's ${sim.price(kind)} mess. You have ${sim.s.banked}."`); audio.bad(); }
}
// How close the crosshair passes to a point: {along, off}
const ray = { x: 0, y: 0, z: 0 };
function aimAt(o) {
  // People are a whole body, not just a head: take the height where you are pointing. Below the chest only counts if nothing else is there.
  const dx = o.x - me.x, dz = o.z - me.z, at = o.body ? me.h + ray.y * (dx * ray.x + dz * ray.z) / Math.max(0.01, ray.x * ray.x + ray.z * ray.z) : 0, low = !!o.body && at < 1, dy = (o.body ? Math.max(0.45, Math.min(1.75, at)) : o.y) - me.h, along = dx * ray.x + dy * ray.y + dz * ray.z;
  return { along, off: Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along)), flat: Math.hypot(dx, dz), low };
}
// ---------- Reading ----------
// Hold a click on anything with writing on it: you stop, lean in, and concentrate until it makes sense. The drunker you are the longer it takes.
let reading = null; const eyes = new THREE.Raycaster(), seenAt = new THREE.Vector3(), facing = new THREE.Vector3();
eyes.far = 26;
function signAhead() {
  if (sim.s.pushing !== null) return null; eyes.set(camera.position, facing.set(ray.x, ray.y, ray.z).normalize());
  const hit = eyes.intersectObjects(SIGNS.filter(m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; }), false)[0]; if (!hit) return null;
  const p = hit.point, k = Math.max(0, 1 - 0.4 / Math.max(0.4, hit.distance)); return blocked(me.x, me.z, me.x + (p.x - me.x) * k, me.z + (p.z - me.z) * k) ? null : { m: hit.object, d: hit.distance };
}
function startRead(m) { const s = sim.s; reading = { m, at: m.getWorldPosition(new THREE.Vector3()), t: 0, food: s.mop === null && !s.run && s.hand.length + (s.seat || sim.free('seat') ? s.plate.length : 0) > 0 }; mouse.eat = mouse.fresh = false; }
function lean(dt) {                                            // how far in you are, 0 to 1, and where you are looking
  if (reading && mode !== 'play') reading = null; const slow = 1.1 + (sim?.s.ineb || 0) / 45, on = reading && reading.t > 0.18;
  view.read = Math.max(0, Math.min(1, (view.read || 0) + dt * (on ? 1 / slow : -2.5))); if (!on) return;
  seenAt.copy(reading.at); const dx = seenAt.x - me.x, dz = seenAt.z - me.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 3.2), yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(seenAt.y - me.h, d), { width: w, height: h } = reading.m.geometry.parameters;
  me.yaw += Math.atan2(Math.sin(yaw - me.yaw), Math.cos(yaw - me.yaw)) * k; me.pitch += (pitch - me.pitch) * k;
  reading.fov = Math.max(3, Math.min(72, 2 * Math.atan(Math.max(h, w / camera.aspect) * 0.72 / Math.hypot(d, seenAt.y - me.h)) * 180 / Math.PI));
}
const clearing = () => { const k = view.read || 0; return k * k * (3 - 2 * k); };
let target = null, aimedMess = -1, holdT = 0, serving = false, held = null;
let aimPt = null; const aimV = new THREE.Vector3();      // a finger on the screen: aim through it rather than straight ahead
const fingerDir = () => { if (!aimPt) return null; camera.updateMatrixWorld(); return aimV.set(aimPt.x / innerWidth * 2 - 1, 1 - aimPt.y / innerHeight * 2, 0.5).unproject(camera).sub(camera.position).normalize(); };
function findTarget() {
  const c = Math.cos(me.pitch); ray.x = -Math.sin(me.yaw) * c; ray.y = Math.sin(me.pitch); ray.z = -Math.cos(me.yaw) * c; const f = fingerDir(); if (f) { ray.x = f.x; ray.y = f.y; ray.z = f.z; }
  let best = null, score = 1e9, low = false; const food = sim.s.plate.length || sim.s.hand.length;
  for (const t of targets()) { const a = aimAt(t); if (a.along < 0 || a.flat > t.reach || a.off > t.r) continue; if (a.low && food && !t.due) continue; const k = t.r + a.off * 0.3 + (t.far && a.flat > 2.4 ? 0.8 : 0) + (a.low ? 5 : t.due ? -2 : 0); /* somebody with business for you comes before whoever or whatever is in front of them */ if (t.far && a.flat > 2.4 && blocked(me.x, me.z, t.x, t.z)) continue; if (k < score) { score = k; best = t; low = a.low; } }
  target = best; aimedMess = -1;
  // A dirty plate you are pointing right at beats the chair in front of it, and the platter behind it
  const plain = best && (best.chair || best.platter) && (sim.tier >= 2 || !sim.s.plate.length) ? best : null;
  if ((!best || low || plain) && sim.s.pushing === null && sim.s.deal && !sim.s.run && !sim.s.seat) {
    const far = sim.has('grab') ? TUNE.pickReachFar : TUNE.pickReach; score = 0.65; floorMess.forEach((m, i) => { if (sim.s.mop !== null && m.kind !== 'puke') return; const dx = m.x - me.x, dz = m.z - me.z; if (dx * dx + dz * dz > far * far) return; const a = aimAt({ x: m.x, y: m.y || 0.02, z: m.z }); if (plain && (m.kind !== 'plate' || a.off > 0.22 || !plain.chair && a.along > aimAt(plain).along)) return; if (a.along > 0 && a.off < score) { score = a.off; aimedMess = i; } });
    if (aimedMess >= 0) target = { mess: true, label: floorMess[aimedMess].kind === 'puke' ? sim.s.mop !== null ? 'Hold to mop' : `Puke: ${worth(floorMess[aimedMess]) * sim.mopPay} mess, if you had a mop` : floorMess[aimedMess].kind === 'plate' ? sim.plates >= sim.stackMax && !sim.has('tub') ? `${sim.plates} plates is all you can carry` : sim.tier < 2 && sim.s.plate.length ? 'Dirty plate. There\'s food on yours.' : `Dirty plate: ${worth(floorMess[aimedMess])} mess, and room for ${TUNE.plateCarry} more` : sim.s.carry >= sim.capacity ? `${sim.plateRoom ? 'Pockets and plate' : 'Pockets'} full. Find a bin.` : `${LITTER[floorMess[aimedMess].kind]}: ${worth(floorMess[aimedMess])} mess`, act: grabMess, hold: floorMess[aimedMess].kind === 'puke' ? TUNE.scrubTime : 0.09 };
  }
  const sign = signAhead(); if (sign && !(best?.due && !low) && !(best && target === best && aimAt(best).along < sign.d - 0.6 && aimAt(best).off < best.r * 0.5)) { aimedMess = -1; target = { sign: true, label: 'Hold to read', act: () => startRead(sign.m) }; }
  sim.aiming = !!target;
}
const tailsOn = m => m.t ?? Math.max(0, worth(m) - TUNE.worth.plate - (m.old || 0));      // the tails on a dirty plate
const worth = m => m.n || TUNE.worth[m.kind], LITTER = { tail: 'Shrimp tail', napkin: 'Napkin', plate: 'Dirty plate', puke: 'Puke' };
// The head stays on the floor in front of you, or on the puddle you are looking at; the handle runs up to your hand.
const mopAt = new THREE.Vector3(), mopDir = new THREE.Vector3();
function holdMop() {
  const m = aimedMess >= 0 && floorMess[aimedMess]?.kind === 'puke' ? floorMess[aimedMess] : null, busy = reachR.path?.mop, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), d = m ? Math.min(1.75, Math.max(0.8, Math.hypot(m.x - me.x, m.z - me.z))) : 1.25, a = m ? Math.atan2(m.x - me.x, m.z - me.z) : Math.atan2(fx, fz), sw = busy ? Math.sin(clock * 15) * 0.2 : m ? 0 : 0.28;
  const tx = me.x + Math.sin(a) * d - fz * sw, tz = me.z + Math.cos(a) * d + fx * sw; if (!myMop.visible || mopAt.distanceTo(V.set(tx, 0.03, tz)) > 3) mopAt.set(tx, 0.03, tz); mopAt.x += (tx - mopAt.x) * 0.3; mopAt.z += (tz - mopAt.z) * 0.3;
  rightArm.updateWorldMatrix(true, false); mopDir.set(0, 0.02, -0.03).applyMatrix4(rightArm.matrixWorld).sub(mopAt); const len = mopDir.length(); myMop.position.copy(mopAt); myMop.quaternion.setFromUnitVectors(UP, mopDir.normalize()); myMop.scale.set(1, Math.max(0.9, len / 1.22), 1);
}
function useBin(b) {
  const s = sim.s; if (s.deal && s.carry && !(s.carry <= sim.saving && sim.usedPlate)) { const junk = s.carry - sim.saving; if (!junk) return hint('Those are tails. Chef wants those.'); pour(junk, sim.onPlate, { x: b.x, y: 0.75, z: b.z }); throwStack(s.stack.length, { x: b.x, y: 0.72, z: b.z }); return sim.deposit(); }
  if (!sim.usedPlate) return hint('You have nothing to throw away.', false, s.havePlate && !s.plate.length ? 'Your plate is clean.' : '');
  throwPlate(b); sim.binPlate(); sim.questStep('plates');
}
const fullText = () => sim.plateRoom ? 'Your pockets and plate are full.' : 'Your pockets are full.';
// ---------- Moving the bins ----------
function setBin(b, x, z, down = true) { const dx = x - b.x, dz = z - b.z; b.x = x; b.z = z; for (const p of b.parts) { p.position.x += dx; p.position.z += dz; } const k = down ? 0.35 : -1e5; Object.assign(b.box, { x0: x - k, x1: x + k, z0: z - k, z1: z + k }); if (!down) Object.assign(b.box, { x0: 1e5, x1: 1e5 + 0.1, z0: 1e5, z1: 1e5 + 0.1 }); }
function takeBin(b) { const s = sim.s; if (sim.tongsBusy()) return attempt('tongs'); if (b.room !== room()) return; s.pushing = W.bins.indexOf(b); setBin(b, b.x, b.z, false); release(); mouse.fresh = false; audio.noise(0.2, 300, 0.3); if (!s.binMoved) { s.binMoved = true; ui.toast('Push it wherever you like. Click to put it down.', 'big', 5000); } }
function putBin(force) {
  const s = sim.s, b = W.bins[s.pushing]; if (!b) return;
  if (!force && [...W.doors, ...W.roomDoors, ...W.portals, ...Object.values(W.rooms).map(r => r.exit)].some(d => Math.hypot(d.x - b.x, d.z - b.z) < 1.3)) return hint('Not in front of a door.', false, 'You have been trusted.');
  s.pushing = null; (s.bins ??= {})[W.bins.indexOf(b)] = [b.x, b.z]; setBin(b, b.x, b.z); resolve(me, 0.32); audio.noise(0.12, 260, 0.4);
}
let rumble = 0;
function pushBin(dt) {
  const s = sim.s, b = W.bins[s.pushing]; if (!b) return; if (s.run || s.seat || b.room !== room() || Math.hypot(b.x - me.x, b.z - me.z) > 2.6) return putBin(true);
  const w = Math.max(0, s.ineb - 35) / 65 * Math.sin(clock * 1.6) * (ui.steady ? 0 : 0.5), a = me.yaw + w; let q = null;      // it has its own ideas once you are drunk
  for (const d of [1.05, 0.8, 0.6]) { const x = me.x - Math.sin(a) * d, z = me.z - Math.cos(a) * d; if (!blocked(me.x, me.z, x, z)) { q = { x, z }; break; } } if (!q) return;
  resolve(q, 0.37); if (room() === 'hall') q.z = Math.min(-0.6, q.z); const k = Math.min(1, dt * 12), dx = (q.x - b.x) * k, dz = (q.z - b.z) * k; if (blocked(b.x, b.z, b.x + dx, b.z + dz)) return;
  setBin(b, b.x + dx, b.z + dz, false); if ((rumble += Math.hypot(dx, dz)) > 0.28) { rumble = 0; audio.noise(0.07, 170 + Math.random() * 60, 0.16); }
}
let findMop = 0;                                         // until when to point at a mop
const nearestMop = () => W.mops.filter(m => m.room === (room() === 'hall' ? null : room())).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
function takeMop(m) { const s = sim.s; sim.putBack(); if (sim.tongsBusy()) return attempt('tongs'); if (s.hand.some(h => h.held)) return hint('Eat what you\'re holding first.'); if (s.hand.length && !s.hand[0].held) { if (s.havePlate && s.plate.length < TUNE.plateMax) s.plate.push(...s.hand); s.hand = []; } s.mop = W.mops.indexOf(m); s.pull = null; findMop = 0; audio.pick(); ANIM.mess({ x: m.x, y: 0.9, z: m.z }); if (!s.mopped && s.quest?.id !== 'mop') ui.toast('You have a mop. Hold click on puke to clean it up. Q puts the mop back.', 'big', 6000); }
function dropMop() { if (sim.s.mop === null) return; sim.s.mop = null; audio.noise(0.08, 900, 0.3); }
function scrub() {
  const s = sim.s, m = floorMess[aimedMess]; if (s.mop === null) { findMop = clock + 15; return hint('You need a mop for that.', false, 'There\'s one in a yellow bucket. Follow the marker.'); }
  const n = worth(m), k = Math.min(n, TUNE.scrub * (sim.has('wet') ? 2 : 1)), got = sim.mopUp(k); ANIM.mop(); audio.noise(0.22, 650 + Math.random() * 250, 0.3); messDirty = true; m.got = (m.got || 0) + got;
  if (n > k) { m.n = n - k; return; }
  floorMess.splice(aimedMess, 1); aimedMess = -1; s.mopped++; sim.questStep('mop'); audio.ding(); ui.toast(`Puddle mopped. +${m.got} mess banked, and the staff saw you do it.`, 'big', 4500);
  const p = [busboy, ...cleaners, server].filter(p => !p.task && near(p.group.position, 14)).sort((a, b) => Math.hypot(a.group.position.x - me.x, a.group.position.z - me.z) - Math.hypot(b.group.position.x - me.x, b.group.position.z - me.z))[0], text = deal('mopped', T.MOPPED);
  if (p && s.step >= 8) { aside = { p, say: text, t: speakFor(text), name: p === busboy ? 'Busboy' : p === server ? 'Server' : 'Cleaner', staff: true }; faceMe(p); nextAside = Math.max(nextAside, 10); }
}
// Everything loose within `r` of a spot goes in your pockets, as far as it fits
function gather(x, z, r, most, plates) {
  let c = 0; for (let i = floorMess.length - 1; i >= 0 && c < most; i--) { const q = floorMess[i]; if (q.kind === 'puke' || q.kind === 'plate' && !plates || Math.hypot(q.x - x, q.z - z) > r || sim.s.carry + worth(q) > sim.capacity) continue; if (q.kind === 'plate') { sim.pickUp(worth(q) - tailsOn(q)); sim.pickUp(tailsOn(q), true); sim.questStep('plates'); } else sim.pickUp(worth(q), q.kind === 'tail'); floorMess.splice(i, 1); c++; }
  if (c) messDirty = true; return c;
}
// Out of arm's reach: it comes to you
function fetched(m) { if (Math.hypot(m.x - me.x, m.z - me.z) > TUNE.pickReach) launch(m.kind, { x: m.x, y: m.y || 0.02, z: m.z }, { x: me.x - Math.sin(me.yaw) * 0.5, y: me.h - 0.4, z: me.z - Math.cos(me.yaw) * 0.5 }, { dur: 0.3, up: 0.2 }); }
// Say so when the automatic ones stop, or it looks as if they are broken
let stuffedT = 0;
function stuffed(dt) {
  const s = sim.s; if ((stuffedT -= dt) > 0 || !sim.stuffed || s.run || s.seat || s.mop !== null || !floorMess.some(m => (m.kind === 'tail' || m.kind === 'napkin') && Math.hypot(m.x - me.x, m.z - me.z) < 1.5)) return; stuffedT = 25;
  ui.toast(sim.saving > s.carry / 2 ? 'Your pockets are full of tails. Take them to Chef.' : sim.capacity > s.carry ? 'Your pockets are full. You won\'t put trash on a plate you\'re eating from. Empty them in a bin.' : 'Your pockets are full, so you\'ve stopped picking things up. Find a bin.', 'big', 6000); showWay = clock + 5;
}
// Sticky Shoes
let stuckT = 0;
function underfoot(dt) {
  const s = sim.s; if ((stuckT -= dt) > 0 || !sim.has('shoes') || !s.deal || s.run || s.seat || s.mop !== null || sim.spare <= 0) return; stuckT = 0.07;
  const i = floorMess.findIndex(m => (m.kind === 'tail' || m.kind === 'napkin') && Math.hypot(m.x - me.x, m.z - me.z) < TUNE.shoeReach && worth(m) <= sim.spare); if (i < 0) return;
  sim.pickUp(worth(floorMess[i]), floorMess[i].kind === 'tail'); floorMess.splice(i, 1); messDirty = true; audio.noise(0.04, 900 + Math.random() * 500, 0.16);
}
// Force of Habit: past a certain point your hand does it on its own, one thing at a time, nearest first
let habitT = 0;
function habit(dt) {
  const s = sim.s; if ((habitT -= dt) > 0 || !sim.has('habit') || sim.tier < 2 || !s.deal || s.run || s.seat || s.mop !== null || s.pushing !== null || held) return; habitT = TUNE.habit.every;
  const plates = (s.stack.length || sim.usedPlate) && sim.plates < sim.stackMax; let m = null, best = TUNE.habit.reach;
  for (const q of floorMess) { if (q.kind === 'puke' || (q.kind === 'plate' ? !plates : worth(q) > sim.spare)) continue; const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < best && !blocked(me.x, me.z, q.x, q.z)) { best = d; m = q; } }
  if (!m) return; if (m.kind === 'plate') { if (sim.stackPlate(worth(m), m.old, tailsOn(m)) !== 'ok') return; sim.questStep('plates'); } else sim.pickUp(worth(m), m.kind === 'tail');
  floorMess.splice(floorMess.indexOf(m), 1); messDirty = true; const at = { x: m.x, y: m.y || 0.02, z: m.z }; audio.noise(0.04, m.kind === 'plate' ? 3600 : 1100, 0.14);
  if (m.kind === 'plate') { if (!reachL.path) ANIM.plate(at); } else if (!reachR.path && !mouse.eat && inView(at)) ANIM.mess(at); else launch(m.kind, at, { x: me.x, y: me.h - 0.6, z: me.z }, { dur: 0.3, up: 0.2 });
}
// Your own tails: on the floor, unless you have become accountable for them
function myTail(x, z) { if (sim.has('tidy') && sim.s.deal && sim.spare >= 1) sim.pickUp(1, true); else drop(x, z); }
// Attention to Detail
function shine() { const k = sim?.has('eye') && sim.s.deal ? ui.steady ? 0.5 : 0.5 + 0.25 * Math.sin(clock * 3) : 0; for (const m of [litter.tail, litter.napkin, litter.puke, dirtyPlates]) m.material.emissive.setRGB(1.5 * k, 1.2 * k, 0.2 * k); }
function grabMess() {
  if (aimedMess < 0) return; if (floorMess[aimedMess].kind === 'puke') return scrub();
  const on = floorMess[aimedMess]; if (on.kind === 'plate') {
    const r = sim.stackPlate(worth(on), on.old, tailsOn(on)), tub = r === 'stacked' && sim.has('tub') && sim.s.carry + worth(on) <= sim.capacity;      // a tub takes the plates your hands can't
    if (r === 'foodplate') return hint('There\'s food on your plate.', false, 'Dirty plates can\'t go under it.'); if (r === 'stacked' && !tub) return sim.has('stack') && s0drunk() ? hint(`You're too drunk to carry more than ${sim.stackMax} plates.`, false, 'Relevant Experience takes a steady hand.') : hint(`You can't carry more than ${sim.stackMax} plates.`, false, 'Look for a green TRASH sign.');
    if (tub) { sim.pickUp(worth(on) - tailsOn(on)); sim.pickUp(tailsOn(on), true); } floorMess.splice(aimedMess, 1); sim.questStep('plates'); aimedMess = -1; messDirty = true; audio.noise(0.05, 3600, 0.22); if (tub) ANIM.mess({ x: on.x, y: on.y || 0.02, z: on.z }); else ANIM.plate({ x: on.x, y: on.y || 0.02, z: on.z }); fetched(on); return;
  }
  if (sim.s.carry >= sim.capacity) return hint(fullText() + ' Look for a green TRASH sign.', false, sim.plateRoom ? sim.plates < sim.stackMax ? `Another dirty plate makes room for ${TUNE.plateCarry} more.` : '' : sim.s.havePlate ? 'There\'s food on your plate. Not there.' : `Pick up a plate, even a dirty one, to hold ${TUNE.plateCarry} more.`);
  const m = floorMess[aimedMess], n = worth(m), k = sim.pickUp(n, m.kind === 'tail'); if (n > k) m.n = n - k; else { floorMess.splice(aimedMess, 1); if (m.kind === 'plate') sim.questStep('plates'); }
  if (sim.has('blower')) gather(m.x, m.z, TUNE.blowerReach, 25, true); else if (sim.has('broom')) gather(m.x, m.z, TUNE.broomReach, 12);
  aimedMess = -1; messDirty = true; audio.pick(); fetched(m); ANIM.mess({ x: m.x, y: m.y || 0.02, z: m.z });
}
// Somebody ate here before you: slide their things to the sides, stacked, so there is room for your plate.
let sliding = [];
function clearPlace(t, c) {
  const tb = W.tables[t], ch = tb.chairs[c], px = ch.x, pz = ch.z - ch.out * 0.62, onTable = floorMess.filter(m => m.y > 0.5 && Math.hypot(m.x - tb.x, m.z - tb.z) < 0.7), mine = onTable.filter(m => Math.hypot(m.x - px, m.z - pz) < 0.37); if (!mine.length) return;
  const rest = onTable.filter(m => !mine.includes(m)), high = { '-1': 0, 1: 0 }; for (const m of rest) for (const s of [-1, 1]) if (Math.hypot(m.x - tb.x - s * 0.43, m.z - tb.z) < 0.26) high[s]++;
  for (const m of mine) { let s = m.x < px ? -1 : 1; if (high[s] > high[-s] + 1) s = -s; sliding.push({ m, t: -0.05 * sliding.length, from: { x: m.x, y: m.y, z: m.z }, to: { x: tb.x + s * (0.43 + rnd(-0.015, 0.015)), y: 0.79 + 0.022 * high[s]++, z: tb.z + rnd(-0.02, 0.02) } }); }
  const side = sliding.at(-1).to.x > px ? 1 : -1; reach(side > 0 ? reachR : reachL, 0.75, [{ at: 0.25, w: () => ({ x: px, y: 0.84, z: pz }) }, { at: 0.7, w: () => ({ x: tb.x + side * 0.4, y: 0.86, z: tb.z }) }]);
  audio.noise(0.28, 1500, 0.22); audio.noise(0.06, 4200, 0.16);
}
function slide(dt) {
  if (!sliding.length) return; messDirty = true;
  for (const q of sliding) { q.t = Math.min(1, q.t + dt / 0.4); const k = Math.max(0, q.t), e = k * k * (3 - 2 * k); for (const a of ['x', 'y', 'z']) q.m[a] = q.from[a] + (q.to[a] - q.from[a]) * e; q.m.y += Math.sin(Math.PI * e) * 0.03; }
  sliding = sliding.filter(q => q.t < 1);
}
function sitDown(t, c) {
  if (attempt(sim.sit({ t, c })) !== 'ok') return; const ch = W.tables[t].chairs[c];
  sitting++; tableWait = 0; Object.assign(me, { x: ch.x, z: ch.z - ch.out * 0.12, yaw: ch.yaw, pitch: -0.62 }); sim.s.memory = 'Sitting down to eat'; clearPlace(t, c);
}
function getUp() { const seat = sim.s.seat; if (!seat) return; const r = sim.stand(); if (r !== 'ok') return hint(WHY[r]); offChair(seat); audio.pick(); }
function offChair(seat) { const ch = W.tables[seat.t].chairs[seat.c]; me.x = ch.x + 0.75; me.z = ch.z + ch.out * 0.3; me.pitch = -0.1; resolve(me, 0.32); }
// One click: use what you're looking at, or eat.
function press() {
  if (boss.on) { if (mode === 'play') boss.press(); return; }
  if (mode !== 'play') return; findTarget(); grazing = !!target?.platter; const s = sim.s;
  if (s.seat && !s.run && !s.plate.length && !s.hand.length && !target?.sign) return getUp();
  if (target?.act) { ui.unnag(); held = target.mess ? 'mess' : target.hold ? 'serve' : null; holdT = target.hold || 0; serving = false; target.act(); return; }
  if (s.run) return; if (s.step === 5) return hint('Wash your hands first.', false, 'The bathrooms are at the back.'); if (s.mop !== null) return hint('You\'re holding a mop.', false, 'Press Q to put it back.'); mouse.eat = mouse.fresh = mouse.down = true;
}
// Right click always drinks. Q throws away the shrimp in your hand.
function tossing() { const s = sim.s; return s.mop === null && s.step !== 4 && !s.run && s.hand.length > 0; }
function release() { boss.release(); const tap = reading && reading.t < 0.22 && reading.food && mode === 'play'; reading = null; mouse.eat = mouse.down = false; held = null; serving = false; if (tap) mouse.fresh = true; }      // a quick click still eats
const swapped = () => sim.tier === 3 && Math.floor(clock / 6) % 3 === 1;
function doorLabel(d) { if (stall?.d === d) return 'Occupied'; if (d.any) return d.label; if (sim.tier >= 2) return 'a bathroom, probably'; return d.label; }
function enterDoor(d) {
  if (stall?.d === d) { hint(T.THIEF.stall); return audio.bad(); }
  dropMop(); const tutorialRun = sim.s.step === 5; const res = sim.useBathroom(d.any ? sim.s.gender : d.id, watch); if (mode !== 'play') return;
  if (res.puked) { audio.bad(); sim.s.memory = 'Leaving the bathroom'; }
  if (room() === 'exec') { sim.score(-TUNE.washroom, 'washroom'); ui.toast('The whole board watched you go in. One of them checked a watch.', 'bad', 5500); if (mode !== 'play') return; }
  mode = 'cut'; ui.fade(true); mouse.eat = mouse.sip = mouse.sipFresh = false;
  setTimeout(() => { ui.fade(false); const out = () => { me.z = d.z + 1.2; me.x = d.x; me.yaw = Math.PI; me.pitch = 0; mode = 'play'; tellRelief(res); }; if (tutorialRun) mirror(); else if (res.wrong) intrude(() => { out(); ui.toast('Wrong bathroom. Someone is filing a facilities ticket.', 'bad', 5000); }); else out(); }, TEST ? 30 : 900);
}
function splat(x, z, yaw) { const p = { x: x + Math.sin(yaw) * 0.75, z: z + Math.cos(yaw) * 0.75 }; resolve(p, 0.3); drop(p.x, p.z, 'puke'); }
function relieved(where, label) { const res = sim.relieve(where, where === 'edge' ? { count: someoneBelow() ? 1 : 0, hr: 0 } : watch); if (where === 'edge') { sim.s.memory = 'The edge'; if (res.lost) ui.toast(`You lost ${ui.fmt(res.lost)} shrimp.`, 'bad', 5000); ui.toast(res.seen ? T.EDGE.seen : T.EDGE.clear, res.seen ? 'bad big' : 'big', 5000); if (res.puked) flash = 1; return; } if (where === 'floor' && res.puked) splat(me.x, me.z, me.yaw + Math.PI); if (where === 'edge' && !res.puked) audio.noise(1.1, 1400, 0.12); else audio.bad(); sim.s.memory = where === 'pot' ? `${label[0].toUpperCase() + label.slice(1)}` : 'The floor'; flash = 1; tellRelief(res, label); }
function tellRelief(r, label) {
  if (r.lostPlate != null) ui.toast(r.lostPlate ? `You left your plate in there, with ${r.lostPlate} shrimp on it. It's better this way.` : r.lostTrash ? `You left your plate in there, with ${r.lostTrash} mess on it. It's better this way.` : 'You left your plate in there. It\'s better this way.', '', 5000);
  if (r.lost) ui.toast(`You lost ${ui.fmt(r.lost)} shrimp.`, 'bad', 5000);
  if (label || r.where === 'floor') ui.toast(r.seen ? `${r.seen} ${r.seen > 1 ? 'people' : 'person'} saw that. ${r.shrimp ? 'You tell them it was the shrimp. They mostly believe you.' : 'They\'re going to tell someone.'}` : 'Nobody saw. It never happened.', r.seen ? 'bad big' : 'big', 5000);
  else if (!r.puked && !r.wrong) ui.toast('Much better.');
}
// You didn't make it, the first time. HR has a few words, then sends you to wash, and the rest of the tutorial carries on from there.
function flunked() {
  splat(me.x, me.z, me.yaw + Math.PI); const mess = { x: floorMess.at(-1).x, y: 0.1, z: floorMess.at(-1).z }; audio.bad(); flash = 1; release(); mouse.eat = mouse.fresh = mouse.sip = mouse.sipFresh = false; sim.s.memory = 'Not making it to the bathroom'; mode = 'cut'; ui.fade(true);
  setTimeout(() => {
    ui.fade(false); if (mode !== 'cut') return; let spot = null;
    for (const a of [0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3.1]) for (const d of [1.8, 1.4]) { const q = { x: me.x - Math.sin(me.yaw + a) * d, z: me.z - Math.cos(me.yaw + a) * d }, was = { ...q }; resolve(q, 0.35); if (!spot && Math.hypot(q.x - was.x, q.z - was.z) < 0.02 && clearWalk(q, me) && Math.hypot(q.x - mess.x, q.z - mess.z) > 0.8) spot = q; }
    if (!spot) { spot = { x: me.x + Math.sin(me.yaw) * 1.3, z: me.z + Math.cos(me.yaw) * 1.3 }; resolve(spot, 0.35); }
    hr.dine = null; hr.goal = null; hr.wait = 6; hr.group.position.set(spot.x, 0, spot.z); faceMe(hr); const [a, b] = W.doors;
    { const dx = spot.x - me.x, dz = spot.z - me.z, l = Math.hypot(dx, dz) || 1; let q = null; for (const k of [1, -1, 1.4, -1.4]) { const c = { x: spot.x + dz / l * k, z: spot.z - dx / l * k }, was = { ...c }; resolve(c, 0.35); if (!q && Math.hypot(c.x - was.x, c.z - was.z) < 0.02 && Math.hypot(c.x - me.x, c.z - me.z) > 1.3) q = c; } q ??= { x: spot.x + dz / l, z: spot.z - dx / l }; resolve(q, 0.35); sneak = null; boat.goal = null; boat.wait = 8; boat.group.position.set(q.x, 0, q.z); faceMe(boat); }      // the Boat Owner has opinions too
    say([[HR, 'Hi. I\'m going to stand here, and we\'re going to talk about what just happened.'],
      ['', '(HR looks at the floor. So does everyone else.)', mess],
      [HR, 'Being sick near a coworker can make them feel uncomfortable, unsafe, or damp.'],
      [HR, 'If you become sick, it is company approved policy that you should reach a bathroom. The bathroom comes first. Then the sickness. The order is in the handbook.'],
      [YOU, 'It was the shrimp. I haven\'t had anything to drink.'],
      [HR, 'Then this was a food event, not a beverage event. That matters. It goes on a different form.'],
      [HR, 'A food event is something that happened to you. A beverage event is something you did. Your coworkers will be much kinder about the first one.'],
      [HR, 'So I want you to feel heard. You were heard. People heard you from the bar.'],
      [HR, 'This is a workplace where everyone is free to bring their whole self. However, we ask that they keep certain parts of themselves inside.'],
      [HR, 'Because it\'s early, and it was the shrimp, we\'re calling this one a learning opportunity. The next one is an incident.'],
      [HR, 'Incidents change how people feel about you. How people feel about you decides whether you still work here. I don\'t make the rules. I just enjoy enforcing them.'],
      [HR, 'So: get to a bathroom for future events of this nature.'], [BOAT, 'Or just be somewhere nobody can see you.'],
      [HR, 'That is not approved by policy.', null, () => { talk.face = new Map([[hr, { ...xz(boat), h: 1.6 }]]); }],
      [HR, 'Now please go and wash up before people start filing complaints. The bathrooms are right there. As they were the whole time.', { x: (a.x + b.x) / 2, y: 1.7, z: a.z }]], () => { sim.s.memory = 'Being spoken to by HR'; });
  }, TEST ? 30 : 900);
}
let reflection = null;
// The wrong bathroom: you and whoever was already in there, side by side in the mirror
let visit = null;
function intrude(done) {
  visit = { lines: T.SINK[Math.min(sim.s.wrongDoors, T.SINK.length) - 1], i: 0, done, p: makePerson({ suit: 0x2f6f6a, style: 'bob', hair: 0x8a8580, skin: 0xb98260 }), gone: 0 };
  visit.p.position.set(MIRROR.x + 0.95, 0, MIRROR.z - 1.35); scene.add(visit.p); reflect(); mode = 'mirror'; me.mx = me.pitch = 0; showVisit();
}
function showVisit() { const [who, text, cue] = visit.lines[visit.i]; visit.cue = cue; deafen(400); ui.dialog({ who, text, hint: visit.i < visit.lines.length - 1 ? 'Click to continue' : 'Click to go back out' }); audio.pick(); }
function nextVisit() { if (!listening()) return; if (++visit.i < visit.lines.length) return showVisit(); const v = visit; visit = null; scene.remove(v.p); ui.dialog(null); v.done(); }
function visitStep(dt) {
  const h = visit.p.userData.head.rotation, [x, y] = { me: [0, -0.75], door: [-0.05, 0.95], down: [0.5, 0], go: [0, 0.2] }[visit.cue], k = Math.min(1, dt * 7); h.x += (x - h.x) * k; h.y += (y - h.y) * k;
  if (visit.cue === 'go') { visit.gone += dt; const p = visit.p; p.rotation.y += (Math.PI / 2 - p.rotation.y) * k; p.position.x += dt * 1.1; p.position.y = Math.abs(Math.sin(visit.gone * 9)) * 0.04; p.visible = visit.gone < 2.2; }
}
function mirror() {
  reflect(); mode = 'mirror'; me.mx = 0; ui.dialog({ who: '', text: sim.s.flunked ? 'You wash your hands. Then your shoes.' : 'You wash your hands.', hint: 'Click to go back out' });
}
function reflect() { if (reflection) scene.remove(reflection); reflection = myself(); reflection.position.set(MIRROR.x, 0, MIRROR.z - 1.35); scene.add(reflection); }
// What you look like, to everybody else
function myself() {
  const g = sim.s.gender; return makePerson(g === 'm' ? { suit: 0x3b3f4a, style: 'short', hair: 0x3a2717 } : g === 'f' ? { suit: 0x3b3f4a, style: 'long', hair: 0x3a2717 } : { suit: 0x3b3f4a, style: 'bob', hair: 0x3a2717 });
}
function leaveMirror() {
  if (visit) return nextVisit();
  ui.dialog(null); const d = W.doors.find(d => d.id === sim.s.gender); me.z = d.z + 1.3; me.yaw = Math.PI; me.pitch = 0; sim.s.step = 6; mode = 'play';
  const bar = { x: -12.2, z: -12 }, open = (x, z) => !blocked(x - 0.35, z - 0.35, bar.x, bar.z) && !blocked(x + 0.35, z + 0.35, bar.x, bar.z), spots = [0, 0.5, 1, 1.5, 2].flatMap(dz => [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2].map(dx => [dx, dz])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)), o = spots.find(([dx, dz]) => open(d.x + dx, d.z + 1.3 + dz)) || [0, 0]; me.x = d.x + o[0]; me.z += o[1];      // somewhere you can see the bar from
  boat.group.position.set(me.x - 0.35, 0, me.z + 1.9); faceMe(boat); hr.group.position.set(me.x + 1.05, 0, me.z + 1.8); resolve(boat.group.position, 0.35); resolve(hr.group.position, 0.35); faceMe(boat);      // the bar is past the Boat Owner, so HR stands on the far side
  hr.goal = null; hr.wait = 4; faceMe(hr);
  const late = sim.s.flunked;
  say([[HR, late ? 'Thank you for washing. Now, about the shrimp.' : 'I heard it was the shrimp, and not the bar. We appreciate that.'], [HR, 'Some shrimp seem to have gone bad, despite assurances that it wouldn\'t be a problem...'], [HR, 'A bad one looks pale and a little grey. Look at each shrimp before you eat it.'], [HR, 'If it looks wrong, throw it away.'], [YOU, 'Away where?'], [HR, 'Just... away. The catering staff will deal with it.'], ['', '(Press Q to throw away the shrimp in your hand.)'],
    [HR, 'While I have you. I will remind you that the company is not legally responsible for any illness caused by, near, or in the general spirit of shrimp.'],
    [HR, late ? 'That includes nausea, dizziness, regret, and what happened before you washed, which I now have in writing.' : 'That includes nausea, dizziness, regret, and whatever just happened in that bathroom, which I did not hear.'],
    [HR, 'It also includes prawns. Legal was very firm about prawns.'],
    [HR, 'This was all covered in the waiver you signed when you were hired. Page forty-one, between the dental plan and the photo release.'],
    [YOU, 'I signed a shrimp waiver?'],
    [HR, 'A general crustacean waiver, and yes. You initialed it. Twice. Next to the second one you drew a little smiley face.'],
    [YOU, 'You just... know that? ...Off the top of your head?'],
    [HR, 'Remembering things is an important part of my job.'],
    [HR, 'By continuing to stand here, you acknowledge that you have been reminded, and that the reminder was pleasant.'],
    [BOAT, 'You look rough.'], [BOAT, 'Get a drink! Unwind a little! Loosen up some of those social norms and eat more shrimp!', { x: -12.2, y: 1.7, z: -12 }], [HR, 'Just not too much.']], () => { sim.s.memory = 'Being told to unwind'; audio.good(); });
}

// ---------- Saves ----------
const KEY = 'shrimpmaxxing-saves-1';
const loadSaves = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
function partyTime(t) { const m = 19 * 60 + 30 + Math.floor(t / 60 * 3), h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }
let wantSave = null;
function save(tag) {
  if (!sim.canSave()) { if (tag !== 'timed') wantSave = tag; return; }
  wantSave = null; lastSave = sim.s.time;
  const all = loadSaves().filter(x => tag === 'timed' || x.tag !== tag), item = { tag, at: Date.now(), s: structuredClone(sim.s), me: { x: me.x, z: me.z, yaw: me.yaw }, floorMess: floorMess.slice(-300), usedPots: { ...usedPots }, ages: W.platters.map(p => p.age), lefts: W.platters.map(p => p.left), bads: W.platters.map(p => p.bad || 0) };
  all.push(item); const timed = all.filter(x => x.tag === 'timed').slice(-5), marks = all.filter(x => x.tag !== 'timed').slice(-20);
  try { localStorage.setItem(KEY, JSON.stringify([...timed, ...marks].sort((a, b) => a.at - b.at))); } catch { ui.toast('Could not save.', 'bad'); }
}
function restore(item) { begin(structuredClone(item.s)); sim.reorder(); Object.assign(me, item.me, { pitch: 0 }); floorMess = item.floorMess.slice(); usedPots = { ...item.usedPots }; W.platters.forEach((p, i) => { p.age = item.ages[i] ?? 0; p.left = item.lefts?.[i] ?? full(p); p.bad = item.bads?.[i] ?? 0; }); lightRoom(); messDirty = true; lastSave = sim.s.time; }

// ---------- Game flow ----------
function begin(saved) {
  ending.clear(); if (saved?.won) saved.won = false;      /* there is no party after the fight any more: an old save from after it goes back to the wall */
  sim = new Sim(saved); window.__game.sim = sim; talk = chat = wantSave = hunter = null; nextTalk = 15; sick = null; nextSick = 40; nextDiner = 2; for (const p of people) { if (p.dine) endDine(p); p.rest = p.fed = 0; bow(p, 0); } floorMess = []; usedPots = {}; messDirty = true; lastSave = 0; clearRoads();
  if (!saved) { Object.assign(me, { x: 0, z: 3.4, yaw: 0, pitch: 0 }); W.platters.forEach((p, i) => { p.age = p.room ? 0 : i < 3 ? i * 60 : 20; p.left = full(p); p.bad = 0; }); }
  sim.s.pushing = null; if (sim.s.crate) sim.s.crate.held = false; raid = null; nextRaid = 7; W.bins.forEach((b, i) => setBin(b, ...(sim.s.bins?.[i] || [b.home.x, b.home.z])));
  boss.clear(); bartender.group.userData.flesh.emissive.set(0); handLight.intensity = 0.5; handLight.distance = 1.6; handLight.color.set(0xffe8d0); sight = 0; lightRoom(); dark = audio.hush = audio.still = false; quiet = napkinTill = -99; if (gulped) { gulped.f.g.position.copy(gulped.from); gulped.f.g.scale.setScalar(1); gulped = null; } for (const f of Object.values(folk)) f.seen = 0; outAt = backAt = -99; shake = 0;
  thiefOff([15, 30]); stall = null; cracked = true; if (saved && sim.s.peak >= 5e8 && !sim.s.heard[5e8]) sim.s.speech = 5e8;
  crew.clear(); homing.clear(); intro = brought = null; introAt = clock + 5; job = scene2 = aside = sneak = null; sliding = []; findMop = 0; soon = null; partyAt = -99; justDone = null; for (const a of airborne) a.m.visible = false; airborne = []; nextAside = sim.s.step === 4 ? TUNE.goad[0] : 12; goads = 0; for (const p of STAFF) { p.group.position.set(p.home.x, p.home.y, p.home.z); p.yaw = p.group.rotation.y = p.home.yaw; p.task = p.aim = null; p.pause = p.bend = p.load = p.mutter = 0; bow(p, 0); }
  stress = 0; if (!saved) { muchLitter(); Object.assign(hr, { goal: null, wait: 1e9, yaw: 0 }); hr.group.position.set(1.05, 0, -2.9); hr.group.rotation.y = 0; } else if (hr.wait > 99) hr.wait = 1;      // HR waits at the door
  let first = true;
  seatWas = sim.s.seat;
  sim.on((type, d) => {
    if (type === 'run' && seatWas) offChair(seatWas);
    if (type === 'ate') { const pl = d.src === 'platter' && context().platter; ANIM.eat(d, pl && (() => ({ x: Math.max(pl.x - 0.8, Math.min(pl.x + 0.8, me.x)), y: 1.12, z: pl.z + 0.2 * Math.sign(me.z - pl.z) })));
      if (pl) { pl.left = Math.max(0, pl.left - d.n); pl.bad = Math.max(0, Math.min(pl.left, (pl.bad || 0) - (d.nbad || 0))); }
      if (!d.dip && d.src === 'plate' && sim.s.step !== 4 && sim.s.plainHints < 3 && !sim.s.plainNow) { sim.s.plainHints++; sim.s.plainNow = true; ui.toast('"I could eat these faster with some cocktail sauce."', '', 4500); }
      if (!d.seated) for (let i = 0; i < d.n; i++) myTail(me.x + rnd(-0.5, 0.5), me.z + rnd(-0.5, 0.5)); if (d.type === 'proto') { ui.toast(`"${T.PROTO[sim.s.trying ?? 0]}"`, 'big', 5000); sim.questStep('quick'); } if (d.type === 'revised' && clock > revisedAt) { revisedAt = clock + 45; ui.toast(`"${deal('revised', T.REVISED)}"`, '', 5000); } }
    if (type === 'ignited') { audio.noise(0.5, 420, 0.5); audio.noise(0.25, 1400, 0.25); ui.toast(sim.s.scorched ? 'Your drink is on fire.' : 'Your drink is on fire. Chef did mention candles.', 'big', 5000); sim.s.scorched = true; sim.s.memory = 'Holding a drink that was on fire'; }
    if (type === 'burnt') { ui.toast('Your drink burned away.', '', 4000); }
    if (type === 'milestone') { ui.toast(`${ui.fmt(d.n)} shrimp.`, 'big'); sim.s.memory = `Shrimp number ${ui.fmt(d.n)}`; save('n' + d.n); if (TUNE.speeches.includes(d.n) && !sim.s.heard[d.n]) sim.s.speech = d.n; }
    if (type === 'met' && SHRIMP[d.type].tip) ui.toast(SHRIMP[d.type].tip, 'big', 8000);
    if (type === 'peeled') audio.noise(0.09, 2200, 0.4); if (type === 'shell') hint('You ate the shell. Flick the mouse sideways first.'); if (type === 'cold' && !(sim.s.time < sim.s.coldTold + 30)) { sim.s.coldTold = sim.s.time; hint(`Cold fried shrimp only count for ${TUNE.coldWorth}.`, false, d.platter ? 'This platter is cold. Look for a fresh one for maximum shrimp points per bite.' : 'They\'ve been on your plate too long. Eat them hot for maximum shrimp points per bite.'); } if (type === 'slipped') { hint('It slipped right out of your hand.'); for (let i = 0; i < d.n; i++) drop(me.x, me.z); }
    if (type === 'wasted') { hint('You let go of the skewer. It\'s on the floor now.'); drop(me.x + 0.3, me.z); audio.bad(); }
    if (type === 'roomopen') { ui.toast({ patio: 'The patio is open to you. Door past the bar.', vip: 'The VIP lounge would like a word. Back right corner.', kitchen: 'The STAFF ONLY door looks different. It might take some courage.', roof: 'The door to the roof is open. You would have to be Unhinged.', exec: 'The elevator by the entrance has started working. It wasn\'t broken. It was waiting.' }[d.id], 'big', 8000); audio.fanfare(); introAt = clock + (d.id === 'roof' ? 20 : 5); }
    if (type === 'trespass') ui.toast('You\'re sober enough to wonder why you\'re in here. So is everyone else.', 'bad', 6000);
    if (type === 'questready') { ui.toast(d.id === 'plates' ? 'That\'s twelve plates. Tell the busboy.' : d.id === 'mop' ? 'That\'s all three. Tell the busboy.' : d.id === 'thief' ? 'That\'s three times. Tell HR.' : d.id === 'tails' ? 'That\'s three thousand.' : d.id === 'crate' ? 'Push it through to the kitchen. Give it to Chef.' : 'That\'s all three. Tell Chef how they feel.', 'big', 6000); audio.good(); }
    if (type === 'questdone') { justDone = { who: QUESTS[d.id].who, want: d.want, until: clock + 8, text: d.reward ? `${DRINKS[d.reward].name} unlocked at the bar` : d.id === 'mop' ? `+${TUNE.mopQuest.pay} mess banked` : 'Finished' }; ui.toast(d.reward ? `${DRINKS[d.reward].name} is now available at the bar.` : d.id === 'mop' ? `+${TUNE.mopQuest.pay} mess banked.` : 'Done.', 'big', 6000); audio.fanfare(); }
    if (type === 'tossed') { throwShrimp(d.items, d.auto); const pl = d.fromPlatter && context().platter; if (pl) { pl.left = Math.max(0, pl.left - d.n); pl.bad = Math.max(0, Math.min(pl.left, (pl.bad || 0) - d.items.filter(x => x.bad).length)); } }      /* thrown away straight off the platter: it is gone from there */
    if (type === 'droppedplate' || type === 'letgo' && !sim.s.seat) { const a = me.yaw + rnd(-0.9, 0.9), to = { x: me.x - Math.sin(a) * rnd(0.7, 1.2), y: 0.02, z: me.z - Math.cos(a) * rnd(0.7, 1.2) }; resolve(to, 0.2); launch('plate', handPlate.g.visible ? plateSpot() : worldOf(leftArm), to, { dur: 0.45, up: 0.12, land: p => { audio.noise(0.14, 4200, 0.4); audio.noise(0.2, 1800, 0.25); dropPlate(p.x, 0.01, p.z, d.n); floorMess.at(-1).old = d.old; floorMess.at(-1).t = d.t; } }); if (type === 'droppedplate') hint(`You're too drunk to carry more than ${sim.stackMax} plates.`, false, 'Relevant Experience takes a steady hand.'); }
    if (type === 'leftplate' || type === 'letgo' && sim.s.seat) { const st = sim.s.seat, c = st && W.tables[st.t].chairs[st.c]; if (c) dropPlate(c.x + rnd(-0.12, 0.12), 0.79, c.z - c.out * rnd(0.5, 0.6), d.n); else dropPlate(me.x + rnd(-0.4, 0.4), 0.01, me.z + rnd(-0.4, 0.4), d.n); floorMess.at(-1).old = d.old; floorMess.at(-1).t = d.t; }
    if (type === 'bagout' && !d.left) ui.toast('That was your last garbage bag. There are more at the bar.', 'big', 6000);
    if (type === 'reveal') audio.tone(660, 0.18, 'triangle', 0.1, 990);
    if (type === 'emptied') { mouse.sip = keys.KeyF = mouse.sipFresh = false; if (d.chug) audio.ding(); }
    if (type === 'staffready') { ui.toast(!d.rep ? `New upgrade: ${d.name}. Press Tab to see it.` : `${d.id === 'staff_us' ? 'The staff have' : `${d.who} has`} noticed you cleaning. New staff upgrade: ${d.name}. Press Tab to see it.`, 'big', 6000); techTab = d.rep ? 'staff' : 'cirrhosis'; audio.good(); }
    if (type === 'regular') ui.toast('People are starting to know where you sit.', 'big', 5500);
    if (type === 'tongsdown') { audio.pick(); ui.toast('You put the tongs down.'); }
    if (type === 'eased') soon = { at: clock < partyAt + 7 ? partyAt + 7 : clock, text: 'Your inebriation level is high enough that you ' + { seat: 'don\'t need to sit down to eat. Who\'s going to stop you?', fork: 'don\'t need a fork. Hold click to keep eating.', tongs: 'don\'t need the tongs. Just grab the shrimp.' }[d.m] };
    if (type === 'uneased') ui.toast('You\'re sobering up. ' + { seat: 'You have to sit down to eat again.', fork: 'You need the fork again.', tongs: 'You need the tongs again.' }[d.m] + ' A drink would fix that.', '', 6000);
    if (type === 'sip') d.chug ? audio.gulp() : audio.sip(); if (type === 'served' || type === 'deposit') audio.ding(); if (type === 'told') ui.toast('Someone just told Accounting.', 'bad');
    if (type === 'cough' && clock > coughAt) { coughAt = clock + 5; audio.noise(0.16, 700, 0.5); audio.noise(0.1, 500, 0.4); ui.toast('You ate some of the smoke. Wait for it to clear.', 'bad', 4000); }
    if (type === 'spare') { audio.gulp(); flash = 0.6; ui.toast('That was one too many. Your second liver took it. Lock in an upgrade to get it back.', 'big', 7000); }
    if (type === 'hungry') ui.toast('Bartender: "You should eat something. You\'ll be sick before you\'re drunk."', 'bad'); if (type === 'clash') ui.toast('Beer before liquor. Something about that is wrong.', 'bad');
    if (type === 'landed' && sim.s.step === 7) { sim.s.step = 8; partyAt = clock; ui.toast('INEBRIATION LEVEL INCREASED', 'big', 6500); ui.toast('Shrimp consumption rate raised to level 2', 'big', 6500); ui.toast(MORE, 'big', 9000); audio.fanfare(); save('party'); }
    if (type === 'newtier' && d.tier > 1) { ui.toast([, , sim.has('m_sauce') ? 'DRUNK. You don\'t even need a plate. Eat straight from the platter.' : 'DRUNK. You don\'t even need a plate. Eat straight from the platter. Sauce comes in a little cup.', 'UNHINGED. Stay just under your limit to level fastest.'][d.tier], 'big', 6000); audio.good(); }
    if (type === 'cirrhosis') { if (first && d.level === 1) { ui.toast('CIRRHOSIS LEVEL UP!', 'big'); audio.fanfare(); } else ui.toast(`Cirrhosis has exceeded expectations this quarter. Level ${d.level}.`); first = false; }
    if (type === 'cleanready') { ui.toast(`You've cleaned enough for an upgrade: ${d.name}. Press Tab to see it.`, 'big', 6000); techTab = 'clean'; audio.good(); }
    if (type === 'canupgrade') techTab = 'cirrhosis'; if (type === 'canupgrade') ui.toast('Upgrade ready. Press Tab to open the upgrade menu.', 'big', 6000); if (type === 'atetrash') ui.toast('There was a napkin in that one.', '', 4500); if (type === 'upgrade') { audio.good(); save('up-' + d.id); }
    if (type === 'run') { release(); mouse.fresh = false; if (sim.s.step === 4) sim.s.step = 5; endChat(false); audio.bad(); if (d.causes.length === 1 && sim.s.step >= 8) ui.toast('Bathroom. Or a plant. Or somewhere nobody is looking.', '', 4500); }
    if (type === 'bladder') ui.toast('You could use a bathroom. No rush. Some rush.');
    if (type === 'warning') paper(d.level); if (type === 'toolate') relieved('floor'); if (type === 'flunked') flunked(); if (type === 'gameover') over(d.why);
  });
  reachL.path = reachR.path = null; ui.menu(null); ui.dialog(null); ui.fade(false); ui.show(true); mode = 'play'; audio.start(); lock();
}
// After Escape, browsers may refuse the mouse until the next click. If they always refuse, play without it.
// The browser also uses Escape, to let go of the mouse. So Escape only takes the mouse back once the key is up, and losing
// the mouse right after leaving a menu is the browser catching up with that press, not you asking to pause.
let refused = 0, menuAt = 0, leftMenu = -1e9, everHeld = false, onEscUp = false, again = 0; const AIMING = ['play', 'chat', 'dialog', 'mirror']; const looking = () => TEST || TOUCH.on || refused > 2 || !!document.pointerLockElement;
document.addEventListener('pointerlockerror', () => { if (everHeld) retake(); else refused++; });      // a browser that has done it before will do it again in a moment
// Escape in a scene: to its end, or to the choice it leads to. True if there was something to skip.
// With the mouse captured, the browser keeps Escape for itself and only lets go of the mouse; that counts as the press too (see pointerlockchange).
let skippedAt = -1e9;
function escSkip() {
  if (mode === 'dialog' && talk) { skipTalk(); if (mode === 'chat' && chat?.wait > 0) { chat.wait = 0; drawChat(); deafen(250); } }
  else if (mode === 'mirror' && visit) { visit.i = visit.lines.length - 1; deafUntil = 0; nextVisit(); }
  else if (mode === 'chat' && chat?.wait > 0) { chat.wait = 0; drawChat(); deafen(250); }
  else if (!(boss.on && boss.skip())) return false;
  skippedAt = performance.now(); onEscUp = true; return true;
}
function retake() { clearTimeout(again); again = setTimeout(() => { if (AIMING.includes(mode) && !document.pointerLockElement && document.hasFocus()) lock(); }, 1300); }
function lock() { if (!TEST && !TOUCH.on) { const p = canvas.requestPointerLock?.(); p?.catch?.(() => {}); } }
function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
const offences = () => [usedPots.ficus && 'The ficus', usedPots.plant && 'The other plant', usedPots.punch && 'The punch bowl', floorMess.length > 60 && 'Littering'].filter(Boolean);
// What each kind of trouble is called on the form, and what to do about it
const CHARGES = {
  platter: ['Eating straight off the platter, in view of others', 'Eat where nobody can see you. The 👁 under your SOCIAL bar says how many people are watching.'],
  manners: ['Eating with your hands, or standing up, in view of others', 'Sit down and use a fork, or eat where nobody can see you. The 👁 under your SOCIAL bar counts who\'s watching.'],
  sick: ['Being sick where people could see', 'Make it to a bathroom. If you can\'t, be sick where nobody is looking.'],
  pee: ['Not using a bathroom', 'Go to the bathroom before your BLADDER bar is full.'],
  door: ['Using the wrong bathroom', 'Read the sign on the door. If it\'s blurry, hold click on it.'],
  live: ['Eating something that was alive, in view of others', 'Eat those in the kitchen. Nobody minds in there.'],
  trespass: ['Being too sober for the room you were in', 'Have a drink, or leave the kitchen or the roof before it wears off.'],
  washroom: ['Using the executive washroom', 'It\'s private, so everyone looks. Any other bathroom is fine.'],
  reply: ['Things you said', 'Pick the kinder answer. The top one isn\'t always it.'],
  bolt: ['Walking away from a colleague mid-sentence', 'Hear people out. Listening helps all by itself.'],
};
function paper(level) {
  if (mode === 'over') return; endChat(false); mode = 'menu'; unlock(); audio.bad(); const s = sim.s;
  const did = Object.entries(s.blamed || {}).filter(([k, n]) => n >= 0.5 && CHARGES[k]).sort((a, b) => b[1] - a[1]), more = Math.round(s.pending + s.tells.reduce((a, t) => a + t.amt, 0)); s.blamed = {};
  const list = did.length ? did.slice(0, 3).map(([k, n]) => `<li>${CHARGES[k][0]} <b>&minus;${Math.max(1, Math.round(n))}</b></li>`).join('') : '<li>Shrimp, general</li>';
  const scale = `<div class="scale"><i style="width:${s.social}%"></i>${[[50, 'Verbal'], [25, 'Written'], [0, 'Fired']].map(([at, t]) => `<span style="left:${at}%" class="${at === [50, 25][level - 1] ? 'now' : ''}">${t}<br>${at}</span>`).join('')}</div>`;
  ui.menu(`<div class="paper warning"><h2>${level === 1 ? 'VERBAL' : 'WRITTEN'} WARNING</h2><p>${level === 1 ? 'This is a verbal warning. Please sign here to confirm you heard it.' : 'You are not in trouble. This document explains the trouble.'}</p>
    <h3>What was noted</h3><ul>${list}</ul>${more >= 1 ? `<p><small>People are still telling each other. Expect to lose about ${more} more.</small></p>` : ''}
    <h3>Your social score: ${Math.round(s.social)} out of 100</h3>${scale}<p>${level === 1 ? 'At 25 you get this in writing. At 0 you are fired, and the party is over for you.' : '<b>There is no third warning.</b> At 0 you are fired, and the party is over for you.'}</p>
    <h3>How to improve</h3><ul><li><b>Talk to people.</b> Every good answer wins some back. It doesn't come back by itself.</li>${did.length ? `<li>${CHARGES[did[0][0]][1]}</li>` : ''}</ul>
    ${level === 1 ? '' : '<p>Employee response (optional, will not be read): ________</p>'}</div><button data-do="ok">${level === 1 ? 'Sign' : 'Sign, leaving sauce on the paper'}</button>`, { ok: resume });
}
function resume(esc) { ui.menu(null); if (mode !== 'over' && mode !== 'title') { mode = 'play'; leftMenu = performance.now(); if (esc === true) onEscUp = true; else lock(); } }
function over(why) {
  if (mode === 'over') return; mode = 'over'; chat = talk = null; ui.dialog(null); unlock(); const s = sim.s, o = offences();
  const body = why === 'swallowed' ? `<h2>It ate you.</h2><div class="paper"><h2>Org chart, revised</h2><p>Your position has been absorbed.</p></div>` : why === 'eaten' ? `<div class="paper"><h2>Attendance</h2><p>Nobody else is here.</p><p><b>Shrimp consumed:</b> ${ui.fmt(s.shrimp)}<br><b>Shrimp remaining:</b> 1</p></div>` : why === 'car' ? `<h2>You got hit by a car.</h2><div class="paper"><h2>Automatic reply</h2><p>I am out of the office with no return date.</p></div>`
    : `<div class="paper"><h2>Notice of Termination</h2><p><b>Reason for separation:</b> ${o[0] || 'Shrimp'}</p><p><b>Shrimp consumed:</b> ${ui.fmt(s.shrimp)}<br><b>Final cirrhosis level:</b> ${sim.cirLevel}<br><b>Also noted:</b> ${o.slice(1).join(', ') || 'Chewing'}<br><b>Eligible for rehire:</b> No</p></div>`;
  setTimeout(() => ui.menu(`${body}${boss.on ? '<button class="go" data-do="again">Fight it again</button>' : ''}${savesHtml()}<button data-do="fresh">Start over from the sidewalk</button>`, menuActs), why === 'car' && !TEST ? 900 : 0);
}
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function savesHtml() {
  const all = loadSaves(); if (!all.length) return '';
  return `<h2>What's the last thing you remember?</h2><div class="saves">${all.map((x, i) => `<button data-do="load" data-arg="${i}"><b>${partyTime(x.s.time)}</b> &nbsp; ${esc(x.s.memory)}. ${ui.fmt(x.s.shrimp)} shrimp. ${TIER[TUNE.tiers.filter(t => x.s.ineb >= t).length - 1]}. Social ${Math.round(x.s.social)}.</button>`).reverse().join('')}</div>`;
}
const controls = () => `<div class="c-touch"><table><tr><td><b>Left thumb</b> moves you. Push it all the way to run</td><td><b>Drag</b> anywhere else to look around</td></tr><tr><td><b>Tap</b> something to use it</td><td><b>Tap</b> anywhere else to eat what you have</td></tr><tr><td><b>Sip</b> sips, hold it to chug</td><td><b>Put down</b> / <b>Toss</b>: put down or throw away what you're holding</td></tr><tr><td><b>E</b> second choice, when there is one</td><td><b>Upgrades</b>, <b>❚❚</b> pause, <b>Skip</b> skip to the end of a scene</td></tr><tr><td><b>Sauce buttons</b>, once you carry your own</td><td><b>Peel</b>, or a quick swipe</td></tr><tr><td><b>Hold</b> on a sign to read it</td><td><b>Tap</b> fast to get free</td></tr></table></div><div class="c-mouse"><table><tr><td><b>Click</b> whatever you're looking at to use it</td><td><b>Click</b> anywhere else to eat what you have</td></tr><tr><td><kbd>WASD</kbd> move, <kbd>Shift</kbd> run</td><td><b>Right click</b> sip, hold to chug</td></tr><tr><td><kbd>Q</kbd> put down or throw away what you're holding</td><td><kbd>Tab</kbd> upgrades, <kbd>Esc</kbd> pause, <kbd>Q</kbd> or <kbd>Esc</kbd> skip to the end of a scene</td></tr><tr><td><kbd>E</kbd> second choice, when there is one</td><td><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> sauces, once you carry your own</td></tr><tr><td><kbd>R</kbd> or a quick flick of the mouse: peel</td><td><b>Hold click</b> on a sign to read it</td></tr></table></div>`;      /* both: html.touch shows the right one, so a first tap never rebuilds the menu under your finger */
const menuActs = {
  again: () => { const all = loadSaves(), x = all.filter(x => x.tag === 'boss').at(-1); x ? restore(x) : begin(); },
  fresh: () => begin(), load: i => restore(loadSaves()[+i]), resume,
  steady: () => { ui.steady = !ui.steady; try { localStorage.setItem('shrimpmaxxing-steady', ui.steady ? 1 : ''); } catch {} mode === 'title' ? title() : pause(); }, mute: () => { audio.mute(!audio.muted); mode === 'title' ? title() : pause(); },
  turn: () => { TURN.set({ drag: 'steer', steer: 'hybrid' }[TURN.mode] || 'drag'); mode === 'title' ? title() : pause(); },
  buy: id => { if (sim.lockIn(id)) SCENES[id] ? staffScene(id) : tech(document.querySelector('#menu .card').scrollTop); },
  tab: k => { techTab = k; tech(); },
};
const options = () => `<div class="c-touch"><button data-do="turn">Turning: ${{ steer: 'steer (hold your finger off to the side to keep turning)', drag: 'drag (swipe to turn)' }[TURN.mode] || 'hybrid (swipe to turn; past the ring, it keeps turning)'}</button></div><button data-do="steady">Steady HUD and camera: ${ui.steady ? 'on' : 'off'}</button><button data-do="mute">Sound: ${audio.muted ? 'off' : 'on'}</button>`;
const STORY = `<div class="story"><div class="paper"><p><b>From:</b> Human Resources<br><b>Subject:</b> Holiday Party (Unlimited Shrimp!)</p><p>There will be music, mingling, and unlimited shrimp. Yes, unlimited!</p><p>Attendance is optional and will be noted.</p></div>
<div><p>You weren't going to go. You don't dislike your coworkers. You've just already met them.</p><p>But the email said "unlimited" three times, and nobody had put a number on it.</p></div></div>`;
// Shrimp bursting out from behind the title card. They hang from the camera, so the middle of the screen is always the middle of it.
const burst = (() => {
  const MIX = { cocktail: 90, fried: 55, scampi: 45, peel: 45, skewer: 35, flambe: 30, live: 32, proto: 8 }, c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), f = x.createRadialGradient(24, 18, 2, 32, 32, 34); f.addColorStop(0, '#fff'); f.addColorStop(0.55, '#c9b8c8'); f.addColorStop(1, '#4a3050'); x.fillStyle = f; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const all = [], o = new THREE.Object3D(), fires = new THREE.Group(), mesh = new THREE.Group(), paint = new THREE.MeshMatcapMaterial({ matcap: map, vertexColors: true, fog: false, side: THREE.DoubleSide }), kinds = W.kinds; mesh.visible = false; camera.add(mesh);
  const aim = b => Object.assign(b, { a: rnd(0, 6.283), far: rnd(2.6, 4.6), v: rnd(0.12, 0.24), size: rnd(2, 5.5), rx: rnd(-2.5, 2.5), ry: rnd(-2.5, 2.5), turn: rnd(0, 6.283) });
  for (const k in MIX) { const m = new THREE.InstancedMesh(kinds[k], paint, MIX[k]); m.frustumCulled = false; mesh.add(m); for (let i = 0; i < MIX[k]; i++) { const b = aim({ p: -rnd(0, 1), m, i }); all.push(b); if (k === 'flambe') { b.lit = new THREE.Object3D(); b.lit.matrixAutoUpdate = false; burn(b.lit, 1); fires.add(b.lit); } } } mesh.add(fires);
  let age = 0;
  return { mesh, kinds, paint, step(dt) {
    mesh.visible = mode === 'title'; if (!mesh.visible) return;
    dt *= ui.steady || CALM.matches ? 0.15 : 1; age += dt; const blast = 1 + 4 * Math.exp(-age * 1.3);      // a bang first, then a steady stream
    all.forEach(b => { b.p += b.v * blast * dt; b.turn += dt; if (b.p > 1) { aim(b); b.p = 0; } const p = Math.max(0, b.p); o.position.set(Math.cos(b.a) * b.far * p, Math.sin(b.a) * b.far * p, -3.3 + 2 * p); o.rotation.set(b.turn * b.rx, b.turn * b.ry, b.a); o.scale.setScalar(b.p <= 0 ? 0 : b.size); o.updateMatrix(); b.m.setMatrixAt(b.i, o.matrix); if (b.lit) { b.lit.visible = b.p > 0; b.lit.matrix.copy(o.matrix); } });
    for (const m of mesh.children) if (m.instanceMatrix) m.instanceMatrix.needsUpdate = true;
  } };
})();
function title() { mode = 'title'; ui.show(false); ui.menu(`<h1>Super Maximum Shrimpmaxxing!</h1>${STORY}<button class="go" data-do="fresh">Arrive at the party</button>${options()}${controls()}${savesHtml()}<p><small>Cartoon alcohol and shrimp. No real company, person or ficus is depicted.</small></p>`, menuActs); document.getElementById('menu').classList.add('title'); }
function pause() { if (!['play', 'chat', 'menu'].includes(mode)) return; endChat(false); mode = 'menu'; menuAt = performance.now(); unlock(); ui.menu(`<h2>Paused</h2><button data-do="resume">Back to the party</button>${Object.keys(sim.s.folk || {}).length ? `<div class="napkin">${ui.napkin(sim.s.folk)}</div>` : ''}${options()}${controls()}${savesHtml()}`, menuActs); }
// One tab for each place upgrades come from
let techTab = 'cirrhosis'; const urgency = () => { const r = sim.s.run; return !r ? 0 : r.t / r.max < 0.35 ? 2 : 1; };
const TABS = { cirrhosis: ['Cirrhosis', u => !u.rep && !u.mess], clean: ['Cleaning', u => !!u.mess], staff: ['Catering staff', u => !!u.rep] };
function tech(top = 0) {
  const shown = Object.entries(TABS).filter(([, t]) => UPGRADES.some(u => t[1](u) && sim.offers(u))); if (!shown.some(([k]) => k === techTab)) techTab = 'cirrhosis';
  mode = 'menu'; unlock(); sim.s.techSeen = true; const cost = sim.cost, open = new Set(sim.available.map(u => u.id)), can = new Set(sim.buyable.map(u => u.id)), list = UPGRADES.filter(TABS[techTab][1]);
  const row = u => `<tr class="${sim.has(u.id) ? 'got' : can.has(u.id) ? 'can' : ''}"><td><b>${u.name}</b>${u.who ? `<br><small>${u.who}</small>` : ''}</td><td>${u.desc}</td><td><button data-do="buy" data-arg="${u.id}" ${can.has(u.id) ? '' : 'disabled'}>${sim.has(u.id) ? 'Locked in' : open.has(u.id) ? price(u) : u.rep > sim.s.rep ? `Clean ${u.rep - sim.s.rep} more` : u.after > sim.lockedIn ? `${u.after - sim.lockedIn} more upgrades first` : 'Needs previous'}</button></td></tr>`;
  const tabs = shown.length < 2 ? '' : shown.map(([k, [name, f]], i) => { const n = UPGRADES.filter(u => f(u) && can.has(u.id)).length; return `<button role="tab" aria-selected="${k === techTab}" class="${k === techTab ? 'on' : ''}" data-do="tab" data-arg="${k}"><kbd>${i + 1}</kbd> ${name}${n ? ` <em title="${n} ready">${n}</em>` : ''}</button>`; }).join('');
  const about = techTab === 'clean' ? `These are paid for by cleaning. Everything you pick up or mop counts. Your cirrhosis and the mess you've banked for drinks aren't touched.` : techTab === 'staff' ? `The staff offer these once they've seen you clean. You have picked up <b>${sim.s.rep}</b> mess tonight. Locking one in sets your cirrhosis progress back.` : 'These come from drinking. You never spend cirrhosis. Locking one in just sets your progress back by that much. Manners are cheap to lose, at first.';
  const price = u => u.mess ? `${u.mess} mess` : sim.costOf(u);
  const branches = techTab === 'staff' ? [''] : [...new Set(list.map(u => u.branch))];
  ui.menu(`<h2>Upgrades</h2><p>${techTab === 'clean' ? `<b>Cleaning.</b> ${Math.floor(sim.messPoints)} mess ready to use.` : `<b>Cirrhosis level ${sim.cirLevel}.</b> ${Math.floor(sim.progress)} points ready.${Number.isFinite(cost) ? ` The next upgrade needs ${cost}.` : ''}`}</p>${tabs && `<div class="tabs" role="tablist">${tabs}</div>`}<p>${about}</p><table>${branches.map(b => (b ? `<tr><th colspan="3">${b}</th></tr>` : '') + list.filter(u => !b || u.branch === b).map(row).join('')).join('')}</table><button data-do="resume">Back to the party (Tab)</button>`, menuActs);
  document.querySelector('#menu .card').scrollTop = top;
}

// ---------- Movement ----------
function resolve(p, r) {
  for (let k = 0; k < 2; k++) for (const b of W.boxes) {
    const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1)); let dx = p.x - cx, dz = p.z - cz; const d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-5) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
    else { const o = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; if (o[1]) p.x = o[1] < 0 ? b.x0 - r : b.x1 + r; else p.z = o[2] < 0 ? b.z0 - r : b.z1 + r; }
  }
}
// An open door needs no click: walk into it
let bumped = false;
function walkThrough(wx, wz) {
  const s = sim.s; let go = null; if (s.step < 8 || s.pushing !== null || mode !== 'play') return;
  if (s.room === 'hall') { const p = W.portals.find(p => s.open[p.to] && Math.abs(me.z - p.z) < 0.62 && Math.sign(p.x) * me.x > 13.35 && Math.sign(p.x) * me.x < 13.95 && Math.sign(p.x) * wx > 0.45); if (p) go = () => doorTo(p); }
  else { const e = W.rooms[s.room].exit; if (Math.abs(me.x - e.x) < 0.62 && me.z > e.z - 0.65 && wz > 0.45) go = () => s.room === 'dock' ? travel('kitchen') : s.crate?.held ? hint('You can\'t take that through the party.') : travel('hall'); else if (s.room === 'kitchen' && s.quest?.id === 'crate' && Math.abs(me.x - DOCK.door.x) < 0.62 && me.z < DOCK.door.z + 0.75 && wz < -0.45) go = () => travel('dock'); }
  if (!go) { bumped = false; return; } if (bumped) return; bumped = true; go();      // being turned away once is enough
}
function move(dt) {
  if (reading) { reading.t += dt; return; }      // you can read or you can walk
  if (sim.s.seat) { if (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD) getUp(); return; }
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); const l = Math.hypot(f, s); if (!l) return; f /= l; s /= l;
  const v = (keys.ShiftLeft || keys.ShiftRight ? 5.6 : 3.4) * (sim.s.pushing !== null ? 0.65 : sim.s.crate?.held ? TUNE.crate.speed : 1), sn = Math.sin(me.yaw), cs = Math.cos(me.yaw);
  me.x += (-sn * f + cs * s) * v * dt; me.z += (-cs * f - sn * s) * v * dt;
  resolve(me, 0.32); for (const p of solidPeople) { const g = p.group.position, dx = me.x - g.x, dz = me.z - g.z, d = Math.hypot(dx, dz); if (d < 0.55 && d > 1e-4) { me.x = g.x + dx / d * 0.55; me.z = g.z + dz / d * 0.55; } }
  resolve(me, 0.32); walkThrough(-sn * f + cs * s, -cs * f - sn * s); if (room() !== 'hall') return; const edge = SIDE.x + SIDE.w + 0.6; me.x = Math.max(-edge, Math.min(edge, me.x)); me.z = Math.min(13.6, me.z);      // traffic gets you well before these me.bob += v * dt * 2.1;
}
function faceMe(p) { p.yaw = Math.atan2(me.x - p.group.position.x, me.z - p.group.position.z); }
function crowd(dt) {
  for (const p of people) {
    const g = p.group.position; p.phase += dt;
    if (p === hunter) { animate(p, dt); continue; } if (p === intro?.p || homing.has(p) && p !== chat?.p) continue;
    if (p === boat && sneak && sim?.s.step === 3) { sneakUp(p, dt); continue; }
    if (p === boat && sim?.s.step === 4) {               // waiting for you to eat it. They will follow you.
      p.goal = null; p.gaze = me; if (!near(g, 1.7)) { steer(p, me.x, me.z, 3.6, dt); animate(p, dt); } else { faceMe(p); g.y = 0; p.group.rotation.y += Math.atan2(Math.sin(p.yaw - p.group.rotation.y), Math.cos(p.yaw - p.group.rotation.y)) * Math.min(1, dt * 10); } continue;
    }
    if (p.dine) { diner(p, dt); continue; }
    if (p === sick?.p) continue;
    if (p.goal && Math.hypot(me.x - g.x, me.z - g.z) < 0.9) { p.goal = null; p.wait = rnd(1, 4); }
    if (chat && p === chat.p) { p.goal = null; faceMe(p); p.group.rotation.y += Math.atan2(Math.sin(p.yaw - p.group.rotation.y), Math.cos(p.yaw - p.group.rotation.y)) * Math.min(1, dt * 6); }
    else if (p.goal) {
      const dx = p.goal.x - g.x, dz = p.goal.z - g.z, d = Math.hypot(dx, dz), v = p.kind === 'hr' ? 1.25 : 0.95; p.stuck -= dt;
      if (d < 0.4 || p.stuck < 0) { p.goal = null; p.wait = rnd(4, 14); if (Math.random() < 0.7) p.yaw = rnd(0, 6.28); }
      else { p.yaw = Math.atan2(dx, dz); g.x += dx / d * v * dt; g.z += dz / d * v * dt; resolve(g, 0.35); }
    } else if ((p.wait -= dt) < 0) { const spread = p.kind === 'boat' ? [0, 8, -13, -4] : [-9.5, 12.5, -25, -6.2]; p.goal = { x: rnd(spread[0], spread[1]), z: rnd(spread[2], spread[3]) }; p.stuck = 16; }
    let dy = p.yaw - p.group.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.group.rotation.y += dy * Math.min(1, dt * 5); g.y = p.goal ? Math.abs(Math.sin(p.phase * 7)) * 0.035 : Math.abs(Math.sin(clock * 6.18 + p.phase)) * 0.018;
  }
  queasyGuests(dt); dining(dt); hangAround(dt); if (sim) runLoose(dt);
  if (sim && sim.s.step >= 1) { cleaning(dt); if ((npcMess -= dt) < 0) { npcMess = TUNE.litter.every / wild(); if (floorMess.filter(inHall).length < TUNE.litter.hall) guestLitter(); } if (sim.s.step >= 8 && (roomMess -= dt) < 0) { roomMess = TUNE.litter.away; SIDEROOMS.forEach(roomLitter); } }
}
const roads = [{ car: W.car, a: 'x', b: 'z', curb: 5.2, lane: 8, wait: 0.45, v: 34 }, { car: W.sideCar, a: 'z', b: 'x', curb: SIDE.x, lane: SIDE.x + 5.2, wait: 0.25, v: 48 }];
function clearRoads() { for (const r of roads) { r.on = false; r.time = 0; r.car.position[r.a] = -90; } }
function traffic(dt) {
  // Off the curb in front, or round either corner: the same thing happens. `a` is the way the car drives, `b` is across the road.
  for (const r of roads) {
    const c = r.car.position, { a, b } = r, off = Math.abs(me[b]) - r.curb, sg = b === 'x' ? Math.sign(me.x) || 1 : 1;
    const alive = mode === 'play' && room() === 'hall'; r.time = alive && off > 0.25 && (b === 'x' || me.z > 0) ? r.time + dt : 0;      // one car is enough
    if (r.time > r.wait && (!r.on || c[a] > me[a] + 20)) { r.on = true; c[a] = me[a] - 34; c[b] = me[b]; audio.horn(); }
    if (!r.on) { c[a] += 15 * dt; c[b] = r.lane * (r.way || 1); if (c[a] > 70) { c[a] = -70 - Math.random() * 60; if (b === 'x') r.way = Math.random() < 0.5 ? 1 : -1; } continue; }      // just passing
    c[a] += r.v * dt;
    if (alive && off > 0.1 && c[a] < me[a]) c[b] += (me[b] - c[b]) * Math.min(1, dt * 8);
    c[b] = sg * Math.max(r.curb + 1.2, Math.abs(c[b]));
    if (alive && Math.abs(c[a] - me[a]) < 2.3 && Math.abs(c[b] - me[b]) < 1.4) { audio.thud(); flash = 1; over('car'); }
    if (c[a] > 60) r.on = false;
  }
}

// ---------- Frame ----------
// Early on, if you are getting nowhere, somebody in your head suggests a drink
function dawdling(dt) {
  const s = sim.s, S = TUNE.slow; if (s.step < 8 || s.quest || s.peak >= S.until || (s.slowTold || 0) >= S.times || s.run || outside()) return;
  if (sim.tier >= 2 || s.drink || s.incoming.length) { s.slowT = 0; s.slowFrom = s.shrimp; return; }
  s.slowFrom ??= s.shrimp; if ((s.slowT = (s.slowT || 0) + dt) < S.every) return;
  const ate = s.shrimp - s.slowFrom; s.slowT = 0; s.slowFrom = s.shrimp; if (ate >= S.under || s.time < (s.slowAt ?? -999) + S.gap) return;
  s.slowAt = s.time; const n = s.slowTold = (s.slowTold || 0) + 1; ui.toast(`"${T.SLOW[(n - 1) % T.SLOW.length]}"${n === 1 && s.deal && s.banked < sim.price('beer') ? ` (A beer is ${sim.price('beer')} mess. Pick some up and put it in a bin.)` : ''}`, 'big', 8000); showWay = 0;
}
function chatStep(dt) { const w = chat.wait; chat.wait -= dt; if (w > 0 && chat.wait <= 0) { deafen(350 + 70 * (chat.options.length + 1)); drawChat(); } if (chat.wait <= 0) drift(dt); }
let soon = null, partyAt = -99;                          // a message that waits for the fanfare to finish
// Chef did say to keep the moonshine away from candles. A flambe is several candles.
const nearFire = () => { const s = sim.s; return s.drink && DRINKS[s.drink.kind].burns && ([...s.hand, ...s.plate].some(h => h.lit > 0) || W.platters.some(p => p.type === 'flambe' && p.room === room() && p.left > 0 && Math.hypot(p.x - me.x, p.z - me.z) < TUNE.fire.near)); };
function tick(dt) {
  if (ending.on) { clock += dt; if (mode === 'dialog') waiting(); ending.step(dt); return; }
  if (boss.on) { clock += dt; if (['play', 'dialog'].includes(mode)) { if (mode === 'dialog') waiting(); boss.step(dt, mode === 'dialog'); } else if (mode === 'over') traffic(dt); return; }
  clock += dt; if (soon && clock >= soon.at && clock > quiet && mode === 'play') { ui.toast(soon.text, 'big', 6000); soon = null; }
  if (['play', 'chat', 'over', 'title'].includes(mode)) { traffic(dt); if (mode === 'over') return; crowd(dt); }
  if (mode === 'scene') { sceneStep(dt); return; }
  if (mode !== 'over') slide(dt);
  if (sim) { crateStep(dt); roofStep(dt); suiteStep(dt); thiefStep(dt); crack.show(!!sim.s.heard[5e8] && cracked); crack.step(dt); }
  if (crew.phase && room() !== 'kitchen') crew.clear(); if (['play', 'chat', 'dialog'].includes(mode)) { crew.step(dt); if (mode === 'dialog') waiting(); }      // goes on while somebody is talking
  if (mode === 'play') { move(dt); pushBin(dt); underfoot(dt); habit(dt); stuffed(dt); }
  if (mode !== 'play' && mode !== 'chat') return;
  if (chat?.still) { chatStep(dt); return; }      // nothing else moves on while a shrimp is asking you something
  const s0 = sim.s; if (nearFire()) sim.ignite(); sim.strict = room() === 'vip' ? TUNE.strictVip : 1; look(); const ctx = context(); sim.update(dt, ctx); if (mode !== 'play' && mode !== 'chat') return;
  homeStep(dt); catering(dt); helpers(dt);
  if (chat) { chatStep(dt); return; }
  if (s0.quest?.id === 'mop' && room() === 'hall' && puddles().length < s0.quest.want - s0.quest.n) spill(s0.quest.want - s0.quest.n);
  dawdling(dt); introducing(dt); if (mode !== 'play') return; hunting(dt); if (chat) return; overheard(dt);
  seatWas = s0.seat;
  if (!vacuuming(dt, ctx) && (mouse.eat || mouse.fresh)) {                     // a click counts even if it is shorter than a frame, or a little early
    const r = sim.eat(ctx);
    if (r !== 'wait') { if (mouse.fresh && r === 'empty') {      // a click on nothing in particular. It is only worth a word if you are new, or holding a drink you haven't worked out.
      const sips = s0.drink && s0.drink.sips === DRINKS[s0.drink.kind].sips && (s0.sipHints || 0) < 3;
      if (sips) { s0.sipHints = (s0.sipHints || 0) + 1; hint('To drink, right click. Hold it to chug.'); } else if (s0.step < 4) hint('Nothing to eat. The buffet is right there.', true);
    } else if (mouse.fresh && WHY[r]) hint(WHY[r], POINT.has(r)); mouse.fresh = false; if (!['ate', 'pull', 'lit'].includes(r) || !sim.free('fork')) mouse.eat = false; }
  }
  // Tap for one sip; keep holding and it turns into a chug
  const holding = mouse.sip || keys.KeyF; mouse.sipHeld = holding ? (mouse.sipHeld || 0) + dt : 0; view.chug = false;
  if (holding || mouse.sipFresh) {
    if (!s0.drink) { hint('You don\'t have a drink.'); mouse.sipFresh = false; } else if (sim.tongsBusy()) { hint(WHY.tongs); mouse.sipFresh = false; }
    else if (s0.run) mouse.sipFresh = false;
    else if (s0.drink.lit > 0 && sim.tier < 3) { hint('It is on fire. Step back and let it go out.'); mouse.sipFresh = false; }
    else { view.chug = mouse.sipHeld > TUNE.chug.after; if ((mouse.sipFresh || view.chug) && sim.sip(view.chug)) mouse.sipFresh = false; }
  }
  findTarget(); const altHeld = keys.KeyE && target?.alt;
  if (held === 'mess' && target?.mess || held === 'serve' && target?.act && target.hold && !target.mess || altHeld) { if ((holdT -= dt) < 0) { holdT = target.hold; altHeld ? target.alt() : target.act(); } }
  if (s0.peak >= TUNE.goal && s0.qdone.quick && !s0.won && !s0.speech) s0.speech = TUNE.goal;      // somebody who has been past it for a while, too
  tutorial(); if (mode === 'play' && s0.speech && !s0.run && clock > quiet && (brought || !s0.hand.length) && (!away() || !introsOn())) { brought = null; speech(); }
  if (s0.deal && !s0.offered && busboyReady() && mode === 'play') { s0.offered = true; ui.toast('The busboy is looking at you like you might help.', 'big', 6000); audio.ding(); }
  if (mode === 'play' && wantSave && sim.canSave()) save(wantSave); else if (sim.s.step >= 8 && sim.s.time - lastSave > 180) save('timed');
}
// ---------- The fight ----------
const boss = buildBoss({ aim: () => fingerDir()?.clone(), get touch() { return TOUCH.on; }, tray, folk, hold, myself, pose, scene, W, me, camera, ui, audio, T, TUNE, resolve, steer, animate, bow, blocked, people, hr, boat, ceo, chef, busboy, bartender, caterer, server, cleaners, STAFF, keys, leftArm, rightArm, traffic, clearRoads, onScreen, get sim() { return sim; }, mode: () => mode, say, hint: (t, small) => hint(t, false, small), dim: setDark, glow: on => { bartender.group.userData.flesh.emissive.set(on ? 0x6b3c1c : 0); handLight.intensity = on ? 5 : 0.5; handLight.distance = on ? 4.5 : 1.6; handLight.color.set(on ? 0xffb060 : 0xffe8d0); },
  flash: k => { flash = Math.max(flash, k); }, puke: () => { flash = 1; }, crack: v => { cracked = v; crack.show(false); }, ring: () => {}, calm: () => release(), lose: r => ending.start('lose', r), devour: () => over('swallowed'), win: r => ending.start('win', r),
  save() { const x = { tag: 'boss', at: Date.now(), s: structuredClone(sim.s), me: { x: me.x, z: me.z, yaw: me.yaw }, floorMess: floorMess.slice(-300), usedPots: { ...usedPots }, ages: W.platters.map(p => p.age), lefts: W.platters.map(p => p.left), bads: W.platters.map(p => p.bad || 0) }; x.s.bossSeen = true; x.s.memory = 'The kitchen wall'; Object.assign(x.s, { run: null, speech: 0, seat: null }); try { localStorage.setItem(KEY, JSON.stringify([...loadSaves().filter(y => y.tag !== 'boss'), x])); } catch { ui.toast('Could not save.', 'bad'); } } });
// ---------- The endings ----------
const ending = buildEnding({ scene, W, T, me, ui, audio, people, hr, boat, ceo, busboy, caterer, server, chef, bartender, cleaners, STAFF, folk, giga: boss.giga, pose, bow, animate, resolve, get sim() { return sim; }, usedPots: () => usedPots, litter: () => floorMess.length, mode: v => { mode = v; }, say, talking: () => mode === 'dialog' && !!talk?.lines[talk.i][1], clearFight: () => boss.clear(), halt: () => { boss.quiet(); release(); flash = 0; talk = chat = null; },
  finish: html => { mode = 'over'; unlock(); ui.dialog(null); ui.menu(`${html}<button class="go" data-do="again">Fight it again</button>${savesHtml()}<button data-do="fresh">Start over from the sidewalk</button>`, menuActs); } });
// A correction: right under the crosshair, red, shaking, with a buzz. `show` also points at what you should be using.
let seatWas = null, hintT = 0, showWay = 0; const ASIDE = { [WHY.noplate]: '(A few drinks might change that.)', [WHY.manners]: '(A few drinks might change that.)' };
function hint(t, show, small = ASIDE[t]) { if (clock < hintT) return; hintT = clock + 0.7; ui.nag(t, small); audio.no(); if (show) showWay = clock + 4; }

// In conversations the camera turns to whoever is talking, and staff turn to you.
function stare(dt) {
  let at = null; const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  if (mode === 'dialog' && talk) {
    const [who, , where] = talk.lines[talk.i]; at = where === 'behind' ? talk.behind : where ? where : CAST[who] ? { ...xz(CAST[who]), y: 1.55 } : null; if (at) talk.at = at;
    const me0 = where === 'behind' ? talk.behind : me;
    for (const p of new Set(talk.lines.map(l => CAST[l[0]]).filter(Boolean))) { const g = p.group, o = talk.face?.get(p) || me0; g.rotation.y += turn(g.rotation.y, Math.atan2(o.x - g.position.x, o.z - g.position.z)) * Math.min(1, dt * 9); p.yaw = g.rotation.y; p.gaze = o; }
  } else if (mode === 'scene') scene2.p.gaze = me, at = { ...xz(scene2.p), y: 1.5 };
  else if (mode === 'chat' && chat) at = chat.at || { ...xz(chat.p), y: chat.p.dine?.sat ? 0.95 : 1.5 };
  // Whoever is talking to you stops what they were doing, stands up straight and turns round
  const facing = mode === 'chat' && chat?.custom && !chat.still ? [chat.p] : mode === 'dialog' && talk ? [CAST[talk.lines[talk.i][0]]].filter(Boolean) : [];
  for (const p of facing) { p.bend = 0; p.aim = null; bow(p, 0); if (mode === 'chat') { const g = p.group; g.position.y = p.home?.y || 0; g.rotation.y += turn(g.rotation.y, Math.atan2(me.x - g.position.x, me.z - g.position.z)) * Math.min(1, dt * 9); p.yaw = g.rotation.y; } }
  if (['dialog', 'scene', 'chat'].includes(mode)) { const to = at || talk?.at; if (to && !boss.on && !ending.on && !window.__game.noPart) part({ x: to.x, y: to.y, z: to.z }, dt); } else if (mode !== 'menu') unpart(dt);
  // Heads follow you too, even while the feet are busy going round a table.
  if (chat) chat.p.gaze = me; if (hunter) hunter.gaze = me;
  for (const p of solidPeople) {
    const h = p.group.userData.head, g = p.group, o = p.gaze; p.gaze = null; let y = 0, x = 0;
    if (o) { const dx = o.x - g.position.x, dz = o.z - g.position.z; y = Math.max(-1.25, Math.min(1.25, turn(g.rotation.y, Math.atan2(dx, dz)))); x = Math.max(-0.5, Math.min(0.7, Math.atan2(1.62 - (o === me ? me.h : 0), Math.hypot(dx, dz)))); }
    h.rotation.y += (y - h.rotation.y) * Math.min(1, dt * 8); h.rotation.x += (x - h.rotation.x) * Math.min(1, dt * 8);
  }
  if (!at) return; const dx = at.x - me.x, dz = at.z - me.z, k = Math.min(1, dt * 6);
  me.yaw += turn(me.yaw, Math.atan2(-dx, -dz)) * k; me.pitch += (Math.atan2(at.y - me.h, Math.hypot(dx, dz)) - me.pitch) * k;
}
// Points at the nearest bin, on screen or at its edge, until you have used one.
// After the first cocktail: back to the bar, to the tap, until you have had a beer
const MORE = 'Return to the bar for more drinks (beer is free right now!)', wantsBeer = () => { const s = sim.s; return s.step >= 8 && !s.deal && !s.beers && !s.drink && !s.run && s.room === 'hall'; };
const below = at => sim.s.run ? { ...at, y: Math.max(47, at.y) } : at;      // clear of the countdown
// What needs doing, and how long you have. Most pressing first, three at most. t: seconds left. n of m: progress instead of a clock.
const longest = {};
function todo() {
  const s = sim.s, list = []; if (s.step < 8 || s.run || mode !== 'play' && mode !== 'chat' || clock < quiet || chat?.still) return list;
  const g = sim.gossip, need = ROOMS[s.room]?.tier, name = need && ROOMS[s.room].name;
  if (g.fired !== null) list.push({ k: 'fired', hot: true, do: chat ? 'Keep talking. Be nice' : 'Talk to someone and be nice', why: 'You\'re about to be fired', t: g.fired });
  if (need && sim.tier < need) list.push({ k: 'lost', hot: true, do: `Have a drink, or leave ${name}`, why: s.lost > TUNE.trespassGrace ? 'You\'re losing social score' : 'You\'re too sober to be in here', t: Math.max(0, TUNE.trespassGrace - (s.lost || 0)) });
  if (hunter && !chat) list.push({ k: 'hunter', do: 'Listen, or keep away from them', why: `${hunter.talks.name} wants to talk`, t: Math.max(0, hunter.chase) });
  if (raid) list.push({ k: 'gull', hot: true, do: 'Look straight at it', why: 'A seagull is after your shrimp', t: Math.max(0, GULL.fly - raid.t) });
  const lit = s.hand.find(h => h.lit > 0); if (lit && sim.tier < 3) list.push({ k: 'lit', do: 'Wait for the flames to go out', why: 'Your shrimp is on fire', t: lit.lit });
  if (g.fired === null && g.total >= 1) list.push({ k: 'gossip', do: 'Talk to someone to make up for it', why: `People are talking about you: \u2212${Math.round(g.total)} social`, t: g.t });
  // A sip with nothing eaten behind it makes you much sicker. Say so before you take it.
  const starved = s.drink && s.bank < TUNE.bitesPerSip && s.ineb >= Math.max(30, DRINKS[s.drink.kind].lift || 0);
  if (starved) list.push({ k: 'starved', hot: true, do: 'Eat shrimp before the next sip', why: 'Empty stomach: drinking will make you sick', left: `${Math.floor(s.bank)} / ${TUNE.bitesPerSip} bites`, n: s.bank, m: TUNE.bitesPerSip });
  if (!starved && sim.tier >= 2 && s.nausea < 45 && !s.incoming.length && !(need && sim.tier < need)) { const at = TUNE.tiers[sim.tier], t = sim.soberIn(at); if (t < 30) list.push({ k: 'sober' + sim.tier, do: s.drink ? 'Take a sip (right click)' : 'Get a drink', why: need === sim.tier ? `Too sober for ${name} soon` : `${TIER[sim.tier]} is wearing off`, t }); }
  if (s.bladder >= sim.bladderMax * TUNE.bladderWarn / 100) { const d = DRINKS[s.drink?.kind || s.lastKind || 'beer'], n = Math.max(1, Math.ceil((sim.bladderMax - s.bladder) / (d.bladder / d.sips))); list.push({ k: 'bladder', hot: n < 4, do: 'Go to a bathroom', why: 'Your bladder is nearly full', left: `${n} sip${n > 1 ? 's' : ''} left`, n: s.bladder, m: sim.bladderMax }); }
  if (s.nausea >= 45) list.push({ k: 'queasy', do: 'Don\'t drink until it settles', why: 'Your stomach is queasy', t: (s.nausea - 25) / TUNE.nauseaDecay });
  if (s.warned) list.push({ k: 'warned', do: 'Talk to people until SOCIAL is over 60', why: s.warned > 1 ? 'Written warning. Fired at 0' : 'Verbal warning. Next one at 25', left: `${Math.floor(s.social)} / 60`, n: s.social, m: 60 });
  const out = list.slice(0, 3); for (const k in longest) if (!out.some(o => o.k === k)) delete longest[k];
  for (const o of out) if (o.t !== undefined) { longest[o.k] = Math.max(longest[o.k] || 0, o.t, 0.1); o.n = o.t; o.m = longest[o.k]; o.left = o.t <= 0 ? 'NOW' : `${Math.ceil(o.t)} s`; o.hot ||= o.t < 5; }
  return out;
}
function guideToBin() {
  const s = sim.s;
  if (mode === 'play' && sim.onEdge && !s.run && s.vibed && room() === 'exec' && !s.vibedSuite) { s.vibedSuite = true; audio.good(); ui.toast(`VIBING, in front of the board. In here every shrimp counts ${sim.vibeX}x.`, 'big', 6000); }
  if (mode === 'play' && sim.onEdge && !s.run && !s.vibed) { if (room() === 'exec') s.vibedSuite = true; s.vibed = true; audio.good(); ui.toast(`VIBING. Every shrimp you eat counts ${sim.vibeX}x, and your cirrhosis rises fastest. Stay just under your limit. Going over makes you sick.`, 'big', 8000); }
  if (mode === 'play' && s.step === 6) { const b = W.barItems.welcome, at = onScreen(b.x, 2.3, b.z); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}BAR ${Math.round(Math.hypot(b.x - me.x, b.z - me.z))} m${at.side > 0 ? ' ▶' : ''}` }); return; }
  if (mode === 'play' && wantsBeer()) {
    const b = W.barItems.beer, d = Math.hypot(b.x - me.x, b.z - me.z), at = onScreen(b.x, d < 6 ? 1.95 : 2.3, b.z);
    at.y = Math.max(41, at.y); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}${d < 6 ? 'BEER TAP (FREE)' : `BAR ${Math.round(d)} m`}${at.side > 0 ? ' ▶' : ''}` }); return;
  }
  if (mode === 'play' && s.step === 5) {            // the first time. Points between the two doors; which one is up to you
    const [a, b] = W.doors, x = (a.x + b.x) / 2, at = below(onScreen(x, 1.9, a.z)), far = Math.min(...W.doors.map(d => Math.hypot(d.x - me.x, d.z - me.z)));
    ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}BATHROOMS ${Math.round(far)} m${at.side > 0 ? ' ▶' : ''}`, urgent: urgency() }); return;
  }
  if (mode === 'play' && sim.has('compass') && (s.run || s.bladder > sim.bladderMax * 0.75)) { const d = [...W.roomDoors.filter(d => d.room === s.room), ...(s.room === 'hall' ? W.doors.filter(d => d.id === s.gender) : [])][0]; if (d) { const at = below(onScreen(d.x, 2.3, d.z)); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}BATHROOM ${Math.round(Math.hypot(d.x - me.x, d.z - me.z))} m${at.side > 0 ? ' ▶' : ''}`, urgent: urgency() }); return; } }
  if (mode === 'play' && findMop > clock && s.mop === null && !s.run) { const m = nearestMop(), at = onScreen(m.x, 1.6, m.z); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}MOP ${Math.round(Math.hypot(m.x - me.x, m.z - me.z))} m${at.side > 0 ? ' ▶' : ''}` }); return; }
  if (mode === 'play' && s.quest?.id === 'mop' && s.quest.n < s.quest.want && s.mop !== null && !s.run && room() === 'hall') { const p = puddles().sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; if (p) { const at = below(onScreen(p.x, 0.5, p.z)); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}PUDDLE ${Math.round(Math.hypot(p.x - me.x, p.z - me.z))} m${at.side > 0 ? ' ▶' : ''}` }); return; } }
  if (mode === 'play' && s.quest?.id === 'crate' && !s.run && !s.crate?.held && !crateNear()) {
    const here = s.crate.room === s.room, o = here ? s.crate : s.room === 'hall' ? W.portals.find(p => p.to === 'kitchen') : s.room === 'kitchen' ? CUE.dock() : W.rooms[s.room].exit, at = onScreen(o.x, here ? 1.5 : 2.3, o.z);
    ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}${here ? 'CRATE' : s.room === 'hall' ? 'KITCHEN' : s.room === 'kitchen' ? 'LOADING DOCK' : 'WAY OUT'} ${Math.round(Math.hypot(o.x - me.x, o.z - me.z))} m${at.side > 0 ? ' ▶' : ''}` }); return;
  }
  if (mode === 'play' && s.run && s.room === 'roof') { const at = below(onScreen(me.x, 0.9, ROOF.edge)); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}THE EDGE ${Math.round(me.z - ROOF.edge)} m${at.side > 0 ? ' ▶' : ''}`, urgent: urgency() }); return; }
  const fresh = mode === 'play' && s.step >= 8 && !s.run && !s.seat && unseen();
  if (fresh && !wantsYou()?.ready) { const h = room() === 'hall', p = h ? W.portals.find(p => p.to === fresh) : W.rooms[room()].exit, at = onScreen(p.x, 3, p.z); ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}NEW: ${ROOMS[fresh].name.replace(/^the /, '').toUpperCase()} ${Math.round(Math.hypot(p.x - me.x, p.z - me.z))} m${at.side > 0 ? ' ▶' : ''}` }); return; }
  const on = mode === 'play' && s.deal && s.carry > 0 && !s.binned && !s.run; if (!on) { ui.guide(null); return; }
  const b = W.bins.reduce((a, c) => Math.hypot(c.x - me.x, c.z - me.z) < Math.hypot(a.x - me.x, a.z - me.z) ? c : a), at = onScreen(b.x, 1.35, b.z);
  ui.guide({ ...at, text: `${at.side < 0 ? '◀ ' : at.side ? '' : '▼ '}BIN ${Math.round(Math.hypot(b.x - me.x, b.z - me.z))} m${at.side > 0 ? ' ▶' : ''}` });
}
// Where a world point is on screen, in percent. Off-screen points stick to the side they are on.
function onScreen(wx, wy, wz) {
  const v = new THREE.Vector3(wx, wy, wz); camera.worldToLocal(v); const t = Math.tan(camera.fov * Math.PI / 360), d = Math.max(0.1, Math.abs(v.z));
  let x = v.x / d / t / camera.aspect, y = v.y / d / t; if (v.z > -0.1) { x = (v.x < 0 ? -1 : 1) * 9; y = 0; }
  const side = Math.abs(x) > 0.84 ? Math.sign(x) : 0; return { x: 50 + Math.max(-0.84, Math.min(0.84, x)) * 50, y: 50 - Math.max(-0.5, Math.min(0.6, y)) * 50, side };
}
// Whoever is coming for you, with what they are calling out. Shown at the screen edge if you aren't looking.
function muttering() { const p = [busboy, ...cleaners].filter(p => p.mutter > 0 && !p.task && near(p.group.position, 8)).sort((a, b) => Math.hypot(a.group.position.x - me.x, a.group.position.z - me.z) - Math.hypot(b.group.position.x - me.x, b.group.position.z - me.z))[0]; return p ? { p, say: p.line, name: p === busboy ? 'Busboy' : 'Cleaner' } : null; }
// Speech you only overhear. Nothing to click, nothing stops. The Boat Owner goads you; later, people near you drop hints and gossip.
let aside = null, nextAside = 12, goads = 0;
const speakFor = t => 2.4 + t.length * 0.055;
function overheard(dt) {
  const s = sim.s; if (aside && ((aside.t -= dt) <= 0 || aside.p === hunter || aside.p === sick?.p || (aside.p !== boat || s.step !== 4) && !near(aside.p.group.position, 12))) aside = null;
  if (s.step === 4) {
    if (s.turning != null) { aside = null; return; }      // you ate it. They can wait.
    if (aside || (nextAside -= dt) > 0) return; const L = T.GOADS, text = L[goads < L.length ? goads : L.length - 4 + (goads - L.length) % 4]; goads++;
    aside = { p: boat, say: text, t: speakFor(text), goad: true }; nextAside = TUNE.goad[1] - 2; return;
  }
  if (aside?.goad) aside = null; if (window.__game.noTalk || s.step < 8 || s.run || outside()) return;
  if (aside || (nextAside -= dt) > 0) return;
  const free = [...people, ...locals].filter(p => p.talks && p !== hunter && p !== sick?.p && p !== hr && near(p.group.position, TUNE.chatterNear) && !onScreen(p.group.position.x, 1.6, p.group.position.z).side && !blocked(p.group.position.x, p.group.position.z, me.x, me.z));
  if (!free.length) { nextAside = 1.5; return; }
  const pots = { pots: usedPots, tier: sim.tier }, fresh = (key, list) => { const said = s.said ??= {}, ok = list.filter(l => l[0](s, key === 'tip' ? sim : pots)).map(l => l[1]), left = ok.filter(t => !said[t]); return key === 'you' ? left : left.length ? left : ok; };
  const k = Math.random(), you = fresh('you', T.ABOUT_YOU), tips = fresh('tip', T.TIPS), text = k < 0.5 && tips.length ? pickOne(tips) : k < 0.7 && you.length ? you[0] : deal('gossip', T.GOSSIP);
  const others = free.filter(p => p !== boat || !/boat/.test(text)); if (!others.length) { nextAside = 1.5; return; }
  (s.said ??= {})[text] = 1; aside = { p: pickOne(others), say: text, t: speakFor(text) }; nextAside = rnd(...TUNE.chatter);
}
function showHunter() {
  const who = clock < quiet ? null : aside?.goad ? aside : hunter ? { p: hunter, say: hunter.say } : sick?.say && near(sick.p.group.position, 11) ? sick : aside || muttering(); if (!who || mode !== 'play') { ui.bubble(null); return; }
  const g = who.p.group.position, at = onScreen(g.x, who.p.dine?.sat ? 1.75 : 2.15, g.z); if (!who.goad && !hunter && at.side) { ui.bubble(null); return; }
  ui.bubble({ ...at, name: `${at.side < 0 ? '◀ ' : ''}${who.name || who.p.talks.name}${at.side > 0 ? ' ▶' : ''}`, text: who.say });
}
const xz = p => ({ x: p.group.position.x, z: p.group.position.z });

function present(dt) {
  burst.step(dt); if (sim) { freezer(dt); bench.step(dt, benchNow(), chef, chat?.p === chef || mode === 'dialog' && talk?.lines[talk.i][0] === 'Chef', chef.home, sim.s.quest?.id === 'tails' ? sim.s.quest.n / sim.s.quest.want : 0); } folkStep(dt);
  lean(dt); const focus = 1 - clearing(), s = sim?.s; let drunk = s && !ui.steady ? s.ineb / 100 * focus : 0;
  if (mode === 'title') { camera.position.set(Math.sin(clock * 0.12) * 5, 1.9, 4.6); camera.rotation.set(0.1, Math.sin(clock * 0.12) * 0.35, 0); }
  else if (mode === 'mirror') { camera.position.set(MIRROR.x, 1.62, MIRROR.z + 0.55); camera.rotation.set(-0.04, 0, 0); reflection.userData.head.rotation.set(Math.sin(clock * 0.9) * 0.05 + me.pitch * 0.4, (me.mx || 0), 0); if (visit) visitStep(dt); }
  else {
    stare(dt); crew.draw(dt, clock); me.h += ((s.seat || ending.low ? 1.24 : 1.64) - me.h) * Math.min(1, dt * 9); camera.position.set(me.x, me.h + Math.sin(me.bob * 2) * 0.022, me.z); if (shake > 0) { shake -= dt; const k = 0.05 * Math.min(1, shake); camera.position.x += Math.sin(clock * 71) * k; camera.position.y += Math.sin(clock * 83) * k; } fly(dt); flyShrimp(dt);
    const look = mode === 'dialog' ? talk?.lines[talk.i][2] : mode === 'chat' && chat?.at, zoom = look?.fov || look?.x !== undefined ? look.fov || Math.max(20, Math.min(72, 190 / Math.hypot(look.x - me.x, look.z - me.z))) : reading?.fov && view.read ? 72 + (reading.fov - 72) * clearing() : 72;      // lean in on what is being explained
    view.zoom = (view.zoom || 72) + (zoom - (view.zoom || 72)) * Math.min(1, dt * (reading ? 9 : 4));
    view.tip = (view.tip || 0) + ((view.chug && mode === 'play' ? 1 : 0) - (view.tip || 0)) * Math.min(1, dt * 7);      // head back
    if (ending.on || boss.on && boss.trashed) drunk = 0; const sw = Math.max(0, drunk - 0.12); camera.rotation.set(Math.min(1.5, me.pitch + view.tip * 0.4) + Math.sin(clock * 0.83) * 0.05 * sw, me.yaw + Math.sin(clock * 0.61) * 0.08 * sw, Math.sin(clock * 0.71) * 0.13 * sw); if (boss.on && !ending.on) boss.view(camera);
  }
  const fov = (s && mode !== 'title' && mode !== 'mirror' && view.zoom || 72) + Math.sin(clock * 0.9) * 6 * drunk; if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const inGame = s && !['title', 'mirror'].includes(mode); hold.visible = !!inGame && (!ending.on || ending.hands); if (s) ui.show(mode !== 'title' && mode !== 'mirror' && !ending.on);
  if (inGame) {
    const seat = s.seat && W.tables[s.seat.t].chairs[s.seat.c]; if (seat) tablePlate.g.position.set(seat.x, 0.79, seat.z - seat.out * 0.62);
    const forked = s.havePlate && !sim.free('fork'), drawn = !!seat && forked && s.step !== 4;
    camera.updateMatrixWorld(true); if (!boss.on && !ending.on) { guideToBin(); ui.todo(todo()); showGiver(); showHunter(); }
    if (!reachL.path) { view.plate = s.havePlate; view.glass = !!s.drink; } else if (!s.drink) view.glass = false; if (!s.havePlate) view.plate = false;
    if (!reachR.path) { view.tongs = s.tongs; view.n = s.plate.length; view.cup = s.cup; } else if (!s.cup) view.cup = null; if (view.n > s.plate.length) view.n = s.plate.length;
    const dip = sim.has('m_sauce') ? sim.dip : view.cup?.dips ? view.cup.kind : null;
    for (const [p, on] of [[handPlate, view.plate && !seat && s.step !== 4], [tablePlate, !!seat && s.havePlate]]) { p.g.visible = on; if (!on) continue; { const n = Math.max(s.stack.length ? 4 : 0, Math.ceil(sim.onPlate / TUNE.plateCarry * p.trash.length)); p.trash.forEach((t, i) => t.visible = i < n); } p.shrimp.forEach((m, i) => { m.visible = i < view.n; if (m.visible) { const h = s.plate[i]; m.geometry = modelOf(h); m.material.color.set(h?.bad ? badColor() : 0xffffff); m.material.emissive.set(h?.bad ? badGlow() : 0x000000); m.scale.setScalar(h?.type === 'skewer' ? 0.7 : 0.95); burn(m, h?.type === 'flambe' && h.lit > 0 ? h.lit / TUNE.flames : 0); } }); p.dip.visible = !!dip; if (dip) p.dip.material.color.set(SAUCE_COLOR[dip]); p.fork.visible = forked && !drawn; }
    pocketCup.visible = !view.plate && !seat && (sim.has('m_sauce') ? !!dip : !!view.cup); pocketCup.userData.fill.visible = !!dip; if (dip) pocketCup.userData.fill.material.color.set(SAUCE_COLOR[dip]); pocketCup.position.x = s.drink ? 0.062 : 0.04;
    tongs.visible = view.tongs !== null && !reachR.path?.ladle; ladle.visible = !!reachR.path?.ladle; ladle.userData.fill.visible = !!reachR.path?.full;
    fork.visible = drawn; W.platters.forEach((p, i) => p.tongs.visible = view.tongs !== i); W.cocktail.visible = s.step === 6; beam.visible = s.step === 6 || wantsBeer(); { const b = s.step === 6 ? W.barItems.welcome : W.barItems.beer; beam.position.set(b.x, 2.6, b.z); } beam.material.opacity = 0.28 + Math.sin(clock * 4) * 0.12; for (const p of W.prices) p.visible = s.deal && !sim.has('staff_name');
    const go = s.step >= 1 && s.step <= 3 ? ritual()[1] : s.step === 6 ? W.barItems.welcome : wantsBeer() && clock >= showWay ? W.barItems.beer : clock < showWay && !s.run ? ritual()[1] : null; arrow.visible = !!go && mode === 'play'; if (go) { arrow.position.set(go.x, go.y + 0.42 + Math.sin(clock * 5) * 0.06, go.z); arrow.rotation.y = clock * 2; }
    W.roll.visible = sim.has('staff_bags'); myBag.visible = s.bags > 0 && !seat && s.pushing === null; if (myBag.visible) myBag.scale.setScalar(0.45 + 0.75 * Math.min(1, Math.max(0, s.carry - sim.ownPockets) / TUNE.bag));
    myMop.visible = s.mop !== null; W.mops.forEach((m, i) => m.mop.visible = s.mop !== i); glass.visible = view.glass && !!s.drink; burn(glassFire, s.drink?.lit > 0 ? Math.min(1, 0.4 + s.drink.lit / TUNE.fire.lasts) : 0); if (s.drink) {
      // In your palm, or stood on the edge of the plate when you are carrying one too. Shrinks from the top as it empties.
      const onPlate = handPlate.g.visible, high = 0.05 * (0.35 + 0.65 * s.drink.sips / DRINKS[s.drink.kind].sips); glass.position.set(onPlate ? -0.045 : pocketCup.visible ? -0.03 : 0.02, (onPlate ? 0.034 : 0.022) + high, onPlate ? -0.1 : -0.05); glass.rotation.x = (view.tip || 0) * 0.7; glass.material.color.set(DRINKS[s.drink.kind].color); glass.scale.y = 0.35 + 0.65 * s.drink.sips / DRINKS[s.drink.kind].sips; }
    const rp = reachR.path, acting = rp && rp.show !== null;       // mid-bite, the shrimp on screen is the one being eaten, not the next one
    inHand.forEach((m, i) => {
      const h = acting ? (i < rp.show ? { bad: rp.bad, type: rp.type, shell: rp.shell, lit: rp.lit } : null) : s.hand[i]; m.visible = !!h && (acting || ((s.step === 4 || s.seat || sim.free('seat') || sim.tier >= 2) && view.tongs === null)); if (!m.visible) return;
      m.position.y = fork.visible ? 0.05 : 0.07; const sauce = acting && rp.sauce;
      m.material.color.set(sauce ? DIPPED[sauce] : h.bad ? badColor() : 0xffffff); m.geometry = modelOf(h); m.material.emissive.set(h.bad ? badGlow() : h.lit > 0 ? 0x7a2400 : 0x000000); burn(m, h.type === 'flambe' && h.lit > 0 ? h.lit / TUNE.flames : 0); m.scale.setScalar(1.5 * ( h.type === 'live' || h.type === 'proto' ? 1.5 : h.type === 'skewer' ? 0.75 : 1)); m.position.x = i * 0.06 - 0.01; if (s.pull !== null && !acting) m.visible = false; m.rotation.z = 0.6 + (h.type === 'live' ? Math.sin(clock * 40) * 0.3 : 0);
    });
    moveArm(reachR, V.set(drawn ? 0.18 : 0.26, drawn ? -0.1 : -0.24, drawn ? -0.37 : -0.5), dt); pullSkewer(dt); if (s.mop !== null) holdMop();
    { const under = view.plate ? Math.max(0, sim.plates - 1) : 0; pile.forEach((m, i) => { m.visible = i < under; m.position.y = -0.016 * (i + 1); }); handPlate.g.position.y = 0.026 + 0.016 * under; }
    handPlate.g.rotation.z = reachL.path?.tipping ? Math.sin(Math.min(1, reachL.path.t) * Math.PI) * 1.5 : 0;
    leftArm.visible = !seat || !!s.drink; const tip = view.tip || 0; moveArm(reachL, V.set(-0.26 + tip * 0.17, -0.24 + (seat ? 0.12 : 0) + (s.sipWait > 0.9 ? 0.07 : 0) + tip * 0.14 + Math.sin(me.bob) * 0.006, -0.5 + tip * 0.08), dt);
    for (const d of W.doors) { const b = sim.tier >= 2 && !(reading && clearing() > 0.45), other = W.doors.find(o => o.id === (d.id === 'm' ? 'f' : 'm')); d.clear.visible = !b; d.blurry.visible = b; d.blurry.position.x = swapped() ? other.x : d.x; }
    W.staffOnly[0].visible = sim.tier < 2; W.staffOnly[1].visible = sim.tier >= 2; for (const k in W.extra) { W.extra[k][0].visible = !!s.cellar[k]; W.extra[k][1].visible = !!s.cellar[k] && !sim.has('staff_name'); } W.protos.forEach((q, i) => { q.mesh.visible = !s.qdone.quick && !(s.tried || {})[i]; q.mesh.rotation.z = i === 2 && Math.sin(clock * 1.3) > 0.93 ? Math.sin(clock * 60) * 0.25 : 0; });
    for (const p of W.platters) { p.pile.visible = p.left > 0; drawPile(p); const k = Math.max(0, Math.min(1, p.type === 'fried' ? (p.age - TUNE.coldAt) / 30 : (p.age - TUNE.spoilFrom) / TUNE.spoilOver)); p.pile.material.color.set(0xffffff); if (p.flames) { p.flames.visible = p.left > 0; p.flames.burning(p.left / full(p)); if (room() === p.room && !dark) W.roomLights[1].intensity = 34 * (1 + (p.left > 0 ? (ui.steady || CALM.matches ? 0.04 : 0.16) * (Math.sin(clock * 9.1) * 0.5 + Math.sin(clock * 14.7 + 1) * 0.3 + Math.sin(clock * 23.3) * 0.2) : 0)); } /* the room flickers with it */ if (p.type === 'flambe') p.pile.material.emissive.setRGB(0.13 + 0.06 * Math.sin(clock * 11), 0.03, 0); if (p.type === 'live') p.pile.position.y = Math.sin(clock * 23) * 0.012; }
    document.getElementById('toasts').hidden = mode === 'dialog' || chat?.still || clock < quiet; ui.objective(mode === 'dialog' || chat?.still || clock < quiet ? '' : s.step === 1 || (s.step === 3 && s.seat && !s.plate.length && !s.hand.length) ? ritual()[0] : s.step === 5 && !s.run ? 'Go and wash your hands. HR will know.' : s.step < 8 ? GOALS[s.step] : clockGoal()); ui.prompt(mode !== 'play' ? '' : !looking() ? 'Click to look around' : reading ? '' : target ? target.label : s.seat && !s.plate.length && !s.hand.length ? 'Get up' : ''); ui.fresh(mode === 'play' && target?.platter?.type !== 'aged' && target?.platter?.left > 0 ? { f: sim.freshness(target.platter), cold: target.platter.type === 'fried' } : null); ui.hud(sim, { watch, tossing: tossing(), upgrade: mode === 'play' && s.step >= 8 && !s.run && sim.buyable.length }, clock); if (boss.on) boss.hud();
    audio.outside = outside() || room() === 'roof'; audio.level = s.ineb; audio.edge = sim.onEdge; audio.quiet = mode === 'dialog';
  }
  if (boss.on || ending.on) for (const o of [pocketCup, myBag, myMop, handPlate.g, tablePlate.g, glass, fork, tongs, ladle, ...inHand]) o.visible = false;      // you came to this with empty hands
  boss.arms(dt); if (ending.hands) ending.applaud(leftArm, rightArm);
  vision?.look(inGame && !boss.trashed && !ending.on ? s.ineb : 0, ui.steady ? 0 : focus * (boss.on ? 0.3 : 1) * (sim?.has('limits2') ? 0.4 : 1) * (s?.run ? 0.7 : 1) * (CALM.matches ? 0.3 : 1), me.yaw, me.pitch, dt);
  if (flash > 0) { flash -= dt * 1.5; document.getElementById('fade').style.opacity = mode === 'over' ? 1 : Math.max(0, flash); }
  W.club.forEach((l, i) => { l.intensity = (dark ? 0.6 : 20) * (0.45 + 0.55 * Math.abs(Math.sin(clock * 3.09 + i * 0.8))); l.position.x += Math.sin(clock * 0.5 + i * 2) * 0.008; }); W.ball.rotation.y += dt * 0.6;
  shine(); lightDoors(); drawMess(); audio.update();
}
// A room that has opened and you haven't seen yet
const unseen = () => Object.keys(ROOMS).find(id => !ROOMS[id].quest && sim.s.open[id] && !sim.s['been_' + id]);
const WHERE = { patio: 'the door past the bar', vip: 'the door in the back right corner', kitchen: 'the STAFF ONLY door', roof: 'the door on the right, near the entrance', exec: 'the elevator on the left, near the entrance' };
// The next door, and what it takes
function nextRoom() {
  const s = sim.s, id = Object.keys(ROOMS).find(id => !s.open[id] && !ROOMS[id].quest); if (!id || !s.open.patio) return ''; const r = ROOMS[id], need = []; if (s.peak < r.peak) need.push(`${r.peak.toLocaleString('en-US')} shrimp`); if (sim.cirLevel < (r.cir || 0)) need.push(`cirrhosis level ${r.cir} (you're level ${sim.cirLevel})`);
  const job = chefAsking() && { quick: 'Chef\'s prototypes', crate: 'Chef\'s delivery' }[sim.roomNeeds(id)];
  return need.length ? `Next: ${r.name}, at ${need.join(' and ')}${job ? `, after ${job}` : ''}.` : job ? `Next: ${r.name}, after ${job}. Find Chef in the kitchen.` : '';
}
function clockGoal() {
  const s = sim.s; if (s.run) return 'Bathroom!'; if (wantsBeer()) return MORE; if (s.quest) { const q = s.quest; return q.id === 'thief' ? q.n < q.want ? `Catch the thief: ${q.n} / ${q.want}. They go after people with shrimp.` : 'Tell HR you caught them.' : q.id === 'tails' ? `Pick up tails for Chef: ${q.n.toLocaleString('en-US')} / ${q.want.toLocaleString('en-US')}.${sim.saving ? ` You're holding ${sim.saving}.` : ''}` : q.id === 'crate' ? crateNear() ? 'Give Chef the crate.' : s.crate?.held ? 'Push the crate to Chef, in the kitchen.' : s.crate?.room === 'dock' && s.room !== 'dock' ? 'Fetch the crate from the loading dock, through the kitchen.' : 'Click the crate to push it.' : q.id === 'plates' ? (q.n < q.want ? `Bus the tables for the busboy: ${q.n} / ${q.want} plates.` : 'Tell the busboy you\'re done.') : q.id === 'mop' ? (q.n >= q.want ? 'Tell the busboy you\'re done.' : s.mop === null ? 'Take a mop from a yellow bucket.' : `Hold click on a puddle to mop it: ${q.n} / ${q.want}.`) : q.n < q.want ? `Try Chef's prototypes: ${q.n} / ${q.want}.` : 'Tell Chef how they feel.'; } if (sim.tier === 0 && !s.drink) return ritual()[0] + ' Or have a drink, and stop caring.'; if (!s.deal) return s.beers < TUNE.freeBeers ? 'Eat, drink and stay out of trouble. The first few beers are free.' : 'Get another drink.';
  if (intro?.state === 'come') return intro.speech ? 'The CEO is about to speak in the main hall.' : `${intro.p === busboy ? 'The busboy' : nameOf(intro.p)} is looking for you.`;
  const fresh = unseen(); if (fresh) return sim.roomOpen(fresh) ? `New: ${ROOMS[fresh].name}. Use ${WHERE[fresh]}.` : `New: ${ROOMS[fresh].name}. You'd have to be ${TIER[ROOMS[fresh].tier]} to try ${WHERE[fresh]}.`; if (crateDue()) return 'Chef has had something delivered. Go and ask, in the kitchen.'; if (tailsDue()) return 'Chef is nearly finished with something. Go and ask, in the kitchen.'; if (thiefDue()) return 'HR has a question for you, in the main hall.'; if (nextRoom()) return nextRoom();
  if (sim.tier < 3 && s.topTier < 3) return 'Eat, clean, drink. Get Unhinged without going over.'; return sim.onEdge ? '' : `Start Vibing: get just under your limit. Shrimp count ${sim.vibeX}x.`;
}

// ---------- Input ----------
addEventListener('keydown', e => {
  if (e.code === 'Tab') e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  const use = e.code === 'KeyE' || e.code === 'Space';
  if (!looking() && AIMING.includes(mode) && !['Escape', 'Tab', 'KeyP'].includes(e.code)) lock();      // any other key takes the mouse back too
  if (mode === 'dialog') { if (e.code === 'Escape' || e.code === 'KeyQ') escSkip();      /* Q or Escape: to the end, or to the choice the scene leads to */ else if (use && listening()) nextLine(); return; }
  if (mode === 'mirror') { if (e.code === 'Escape' || e.code === 'KeyQ') escSkip(); else if (use) leaveMirror(); return; }
  if (mode === 'chat') { if (/^Digit[123]$/.test(e.code)) { if (!listening()) return; const i = +e.code[5] - 1; if (fumbling() > 0) { chat.sel = i; chat.slide = chat.pull = 0; drawChat(); } else answer(i); } else if (e.code === 'ArrowUp' || e.code === 'KeyW') choose(-1); else if (e.code === 'ArrowDown' || e.code === 'KeyS') choose(1); else if (use) { if (listening()) confirm(); } else if (e.code === 'Escape') { if (!escSkip()) pause(); } else if (e.code === 'KeyQ') escSkip(); return; }      // Escape: straight to the choice; once you're there, the pause menu
  if (mode === 'menu' && /^Digit[123]$/.test(e.code) && document.querySelector('#menu .tabs')) return menuActs.tab(Object.keys(TABS)[+e.code[5] - 1]);
  if (mode === 'menu') { if (e.code === 'Tab' || (e.code === 'Escape' && performance.now() - menuAt > 250)) resume(e.code === 'Escape'); return; }
  if (mode !== 'play') return;
  if (boss.on) { if (use) boss.press(); else if ((e.code === 'Escape' || e.code === 'KeyQ') && escSkip()); else if (e.code === 'Escape' || e.code === 'KeyP') pause(); else boss.key(e.code); return; }
  if (e.code === 'KeyF') mouse.sipFresh = true;
  if (e.code === 'KeyE') { if (target?.alt) { holdT = target.hold; serving = false; target.alt(); } else press(); }
  else if (e.code === 'KeyQ' && performance.now() - skippedAt > 500) sim.s.pushing !== null ?      /* a second Q right after skipping a scene doesn't throw your shrimp away */ putBin() : sim.s.crate?.held ? putCrate() : sim.s.mop !== null ? dropMop() : sim.s.hand.length ? sim.toss() : sim.dropPlate(); else if (e.code === 'KeyR') sim.peel();
  else if (/^Digit[123]$/.test(e.code) && sim.has('m_sauce')) { const k = ['cocktail', 'lemon', 'horseradish'][+e.code[5] - 1]; sim.s.active = sim.s.active === k ? null : k; audio.pick(); }
  else if (e.code === 'Tab' && sim.s.step >= 8) tech(); else if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Escape' && onEscUp) { onEscUp = false; if (AIMING.includes(mode)) { leftMenu = performance.now(); lock(); } } if (e.code === 'KeyE' || e.code === 'Space' && boss.on) release(); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.sip = mouse.sipFresh = mouse.fresh = false; release(); });
canvas.addEventListener('mousedown', e => mouseDown(e));
function mouseDown(e) {
  if (!looking() && ['play', 'chat', 'dialog', 'mirror'].includes(mode)) { lock(); return; }   // the first click only takes the mouse back
  if (e.button === 2) { if (mode !== 'play' || boss.on) return; mouse.sip = mouse.sipFresh = true; return; } if (e.button !== 0) return;
  if (mode === 'over') ending.press(); if (ending.on && mode === 'cut') ending.press(); if (mode === 'play') press(); else if (mode === 'mirror') leaveMirror(); else if (!listening()) return; else if (mode === 'dialog') nextLine(); else if (mode === 'chat') confirm();
}
addEventListener('wheel', e => { if (boss.on && mode === 'play') boss.wheel(Math.sign(e.deltaY)); if (mode === 'chat') choose(Math.sign(e.deltaY)); });
addEventListener('mouseup', e => { if (e.button === 0) release(); if (e.button === 2) mouse.sip = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (document.pointerLockElement) lookBy(e.movementX, e.movementY); });
function lookBy(mx, my) { const k = 0.0022; if (mode === 'mirror') { me.mx = Math.max(-0.9, Math.min(0.9, (me.mx || 0) + mx * k)); return; } if (mode === 'chat') { if (chat.wait <= 0) nudge(my); return; }
  if (mode !== 'play' || reading) return; me.yaw -= mx * k; me.pitch = Math.max(-1.4, Math.min(1.4, me.pitch - my * k)); if (sim.s.hand[0]?.shell) { me.flick = (clock - (me.flickT ?? 0) > 0.2 ? 0 : me.flick || 0) + Math.abs(mx); me.flickT = clock; if (me.flick > 220) { me.flick = 0; sim.peel(); } } }
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement) { refused = 0; everHeld = true; clearTimeout(again); if (['menu', 'title', 'over'].includes(mode)) unlock(); return; }
  if (TEST) return; if (performance.now() - skippedAt < 600 || document.hasFocus() && escSkip()) { leftMenu = performance.now(); return retake(); }      // the Escape that skipped a scene: take the mouse back, don't pause
  if (mode !== 'play' && mode !== 'chat') return;
  if (performance.now() - leftMenu < 600 && document.hasFocus()) retake(); else pause();
});

// ---------- Start ----------
ui.voices([YOU, HR, BOAT, BAR, BUS, 'Chef', 'The CEO', 'Caterer', 'Server', 'Cook', 'Cleaner', ...[T.DAD, T.NETWORKER, T.FRIEND, ...T.COWORKERS, ...T.SMOKERS, ...T.VIPS, T.ATTENDANT, T.FOLK.leonard, T.FOLK.susan].map(t => t.name), 'The Driver', 'Someone At The Sink', 'The Thief', 'Somebody']);
window.__game = { boss, ending, ceo, people, STAFF, loadSaves, skipTalk, get floorMess() { return floorMess; }, crew, findTarget, homing, walkHome, staffScene, bartender, caterer, server, cleaners, boat, THIEF, hr, talkHR, catchThief, thiefDue, wantsYou, thief, swag, crack, thiefStep, get heist() { return heist; }, set nextThief(v) { nextThief = v; }, get stall() { return stall; }, busboy, chef, bench, benchNow, todo, takeCrate, putCrate, roofStep, get raid() { return raid; }, set nextRaid(v) { nextRaid = v; }, someoneBelow, driver, full, folk, meetFolk, get quiet() { return quiet; }, get clock() { return clock; }, rattle, SIGNS, startRead, get reading() { return reading; }, burst, get intro() { return intro; }, takeBin, setBin, get vision() { return vision; }, halo, wantsYou, get airborne() { return airborne; }, handPlate, scene, camera, solidPeople, part, say, staffScene, get talk() { return talk; }, hiddenNow, nudge, drift, deafen, splat, dropMop, inView, get aside() { return aside; }, set nextAside(v) { nextAside = v; }, travel, locals, chef, loose, ask, speech, talkChef, talkBusboy, lightRoom, get room() { return room(); }, THREE, audio, diningAll() { return people.filter(p => p.dine); }, set nextDiner(v) { nextDiner = v; }, hr, cleaners, dropPlate, get stress() { return stress; }, caterer, busboy, server, bartender, tech, get job() { return job; }, view, reachL, reachR, rightArm, resume, pause, theDeal, press, release, ritual, sitDown, getUp, drop, choose, confirm, me, keys, mouse, W, people, boat, tick, begin, restore, save, loadSaves, nextLine, leaveMirror, answer, get hunter() { return hunter; }, set nextTalk(v) { nextTalk = v; }, get sick() { return sick; }, set nextSick(v) { nextSick = v; }, get mode() { return mode; }, get target() { return target; }, get chat() { return chat; }, get watch() { return watch; }, get mess() { return floorMess; }, manual: false };
// ---------- Touch ----------
// What the touch controls (touch.js) can do, and what they need to know. Everything goes through the same paths as the keys and the mouse.
const SAUCE_PADS = [['cocktail', 'Cocktail', '#d2452f'], ['lemon', 'Lemon', '#f2d64b'], ['horseradish', 'Horseradish', '#e9e4d2']];
const fingers = {
  keys, look: lookBy, aim: (x, y) => { aimPt = x == null ? null : { x, y }; },
  key: (code, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code })),
  click: (button, down) => { if (down) mouseDown({ button }); else if (button === 0) release(); else mouse.sip = false; },
  state() {
    const s = sim?.s, play = mode === 'play', fight = boss.on && play, S = boss.S;
    const drop = play && !boss.on && s && (s.pushing !== null || s.crate?.held || s.mop !== null || s.hand.length || s.havePlate);
    return { aiming: AIMING.includes(mode), move: play && !reading, pause: play, tech: play && !boss.on && s?.step >= 8, sip: play && !boss.on, alt: play && !boss.on && !!target?.alt, peel: play && !boss.on && !!s?.hand[0]?.shell,
      q: ['dialog', 'chat', 'mirror'].includes(mode) || fight && S?.cut?.skip ? 'Skip' : drop ? (s.hand.length && s.mop === null && s.pushing === null && !s.crate?.held ? 'Toss' : 'Put down') : '',
      sauces: fight && S?.phase >= 1 && S?.phase <= 4 ? SAUCE_PADS.map(([k, name, color]) => ({ name, color, on: S.kind === k })) : play && !boss.on && sim.has('m_sauce') ? SAUCE_PADS.map(([k, name, color]) => ({ name, color, on: s.active === k })) : null };
  },
};
function resize() { const w = innerWidth + 24, h = innerHeight + 24; renderer.setPixelRatio(Math.min(devicePixelRatio, TOUCH.on ? 1 : 1.5));      /* phones: fewer pixels, more frames */ renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
try {
  renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL: new URLSearchParams(location.search).has('webgl') });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; await renderer.init();
  { const was = renderer.onDeviceLost; renderer.onDeviceLost = i => { was?.call(renderer, i); unlock(); mode = 'menu'; ui.menu(`<h2>The picture stopped</h2><p>Your graphics card gave up, which can happen when something else on the computer is using it. Your saves are fine.</p><button class="go" data-do="reload">Reload the page</button>`, { reload: () => location.reload() }); }; }
  vision = drunkVision(renderer, scene, camera, sober);
  window.__game.backend = renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2'; console.log('Renderer:', window.__game.backend);
  try { ui.steady = !!localStorage.getItem('shrimpmaxxing-steady'); } catch {}
  ui.init(); ui.touch = TOUCH.on; resize(); addEventListener('resize', resize); title(); let last = performance.now();
  fingers.changed = () => { ui.touch = TOUCH.on; resize(); };      /* a finger, or a mouse: the resolution follows (the help swaps in CSS) */
  const touch = touchControls(fingers);
  renderer.setAnimationLoop(now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!window.__game.manual) tick(dt); touch?.step(); present(dt); renderLit(); if (window.__game.grab) { window.__game.grab = false; const c = document.createElement('canvas'); c.width = 960; c.height = 540; c.getContext('2d').drawImage(canvas, 0, 0, 960, 540); window.__game.pic = c.toDataURL('image/jpeg', 0.85); } window.__game.frames = (window.__game.frames || 0) + 1; });
} catch (err) { console.error(err); ui.menu(`<h2>The party could not start</h2><p>This game needs a browser with WebGPU or WebGL 2.</p><p><small>${esc(err.message)}</small></p>`); window.__game.error = String(err.stack || err); }
