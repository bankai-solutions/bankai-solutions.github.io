'use strict';
/* Tow Parade: пуска живата сцена зад страницата (tow-world.js, прави се от 04_SOURCE_CODE/site/build.mjs) и ѝ казва коя спирка се чете. Превъртането дава газ. Не се играе.
   Без 3D, при намалено движение или пестене на данни: снимки от същата сцена. Скрит прозорец или краят на страницата спират рисуването. */
(() => {
const src = document.currentScript.src, H = document.documentElement, T = document.querySelector('.tw'), S = [...document.querySelectorAll('.ws')], pill = T.querySelector('.tl0'), words = JSON.parse(T.dataset.tail), rule = new Intl.PluralRules(H.lang);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData), tall = matchMedia('(max-aspect-ratio:4/5)');
let place = 'hero', W = null, shown = 'hero', near = true; const end = document.querySelector('.we');
const still = p => { if (p == shown) return; shown = p; const f = document.createElement('div'), i = new Image(); f.className = 'still'; f.append(i); i.alt = ''; i.onload = () => { if (shown != p) return; T.querySelector('.live').before(f); f.offsetWidth; f.classList.add('on'); setTimeout(() => { let o = f.previousElementSibling; while (o) { const q = o.previousElementSibling; o.remove(); o = q } }, 900) }; i.src = T.dataset.im + 'w-' + p + (tall.matches ? '-tall' : '') + '.webp' };
const pick = () => { const y = innerHeight * .5; let c = S[0]; for (const s of S) if (s.getBoundingClientRect().top <= y) c = s; if (c.dataset.p != place) { place = c.dataset.p; S.forEach(s => s.classList.toggle('on', s == c)); T.dataset.p = place; W ? W.go(place) : still(place) } };
let last = scrollY; addEventListener('scroll', () => { pick(); if (W) W.gas(Math.abs(scrollY - last) / innerHeight * 9); last = scrollY }, { passive: true }); addEventListener('resize', pick); pick();
const run = () => W && W.run(near && !document.hidden); document.addEventListener('visibilitychange', run); const cover = () => { const n = end.getBoundingClientRect().top > 0; if (n != near) { near = n; T.style.visibility = n ? '' : 'hidden'; run() } }; addEventListener('scroll', cover, { passive: true }); addEventListener('resize', cover); cover();
if (calm || !window.WebGL2RenderingContext) return;
addEventListener('pointermove', e => { if (W && e.pointerType == 'mouse') W.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1) }, { passive: true });
const go = () => import(src.replace('tow.js', 'tow-world.js')).then(m => {
  const box = T.querySelector('.live'); W = m.start({ parent: box, place, rtl: H.dir == 'rtl', onTail: n => { pill.textContent = (words[rule.select(n)] || words.other).replace('{count}', n); pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop') } });
  const c = box.firstElementChild; c.addEventListener('webglcontextlost', () => { T.classList.remove('ok'); still(place) }); c.addEventListener('webglcontextrestored', () => T.classList.add('ok')); run(); W.go(place); setTimeout(() => T.classList.add('ok'), 120);
}).catch(() => { W = null; T.classList.remove('ok'); still(place) });
const soon = () => (window.requestIdleCallback || setTimeout)(go, { timeout: 1200 }); document.readyState == 'complete' ? soon() : addEventListener('load', soon);
})();
