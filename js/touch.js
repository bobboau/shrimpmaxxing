// Touch controls, laid out the way Minecraft does it on a phone.
// Left thumb: a stick that moves you; push it all the way to run. Anywhere else: drag to look.
// Tap: use whatever is under your finger. Hold still: the same as holding the mouse button down.
// Buttons on the right do what the keys do, and only show when they mean something.
// None of this exists on a computer with a mouse: main.js only calls in here when TOUCH is on.

export const TOUCH = /[?&]touch\b/.test(location.search) || matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;

const TAP_MS = 260, HOLD_MS = 300, SLOP = 12, LOOK = 2.4, STICK = 56;

// api: { keys, key(code, down), click(button, down), look(dx, dy), aim(x, y) / aim(null), state() }
export function touchControls(api) {
  document.documentElement.classList.add('touch');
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
    if (!h.moved && Math.hypot(h.lx - h.x, h.ly - h.y) > SLOP) { h.moved = true; clearTimeout(h.timer); api.look((h.lx - h.x) * LOOK, (h.ly - h.y) * LOOK); return; }
    if (h.moved) api.look(dx * LOOK, dy * LOOK);
  });
  const end = e => {
    const h = held.get(e.pointerId); if (!h) return; held.delete(e.pointerId); clearTimeout(h.timer);
    if (h.kind === 'stick') { stick.classList.remove('on'); knob.style.transform = ''; setMove(0, 0); const K = api.keys; K.KeyW = K.KeyA = K.KeyS = K.KeyD = K.ShiftLeft = false; return; }
    if (h.holding) { api.click(0, false); api.aim(null); return; }
    if (h.moved || e.type === 'pointercancel' || performance.now() - h.t > TAP_MS + HOLD_MS) return;
    // A tap. On a choice in a conversation, it picks that one; anywhere else it uses what is under your finger.
    const li = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.closest?.('#dialog ol li'))?.closest('li');
    if (li) { const i = [...li.parentNode.children].indexOf(li); if (i >= 0 && i < 3) { api.key(`Digit${i + 1}`, true); api.key(`Digit${i + 1}`, false); return; } }
    api.aim(e.clientX, e.clientY); api.click(0, true); api.click(0, false); api.aim(null);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);

  // ---------- What shows ----------
  return {
    step() {
      const s = api.state(), show = (b, on) => { if (b.hidden === !on) return; b.hidden = !on; };
      el.classList.toggle('live', s.aiming); stick.hidden = !s.move;
      show(B['t-pause'], s.pause); show(B['t-up'], s.tech); show(B['t-sip'], s.sip); show(B['t-e'], s.alt); show(B['t-r'], s.peel);
      show(B['t-q'], !!s.q); if (s.q && B['t-q'].textContent !== s.q) B['t-q'].textContent = s.q;
      for (const i of [1, 2, 3]) { const b = B[`t-s${i}`]; show(b, !!s.sauces); if (s.sauces) { b.textContent = s.sauces[i - 1].name; b.style.setProperty('--c', s.sauces[i - 1].color); b.classList.toggle('pick', !!s.sauces[i - 1].on); } }
      if (!s.move && [...held.values()].some(h => h.kind === 'stick')) { for (const [id, h] of held) if (h.kind === 'stick') held.delete(id); stick.classList.remove('on'); setMove(0, 0); }
    },
  };
}
