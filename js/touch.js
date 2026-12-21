// Touch controls, laid out the way Minecraft does it on a phone.
// Left thumb: a stick that moves you; push it all the way to run. Anywhere else: drag to look.
// Tap: use whatever is under your finger. Hold still: the same as holding the mouse button down.
// Buttons on the right do what the keys do, and only show when they mean something.
// None of this exists on a computer with a mouse: main.js only calls in here when TOUCH is on.

// On from the start when the browser says the main pointer is a finger. Otherwise it turns on the first time the screen is actually touched
// (plenty of phones also claim a mouse-like pointer), and off again when a real mouse is clicked. ?touch forces it on.
const FORCED = /[?&]touch\b/.test(location.search);
export const TOUCH = { on: FORCED || matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches };

const TAP_MS = 260, HOLD_MS = 300, SLOP = 12, LOOK = 2.4, STICK = 56;
// Turning: 'drag' turns by how far you swipe. 'steer' turns at a speed set by how far your finger is from where it touched down, so you keep turning without lifting it.
// STEER: mouse pixels a second for each pixel off (0.0022 rad each: 100 px off is about 170 degrees a second). Up and down at half that.
const STEER = 13.6;
// 'hybrid': drags inside a ZONE around where your finger landed; past its edge it also keeps turning, at STEER for each pixel past the edge.
const ZONE = 80;
export const TURN = { mode: (() => { try { const m = localStorage.getItem('shrimpmaxxing-turn'); return ['drag', 'steer'].includes(m) ? m : 'hybrid'; } catch { return 'hybrid'; } })(),      /* hybrid unless you picked another */
  set(m) { this.mode = m; try { localStorage.setItem('shrimpmaxxing-turn', m); } catch {} } };

// api: { keys, key(code, down), click(button, down), look(dx, dy), aim(x, y) / aim(null), state() }
// Instructions are written for a mouse and keyboard. On touch, they name the finger moves and the buttons on screen instead.
// (Toss, Put down and Skip are what the Q button says at the time; Sip, Upgrades and E are their own buttons.)
const SAY = [
  [/Move the mouse up or down to choose, click to say it/g, 'Tap a line to say it'],
  [/\bQ to skip\b/g, 'Skip button skips'],
  [/\(Press Q to throw away the shrimp in your hand\.\)/g, '(Tap Toss to throw away the shrimp in your hand.)'],
  [/\bQ: throw the shrimp away/g, 'Toss: throw the shrimp away'],
  [/\(Q to put it back\)/g, '(Put down to put it back)'],
  [/\bQ: drop it/g, 'Put down: drop it'],
  [/\bQ puts the mop back/g, 'Put down puts the mop back'],
  [/\bPress Q\b/g, 'Tap Put down'],
  [/Press 1 for cocktail sauce, 2 for lemon, 3 for horseradish, or turn the mouse wheel\./g, 'Tap Cocktail, Lemon or Horseradish on the screen.'],
  [/, or press 1, 2 or 3\./g, ', or tap a sauce button.'],
  [/\bFlick the mouse sideways first\b/g, 'Tap Peel first'], [/\bFlick the mouse sideways to peel\b/g, 'Tap Peel to peel'],
  [/\bLet go of the button\b/g, 'Lift your finger'], [/\blet go of the button\b/g, 'lift your finger'],
  [/\bLook at it and hold click\b/g, 'Touch it and hold'],
  [/\(right click\)/g, '(Sip)'], [/\bRight click\b/g, 'Tap Sip'], [/\bright click\b/g, 'tap Sip'],
  [/\bHold click\b/g, 'Touch and hold'], [/\bhold click\b/g, 'touch and hold'],
  [/\bCLICK\b/g, 'TAP'], [/\bClick\b/g, 'Tap'], [/\bclicks\b/g, 'taps'], [/\bclick\b/g, 'tap'],
  [/\bPress Tab\b/g, 'Tap Upgrades'], [/\bpress Tab\b/g, 'tap Upgrades'], [/ \(Tab\)/g, ''],
  [/\bPress E\b/g, 'Tap E'],
  [/\bWASD to move\. Shift to run\./g, 'Left thumb to move. Push it all the way to run.'],
  [/\bHold Shift to run\b/g, 'Push the stick all the way to run'],
];
export const touchText = t => typeof t === 'string' ? SAY.reduce((s, [a, b]) => s.replace(a, b), t) : t;
// Same, for a block of HTML: only the text between tags.
export const touchHTML = h => h.replace(/>([^<]+)</g, (m, t) => '>' + touchText(t) + '<');

export function touchControls(api) {
  const set = on => { if (TOUCH.on === on) return; TOUCH.on = on; document.documentElement.classList.toggle('touch', on); api.changed?.(); };
  document.documentElement.classList.toggle('touch', TOUCH.on);
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') set(true); else if (e.pointerType === 'mouse' && !FORCED) set(false); }, true);
  addEventListener('touchstart', () => set(true), { capture: true, passive: true });      /* in case pointer events say nothing */
  const el = document.createElement('div'); el.id = 'touch';
  el.innerHTML = `<div class="stick"><i></i></div><div class="pads">
    <button data-k="Tab" class="t-up">Upgrades</button><button data-k="Escape" class="t-pause" aria-label="Pause">❚❚</button>
    <button data-k="Digit1" class="t-s1">1</button><button data-k="Digit2" class="t-s2">2</button><button data-k="Digit3" class="t-s3">3</button>
    <button data-k="KeyR" class="t-r">Peel</button><button data-k="KeyE" class="t-e">E</button><button data-k="KeyQ" class="t-q">Drop</button><button data-sip class="t-sip">Sip</button>
  </div><div id="rotate">Turn your phone sideways</div>`;
  document.getElementById('menu').before(el);
  const stick = el.querySelector('.stick'), knob = stick.querySelector('i'), B = Object.fromEntries([...el.querySelectorAll('button')].map(b => [b.className, b]));
  const held = new Map();      // pointerId -> what that finger is doing
  let full = false;

  // ---------- Buttons ----------
  for (const b of el.querySelectorAll('button')) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('on'); if (b.dataset.sip !== undefined) api.click(2, true); else api.key(b.dataset.k, true); });
    const up = e => { if (!b.classList.contains('on')) return; b.classList.remove('on'); if (b.dataset.sip !== undefined) api.click(2, false); else api.key(b.dataset.k, false); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  }

  // ---------- The stick and the screen ----------
  const setMove = (dx, dy) => {
    const l = Math.hypot(dx, dy), k = Math.min(1, l / STICK), a = Math.atan2(dy, dx); knob.style.transform = `translate(${Math.cos(a) * k * STICK}px, ${Math.sin(a) * k * STICK}px)`;
    const on = k > 0.28, f = -Math.sin(a), s = Math.cos(a), K = api.keys;      // eight ways, like a d-pad
    K.KeyW = on && f > 0.38; K.KeyS = on && f < -0.38; K.KeyD = on && s > 0.38; K.KeyA = on && s < -0.38; K.ShiftLeft = on && k > 0.92;
  };
  const stickZone = (x, y) => x < innerWidth * 0.38 && y > innerHeight * 0.35;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return; e.preventDefault();
    if (!full && document.documentElement.requestFullscreen && !/[?&]touch\b/.test(location.search)) { full = true; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); }
    try { el.setPointerCapture(e.pointerId); } catch {}
    const st = api.state();
    if (st.move && stickZone(e.clientX, e.clientY) && ![...held.values()].some(h => h.kind === 'stick')) {
      held.set(e.pointerId, { kind: 'stick', x: e.clientX, y: e.clientY }); stick.style.left = `${e.clientX}px`; stick.style.top = `${e.clientY}px`; stick.classList.add('on'); setMove(0, 0); return;
    }
    const h = { kind: 'look', x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false, holding: false };
    h.timer = setTimeout(() => { if (h.moved || !held.has(e.pointerId)) return; h.holding = true; api.aim(h.lx, h.ly); api.click(0, true); }, HOLD_MS);
    held.set(e.pointerId, h);
  });
  el.addEventListener('pointermove', e => {
    const h = held.get(e.pointerId); if (!h) return; e.preventDefault();
    if (h.kind === 'stick') return setMove(e.clientX - h.x, e.clientY - h.y);
    const dx = e.clientX - h.lx, dy = e.clientY - h.ly; h.lx = e.clientX; h.ly = e.clientY;
    if (h.holding) return api.aim(h.lx, h.ly);      // holding something down: your finger is what you are pointing at
    if (!h.moved && Math.hypot(h.lx - h.x, h.ly - h.y) > SLOP) { h.moved = true; clearTimeout(h.timer); const walking = TURN.mode !== 'drag' && api.state().move; h.steer = walking && TURN.mode === 'steer'; h.hybrid = walking && TURN.mode === 'hybrid';
      if (walking) { ring.style.left = `${h.x}px`; ring.style.top = `${h.y}px`; ring.classList.toggle('zone', h.hybrid); ring.hidden = false; } if (h.steer) return; api.look((h.lx - h.x) * LOOK, (h.ly - h.y) * LOOK); return; }
    if (h.moved && !h.steer) api.look(dx * LOOK, dy * LOOK);      // steering turns in step(), every frame
  });
  const end = e => {
    const h = held.get(e.pointerId); if (!h) return; held.delete(e.pointerId); clearTimeout(h.timer);
    if (h.kind === 'stick') { stick.classList.remove('on'); knob.style.transform = ''; setMove(0, 0); const K = api.keys; K.KeyW = K.KeyA = K.KeyS = K.KeyD = K.ShiftLeft = false; return; }
    if ((h.steer || h.hybrid) && ![...held.values()].some(o => o.steer || o.hybrid)) ring.hidden = true;
    if (h.holding) { api.click(0, false); api.aim(null); return; }
    if (h.moved || e.type === 'pointercancel' || performance.now() - h.t > TAP_MS + HOLD_MS) return;
    // A tap. On a choice in a conversation, it picks that one; anywhere else it uses what is under your finger.
    const li = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.closest?.('#dialog ol li'))?.closest('li');
    if (li) { const i = [...li.parentNode.children].indexOf(li); if (i >= 0 && i < 3) { api.key(`Digit${i + 1}`, true); api.key(`Digit${i + 1}`, false); return; } }
    api.aim(e.clientX, e.clientY); api.click(0, true); api.click(0, false); api.aim(null);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);

  // ---------- What shows ----------
  let lastStep = 0; const ring = Object.assign(document.createElement('div'), { className: 'steer', hidden: true }); el.append(ring);      // where your finger landed: the still point
  return {
    step() {
      if (!TOUCH.on) return; const now = performance.now(), dt = Math.min(0.1, (now - (lastStep || now)) / 1000); lastStep = now;
      for (const h of held.values()) if (h.steer || h.hybrid) { const ox = h.lx - h.x, oy = h.ly - h.y, d = Math.hypot(ox, oy), edge = h.hybrid ? ZONE : SLOP, k = d > edge ? (d - edge) / d : 0; if (k && api.state().move) api.look(ox * k * STEER * dt, oy * k * STEER * 0.5 * dt); }
      const s = api.state(), show = (b, on) => { if (b.hidden === !on) return; b.hidden = !on; };
      el.classList.toggle('live', s.aiming); stick.hidden = !s.move;
      show(B['t-pause'], s.pause); show(B['t-up'], s.tech); show(B['t-sip'], s.sip); show(B['t-e'], s.alt); show(B['t-r'], s.peel);
      show(B['t-q'], !!s.q); if (s.q && B['t-q'].textContent !== s.q) B['t-q'].textContent = s.q;
      for (const i of [1, 2, 3]) { const b = B[`t-s${i}`]; show(b, !!s.sauces); if (s.sauces) { b.textContent = s.sauces[i - 1].name; b.style.setProperty('--c', s.sauces[i - 1].color); b.classList.toggle('pick', !!s.sauces[i - 1].on); } }
      if (!s.move && [...held.values()].some(h => h.kind === 'stick')) { for (const [id, h] of held) if (h.kind === 'stick') held.delete(id); stick.classList.remove('on'); setMove(0, 0); }
    },
  };
}
