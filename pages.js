'use strict';
/* Страниците на проектите: общото (език, появяване, видео, песни) и трите свята. При намалено движение нищо не тръгва само. */
(() => {
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, H = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)); H.classList.add('js');
const io = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .08 }); $$('.up').forEach(e => io.observe(e));
const lg = $$('.lang'); addEventListener('click', e => { lg.forEach(d => { if (d.open && !d.contains(e.target)) d.open = false }); const a = e.target.closest('.lm a'); if (a) try { localStorage.lang = a.dataset.l } catch (x) {} }); addEventListener('keydown', e => { if (e.key == 'Escape') lg.forEach(d => { if (d.open) { d.open = false; if (d.closest('dialog')) e.preventDefault(); d.firstElementChild.focus() } }) });
/* менюто: същият диалог като в началото; Esc, кръстчето и избраната връзка го затварят */
const menu = $('.menu'); if (menu) { $('.top .mbtn').onclick = () => { menu.showModal(); H.style.overflow = 'hidden' }; $('.x', menu).onclick = () => menu.close(); menu.addEventListener('close', () => H.style.overflow = ''); menu.addEventListener('click', e => { if (e.target.closest('a')) menu.close() }); addEventListener('pageshow', e => { if (e.persisted && menu.open) menu.close() }) }
const root = () => { H.classList.toggle('away', scrollY > innerHeight * .4); const s = $('.seam'); if (s) s.style.setProperty('--s', clamp(scrollY / Math.max(1, H.scrollHeight - innerHeight), 0, 1)) }; addEventListener('scroll', root, { passive: true }); root();

/* звук: в един момент свири само едно нещо. Песните на световете и звукът на видеото се спират взаимно */
const off = [], hush = me => off.forEach(f => f != me && f());
$$('.film').forEach(f => { const v = $('video', f), b = $('.snd', f); let on = false, au;
  const set = k => { on = k; b.setAttribute('aria-pressed', k); if (b.dataset.au) { if (k) { au = au || Object.assign(new Audio(b.dataset.au), { loop: true, volume: .8 }); au.play().catch(() => {}) } else if (au) au.pause() } else v.muted = !k }, stop = () => on && set(false);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!calm || on) v.play().catch(() => {}); if (on && au) au.play().catch(() => {}) } else { v.pause(); if (au) au.pause() } }, { threshold: .3 }).observe(f);
  if (b) { off.push(stop); b.onclick = () => { const k = !on; hush(stop); if (k) { if (!b.dataset.au) v.currentTime = 0; set(true); v.play().catch(() => {}) } else set(false) } } });
let tune = null; const songs = {};
$$('.song').forEach(b => { const stop = () => { if (b.getAttribute('aria-pressed') == 'true') { b.setAttribute('aria-pressed', false); songs[b.dataset.au].pause(); tune = null } }; off.push(stop);
  b.onclick = () => { if (b.getAttribute('aria-pressed') == 'true') return stop(); hush(stop); const a = songs[b.dataset.au] = songs[b.dataset.au] || Object.assign(new Audio(b.dataset.au), { loop: true, volume: .8 }); a.currentTime = 0; b.setAttribute('aria-pressed', true); tune = a; a.play().catch(stop) };
  const w = b.closest('.nh,.wrl'); new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop() }).observe(w) });
document.addEventListener('visibilitychange', () => document.hidden && hush());

/* ---------- Needle Beat ---------- */
const nh = $('.nh'); if (nh) {
  $$('.boss').forEach(b => { let t; b.onclick = () => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); clearTimeout(t); t = setTimeout(() => b.classList.remove('hit'), 620) } });
  /* дълбочината: слоевете следят показалеца, а на телефон превъртането */
  if (!calm) { const S = $$('.nh,.wrl,.fin').map(e => ({ e, v: false })), eye = new IntersectionObserver(L => L.forEach(x => S.find(s => s.e == x.target).v = x.isIntersecting)); S.forEach(s => eye.observe(s.e)); let mx = 0, x = 0;
    addEventListener('pointermove', e => { if (e.pointerType == 'mouse') mx = e.clientX / innerWidth * 2 - 1 }, { passive: true });
    const mv = () => { x += (mx - x) * .06; S.forEach(s => { if (!s.v) return; const y = s.e.getBoundingClientRect().top / innerHeight; s.e.style.setProperty('--px', (x + clamp((s.e.offsetTop - scrollY) / innerHeight, -1, 1) * .5).toFixed(3)); s.e.style.setProperty('--py', clamp(y, -1, 1).toFixed(3)) }); requestAnimationFrame(mv) }; mv() }

  /* играта в лентата: иглата е на място, платът върви; един бод на всеки удар (108 в минута, първият свят) */
  const P = $('.play'), C = $('canvas', P), c = C.getContext('2d'), T = 60 / 108, bodi = new Image(); bodi.src = C.dataset.bodi; let W, HH, U, R, N, t = 0, last = 0, seen = true, auto = true, idle = 0, run = 0, best = 0, shake = 0, ang = .78, drift = 0, pops = [], bits = [], K = 0, beats = [];
  const size = () => { const b = P.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = b.width; HH = b.height; C.width = W * d; C.height = HH * d; c.setTransform(d, 0, 0, d, 0, 0); U = HH * .165; R = HH * .046; N = W * (W < 700 ? .3 : .34) };
  /* beats[i] = {l: ред -2…2, d: посока след него, turn, knot}; планът се дописва напред */
  const plan = i => { while (beats.length <= i) { const b = beats[beats.length - 1]; if (!b) { beats.push({ l: 1, d: -1, turn: true }); continue } const l = b.l + b.d, turn = Math.abs(l) == 2 || Math.random() < .52, n = { l, d: turn ? -b.d : b.d, turn }; if (Math.random() < .3 && beats.length > 6) n.knot = l + (l > 0 ? -1 : 1) * (2 + (Math.random() < .5 ? 1 : 0)); beats.push(n) } };
  const redo = i => { beats.length = i + 1; plan(i + 30) };
  const lost = () => { run = 0 }, pop = (s, x, y) => pops.push({ s, x, y, a: 1 }), burst = (y, n, col) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 40 + Math.random() * 150; bits.push({ x: N, y, vx: Math.cos(a) * v - U / T * .5, vy: Math.sin(a) * v, a: 1, col }) } };
  const Y = l => HH / 2 + l * U, at = q => { const i = Math.floor(q), f = q - i, b = beats[i]; return Y(b.l + b.d * f) };
  const tap = () => { if (calm) return; auto = false; idle = 0; const q = t / T, i = Math.round(q), b = beats[i], e = Math.abs(q - i) * T; plan(i + 30); const y0 = at(q);
    if (b.done) return; b.done = true;
    if (b.turn) { b.hit = true; run++; best = Math.max(best, run); if (e < .1) { pop(C.dataset.perfect, N, Y(b.l) - U * .55); burst(Y(b.l), 16, '#FFE25C') } else burst(Y(b.l), 7, '#fff') } else { b.d = -b.d; b.turn = true; b.free = true; lost(); redo(i) } drift = y0 - at(t / T) + drift };
  const step = d => { const a = Math.floor(t / T); if (tune && !tune.paused && tune.src.includes('world1')) { let e = ((tune.currentTime - t) % T + T * 1.5) % T - T / 2; d += clamp(e * .15, -.004, .004) } t += d; const q = t / T, i = Math.floor(q); plan(i + 30); idle += d; if (idle > 7 && !auto) { auto = true; run = 0 }
    if (i > a) { const b = beats[i]; if (auto && b.turn && !b.done) { b.done = b.hit = true; run++; burst(Y(b.l), 5, '#FFE25C') } b.got = true; if (b.knot === b.l) { lost(); shake = 1 } }
    /* пропуснат завой: иглата продължава направо, освен на ръба, където подгъвът я връща */
    if (!auto) { const b = beats[i]; if (b.turn && !b.done && q - i > .32) { b.done = true; lost(); if (Math.abs(b.l) < 2) { const y = at(q); b.d = -b.d; b.turn = false; redo(i); drift += y - at(q) } else shake = .6 } }
    drift *= Math.exp(-d * 14); shake *= Math.exp(-d * 7); pops = pops.filter(p => (p.a -= d * 1.3) > 0); bits = bits.filter(p => { p.x += p.vx * d; p.y += p.vy * d; p.vy += 260 * d; return (p.a -= d * 1.9) > 0 }) };
  const star = (x, y, r) => { c.beginPath(); for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10, z = k % 2 ? r * .66 : r * 1.25; c.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z) } c.closePath() };
  const draw = () => { const q = t / T, i = Math.floor(q), v = U, X = k => N + (k - q) * v, gold = run >= 8; c.save(); if (shake > .02) c.translate(Math.sin(t * 90) * shake * 7, 0);
    const g = c.createLinearGradient(0, 0, W, HH); g.addColorStop(0, '#4038a8'); g.addColorStop(1, '#2b2788'); c.fillStyle = g; c.fillRect(-9, 0, W + 18, HH);
    const ny = at(q) + drift; c.save(); c.translate(N, ny); c.rotate(t * .06); c.fillStyle = gold ? 'rgba(255,214,92,.13)' : 'rgba(255,255,255,.055)'; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, W * 1.2, k * Math.PI / 6, k * Math.PI / 6 + .26); c.fill() } c.restore();
    c.fillStyle = 'rgba(255,255,255,.2)'; const o = -((q * v) % (v * 2)); for (let x = o; x < W + v * 2; x += v * 2) for (let l = -2; l <= 2; l++) { c.beginPath(); c.arc(x + (l & 1 ? v : 0), Y(l), 1.8, 0, 7); c.fill() }
    const end = i + Math.ceil((W - N) / v) + 1; plan(end + 1);
    c.setLineDash([11, 10]); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(N, ny); for (let k = i + 1; k <= end; k++) c.lineTo(X(k), Y(beats[k].l)); c.stroke(); c.setLineDash([]);
    /* конецът: тъмен ръб, червено (или злато при дълга поредица) и светъл гребен */
    const th = () => { c.beginPath(); let k = Math.max(0, i - Math.ceil(N / v) - 1); c.moveTo(X(k), Y(beats[k].l)); for (; k <= i; k++) c.lineTo(X(k), Y(beats[k].l)); c.lineTo(N, ny); c.stroke() }; c.lineJoin = c.lineCap = 'round'; [['#1E1B3A', R * .95], [gold ? '#FFB01F' : '#D7263D', R * .62], [gold ? '#FFF27A' : '#ff8794', R * .16]].forEach(([s, w]) => { c.strokeStyle = s; c.lineWidth = w; th() });
    for (let k = Math.max(0, i - Math.ceil(N / v)); k <= end; k++) { const b = beats[k], x = X(k), y = Y(b.l), nx = k - q;
      if (b.knot != null) { const ky = Y(clamp(b.knot, -2, 2)); star(x, ky, R * .8); c.fillStyle = '#ff5f9e'; c.strokeStyle = '#1E1B3A'; c.lineWidth = 3; c.fill(); c.stroke(); c.fillStyle = '#1E1B3A'; c.beginPath(); c.arc(x - R * .26, ky - R * .08, R * .13, 0, 7); c.arc(x + R * .26, ky - R * .08, R * .13, 0, 7); c.fill(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - R * .5, ky - R * .42); c.lineTo(x - R * .1, ky - R * .24); c.moveTo(x + R * .5, ky - R * .42); c.lineTo(x + R * .1, ky - R * .24); c.moveTo(x - R * .22, ky + R * .34); c.lineTo(x + R * .22, ky + R * .34); c.stroke() }
      if (nx <= 0) continue; if (b.turn) { const z = clamp(nx / 3, 0, 1); if (nx < 3) { c.strokeStyle = `rgba(255,255,255,${1 - z * .8})`; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, R * (1.25 + z * 2.2), 0, 7); c.stroke() } c.strokeStyle = '#FFD257'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R * 1.15, 0, 7); c.stroke() }
      const h = c.createRadialGradient(x - R * .2, y - R * .25, 0, x, y, R * .66); h.addColorStop(0, '#FFF7B8'); h.addColorStop(.5, '#FFC93C'); h.addColorStop(1, '#D98A12'); c.shadowColor = '#FFC93C'; c.shadowBlur = 16; c.fillStyle = h; c.beginPath(); c.arc(x, y, R * .62, 0, 7); c.fill(); c.shadowBlur = 0 }
    bits.forEach(p => { c.globalAlpha = p.a; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 3.5, 0, 7); c.fill() }); c.globalAlpha = 1;
    const aim = beats[i].d * Math.PI / 4; ang += (aim - ang) * .38; const bw = R * 5.4; if (bodi.complete && bodi.naturalWidth) { c.save(); c.translate(N, ny); c.rotate(ang); c.drawImage(bodi, -bw * .9, -bw * .253, bw, bw * .507); c.restore() }
    c.textAlign = 'center'; const F = getComputedStyle(document.body).getPropertyValue('--big'); pops.forEach(p => { c.globalAlpha = Math.min(1, p.a * 2); c.font = `900 ${Math.round(R * 1.5)}px ${F}`; c.lineWidth = 7; c.strokeStyle = '#1E1B3A'; c.fillStyle = '#FFE25C'; const y = Math.max(R * 2.4, p.y) - (1 - p.a) * 26; c.strokeText(p.s, p.x, y); c.fillText(p.s, p.x, y) }); c.globalAlpha = 1;
    if (run > 2) { c.font = `900 ${Math.round(R * 2)}px Lilita,sans-serif`; c.textAlign = 'start'; c.direction = 'ltr'; c.lineWidth = 8; c.strokeStyle = '#1E1B3A'; c.fillStyle = gold ? '#FFE25C' : '#fff'; c.textAlign = 'left'; c.strokeText('x' + run, 26, R * 3.1); c.fillText('x' + run, 26, R * 3.1) } c.restore() };
  size(); plan(40); t = T * 6.4; for (let k = 0; k < 7; k++) beats[k].done = beats[k].hit = true; run = 9; draw(); bodi.onload = draw; new ResizeObserver(() => { size(); draw() }).observe(P);
  if (!calm) { run = 0; new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(P); const go = n => { const d = Math.min(.05, (n - last) / 1000 || 0); last = n; if (seen) { step(d); draw() } requestAnimationFrame(go) }; requestAnimationFrame(go) }
  P.addEventListener('pointerdown', tap); P.addEventListener('keydown', e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) tap() } });
  addEventListener('keydown', e => { if (e.key == ' ' && !calm && seen && document.activeElement == document.body && P.getBoundingClientRect().bottom > innerHeight * .4) { e.preventDefault(); if (!e.repeat) tap() } });
}

/* ---------- Khronos: задържаш кръга, сейфът се отваря; пускаш и пак се заключва ---------- */
const kv = $('.kv'); if (kv) {
  const b = $('.hold button'), p = $('.hold p'), say = p.textContent; let h = 0, on = false, raf, last;
  const loop = n => { const d = Math.min(.05, (n - (last || n)) / 1000); last = n; h = clamp(h + (on ? d / 1.1 : -d * 2.4), 0, 1); kv.style.setProperty('--h', calm ? +(h > .5) : h.toFixed(3)); const o = h >= 1 || (on && kv.classList.contains('open')); if (o != kv.classList.contains('open')) { kv.classList.toggle('open', o); p.textContent = o ? p.dataset.done : say } if (on ? h < 1 : h > 0) raf = requestAnimationFrame(loop); else raf = 0 };
  const go = k => { on = k; if (!raf) { last = 0; raf = requestAnimationFrame(loop) } };
  b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); go(true) }); ['pointerup', 'pointercancel', 'blur'].forEach(x => b.addEventListener(x, () => go(false))); b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('keydown', e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); go(true) } }); b.addEventListener('keyup', () => go(false));
  const D = $$('.dw'), K = $$('.kp'), pick = i => { D.forEach((d, k) => { d.classList.toggle('on', k == i); d.setAttribute('aria-selected', k == i); d.tabIndex = k == i ? 0 : -1 }); K.forEach((d, k) => d.classList.toggle('on', k == i)) }; pick(0);
  D.forEach((d, i) => { d.onclick = () => pick(i); d.onkeydown = e => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); const n = (i + s + D.length) % D.length; pick(n); D[n].focus() } } });
}

/* ---------- Wild Hoops: теренът, който си избрал, се разтваря ---------- */
const ct = $$('.ct'); ct.forEach(b => { const o = () => ct.forEach(x => { x.classList.toggle('on', x == b); x.setAttribute('aria-expanded', x == b) }); b.onclick = o; b.addEventListener('pointerenter', e => e.pointerType == 'mouse' && o()) });
})();
