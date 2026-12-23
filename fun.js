/* Малките изненади по страницата. Всяка е от света на продукта си:
   Wattberry: боровинките на дъното се търкалят, когато скролваш или ги побутнеш · Khronos: текстът под показалеца се шифрова ·
   Needle Beat: показалецът шие бод след себе си · долу: буквите на името подскачат ·
   клавиши: напиши „bankai“. Нищо не работи при намалено движение, нищо не се смята, когато не се вижда */
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const $ = s => document.querySelector(s), touch = matchMedia('(hover:none)').matches;
  // платно върху секция: рисува само докато се вижда и има какво да мърда
  const stage = (sec, draw) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 'fun'; c.setAttribute('aria-hidden', 'true'); sec.append(c);
    const S = { W: 0, H: 0, g, sec, on: false, live: false, wake() { if (S.on && !S.live) { S.live = true; requestAnimationFrame(tick) } } };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); S.W = sec.clientWidth; S.H = S.h ? S.h : Math.min(sec.clientHeight, 4000); c.style.height = S.H + 'px'; c.width = S.W * d; c.height = S.H * d; g.setTransform(d, 0, 0, d, 0, 0); if (S.fit) S.fit(); S.wake() };
    const tick = () => { if (!S.on) { S.live = false; return } g.clearRect(0, 0, S.W, S.H); if (draw(S)) requestAnimationFrame(tick); else S.live = false };
    S.size = size; new ResizeObserver(size).observe(sec); new IntersectionObserver(([e]) => { S.on = e.isIntersecting; S.wake() }).observe(sec); S.c = c; return S;
  };
  const at = (S, e) => { const r = S.c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };

  // Wattberry: боровинки на пода на секцията
  const wb = $('#wb'); if (wb) {
    let B = [], last = scrollY, px = -999, py = 0;
    const S = stage(wb, ({ g, W, H }) => {
      let mv = false;
      for (const b of B) {
        const d = b.x - px, near = Math.abs(d) < b.r + 26 && py > H - b.r * 2 - 30; if (near) b.v += (d < 0 ? -1 : 1) * .9;
        b.v *= .975; b.x += b.v; if (b.x < b.r) { b.x = b.r; b.v = Math.abs(b.v) * .6 } if (b.x > W - b.r) { b.x = W - b.r; b.v = -Math.abs(b.v) * .6 }
        for (const o of B) if (o !== b) { const q = b.x - o.x, m = b.r + o.r; if (Math.abs(q) < m) { const p = (m - Math.abs(q)) / 2 * (q < 0 ? -1 : 1); b.x += p; o.x -= p; const t = b.v; b.v = o.v * .9; o.v = t * .9 } }
        b.a += b.v / b.r; if (Math.abs(b.v) > .03) mv = true;
        const y = H - b.r; const G = g.createRadialGradient(b.x - b.r * .32, y - b.r * .42, 0, b.x, y, b.r * 1.15); G.addColorStop(0, '#A9BBFF'); G.addColorStop(.35, '#7B7BF3'); G.addColorStop(.72, '#4A48CB'); G.addColorStop(1, '#1B1B66');
        g.fillStyle = G; g.beginPath(); g.arc(b.x, y, b.r, 0, 7); g.fill();
        g.save(); g.translate(b.x, y); g.rotate(b.a); g.translate(0, -b.r * .5); g.scale(1, .7); g.fillStyle = '#15175A'; g.beginPath(); g.arc(0, 0, b.r * .34, 0, 7); g.fill(); g.fillStyle = '#6F75F0'; for (let i = 0; i < 5; i++) { g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -b.r * .16, b.r * .07, b.r * .13, 0, 0, 7); g.fill() } g.restore();
      }
      return mv;
    });
    S.h = 170; S.c.classList.add('floor'); S.fit = () => { const n = S.W < 700 ? 4 : 8, k = S.W < 700 ? .72 : 1; if (B.length !== n) B = Array.from({ length: n }, (_, i) => ({ x: S.W * (.12 + .78 * ((i * .618) % 1)), r: [30, 20, 38, 24, 17, 33, 22, 27][i] * k, v: 0, a: i * 1.3 })) }; S.size();
    addEventListener('scroll', () => { const d = scrollY - last; last = scrollY; if (S.on) { B.forEach((b, i) => { b.v = Math.max(-14, Math.min(14, b.v + d * (.012 + i % 3 * .006))) }); S.wake() } }, { passive: true });
    wb.addEventListener('pointermove', e => { [px, py] = at(S, e); if (py > 0) S.wake() }); wb.addEventListener('pointerleave', () => px = -999);
  }

  // Needle Beat: бод след показалеца
  const nb = $('#nb'); if (nb && !touch) {
    let P = []; const S = stage(nb, ({ g }) => {
      const n = performance.now(); P = P.filter(p => n - p[2] < 1100); g.lineCap = 'round'; g.lineWidth = 6;
      for (let i = 1; i < P.length; i++) if (P[i][3] % 2) { g.globalAlpha = Math.max(0, 1 - (n - P[i][2]) / 1100); g.strokeStyle = '#F5C14B'; g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke() }
      g.globalAlpha = 1; return P.length > 0;
    }); let k = 0;
    nb.addEventListener('pointermove', e => { const [x, y] = at(S, e), l = P[P.length - 1]; if (!l || Math.hypot(x - l[0], y - l[1]) > 17) { P.push([x, y, performance.now(), k++]); S.wake() } });
  }

  // разделя текст на букви, без да го разваля за четците
  const split = el => { const t = el.textContent, box = document.createElement('span'), sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = t; box.setAttribute('aria-hidden', 'true'); const L = [];
    t.split(/(\s+)/).forEach(w => { if (!w.trim()) { box.append(w); return } const s = document.createElement('span'); s.className = 'wd'; [...w].forEach(c => { const i = document.createElement('i'); i.textContent = c; i.dataset.c = c; s.append(i); L.push(i) }); box.append(s) }); el.textContent = ''; el.append(sr, box); return L };

  // Khronos: шифър под показалеца
  const kh = $('#kh .pp'); if (kh && !touch && !document.documentElement.classList.contains('own')) {
    const L = split(kh), G = '#%&@$?/*+=<>§0123456789', T = new Map();
    const hide = i => { clearTimeout(T.get(i)); if (!T.has(i)) { i.style.width = i.getBoundingClientRect().width + 'px'; i.classList.add('cy') } i.textContent = G[Math.random() * G.length | 0]; T.set(i, setTimeout(() => { i.textContent = i.dataset.c; i.classList.remove('cy'); i.style.width = ''; T.delete(i) }, 420 + Math.random() * 500)) };
    kh.addEventListener('pointermove', e => { for (const i of L) { const r = i.getBoundingClientRect(); if (Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) < 52) hide(i) } });
  }

  // картите в студиото се накланят към показалеца
  if (!touch) document.querySelectorAll('.studio li').forEach(l => { l.addEventListener('pointermove', e => { const r = l.getBoundingClientRect(); l.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 12}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 12}deg)` }); l.addEventListener('pointerleave', () => l.style.transform = '') });

  // големият надпис долу: буквите подскачат
  const w = $('.word>span'); if (w) {
    [...w.childNodes].forEach(n => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); [...n.textContent].forEach(c => { if (c === ' ') { f.append(' '); return } const i = document.createElement('i'); i.textContent = c; f.append(i) }); n.replaceWith(f) } });
    const hop = i => { if (!i.getAnimations().length) i.animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-5deg)', offset: .35 }, { transform: 'translateY(3%) scaleY(.94)', offset: .72 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,0,.3,1)' }) };
    w.addEventListener('pointerover', e => { if (e.target.tagName === 'I') hop(e.target) }); new IntersectionObserver(([e]) => { if (e.isIntersecting) [...w.querySelectorAll('i')].forEach((i, n) => setTimeout(hop, n * 55, i)) }, { threshold: .6 }).observe(w);
  }

  // „bankai“ на клавиатурата: един замах през цялата страница
  let typed = ''; addEventListener('keydown', e => { if (e.target.closest('input,textarea') || e.key.length > 1) return; typed = (typed + e.key.toLowerCase()).slice(-6); if (typed !== 'bankai' && typed !== 'банкай') return; typed = '';
    const s = document.createElement('div'); s.className = 'slash'; document.body.append(s); setTimeout(() => window.flip && flip(), 260); setTimeout(() => s.remove(), 1100) });
})();
