// Vue d'un système : l'étoile, ses planètes en orbite, les flottes présentes et les voies qui en partent.
globalThis.SystemView = (() => {
  const A = globalThis.ART, still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const COS = Math.cos, SIN = Math.sin, FONT = (n, w = 600) => `${w} ${n}px "Albert Sans",system-ui,sans-serif`;
  let cv, g, W = 0, H = 0, S = null, on = false, raf = 0, last = 0, hits = [], cb = {}, t0 = 0;
  const imgs = {}, paths = {};
  const img = p => imgs[p.type + p.seed] ||= Object.assign(new Image(), { src: A.planet(p.type, p.seed) });
  const hull = h => paths[h] ||= A.HULL[h].map(d => new Path2D(d));
  function size() { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (on) draw(performance.now()); }
  // zone libre entre le bandeau du haut et le panneau
  function area() { const p = document.getElementById('side').getBoundingClientRect(), top = 64, b = document.getElementById('nav').getBoundingClientRect().top || H; return globalThis.sheet() ? { x: 0, y: top, w: W, h: (p.height ? p.top : b) - top } : { x: 0, y: top, w: p.width ? p.left : W, h: b - top }; }
  function text(t, x, y, c, al = 'center') { g.textAlign = al; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#041010d0'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
  function draw(now) {
    if (!S || !W) return; const t = still ? 0 : (now - t0) / 1000, a = area(), cx = a.x + a.w / 2, cy = a.y + a.h / 2 - 12, n = S.planets.length; hits = [];
    g.globalAlpha = 1; g.fillStyle = '#050e0e'; g.fillRect(0, 0, W, H);
    let r = S.id * 7919 + 13; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (const c of [S.star, '#1b5a52']) { const x = R() * W, y = R() * H, q = g.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * .6); q.addColorStop(0, c + '20'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    g.fillStyle = '#dff3ea'; for (let i = 0; i < 170; i++) { g.globalAlpha = .2 + R() * .6; const s = .6 + R() * 1.1; g.fillRect(R() * W, R() * H, s, s); } g.globalAlpha = 1;
    // orbites
    const rx = Math.min(a.w / 2 - 44, a.h * 1.15), k = Math.min(.62, Math.max(.26, (a.h / 2 - 58) / rx)), sr = Math.min(30, Math.max(15, rx * .11)), orb = i => sr * 2.1 + (rx - sr * 2.1) * (i + 1) / Math.max(n, 2), u = Math.min(1.5, Math.max(.75, rx / 230));
    const L = S.planets.map((p, i) => { const o = orb(i), w = p.a0 + t * .16 / Math.pow(1 + i, .8); return { p, o, x: cx + COS(w) * o, y: cy + SIN(w) * o * k, z: SIN(w), r: (8 + p.size * 3.2) * u * (1 + SIN(w) * .14) }; });
    for (const { p, o } of L) { g.beginPath(); g.ellipse(cx, cy, o, o * k, 0, 0, TAU); g.strokeStyle = p.color || '#58b9ab'; g.globalAlpha = p.color ? .6 : .32; g.lineWidth = p.color ? 1.6 : 1; g.stroke(); } g.globalAlpha = 1;
    // voies vers les étoiles voisines
    // chaque nom glisse le long de son bord jusqu'à une place libre
    g.font = FONT(13); const x0 = a.x + 12, x1 = a.x + a.w - 12, y0 = a.y + 18, y1 = a.y + a.h - 44, used = [[0, 74, 136, 64]], hitBox = (p, q) => p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
    for (const e of S.exits) {
      const dx = COS(e.ang), dy = SIN(e.ang), fx = dx ? ((dx > 0 ? x1 : x0) - cx) / dx : 1e9, fy = dy ? ((dy > 0 ? y1 : y0) - cy) / dy : 1e9, f = Math.min(fx, fy), flat = fy < fx, w = g.measureText(e.name).width + 20, bx = Math.max(x0, Math.min(x1 - w, cx + dx * f - w / 2)), by = Math.max(y0, Math.min(y1, cy + dy * f)); let x = bx, y = by;
      for (let q = 1; q < 40; q++) { const box = [x - 5, y - 11, w + 10, 22]; if (x >= x0 && x + w <= x1 && y >= y0 && y <= y1 && !used.some(v => hitBox(box, v))) break; const o = (q % 2 ? 1 : -1) * Math.ceil(q / 2) * (flat ? 14 : 12); if (flat) x = bx + o; else y = by + o; }
      used.push([x - 5, y - 11, w + 10, 22]); const c = e.red ? '#ff8a73' : e.known ? '#b9d3cb' : '#8fb0a7', right = !flat && dx > 0, ax = right ? x + w - 7 : x + 7;
      g.save(); g.translate(ax, y); g.rotate(e.ang); g.fillStyle = c; g.beginPath(); g.moveTo(8, 0); g.lineTo(-6, 5); g.lineTo(-3, 0); g.lineTo(-6, -5); g.fill(); g.restore(); text(e.name, right ? x : x + 20, y + 4.5, c, 'left');
      hits.push({ kind: 'exit', id: e.id, x0: x - 6, x1: x + w + 6, y0: y - 18, y1: y + 18 });
    }
    const star = () => { const b = sr * (4.2 + (still ? 0 : SIN(t * 1.3) * .12)), q = g.createRadialGradient(cx, cy, 0, cx, cy, b); q.addColorStop(0, '#fff'); q.addColorStop(.16, '#fffaf0'); q.addColorStop(.25, S.star); q.addColorStop(.38, S.star + '66'); q.addColorStop(1, S.star + '00'); g.fillStyle = q; g.fillRect(cx - b, cy - b, b * 2, b * 2); };
    const planet = v => { const { p, x, y } = v, s = v.r, im = img(p); if (im.complete && im.naturalWidth) g.drawImage(im, x - s, y - s, s * 2, s * 2); if (p.target) { g.strokeStyle = '#ffe7b8'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.arc(x, y, s + 6, 0, TAU); g.stroke(); g.setLineDash([]); } };
    const back = L.filter(v => v.z < 0).sort((p, q) => p.z - q.z), front = L.filter(v => v.z >= 0).sort((p, q) => p.z - q.z); back.forEach(planet); star(); front.forEach(planet);
    g.font = FONT(13); for (const v of L) { const { p } = v; text(p.short, v.x, v.y + v.r + 15, p.color || '#dfeee8'); if (p.ruin) { g.fillStyle = '#ffe7b8'; g.save(); g.translate(v.x + v.r + 5, v.y - v.r); g.rotate(Math.PI / 4); g.fillRect(-3.5, -3.5, 7, 7); g.restore(); } const h = Math.max(24, v.r + 8); hits.unshift({ kind: 'planet', id: p.id, x0: v.x - h, x1: v.x + h, y0: v.y - h, y1: v.y + h }); }
    // flottes présentes
    let fx = a.x + 14; g.font = FONT(14, 700); for (const f of S.fleets) { if (fx > a.x + a.w - 60) break; const y = a.y + a.h - 20; g.save(); g.translate(fx, y - 11); g.scale(.44, .44); const h = hull(f.hull); g.fillStyle = f.color; g.fill(h[1]); g.fillStyle = '#d8d3c2'; g.fill(h[0]); g.fillStyle = f.color; g.fill(h[2]); g.restore(); const s = '×' + f.n; text(s, fx + 48, y + 5, f.color, 'left'); fx += 62 + g.measureText(s).width; }
  }
  function loop(now) { if (!on) return; raf = requestAnimationFrame(loop); if (now - last < 32) return; last = now; draw(now); }
  function show(sys) { const was = on; S = sys; on = true; cv.hidden = false; if (!was) { t0 ||= performance.now(); size(); cancelAnimationFrame(raf); if (!still) raf = requestAnimationFrame(loop); } draw(performance.now()); if (still) S.planets.forEach(p => { const im = img(p); if (!im.complete) im.onload = () => on && draw(0); }); }
  function hide() { if (!on) return; on = false; cv.hidden = true; cancelAnimationFrame(raf); }
  function init(canvas, on) {
    cv = canvas; g = cv.getContext('2d'); cb = on; new ResizeObserver(size).observe(cv); cv.addEventListener('contextrestored', size);
    const at = e => hits.find(h => e.clientX >= h.x0 && e.clientX <= h.x1 && e.clientY >= h.y0 && e.clientY <= h.y1);
    cv.addEventListener('pointermove', e => { cv.style.cursor = at(e) ? 'pointer' : 'default'; }); cv.addEventListener('click', e => { const h = at(e); if (h) cb[h.kind]?.(h.id); });
  }
  return { init, show, hide, get on() { return on; }, get hits() { return hits; } };
})();
