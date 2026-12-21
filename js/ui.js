import { UPGRADES, TUNE, TIER, DRINKS, SAUCE_NAMES } from './sim.js';
import { touchText, touchHTML } from './touch.js';
const tt = t => ui.touch ? touchText(t) : t;      // instructions name the on-screen buttons on touch
const $ = id => document.getElementById(id);
const fmt = n => Math.floor(n).toLocaleString('en-US');
const politeLabel = { SOCIAL: 'WHO CARES', BLADDER: 'IT\'S FINE', INEBRIATION: 'VIBES', CIRRHOSIS: 'PERSONAL GROWTH', STAFF: 'BEST FRIENDS' };
// Everybody has their own text colour. Light enough to read on the dark boxes.
const VOICE = { You: '#8fe3ff', HR: '#ff8fa3', 'The Boat Owner': '#7fb0ff', Bartender: '#ffb85c', Busboy: '#a6e57a', Chef: '#f4f0ff', 'The CEO': '#e8cf6a', Caterer: '#ffc9a8', Server: '#d9a0ff', Cook: '#b9d3d8', Cleaner: '#86d9b4', Kevin: '#ffb8a3', Doug: '#e8b28f', 'Big Tony': '#ff8a5c', Marguerite: '#dba6ee', Maurice: '#f5d9a8', Gerald: '#cfc8c0', Denise: '#ffadc4', Priya: '#9fcdf0' };
export const ui = {
  voices(names) { let i = 0; for (const n of names) VOICE[n] ??= `hsl(${Math.round(20 + i * 137.5) % 360} ${i % 2 ? 62 : 90}% ${[76, 84, 70][i++ % 3]}%)`; return VOICE; },
  voice(n) { return VOICE[n] || ''; },
  steady: false, rows: {},
  init() {
    $('sauces').innerHTML = Object.entries(SAUCE_NAMES).map(([k, n], i) => `<div class="row" id="sauce-${k}"><label>${i + 1} ${n}</label><div class="bar"><i></i></div></div>`).join('');
  },
  show(v) { $('hud').hidden = !v; },
  toast(text, kind = '', ms = 3800) {
    text = tt(text);
    if ([...$('toasts').children].some(c => c.textContent === text)) return;
    const d = document.createElement('div'); d.className = 'toast ' + kind; d.textContent = text; const by = /^([^:"]{2,30}): "/.exec(text)?.[1]; if (VOICE[by]) d.style.color = VOICE[by]; $('toasts').append(d);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
    let left = ms; const tick = setInterval(() => { if (!d.isConnected) return clearInterval(tick); if (!$('toasts').hidden && !$('hud').hidden && (left -= 100) <= 0) { clearInterval(tick); d.remove(); } }, 100);      // the clock stops while somebody is talking over it
  },
  unnag() { $('nag').classList.remove('no'); $('cross').classList.remove('no'); },
  lean(y, x) { for (const li of $('dialog').querySelectorAll('li')) { const on = li.classList.contains('sel') && (y || x); li.style.position = on ? 'relative' : ''; li.style.top = on ? y.toFixed(1) + 'px' : ''; li.style.left = on ? x.toFixed(1) + 'px' : ''; } },
  fresh(v) { const e = $('fresh'); e.hidden = !v; if (!v) return; const i = e.querySelector('i'), t = v.f > 0 ? (v.f > 0.5 ? 'FRESH' : v.f > 0.2 ? 'GETTING OLD' : v.cold ? 'NEARLY COLD' : 'NEARLY OFF') : v.cold ? 'COLD' : 'OLD. CHECK EACH ONE.'; if (e.firstChild.textContent !== t) e.firstChild.textContent = t; i.style.width = v.f * 100 + '%'; i.style.background = `hsl(${v.f * 125} 80% 55%)`; e.classList.toggle('off', v.f <= 0); },
  nag(t, small) { t = tt(t); small = tt(small); const e = $('nag'), c = $('cross'); e.textContent = t; if (small) { const x = document.createElement('small'); x.textContent = small; e.append(x); } const by = /^([^:"]{2,30}): "/.exec(t)?.[1]; e.style.color = VOICE[by] || ''; for (const x of [e, c]) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); } clearTimeout(this.nagT); this.nagT = setTimeout(() => { e.classList.remove('no'); c.classList.remove('no'); }, 3200); },
  objective(t) { t = tt(t); if ($('objective').textContent !== t) $('objective').textContent = t; },
  prompt(t) { t = tt(t); if ($('prompt').textContent !== t) $('prompt').textContent = t; },
  bubble(b) { const e = $('bubble'); e.hidden = !b; if (!b) return; e.style.left = b.x + '%'; e.style.top = b.y + '%'; e.children[0].textContent = b.name; e.children[1].textContent = b.text; e.style.color = VOICE[b.name.replace(/[◀▶]/g, '').trim()] || '#fff'; },
  // A small voice. It doesn't sway with everything else, because neither does whoever is talking.
  whisper(w) { const e = $('whisper'); e.hidden = !w; if (!w) return; e.style.left = w.x + '%'; e.style.top = w.y + '%'; e.style.opacity = w.k; if (e.textContent !== w.text) e.textContent = w.text; },
  napkin(folk) { const ids = Object.keys(folk || {}); return `<b>People I met</b>${Array.from({ length: 12 }, (_, i) => `<span>${ids[i] ? folk[ids[i]] === 'eaten' ? `<s>${this.names[ids[i]]}</s>` : this.names[ids[i]] : ''}</span>`).join('')}`; },
  showNapkin(folk) { const e = $('napkin'); e.hidden = !folk; if (folk) e.innerHTML = this.napkin(folk); },
  names: {},
  guide(g) { const e = $('guide'); e.hidden = !g; if (g) { const u = !g.urgent || this.steady ? '' : g.urgent > 1 ? 'urgent last' : 'urgent'; if (e.className !== u) e.className = u; e.style.left = g.x + '%'; e.style.top = g.y + '%'; const gt = tt(g.text); if (e.textContent !== gt) e.textContent = gt; } },
  giver(g) { const e = $('giver'); e.hidden = !g; if (g) { e.style.left = g.x + '%'; e.style.top = g.y + '%'; const c = g.ready ? 'ready' : ''; if (e.className !== c) e.className = c; const gt = tt(g.text); if (e.textContent !== gt) e.textContent = gt; } },
  quest(q) {
    const e = $('quest'); e.hidden = !q; if (!q) return; const done = q.n >= q.want, key = [q.who, q.text, q.n, q.want, q.over].join('|'); if (e.dataset.key === key) return;
    const step = e.dataset.n !== undefined && +e.dataset.n !== q.n; e.dataset.key = key; e.dataset.n = q.n; e.className = q.over ? 'over' : done ? 'done' : '';
    e.children[0].textContent = q.over ? `${q.who}: finished` : q.who; e.children[1].textContent = (done ? '✔ ' : '') + tt(q.text); e.children[2].firstElementChild.style.width = q.n / q.want * 100 + '%'; e.children[3].textContent = q.over ? '' : `${q.n} / ${q.want}`;
    if (step) { e.classList.remove('step'); void e.offsetWidth; e.classList.add('step'); }
  },
  todo(list) {
    const e = $('todo'); e.hidden = !list.length; while (e.children.length > list.length) e.lastChild.remove();
    list.forEach((o, i) => {
      const d = e.children[i] || e.appendChild(Object.assign(document.createElement('div'), { innerHTML: '<small></small><b></b><span></span><div class="bar"><i></i></div>' })), set = (n, t) => { if (d.children[n].textContent !== t) d.children[n].textContent = t; };
      const c = o.hot ? this.steady ? 'hot' : 'hot pulse' : ''; if (d.className !== c) d.className = c; set(0, tt(o.why)); set(1, tt(o.do)); set(2, o.left); d.children[3].firstChild.style.width = Math.max(0, Math.min(100, o.n / o.m * 100)) + '%';
    });
  },
  fade(v) { $('fade').style.opacity = v ? 1 : 0; },
  // Only touches what changed, so moving the selection doesn't replay the animations.
  dialog(d) {
    const el = $('dialog'), [who, line, opts, small] = el.children, ol = opts.firstElementChild, again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
    if (!d) { el.hidden = true; opts.classList.remove('open'); ol.replaceChildren(); line.textContent = ''; return; }
    if (el.hidden) { el.hidden = false; again(el, 'in'); }
    el.classList.toggle('boom', d.who === 'The Gigashrimp'); who.textContent = d.who; line.style.color = who.style.color = VOICE[d.who] || ''; line.style.fontStyle = d.who ? '' : 'italic'; const said = tt(d.text); if (line.textContent !== said) { line.textContent = said; again(line, 'new'); }
    const hint = tt(d.hint || ''); if (small.textContent !== hint) { small.textContent = hint; again(small, 'new'); }
    const list = d.options || [];
    if (list.length) {
      if (ol.children.length !== list.length || list.some((o, i) => ol.children[i].textContent !== o)) {
        ol.replaceChildren(...list.map((o, i) => { const li = document.createElement('li'); li.textContent = o; li.style.setProperty('--i', i); return li; })); void ol.offsetWidth;
      }
      [...ol.children].forEach((li, i) => li.classList.toggle('sel', i === d.sel));
    }
    opts.classList.toggle('open', !!list.length);
  },
  menu(html, handlers = {}) {
    const m = $('menu'); if (html === null) { m.className = ''; m.innerHTML = ''; return; }
    m.className = 'on'; m.innerHTML = `<div class="card">${ui.touch ? touchHTML(html) : html}</div>`;
    m.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => handlers[b.dataset.do]?.(b.dataset.arg, b)));
  },
  hud(sim, world, t) {
    const s = sim.s, w = (id, v) => $(id).style.width = Math.max(0, Math.min(100, v)) + '%';
    for (const [id, k] of [['count', 'count'], ['r-social', 'social'], ['seen', 'social'], ['r-bladder', 'bladder'], ['r-ineb', 'ineb'], ['tier', 'ineb'], ['r-cirr', 'cirr'], ['r-staff', 'staff'], ['next', 'cirr']]) $(id).hidden = !s.shown[k];
    $('shrimp').textContent = fmt(s.shrimp); $('count').classList.toggle('vibing', sim.onEdge && !s.run); $('vibe').textContent = `${sim.vibeX}x VIBING`;
    w('social', s.social); const pend = Math.min(s.social, s.pending); $('pending').style.left = s.social - pend + '%'; w('pending', pend);
    const goal = UPGRADES.map(u => u.rep || 0).filter(r => r > s.rep).sort((a, b) => a - b)[0]; w('staff', goal ? s.rep / goal * 100 : 100);
    w('bladder', s.bladder / sim.bladderMax * 100);
    $('seen').textContent = world.watch.count ? `👁 ${world.watch.count} watching${world.watch.hr ? ' (HR)' : ''}` : 'Nobody is watching';
    w('ineb', s.ineb); w('nausea', s.nausea);
    const e = $('edge'), start = Math.max(TUNE.edgeMinimum, sim.edgeStart), sharp = sim.has('limits2');
    e.hidden = !s.shown.edge || sim.limit <= TUNE.edgeMinimum; e.style.left = start + '%'; e.style.width = Math.max(0, sim.limit - start) + '%';
    e.style.opacity = sharp ? 1 : 0.6; e.style.outline = sharp ? '2px solid #fff' : '';
    const g = $('ghost'); g.hidden = !(sim.has('limits3') && s.incoming.length); g.style.left = Math.min(99, s.ineb + sim.incomingPoints) + '%';
    const way = s.incoming.length; $('tier').textContent = `${TIER[sim.tier]}${sim.onEdge ? ` — VIBING (every shrimp counts ${sim.vibeX}x)` : ''}${way ? ` · ${way} sip${way > 1 ? 's' : ''} still kicking in` : ''}`;
    const cost = sim.cost, left = sim.drinking; w('cirr', sim.levelProgress * 100);
    $('next').textContent = `Level ${sim.cirLevel} · ${Math.floor(sim.levelProgress * 100)}% to level ${sim.cirLevel + 1}${sim.tier ? ` ▲ ${sim.liverRate < 9.95 ? sim.liverRate.toFixed(1) : Math.round(sim.liverRate)}x` : ' (only rises while you\'re drunk)'}` + (!left.length ? '' : sim.progress >= cost ? '\nUpgrade ready: press Tab' : `\n${Math.floor(sim.progress)} / ${cost} to the next upgrade`);
    $('sauces').hidden = !sim.has('m_sauce'); $('cross').classList.toggle('on', !!sim.aiming);
    for (const k in SAUCE_NAMES) { const r = $('sauce-' + k); r.classList.toggle('on', s.active === k); const i = r.querySelector('i'); i.style.width = s.sauce[k] + '%'; i.style.background = { cocktail: '#d2452f', lemon: '#f2d64b', horseradish: '#e9e2c8' }[k]; i.style.opacity = 1 - s.tired[k] * 0.7; }
    $('carry').textContent = tt([
      s.drink ? `${DRINKS[s.drink.kind].name}: ${s.drink.sips} sip${s.drink.sips > 1 ? 's' : ''} left ${s.drink.lit > 0 ? '(on fire)' : '(right click)'}` : '', world.tossing ? 'Q: throw the shrimp away' : '',
      s.shown.stomach ? `Stomach: ${'●'.repeat(Math.floor(s.bank / 2))}${'○'.repeat(5 - Math.floor(s.bank / 2))}` : '',
      s.mop !== null ? 'Mop: in hand (Q to put it back)' : '', s.tongs !== null ? 'Tongs: in hand' : '', s.bags > 0 ? `Garbage bags: ${s.bags}` : '', !s.shown.plate ? '' : s.stack.length ? `Dirty plates: ${sim.plates} / ${sim.stackMax}${s.plate.length ? ` · Food: ${s.plate.length}` : ''}` : s.havePlate ? `Plate: ${s.plate.length} / ${TUNE.plateMax}${s.dirty && !s.plate.length && !sim.free('plate') ? sim.onPlate ? ' (garbage)' : ' (used)' : ''}${sim.emptyPlate ? ' · Q: drop it' : ''}` : 'Plate: none',
      s.cup && !sim.has('m_sauce') ? `${SAUCE_NAMES[s.cup.kind]}: ${s.cup.dips > 0 ? Math.ceil(s.cup.dips) + '%' : 'empty'}` : '', sim.stuffed ? 'Pockets full' : '', s.shown.mess || s.deal ? `Mess: ${s.carry} / ${sim.capacity}${s.deal ? ` · Banked: ${s.banked}` : ''}` : '',
    ].filter(Boolean).join('\n'));
    const run = $('run'); run.hidden = !s.run; const rc = !s.run || this.steady ? '' : s.run.t / s.run.max < 0.35 ? 'urgent last' : 'urgent'; if (run.className !== rc) run.className = rc;
    const uk = $('upkey'); uk.hidden = !world.upgrade; if (world.upgrade) { const c = s.techSeen ? '' : 'first', t = tt(s.techSeen ? 'Upgrade ready' : 'You have an upgrade. Press Tab to choose it'); if (uk.className !== c) uk.className = c; if (uk.lastChild.textContent !== t) uk.lastChild.textContent = t; }
    if (s.run) { const c = s.run.causes, why = c.includes('spoiled') ? 'BAD SHRIMP!\n' : c.includes('drink') ? s.run.empty && s.run.queasy ? 'DRINKING ON AN EMPTY STOMACH!\n' : s.run.queasy ? 'DRINKING ON A QUEASY STOMACH!\n' : 'TOO MUCH TO DRINK!\n' : ''; run.children[0].textContent = why + (c.length > 1 ? 'BOTH. IT\'S BOTH.' : c[0] === 'pee' ? 'YOU NEED TO GO' : 'YOU\'RE GOING TO BE SICK'); run.querySelector('i').style.width = s.run.t / s.run.max * 100 + '%'; { const pee = s.run.causes.every(c => c === 'pee'), t = `Get to ${({ hall: 'the bathrooms at the back', roof: 'the edge of the roof', dock: 'the staff bathroom, back in the kitchen' })[s.room || 'hall'] || 'the bathroom in the far right corner'} before ${pee ? 'it\'s too late' : 'you throw up in front of everyone'}!`; if (run.children[3].textContent !== t) run.children[3].textContent = t; } run.children[2].textContent = `${s.run.t.toFixed(1)} s`; }
    $('vignette').style.opacity = s.run ? 0.5 + 0.4 * Math.sin(t * 9) : sim.onEdge ? 0.16 + 0.12 * Math.sin(t * 6.2) : 0;
    // The display lies; the numbers underneath never do.
    const sway = this.steady || sim.has('limits1') ? 0 : Math.max(0, s.ineb - 12) / 88, blur = this.steady || sim.has('limits2') ? 0 : Math.max(0, s.ineb - 40) / 60;
    for (const [i, id] of ['left', 'right', 'sauces'].entries()) {
      const q = t * 1.3 + i * 2; $(id).style.transform = sway ? `translate(${Math.sin(q) * 16 * sway}px,${Math.cos(q * 0.8) * 12 * sway}px) rotate(${Math.sin(q * 0.6) * 3.5 * sway}deg)` : '';
      $(id).style.filter = blur ? `blur(${(blur * (1.5 + Math.sin(q * 0.9))).toFixed(2)}px)` : '';
    }
    const silly = sim.tier === 3 && !sim.has('limits1');
    document.querySelectorAll('[data-label]').forEach(r => { const l = silly ? politeLabel[r.dataset.label] : r.dataset.label; const el = r.firstElementChild; if (el.textContent !== l) el.textContent = l; });
  },
  fmt,
};
