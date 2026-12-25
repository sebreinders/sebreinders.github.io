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
    const L = { h1: 26, h2: 38, h3: 54, h4: 78 }[s.h] * z / 100; c.save(); c.translate(x, y); c.rotate(rot); c.scale(L, L); c.translate(-50, -25); c.globalAlpha = al;
    const g = c.createLinearGradient(-45, 0, 8, 0); g.addColorStop(0, '#7ff0dc00'); g.addColorStop(1, '#c9fff4'); c.fillStyle = g; c.beginPath(); c.moveTo(10, 20); c.lineTo(-45, 25); c.lineTo(10, 30); c.fill();
    A.paint(c, s.h, s.c); c.restore();
  }
  function glow(x, y, r, a, b) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function disc(x, y, r) { c.save(); c.beginPath(); c.arc(x, y, r * .95, 0, TAU); c.clip(); c.drawImage(S.img, x - r, y - r, r * 2, r * 2); c.restore(); }
  function portal(x, y, R, t) {
    c.globalCompositeOperation = 'lighter'; glow(x, y, R * 2.6, '#b45cff66', '#3a106000'); glow(x, y, R, '#fff4ff', '#a34dff55');
    c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const q = (i / 46 + t * .05) % 1, a = i * 2.4 + t * .5 + q * 5, d = R * (1 - q); c.strokeStyle = `rgba(${200 + 55 * q | 0},${120 + 120 * q | 0},255,${.55 * Math.sin(q * Math.PI)})`; c.lineWidth = R * .035; c.beginPath(); c.arc(x, y, d, a, a + .9); c.stroke(); }
    for (const [a, q, v] of S.sparks) { const k = (q + t * v) % 1, d = R * (1 + k * 1.5); c.fillStyle = `rgba(255,214,255,${1 - k})`; c.beginPath(); c.arc(x + Math.cos(a + k) * d, y + Math.sin(a + k) * d, R * .013 * (1.4 - k), 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    // anneau de bronze : section arrondie, lumière en haut à gauche, lueur du Portail sur le bord intérieur
    const band = (a, b, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, R * b, 0, TAU); c.arc(x, y, R * a, 0, TAU, true); c.fill(); }, sect = (a, b, L) => { const g = c.createRadialGradient(x, y, R * a, x, y, R * b); L.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
    band(.96, 1.21, sect(.96, 1.21, [[0, '#2a120a'], [.07, '#c9804d'], [.14, '#f3c08c'], [.2, '#7a4526'], [.26, '#1a100b'], [.5, '#4a382b'], [.74, '#17100c'], [.8, '#6d3d22'], [.88, '#e2a26c'], [.95, '#a5653a'], [1, '#2a120a']]));
    c.save(); c.translate(x, y); c.rotate(t * .04); for (let i = 0; i < 48; i++) { c.rotate(TAU / 48); c.fillStyle = '#0a0605aa'; c.fillRect(R * 1.02, -R * .004, R * .13, R * .008); c.fillStyle = '#ffd9ae30'; c.fillRect(R * 1.02, R * .004, R * .13, R * .004); if (i % 4 !== 3) { c.fillStyle = '#d99a68'; c.beginPath(); c.arc(R * 1.085, R * .065, R * .007, 0, TAU); c.fill(); } } c.restore();
    if (c.createConicGradient) { const g = c.createConicGradient(-Math.PI * .75, x, y); g.addColorStop(0, '#fff3dc66'); g.addColorStop(.14, '#fff3dc00'); g.addColorStop(.3, '#05020300'); g.addColorStop(.5, '#050203b0'); g.addColorStop(.7, '#05020300'); g.addColorStop(.86, '#fff3dc00'); g.addColorStop(1, '#fff3dc66'); band(.96, 1.21, g); }
    c.globalCompositeOperation = 'lighter'; band(.96, 1.1, sect(.96, 1.1, [[0, '#d18bffbb'], [1, '#8a3cff00']])); c.globalCompositeOperation = 'source-over';
    // douze bornes, chacune avec son cristal
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + t * .04, on = .55 + .45 * Math.sin(t * 2 - i), lit = .5 + .5 * Math.cos(a + Math.PI * .75), px = x + Math.cos(a) * R * 1.085, py = y + Math.sin(a) * R * 1.085; c.save(); c.translate(px, py); c.rotate(a);
      const block = () => { c.beginPath(); c.moveTo(-R * .13, -R * .045); c.lineTo(-R * .09, -R * .075); c.lineTo(R * .1, -R * .075); c.lineTo(R * .15, -R * .04); c.lineTo(R * .15, R * .04); c.lineTo(R * .1, R * .075); c.lineTo(-R * .09, R * .075); c.lineTo(-R * .13, R * .045); c.closePath(); }; block();
      const g = c.createLinearGradient(0, -R * .075, 0, R * .075); g.addColorStop(0, '#6b3a20'); g.addColorStop(.18, '#e9ad78'); g.addColorStop(.5, '#b87446'); g.addColorStop(.85, '#6e3c21'); g.addColorStop(1, '#2d160c'); c.fillStyle = g; c.fill(); c.fillStyle = lit > .5 ? `rgba(255,240,214,${(lit - .5) * .5})` : `rgba(5,2,3,${(.5 - lit) * 1.1})`; c.fill(); c.strokeStyle = '#1c0d07'; c.lineWidth = R * .006; c.stroke();
      c.fillStyle = '#1b0d1f'; c.fillRect(-R * .065, -R * .042, R * .13, R * .084); const k = c.createLinearGradient(-R * .05, -R * .03, R * .05, R * .03); k.addColorStop(0, `rgba(255,240,255,${on})`); k.addColorStop(.5, `rgba(214,140,255,${on})`); k.addColorStop(1, `rgba(130,60,220,${on})`); c.fillStyle = k; c.fillRect(-R * .052, -R * .03, R * .104, R * .06); c.restore();
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = on * .6; glow(px, py, R * .15, '#c98aff88', '#7a30ff00'); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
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
