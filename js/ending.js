// What happens after the last shrimp. Scenes play one after another with a blackout between them; nobody walks about or chats on their own.
import * as THREE from '../vendor/three.webgpu.js';
import { textSign } from './world.js';
import { buildToque } from './shapes.js';

const OX = 300, rnd = (a, b) => a + Math.random() * (b - a);
export function buildEnding(H) {
  const { scene, W, me, ui, audio, people, hr, boat, ceo, busboy, caterer, server, chef, bartender, cleaners } = H, L = H.T.ENDING, $ = id => document.getElementById(id);
  let E = null, set = null;
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o }), box = (to, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); to.add(o); return o; };
  const sky = () => scene.children.find(o => o.isHemisphereLight), guests = people.filter(p => p !== hr), at = (p, y = 1.5) => ({ x: p.group.position.x, y: y + Math.min(0, p.group.position.y), z: p.group.position.z });

  // ---------- The office, made the first time it is needed ----------
  function build() {
    if (set) return set; const g = new THREE.Group(); g.position.set(OX, 0, 0); scene.add(g); const wall = mat(0xd9d6cc), top = mat(0xc9b79a), leg = mat(0x55585e), cloth = mat(0x3b4a5c), white = mat(0xf4f1ea), dark = mat(0x22252b);
    box(g, 18, 0.1, 16, mat(0x6d7480, { roughness: 1 }), 0, -0.05, 0); const roof = new THREE.Group(); g.add(roof); box(roof, 18, 0.1, 16, mat(0xe8e6df), 0, 3.65, 0); const walls = [box(g, 18, 3.6, 0.1, wall, 0, 1.8, -8), box(g, 18, 3.6, 0.1, wall, 0, 1.8, 8), box(g, 0.1, 3.6, 16, wall, -9, 1.8, 0), box(g, 0.1, 3.6, 16, wall, 9, 1.8, 0)];
    const day = new THREE.MeshBasicMaterial({ color: 0xbfd6e6, fog: false }), lamp = new THREE.MeshBasicMaterial({ color: 0xfffdf2, fog: false }); for (const x of [-6, -2, 2, 6]) { box(g, 2.8, 1.5, 0.04, day, x, 2, -7.93); box(g, 0.06, 1.5, 0.08, white, x, 2, -7.9); for (const z of [-4, 1, 5]) box(roof, 1.6, 0.03, 0.4, lamp, x, 3.58, z); }
    const chair = (to, x, z, yaw) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; to.add(c); box(c, 0.44, 0.06, 0.44, cloth, 0, 0.46, 0); box(c, 0.44, 0.5, 0.05, cloth, 0, 0.78, -0.22); box(c, 0.06, 0.44, 0.06, leg, 0, 0.22, 0); box(c, 0.4, 0.04, 0.06, leg, 0, 0.03, 0); box(c, 0.06, 0.04, 0.4, leg, 0, 0.03, 0); return c; };
    // Desks, everybody facing the front
    const desks = new THREE.Group(), seats = []; g.add(desks); for (const z of [-1, -3.6, -6.2]) for (const x of [-5.4, -1.8, 1.8, 5.4]) { box(desks, 1.7, 0.05, 0.75, top, x, 0.74, z + 0.72); for (const k of [-0.78, 0.78]) box(desks, 0.05, 0.72, 0.7, leg, x + k, 0.36, z + 0.72); box(desks, 0.5, 0.3, 0.03, dark, x + 0.5, 0.95, z + 0.85); box(desks, 0.2, 0.02, 0.14, dark, x + 0.5, 0.775, z + 0.85); box(desks, 0.2, 0.015, 0.28, white, x - 0.5, 0.772, z + 0.7); chair(desks, x, z, 0); seats.push({ x: OX + x, z, yaw: 0, desk: { x: OX + x - 0.45, y: 0.78, z: z + 0.72 } }); }
    // Rows of chairs, for being spoken to
    const rows = new THREE.Group(); g.add(rows); for (const z of [0.6, 2.1, 3.6, 5.1]) for (let i = 0; i < 9; i++) if (!(z === 2.1 && i === 4)) chair(rows, -4.8 + i * 1.2, z, Math.PI); box(rows, 1.5, 1.05, 0.5, mat(0x7a5a3a), -3.4, 0.52, -4.1); const plate = textSign(['CEO'], 0.6, 0.2, { size: 130, bg: '#1a1410', fg: '#e8cf6a' }); plate.position.set(-3.4, 0.75, -3.84); rows.add(plate);
    // One long table with a clean cloth
    const long = new THREE.Group(), places = []; g.add(long); box(long, 10.4, 0.06, 1.5, white, 0, 0.76, -2); box(long, 10.4, 0.3, 0.02, white, 0, 0.62, -1.24); for (const x of [-4.8, 0, 4.8]) box(long, 0.1, 0.74, 0.9, leg, x, 0.37, -2); const dish = new THREE.CylinderGeometry(0.15, 0.1, 0.025, 24); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = -4.6 + i * 1.15, z = -2 + s * 1.15; chair(long, x, z, s < 0 ? 0 : Math.PI); const p = new THREE.Mesh(dish, white); p.position.set(x, 0.805, -2 + s * 0.48); long.add(p); places.push({ x: OX + x, z, yaw: s < 0 ? 0 : Math.PI, i, s }); }
    const tray = new THREE.Group(); long.add(tray); tray.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.03, 28), mat(0xb9bec4, { metalness: 0.7, roughness: 0.3 }))); for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(W.kinds.boiled || Object.values(W.kinds)[0], mat(0xffffff, { vertexColors: true })); s.position.set(Math.sin(i * 2.4) * 0.2, 0.05 + i % 3 * 0.025, Math.cos(i * 2.4) * 0.2); s.rotation.set(i, i * 2, 0); s.scale.setScalar(1.4); tray.add(s); }
    const hat = buildToque(); hat.position.set(-4.6 + 5 * 1.15, 0.82, -1.52); long.add(hat);      // somebody has kept his place
    // The Boat Owner's boat, which has had an evening
    const hull = new THREE.Group(); scene.add(hull); const shape = new THREE.Shape(); shape.moveTo(-2, 0.75); shape.lineTo(2.5, 0.85); shape.quadraticCurveTo(1.9, 0.1, 1.2, 0); shape.lineTo(-1.8, 0); shape.closePath(); const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 2 }), mat(0xf3f3ef, { roughness: 0.3 })); body.position.z = -0.65; hull.add(body); box(hull, 4.1, 0.1, 1.52, mat(0x1d4e7a), 0.1, 0.62, 0); box(hull, 1.2, 0.5, 1.1, white, -0.4, 1.05, 0); box(hull, 0.06, 0.4, 1, mat(0x9cc4d8, { roughness: 0.1 }), 0.35, 1.42, 0).rotation.z = 0.4; const nm = textSign(['ANNUAL BONUS'], 1.3, 0.22, { size: 70, bg: '#f3f3ef', fg: '#1d4e7a' }); nm.position.set(-0.7, 0.38, 0.79); hull.add(nm);
    const plateUp = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.04, 36), mat(0xb9bec4, { metalness: 0.7, roughness: 0.3 })); scene.add(plateUp);
    const tie = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 4), mat(0x2c5fd0, { emissive: 0x0c1c48 })); tie.scale.z = 0.35;
    const tall = h => { roof.position.y = h - 3.6; for (const w of walls) { w.scale.y = h / 3.6; w.position.y = h / 2; } };      /* the ceiling height: 3.6 m, or more for a guest who needs it */
    return set = { tall, g, desks, rows, long, seats, places, tray, hull, plateUp, tie };
  }
  function stage(name) {
    const s = build(); s.tall(3.6); s.g.visible = name !== 'street'; s.hull.visible = s.plateUp.visible = name === 'street'; s.desks.visible = name === 'desks'; s.rows.visible = name === 'rows'; s.long.visible = name === 'table'; for (const f of Object.values(H.folk)) f.away = null; E.shown = []; E.walk = []; E.clap = []; E.gaze = null; const out = name === 'street';
    for (const p of [...people, ...H.STAFF, chef]) { stand(p); p.group.visible = false; } const k = sky(); k.intensity = out ? 3.8 : E.kind === 'worst' ? 2.4 : 4.6; k.color.set(out ? 0xb9b8d8 : 0xfffaf0); k.groundColor.set(out ? 0x4a4048 : 0xa8a296);
    W.roomLights.forEach((l, i) => { l.color.set(out ? i ? 0xffc890 : 0xbfd4ff : 0xfff6e6); l.intensity = out ? 48 : E.kind === 'worst' ? 20 : 60; l.position.set(out ? (i ? 4 : -4) : OX + (i ? 4 : -4), out ? 4.2 : 2.9, out ? 5 : 2.5); });
  }
  function stand(p) { H.pose(p, false); H.bow(p, 0); p.group.rotation.x = p.group.rotation.z = 0; p.group.scale.setScalar(1); p.group.userData.head.rotation.set(0, 0, 0); p.goal = p.gaze = p.aim = null; }
  function put(p, x, z, yaw = 0, sit = false) { stand(p); p.group.visible = true; p.group.position.set(x, sit ? -0.2 : 0, z); p.group.rotation.y = p.yaw = yaw; p.sitting = sit; if (sit) H.pose(p, true, 0.5, 0.5); }
  function shrimp(id, x, y, z, yaw) { const f = H.folk[id]; f.g.position.set(x, y, z); f.g.rotation.y = yaw; E.shown.push(f); return { x, y: y + 0.22, z }; }
  const you = (x, z, to) => { Object.assign(me, { x, z, bob: 0, pitch: 0 }); if (to) me.yaw = Math.atan2(-(to.x - x), -(to.z - z)); };
  // Things to watch. Each gives back a function that says whether it is still going on.
  const wait = (s, f) => () => { const t = E.t; f?.(); return () => E.t - t < s; };
  const walk = (p, x, z, f) => () => { f?.(); E.walk.push({ p, x, z }); return () => E.walk.some(w => w.p === p); };
  const clap = (who, s = 2.6) => () => { const t = E.t; E.clap = who; E.clapEnd = t + s; return () => E.t - t < s; };

  // ---------- Winning ----------
  function win(r) {
    const s = H.sim.s, eaten = r.eaten, alive = p => !eaten.includes(p), lost = eaten.filter(p => p !== ceo).length, fam = s.folk || {}, met = Object.keys(fam), ate = met.filter(k => fam[k] === 'eaten'), pals = ate.length ? [] : met, staffed = H.sim.has('staff_us'), liked = s.social >= 75, good = !eaten.length;
    const perfect = good && liked && staffed && pals.length === Object.keys(H.folk).length; E.kind = perfect ? 'perfect' : good ? 'good' : 'normal'; const crowd = guests.filter(alive), q = [];
    q.push([() => {
      stage('street'); const S = set; S.hull.position.set(-3.3, 0.35, 1.5); S.hull.rotation.set(0.5, 0.35, 0.16); S.plateUp.position.set(1.5, 0.03, 2.6); you(0, 4.4, { x: -2.4, z: 0.6 }); if (alive(boat)) put(boat, -1.6, 2.5, -1); if (alive(ceo)) put(ceo, 2.9, 1.7, -0.6); put(busboy, 1.6, -3.4, 0); put(hr, 0.3, -7.5, 0);
      crowd.filter(p => p !== boat).forEach((p, i) => put(p, -5 + i * 0.95 + (i % 2) * 0.2, -2.4 - (i % 3) * 0.8, rnd(-0.5, 0.5)));
    }, [['', '', { x: -3.1, y: 0.9, z: 1.5 }, wait(2.2)], ...(alive(boat) ? L.BOAT.map(t => ['The Boat Owner', t]) : []), ...(alive(ceo) ? [['The CEO', L.LANDLORD]] : []),
      ['', '', { x: 0.3, y: 1.5, z: -3 }, walk(hr, 0.2, 2.5)], ...L.HR1, ...L.FOLDER(facts(s, lost, ate.length)).map(t => ['HR', t]), ...L.HR2,
      ['', '', { x: 1.2, y: 1.4, z: 0.5 }, walk(busboy, 1.25, 2.1)], ...L.SIGN, ['HR', L.SEE[0], undefined, () => { audio.pick(); }], ...L.SEE.slice(1)]]);
    q.push([() => {
      stage('desks'); title(L.MONDAY); you(OX, 3.9, { x: OX, z: -3 }); put(hr, OX - 4.6, 2.7, 0.9); if (alive(ceo)) put(ceo, OX + 4.4, 2.6, -0.9); const S = set; guests.slice(0, 12).forEach((p, i) => alive(p) && put(p, S.seats[i].x, S.seats[i].z, 0, true));
      const first = speakers(pals); [...first, ...pals.filter(id => !first.includes(id))].forEach((id, i) => { const d = S.seats[[1, 2, 6, 0, 3, 5, 4, 7, 9, 10, 8, 11][i]].desk; shrimp(id, d.x, d.y, d.z, 0); });
    }, [['', '', { x: OX, y: 1.25, z: -3, fov: 72 }, wait(2.6)], ['HR', L.MEET], ...(good ? [['', '', { x: OX, y: 1.2, z: -2, fov: 64 }, clap(crowd)]] : [['', '', { x: OX, y: 1, z: -2, fov: 64 }, wait(2)], ['HR', L.OPEN]]), ...(alive(ceo) ? [['The CEO', L.CEO]] : []),
      ...(liked ? nice(crowd) : []), ...(pals.length ? [['HR', pals.length > 1 ? L.STARTERS : L.STARTER], ...starters(pals)] : [])]]);
    if (staffed) q.push([() => {
      stage('table'); const S = set; S.tray.visible = false; const crew = [caterer, server, busboy, ...cleaners, bartender].filter((p, i, a) => p && a.indexOf(p) === i).slice(0, 8), spots = [[4, -1], [5, -1], [3, -1], [6, -1], [2, -1], [5, 1], [3, 1], [6, 1]]; crew.forEach((p, i) => { const c = S.places.find(c => c.i === spots[i][0] && c.s === spots[i][1]); put(p, c.x, c.z, c.yaw, true); }); you(OX, 1.6, { x: OX, z: -3 });
    }, [['', '', { x: OX, y: 1, z: -2.6, fov: 66 }, wait(2.2)], ...L.STAFF, ['', '', { x: OX, y: 0.6, z: -0.85, fov: 50 }, wait(2.2)]]]);
    if (perfect) q.push([() => {
      stage('table'); const S = set; S.tray.visible = true; S.tray.position.set(0, 1.02, -1.75); const all = [caterer, guests[0], server, boat, guests[1], busboy, guests[2], bartender, ceo, ...guests.slice(3)].filter((p, i, a) => a.indexOf(p) === i), free = [...S.places].filter(c => !(c.i === 4 && c.s === 1)).sort((a, b) => Math.abs(a.i - 4) + (a.s > 0 ? 0.5 : 0) - Math.abs(b.i - 4) - (b.s > 0 ? 0.5 : 0)); all.slice(0, free.length).forEach((p, i) => put(p, free[i].x, free[i].z, free[i].yaw, true));
      pals.forEach((id, i) => shrimp(id, OX - 4.1 + i * 0.74 + (i > 5 ? 0.1 : 0), 0.79, -2.02, 0)); you(OX, -0.6, { x: OX, z: -3 }); me.h = 1.3; E.low = true;
    }, [['', '', { x: OX, y: 1.05, z: -3, fov: 78 }, wait(3.4)], ['Caterer', L.OFFER], ['', '', { x: OX, y: 1, z: -1.8, fov: 56 }, wait(1.6)], ['You', L.FULL, { x: OX, y: 1.1, z: -3, fov: 66 }]]]);
    E.after = () => finish(`<div class="paper"><h2>Shrimp remaining: 0</h2><p><b>Shrimp consumed:</b> <s>${ui.fmt(r.was)}</s> ${ui.fmt(r.n)}</p><p><b>Coworkers left:</b> ${r.survivors} of ${r.of}${r.ceo ? ', and the CEO' : ''}${good ? '<br>The chef was a contractor.' : ''}</p></div>`); play(q);
  }
  const usedPots = () => H.usedPots();
  const facts = (s, lost, ate) => ({ n: ui.fmt(s.shrimp), lost, ate, ficus: usedPots().ficus, mopped: s.mopped, thief: s.qdone.thief, litter: H.litter(), drinks: s.cirTotal > 0 });
  const nice = crowd => crowd.map(p => [p, L.NICE[p === boat ? 'boat' : guests.indexOf(p)]]).filter(x => x[1]).slice(0, 3).map(([p, t]) => [p.talks.name, t, () => ({ ...at(p, 1.15), fov: 36 })]);
  const speakers = pals => { const list = pals.filter(id => id !== 'susan' || !pals.includes('kevin')), pick = list.slice(0, 3); if (pals.includes('susan') && pals.includes('kevin')) pick.splice(1, Math.max(0, pick.length - 2), 'susan'); return [...new Set(pick)]; };
  const starters = pals => speakers(pals).map(id => [H.T.FOLK[id].name, L.START[id], () => { const p = H.folk[id].g.position; return { x: p.x, y: p.y + 0.08, z: p.z, fov: 20 }; }]);

  // ---------- Not winning ----------
  function lose() {
    const s = H.sim.s, fam = s.folk || {}, ids = Object.keys(fam).filter(k => fam[k] === 'eaten'), worst = ids.length === Object.keys(H.folk).length, names = [...(s.eatOrder || []), ...ids.filter(k => !(s.eatOrder || []).includes(k))].map(k => H.T.FOLK[k].name), G = 'The Gigashrimp', see = { x: OX, y: 1.95, z: -4.8, fov: 58 }, seats = { x: OX - 3.5, y: 0.7, z: 1.2, fov: 60 }; E.kind = worst ? 'worst' : 'bad'; E.giga = true;
    const big = [G, '', see], say = t => [G, t, see, worst ? null : () => audio.boom(t.length)];
    const beat = t => [worst ? '' : G, t, see, wait(1.9), true];
    play([[() => { stage('rows'); set.tall(6.2); if (!worst) title(L.MONDAY); you(OX, 2.1, { x: OX, z: -5 }); E.low = true; me.h = 1.24; const g = H.giga.g; g.visible = true; g.scale.setScalar(0.78); g.position.set(OX, 0, -5.4); g.rotation.set(0, 0, 0); H.giga.strip(0); H.giga.heal(); H.giga.clean(); H.giga.armor(3); const t = set.tie; g.add(t); t.position.copy(g.worldToLocal(H.giga.mouth().clone())).add(new THREE.Vector3(0, -0.75, 0.12)); t.rotation.set(Math.PI, Math.PI / 4, 0); },
      worst ? [['', '', see, wait(3)], ...names.map(n => [G, n, see, wait(2), true]), ['', '', see, wait(4.5)], [G, L.STAY, see]]
        : [['', '', see, wait(2)], ...L.SPEECH.slice(0, 4).map(say), ['', '', seats, wait(2.6)], ...L.SPEECH.slice(4).map(say), ['', '', see, wait(1.6)], ['', '', see, wait(4, () => { E.mine = E.t; for (let i = 0; i < 8; i++) setTimeout(() => E && audio.noise(0.05, 1300, 0.5), i * 360); })]]]]);
    E.after = () => credits(worst ? [] : ['Chef', ...E.lost], () => finish(worst ? '' : `<div class="paper"><h2>Attendance</h2><p>Nobody else is here.</p><p><b>Shrimp consumed:</b> ${ui.fmt(s.shrimp)}<br><b>Shrimp remaining:</b> 1</p></div>`));
  }
  // Who was in it. A click or Q ends it.
  function credits(lost, then) {
    const rows = [...lost.map((n, i) => [n, L.ROLE(i, lost.length)]), ['The Gigashrimp', L.ITSELF], ['You', L.YOU]]; if (!lost.length) return then(); E.credits = { t: 0, n: 4.5 + rows.length * 0.9, then }; const c = $('credits'); c.innerHTML = `<div style="animation-duration:${E.credits.n}s"><h2></h2>${'<p><span></span><b></b></p>'.repeat(rows.length)}</div>`; c.querySelector('h2').textContent = L.CAST; c.querySelectorAll('p').forEach((p, i) => { p.children[0].textContent = rows[i][0]; p.children[1].textContent = rows[i][1]; }); c.hidden = false;
  }
  function title(t) { const e = $('chapter'); e.textContent = t; e.hidden = false; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }

  // ---------- Playing them ----------
  function start(kind, r) { E = { t: 0, q: [], i: -1, black: 0, walk: [], clap: [], shown: [], lost: r.lost || [] }; audio.hush = true; audio.boss = 0; H.halt(); kind === 'win' ? win(r) : lose(); }
  function play(q) { E.q = q; next(); }
  function next() { E.i++; E.cue = 0.8; E.low = false; H.mode('cut'); ui.dialog(null); ui.fade(true); }
  function begin() {      // in the dark
    const s = E.q[E.i]; if (!s) { const f = E.after; E.after = null; E.done = true; return f(); }
    if (E.i === 1 && E.kind !== 'bad' && E.kind !== 'worst' || E.i === 0 && E.giga) H.clearFight(); audio.hush = true; $('chapter').hidden = true; s[0](); ui.fade(false); H.say(s[1].map(l => typeof l[2] === 'function' ? [l[0], l[1], l[2](), l[3], l[4]] : l), next, true);
  }
  function finish(html) { H.finish(html); }
  function step(dt) {
    if (!E) return; E.t += dt; if (E.cue > 0 && (E.cue -= dt) <= 0) begin(); if (!E) return;
    if (E.credits) { const c = E.credits; if ((c.t += dt) > c.n) endCredits(); if (!E) return; }
    for (const w of E.walk) { const g = w.p.group, dx = w.x - g.position.x, dz = w.z - g.position.z, d = Math.hypot(dx, dz), v = 1.9 * dt; if (d < v) { w.over = true; g.position.y = 0; w.p.yaw = Math.atan2(me.x - g.position.x, me.z - g.position.z); g.rotation.y = w.p.yaw; continue; } w.p.yaw = Math.atan2(dx, dz); g.position.x += dx / d * v; g.position.z += dz / d * v; w.p.phase += dt; H.animate(w.p, dt); } E.walk = E.walk.filter(w => !w.over);
    if (E.clap.length) { const on = E.t < E.clapEnd; E.clap.forEach((p, i) => { const { arms } = p.group.userData, k = on ? Math.abs(Math.sin(E.t * 11 + i * 1.7)) : 0; arms.forEach((a, j) => { const s = j ? 1 : -1; a.rotation.set(on ? -1.35 : -0.5, 0, on ? -s * (0.12 + 0.3 * k) : 0); a.position.x = s * (on ? 0.24 - 0.05 * k : 0.31); }); }); if (on && Math.random() < dt * 34) audio.noise(0.04, rnd(1000, 1900), 0.16); if (!on) E.clap = []; }
    if (E.giga) { H.giga.pose(dt, E.t, { speed: 0, left: 'rest', right: 'rest', angry: 0, open: 0.2 + 0.3 * Math.abs(Math.sin(E.t * 5)) * (H.talking() ? 1 : 0) }); }
  }
  function endCredits() { const c = E.credits; E.credits = null; $('credits').hidden = true; c.then(); }
  function clear() { $('credits').hidden = $('chapter').hidden = true; if (set) { set.g.visible = set.hull.visible = set.plateUp.visible = false; set.tie.parent?.remove(set.tie); } if (!E) return; for (const p of [...people, ...H.STAFF, chef]) { stand(p); p.group.visible = true; } for (const p of people) { p.group.position.set(rnd(-8, 9), 0, rnd(-24, -4)); H.resolve(p.group.position, 0.4); } for (const f of Object.values(H.folk)) { f.g.position.set(f.x, f.y, f.z); f.g.rotation.y = f.yaw; } { const k = sky(); k.intensity = 1.15; k.color.set(0xb9b0d8); k.groundColor.set(0x3a3040); } E = null; }
  return { start, step, clear, get on() { return !!E; }, get E() { return E; }, get low() { return E?.low; }, get hands() { return !!E?.mine && E.t - E.mine < 3.1; },
    // Your own two hands, clapping, slowly
    applaud(l, r) { const k = Math.abs(Math.cos((E.t - E.mine) / 0.36 * Math.PI)), x = 0.035 + 0.13 * (1 - k); [[l, -1], [r, 1]].forEach(([a, s]) => { a.visible = true; a.position.set(s * x, -0.17, -0.46); }); },
    shows: f => E?.shown.includes(f), press() { if (E?.credits?.t > 0.6) endCredits(); } };
}
