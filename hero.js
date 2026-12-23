/* Горната част: стена от очи. Денем всички гледат към показалеца, нощем спят и се будят, когато минеш покрай тях. При превъртане влизаш в едно от тях. */
'use strict';
(() => {
const H = document.documentElement, pin = document.querySelector('.pin'), cv = pin.querySelector('canvas'), c = cv.getContext('2d'), hero = pin.parentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { PI, sin, cos, hypot, min, max, abs, sqrt, random, round } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), col = (a, b, k) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => round(mix(v, b[i], k))).join()})` };
const RED = '#E3263D', INK = '#242229', CREAM = '#FAF6F0', NAVY = '#0B0C22', night = () => H.dataset.mode == 'night';
let W = 1, G = 1, k = 0, V, P = { x: 0, y: 0, on: false, down: false }, born = 0;
/* формата на окото от знака: две дъги; b е колко е отворено */
const lens = (x, y, a, b) => { b = max(.6, b); const R = (a * a + b * b) / (2 * b), q = Math.asin(min(1, a / R)); c.beginPath(); c.arc(x, y + R - b, R, -PI / 2 - q, -PI / 2 + q); c.arc(x, y - R + b, R, PI / 2 - q, PI / 2 + q); c.closePath() };
const dia = (x, y, r, q = .12) => { c.beginPath(); c.moveTo(x + r * q, y - r + r * q); c.arcTo(x + r, y, x, y + r, r * q * 1.4); c.arcTo(x, y + r, x - r, y, r * q * 1.4); c.arcTo(x - r, y, x, y - r, r * q * 1.4); c.arcTo(x, y - r, x + r, y, r * q * 1.4); c.closePath() };
const ball = (x, y, r) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#f3ece4'); g.addColorStop(1, '#cfc4bb'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() };
const gaze = (x, y, far) => { const dx = P.x - x, dy = P.y - y, d = hypot(dx, dy) || 1, m = min(1, d / far); return P.on ? [dx / d * m, dy / d * m] : [sin(now * .7) * .5, cos(now * .9) * .3] };
let now = 0, bt = 3; const lid = dt => { bt -= dt; if (bt < -.32) bt = 3 + random() * 3; return calm ? 1 : bt < 0 ? abs(1 + bt / .16) : 1 };

const wall = () => { let L = [], s, F, wave = null; const C = [RED, RED, '#c91f36', '#ff5a6e', '#a81229', RED, '#ffc531', '#ff8a4c', '#5b2bd0', '#7d86ff'];
  return { size() { L = []; const R = H.dir == 'rtl', o = pin.getBoundingClientRect(), box = [...pin.querySelectorAll('h1 span,.lead')].map(e => { const b = e.getBoundingClientRect(); return [b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top] }), top = pin.querySelector('.say').offsetTop, free = (x, y, r) => box.every(([a, b, p, q]) => x + r < a || x - r > p || y + r < b || y - r > q); const m = W < 861; s = m ? W / 6.2 : clamp(W / 17, 58, 110); for (let j = -1; j < G / s + 1; j++) for (let i = -1; i < W / (2 * s) + 1; i++) { const x = i * 2 * s + (j & 1 ? s : 0), y = j * s, u = R ? 1 - x / W : x / W, v = y / G, f = clamp(m ? (top - s * .2 - y) / (G * .32) : u * 1.9 - v * 1.5 + .02, 0, 1); if (f > .2 && free(x, y, s * f + 10)) L.push({ x, y, f, o: 0, t: 0, h: abs(sin(i * 91.7 + j * 47.3) * 43758) % 1, b: random() * 6 }) }
      F = L.reduce((q, e) => hypot(e.x - W * (m ? .5 : R ? .26 : .74), e.y - G * (m ? .28 : .4)) < hypot(q.x - W * (m ? .5 : R ? .26 : .74), q.y - G * (m ? .28 : .4)) ? e : q); F.h = 0; F.f = 1 }, mode() { }, focus: () => ({ x: F.x + F.px, y: F.y + F.py, r: s * .2 }),
    step(dt) { const n = night(), X = P.on ? P.x : W * (.62 + .3 * sin(now * .5)), Y = P.on ? P.y : G * (.4 + .3 * cos(now * .37)); if (wave) { wave.r += dt * max(W, G) * 1.1; if (wave.r > 2 * max(W, G)) wave = null }
      for (const e of L) { const d = hypot(e.x - X, e.y - Y); let q = n ? 1 - ss(s * 2, s * 5.5, d) : 1; if (e == F) q = 1; e.b -= dt; if (e.b < 0) e.b = 3 + random() * 6; if (e.b < .16 && e != F) q = 0; e.o = calm ? q : mix(e.o, q, .16); const m = min(1, d / (s * 4)); e.px = (X - e.x) / (d || 1) * m * s * e.f * .2; e.py = (Y - e.y) / (d || 1) * m * s * e.f * .09; if (wave && !e.w && hypot(e.x - wave.x, e.y - wave.y) < wave.r) { e.w = wave; e.t = 1 } if (e.w && !wave) e.w = null; e.t = max(0, e.t - dt * 1.7) } },
    up(moved) { if (moved) return; wave = { x: P.x, y: P.y, r: 0 }; for (const e of L) e.w = null; flip() },
    draw() { const n = night(); for (const e of L) { const r = s * e.f * .955, q = e.t ? abs(cos(e.t * PI)) : 1; c.save(); c.translate(e.x, e.y); c.scale(max(.02, q), 1); dia(0, 0, r); c.fillStyle = C[(e.h * 10 | 0)]; c.fill(); if (r > 13) { lens(0, 0, r * .62, r * .33 * e.o + r * .02); c.fillStyle = INK; c.fill(); if (e.o > .25) { c.save(); c.clip(); if (r > 34) ball(e.px, e.py, r * .21); else { c.fillStyle = '#fff'; c.beginPath(); c.arc(e.px, e.py, r * .21, 0, 7); c.fill() } c.restore() } } c.restore() } } } };

const flip = () => window.flip();
const fit = () => { const d = min(2, devicePixelRatio || 1); W = pin.clientWidth; G = pin.clientHeight; cv.width = W * d; cv.height = G * d; cv._d = d; V && V.size() };
const start = () => { V = wall(); V.l = 1; fit(); V.mode(night(), true); last = 0; };
new MutationObserver(() => V && V.mode(night())).observe(H, { attributes: true, attributeFilter: ['data-mode'] });
const at = e => { const b = pin.getBoundingClientRect(); P.x = e.clientX - b.x; P.y = e.clientY - b.y; P.on = true };
addEventListener('pointermove', at, { passive: true }); document.addEventListener('pointerleave', () => P.on = false);
cv.addEventListener('pointerdown', e => { if (e.pointerType == 'mouse') e.preventDefault(); at(e); P.down = true; P.sx = P.lx = P.x; P.sy = P.y; cv.setPointerCapture(e.pointerId); V.down && V.down() });
const end = ok => { if (!P.down) return; P.down = false; const m = hypot(P.x - P.sx, P.y - P.sy) > 8; V.up(ok ? m : true) }; cv.addEventListener('pointerup', e => { at(e); end(true) }); cv.addEventListener('pointercancel', () => end(false));
let last = 0; const frame = t => { requestAnimationFrame(frame); if (document.hidden || scrollY > hero.offsetHeight + 50) return; const dt = clamp((t - (last || t - 16)) / 1000, .001, .033); last = t; now += dt; k = calm ? 0 : clamp(scrollY / (hero.offsetHeight - innerHeight), 0, 1); pin.style.setProperty('--say', clamp(1 - k * 3, 0, 1)); V.l = lid(dt); V.step(dt);
  c.setTransform(cv._d, 0, 0, cv._d, 0, 0); c.clearRect(0, 0, W, G); const f = V.focus(), D = hypot(W, G), z = 1 + Math.pow(k, 2.3) * D * .8 / f.r; c.save(); if (k > 0) { V.l = 1; c.translate(f.x, f.y); c.scale(z, z); c.translate(-f.x, -f.y) } V.draw(); c.restore(); const q = clamp((k - .34) / .56, 0, 1); if (q) { c.fillStyle = NAVY; c.beginPath(); c.arc(f.x, f.y, Math.pow(q, 2.2) * D, 0, 7); c.fill() } };
addEventListener('resize', fit);
document.fonts.load('700 100px MA', 'Аa').finally(() => { start(); requestAnimationFrame(frame) });
})();
