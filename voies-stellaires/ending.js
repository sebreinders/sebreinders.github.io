// Image de fin : une scène plein écran, différente selon la façon dont la partie se termine.
globalThis.Ending = (() => {
  const A = globalThis.ART, el = document.getElementById('end'), TAU = Math.PI * 2; let raf = 0, cv, c, S = null;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setup(G, how, w) {
    const r = rng(G.seed % 2147483646 + 7), W = G.emp[w], P = G.planets.find(p => p.owner === w && p.portal) || G.planets.find(p => p.id === W.home), img = new Image(); img.src = A.planet(P.type, P.seed, 420);
    const cols = how === 'concorde' ? G.emp.filter(e => e.alive).map(e => e.color) : [W.color];
    S = { how, img, color: W.color, stars: Array.from({ length: 260 }, () => [r(), r(), r() * 1.5 + .3, r() * TAU]), ships: Array.from({ length: how === 'concorde' ? 30 : 24 }, (_, i) => ({ h: ['h4', 'h3', 'h3', 'h2', 'h2', 'h1'][i % 6], a: i * 2.4 + r() * .5, d: r(), v: .035 + r() * .03, k: r() - .5, c: cols[i % cols.length] })).sort((a, b) => a.d - b.d), sparks: Array.from({ length: 90 }, () => [r() * TAU, r(), .1 + r() * .25]) };
  }
  function ship(s, x, y, rot, z, al) {
    const H = A.HULL[s.h], L = { h1: 26, h2: 38, h3: 54, h4: 78 }[s.h] * z / 100; c.save(); c.translate(x, y); c.rotate(rot); c.scale(L, L); c.translate(-50, -25); c.globalAlpha = al;
    const g = c.createLinearGradient(-45, 0, 8, 0); g.addColorStop(0, '#7ff0dc00'); g.addColorStop(1, '#c9fff4'); c.fillStyle = g; c.beginPath(); c.moveTo(10, 20); c.lineTo(-45, 25); c.lineTo(10, 30); c.fill();
    c.fillStyle = s.c; c.fill(new Path2D(H[1])); c.fillStyle = '#e4dfcf'; c.fill(new Path2D(H[0])); c.fillStyle = s.c; c.fill(new Path2D(H[2])); c.restore();
  }
  function glow(x, y, r, a, b) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function disc(x, y, r) { c.save(); c.beginPath(); c.arc(x, y, r * .95, 0, TAU); c.clip(); c.drawImage(S.img, x - r, y - r, r * 2, r * 2); c.restore(); }
  function portal(x, y, R, t) {
    c.globalCompositeOperation = 'lighter'; glow(x, y, R * 2.6, '#b45cff66', '#3a106000'); glow(x, y, R, '#fff4ff', '#a34dff55');
    c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const q = (i / 46 + t * .05) % 1, a = i * 2.4 + t * .5 + q * 5, d = R * (1 - q); c.strokeStyle = `rgba(${200 + 55 * q | 0},${120 + 120 * q | 0},255,${.55 * Math.sin(q * Math.PI)})`; c.lineWidth = R * .035; c.beginPath(); c.arc(x, y, d, a, a + .9); c.stroke(); }
    for (const [a, q, v] of S.sparks) { const k = (q + t * v) % 1, d = R * (1 + k * 1.5); c.fillStyle = `rgba(255,214,255,${1 - k})`; c.beginPath(); c.arc(x + Math.cos(a + k) * d, y + Math.sin(a + k) * d, R * .013 * (1.4 - k), 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = '#2b2119'; c.lineWidth = R * .17; c.beginPath(); c.arc(x, y, R * 1.08, 0, TAU); c.stroke(); c.strokeStyle = '#c67f4d'; c.lineWidth = R * .035; for (const d of [1, 1.16]) { c.beginPath(); c.arc(x, y, R * d, 0, TAU); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .04, on = .55 + .45 * Math.sin(t * 2 - i); c.save(); c.translate(x + Math.cos(a) * R * 1.08, y + Math.sin(a) * R * 1.08); c.rotate(a); c.fillStyle = '#c67f4d'; c.fillRect(-R * .1, -R * .06, R * .2, R * .12); c.fillStyle = `rgba(238,190,255,${on})`; c.fillRect(-R * .05, -R * .03, R * .1, R * .06); c.restore(); }
  }
  function draw(ms) {
    const W = cv.clientWidth, H = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1), t = calm() ? 6 : ms / 1000, tall = H > W; if (!W) return; if (cv.width !== (W * q | 0) || cv.height !== (H * q | 0)) { cv.width = W * q; cv.height = H * q; } c.setTransform(q, 0, 0, q, 0, 0); c.imageSmoothingQuality = 'high';
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#04100f'); bg.addColorStop(.5, S.how === 'ascension' ? '#170a2b' : '#0b2a28'); bg.addColorStop(1, '#050b0c'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (const [x, y, r, f] of S.stars) { c.globalAlpha = .45 + .4 * Math.sin(t + f); c.fillStyle = '#fff5df'; c.fillRect(x * W, y * H, r, r); } c.globalAlpha = 1;
    const cx = tall ? W / 2 : W * .63, cy = tall ? H * .33 : H * .43, R = Math.min(W * (tall ? .32 : .2), H * .27), pic = S.img.complete && S.img.naturalWidth;
    if (S.how === 'ascension') {
      if (pic) { const D = Math.max(W, H) * .475; c.globalAlpha = .85; disc(W * (tall ? .5 : .1), H + D * .4, D); c.globalAlpha = 1; } portal(cx, cy, R, t);
      for (const s of S.ships) { const k = (s.d + t * s.v) % 1, e = 1 - k, a = Math.PI * (.5 + s.k * 1.15), d = R * 3.4 * e * e, x = cx + Math.cos(a) * d * 1.3, y = cy + Math.sin(a) * d; ship(s, x, y, a + Math.PI, R / 95 * (.12 + 1.15 * e), Math.min(1, k * 6, e * 7)); }
      c.globalCompositeOperation = 'lighter'; glow(cx, cy, R * .5, '#ffffffaa', '#d9a0ff00'); c.globalCompositeOperation = 'source-over';
    } else {
      glow(cx, cy, R * 2.4, S.color + '55', S.color + '00'); const orb = f => { for (const s of S.ships) { const a = s.a + t * s.v * 2.2, y = Math.sin(a); if ((y > 0) !== f) continue; const d = R * (1.35 + s.d * .9); ship(s, cx + Math.cos(a) * d, cy + y * d * .34 + s.k * R * .5, Math.atan2(Math.cos(a) * .34, -Math.sin(a)), R / 100 * (.8 + y * .35), 1); } };
      orb(false); if (pic) disc(cx, cy, R); orb(true);
    }
    const g = c.createLinearGradient(0, H * .48, 0, H); g.addColorStop(0, '#04100f00'); g.addColorStop(.6, '#04100fdd'); g.addColorStop(1, '#04100f'); c.fillStyle = g; c.fillRect(0, H * .48, W, H * .52);
    if (!calm()) raf = requestAnimationFrame(draw);
  }
  function show(G, html) { hide(); setup(G, G.over.how, G.over.win); el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="endt">${html}</div>`; el.hidden = false; cv = el.querySelector('canvas'); c = cv.getContext('2d'); S.img.onload = () => calm() && draw(0); raf = requestAnimationFrame(draw); }
  function hide() { cancelAnimationFrame(raf); el.hidden = true; el.innerHTML = ''; }
  addEventListener('resize', () => { if (!el.hidden && calm()) draw(0); });
  return { show, hide };
})();
