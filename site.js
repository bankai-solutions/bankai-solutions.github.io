'use strict';
(() => {
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, H = document.documentElement, $ = (s, e = document) => e.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v)); H.classList.add('js');
const io = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .08 }); document.querySelectorAll('.up').forEach(e => io.observe(e));
/* чекмеджетата: отворено е едно; филтърът го има само при много продукти */
const drs = [...document.querySelectorAll('.dr')], opn = d => drs.forEach(x => { const o = x == d; x.classList.toggle('on', o); $('button', x).setAttribute('aria-expanded', o) });
drs.forEach(d => $('button', d).onclick = () => opn(d.classList.contains('on') ? null : d));
const fb = document.querySelectorAll('.fil button'), find = $('.fil input'), more = $('.more'), none = $('.none'); let lim = 8, kind = 'all';
const list = () => { if (!find) return; const q = find.value.trim().toLowerCase(), hit = drs.filter(l => l.dataset.k && (kind == 'all' || l.dataset.k == kind) && l.dataset.n.includes(q)); drs.forEach(l => l.hidden = l.dataset.k ? hit.indexOf(l) < 0 || hit.indexOf(l) >= lim : !!q); more.hidden = hit.length <= lim; none.hidden = !!hit.length };
fb.forEach(b => b.onclick = () => { kind = b.dataset.f; lim = 8; fb.forEach(x => x.setAttribute('aria-pressed', x == b)); list() }); if (find) { find.oninput = () => { lim = 8; list() }; more.onclick = () => { lim += 8; list() }; list(); opn(null) }
const jump = () => { const d = drs.find(x => '#' + x.id == location.hash); if (d) { d.hidden = false; opn(d) } }; addEventListener('hashchange', jump); jump();
/* менюто: истински диалог, затова Esc и клавиатурата работят сами */
const menu = $('.menu'), root = () => H.classList.toggle('away', scrollY > innerHeight * .5); $('.top .mbtn').onclick = () => { menu.showModal(); H.style.overflow = 'hidden' }; $('.menu .x').onclick = () => menu.close(); menu.addEventListener('close', () => H.style.overflow = '');
menu.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { menu.close(); if (a.hash == location.hash) jump() } }); addEventListener('scroll', root, { passive: true }); root();
/* ден и нощ: сменя се от менюто или от горната част (hero.js); окото във footer-а следи показалеца */
const sun = document.querySelectorAll('.sw'), name = () => sun.forEach(b => b.setAttribute('aria-checked', H.dataset.mode == 'night')); window.flip = () => { H.dataset.mode = H.dataset.mode == 'day' ? 'night' : 'day'; try { localStorage.mode = H.dataset.mode } catch (e) {} name() }; sun.forEach(b => b.onclick = window.flip); name();
const we = $('.word svg'); addEventListener('pointermove', e => { const b = we.getBoundingClientRect(), dx = e.clientX - b.x - b.width / 2, dy = e.clientY - b.y - b.height / 2, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 260); we.style.setProperty('--x', dx / d * m * 26 + 'px'); we.style.setProperty('--y', dy / d * m * 11 + 'px') }, { passive: true });
const gap = /^(ja|zh|ko)/.test(H.lang) ? '' : ' ';
/* превключвателят на езици: затваря се при натискане другаде и с Esc; изборът се помни */
const lg = [...document.querySelectorAll('.lang')]; addEventListener('click', e => { lg.forEach(d => { if (d.open && !d.contains(e.target)) d.open = false }); const a = e.target.closest('.lm a'); if (a) { try { localStorage.lang = a.dataset.l } catch (x) {} if (scrollY > innerHeight) { const s = [...document.querySelectorAll('section[id],footer')].filter(x => x.getBoundingClientRect().top < innerHeight / 2).pop(); if (s) a.hash = s.id } } });
addEventListener('keydown', e => { if (e.key == 'Escape') lg.forEach(d => { if (d.open) { d.open = false; if (d.closest('dialog')) e.preventDefault(); $('summary', d).focus() } }) });
/* общо за играчките: задържане с мишка, пръст или клавиш; движение само докато се вижда */
const hold = (b, on, off) => { let h = false; const s = () => { if (!h) { h = true; on() } }, x = () => { if (h) { h = false; off() } }; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); s() }); for (const n of ['pointerup', 'pointercancel', 'blur']) b.addEventListener(n, x); b.addEventListener('keydown', e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); s() } }); b.addEventListener('keyup', x); b.addEventListener('contextmenu', e => e.preventDefault()) };
const press = (b, f) => { b.addEventListener('pointerdown', f); b.addEventListener('keydown', e => { if ((e.key == ' ' || e.key == 'Enter') && !e.repeat) { e.preventDefault(); f() } }) };
const loop = (el, f) => { let on = false, l = 0; const t = n => { if (!on) return; f(Math.min(50, n - l)); l = n; requestAnimationFrame(t) }; new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; l = performance.now(); requestAnimationFrame(t) } else if (!e.isIntersecting) on = false }).observe(el) };
/* Wattberry: зареди до 80% */
{ const T = $('.fruit'), o = $('output', T), p = $('.wb .hint'); let v = 12, d = 0, s = 0, w = 0; hold(T, () => d = .034, () => d = -.012);
  loop(T, ms => { const dt = ms / 1000; v = clamp(v + d * ms, 12, 80); w += ((d > 0 ? .07 : 0) - s) * 190 * dt - w * 9 * dt; s += w * dt; T.style.setProperty('--p', v.toFixed(1)); T.style.setProperty('--sx', (1 + s).toFixed(4)); T.style.setProperty('--sy', (1 - s).toFixed(4)); o.textContent = Math.round(v) + '%'; const x = v >= 80 ? p.dataset.done : v <= 12 ? p.dataset.why : p.textContent; if (p.textContent != x) p.textContent = x }) }
/* Khronos: докато държиш, кодът се чете */
{ const T = $('.dial'), p = $('.code'), D = p.dataset.done, C = '#%&@$*+=?/<>'; let k = 0, d = 0, was = -1; hold(T, () => { d = 1; T.classList.add('open') }, () => { d = -2; T.classList.remove('open') });
  loop(T, ms => { k = clamp(k + d * ms / 1100, 0, 1); T.style.setProperty('--k', (k * 100).toFixed(1)); const n = k * D.length; if (k == was) return; was = k; p.textContent = k == 0 ? '•'.repeat(14) : [...D].map((c, j) => j < n || c == ' ' ? c : C[Math.random() * C.length | 0]).join('') }) }
/* Needle Beat: натискай, когато иглата минава през копче */
{ const T = $('.cloth'), P = $('.th', T), n = $('.nd', T), B = $('.bt', T), out = $('.cnt', T), p = $('.nb .hint'), L = P.getTotalLength(), at = [.2, .34, .48, .62, .76, .9], G = at.map(a => { const q = P.getPointAtLength(L * a), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = `<circle cx="${q.x}" cy="${q.y}" r="19"/><circle class="h" cx="${q.x - 5}" cy="${q.y}" r="3"/><circle class="h" cx="${q.x + 5}" cy="${q.y}" r="3"/>`; B.append(g); return g }); let x = 0, c = 0, hit = -1; P.style.strokeDasharray = L;
  const put = () => { const a = P.getPointAtLength(L * x), b = P.getPointAtLength(L * x + 2); n.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 57.3})`); P.style.strokeDashoffset = L * (1 - x) }; put();
  loop(T, ms => { x += ms / 5600; if (x > 1) { x = 0; hit = -1; G.forEach(g => g.classList.remove('ok')) } put() });
  press(T, () => { const j = at.findIndex(a => Math.abs(a - x) < .034); if (j >= 0 && j != hit) { hit = j; c++; G[j].classList.add('ok') } else c = 0; out.textContent = c; p.textContent = c + gap + p.dataset.n }) }
/* Wild Hoops: стреляй, когато чертата е в зеленото */
{ const T = $('.court'); if (T) { const u = $('.pow u', T), b = $('.ball', T), net = $('.net', T), p = $('.hint', T); let a = 0, x = 50, s = 0, busy = false; loop(T, ms => { if (busy) return; a += ms * .0027; x = 50 + 48 * Math.sin(a); u.style.left = x + '%' });
  // топката лети пред коша, минава над ринга и пада през него: ob = отпред, .in = между таблото и мрежата
  const fly = (K, ms, ease) => { const n = b.animate(K, { duration: calm ? 1 : ms, easing: ease, fill: 'forwards' }); return n.finished.catch(() => {}) };
  const shoot = async () => { if (busy) return; busy = true; b.classList.add('fly'); const ok = x >= 34.5 && x <= 65.5, h = $('.hf', T).getBoundingClientRect(), r = b.getBoundingClientRect(), z = .62, R = r.width / 2 * z, rim = h.top + h.height * .543 - r.top - r.height / 2, end = h.top + h.height * .97 - r.top - r.height / 2, fl = T.getBoundingClientRect().bottom - r.bottom - 40, sd = x < 50 ? -1 : 1, tx = ok ? 0 : sd * h.width * .19, at = (X, y, a, s) => ({ transform: `translate(${X}px,${y}px) rotate(${a}deg) scale(${s})` }), top = rim - R * 2.3;
    await fly([at(0, 0, 0, 1), at(tx, top, 300, z)], 560, 'cubic-bezier(.2,.7,.4,1)');
    if (ok) { b.classList.add('in'); await fly([at(0, top, 300, z), at(0, rim + R * .5, 360, z)], 260, 'cubic-bezier(.5,0,.9,.6)'); net.classList.remove('in'); void net.getBoundingClientRect(); net.classList.add('in'); s += 2; p.textContent = s + gap + p.dataset.n; await fly([at(0, rim + R * .5, 360, z), at(0, end + R, 420, z)], 300, 'linear'); b.classList.remove('in'); await fly([at(0, end + R, 420, z), at(0, 0, 540, 1)], 260, 'ease-in') }
    else { s = 0; p.textContent = s + gap + p.dataset.n; await fly([at(tx, top, 300, z), at(tx, rim - R, 340, z)], 200, 'ease-in'); await fly([at(tx, rim - R, 340, z), at(tx + sd * h.width * .16, rim - R * 3, 420, z * 1.05)], 220, 'ease-out'); await fly([at(tx + sd * h.width * .16, rim - R * 3, 420, z * 1.05), at(tx + sd * h.width * .26, fl, 560, 1)], 420, 'ease-in'); await fly([at(tx + sd * h.width * .26, fl, 560, 1), at(0, 0, 720, 1)], 420, 'ease-in-out') }
    b.getAnimations().forEach(n => n instanceof CSSAnimation || n.cancel()); b.classList.remove('fly'); busy = false };
  // натиска се топката, но важи и цялото игрище: топката подскача и лесно се изпуска
  press(b, e => { if (e) e.stopPropagation(); shoot() }); T.addEventListener('pointerdown', e => { if (e.pointerType == 'mouse' && !e.button) shoot() }); T.addEventListener('click', e => { if (e.pointerType != 'mouse' && !e.target.closest('.ball')) shoot() }) } }
})();

// видеата: без звук, докато се виждат; копчето пуска звука (на видеото или отделен запис) и пак го спира
{ const F = [...document.querySelectorAll('.film')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, off = [];
  F.forEach(f => {
    const v = f.querySelector('video'), b = f.querySelector('.snd'); let on = false, au;
    const set = k => { on = k; b.setAttribute('aria-pressed', k); if (b.dataset.au) { if (k) { au = au || Object.assign(new Audio(b.dataset.au), { loop: true, volume: .8 }); au.play().catch(() => {}) } else if (au) au.pause() } else v.muted = !k };
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!calm || on) v.play().catch(() => {}); if (on && au) au.play().catch(() => {}) } else { v.pause(); if (au) au.pause() } }, { threshold: .3 }).observe(f);
    if (b) { off.push(() => on && set(false)); b.onclick = () => { const k = !on; off.forEach(x => x()); if (k) { if (!b.dataset.au) v.currentTime = 0; set(true); v.play().catch(() => {}) } } }
  }) }
