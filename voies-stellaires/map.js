// Carte de la galaxie en 3D, dessinée sur un canvas 2D. Glisser : tourner. Molette ou pincement : zoomer.
globalThis.StarMap = (() => {
  const E = globalThis.Engine; let cv, g, W = 0, H = 0, dpr = 1, dirty = true, neb = null, onPick = () => { };
  const cam = { yaw: .5, pitch: .95, zoom: 1, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, spin: 0 };
  const S = { G: null, me: null, vis: new Set(), seen: [], sel: -1, aim: null, hover: -1, demo: false }, disp = {}, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let far = [];
  // Les images préparées restent en mémoire ordinaire : sur mobile, la mémoire graphique peut être vidée quand la page passe à l'arrière-plan.
  const CPU = { willReadFrequently: true };
  const glow = {}; function sprite(c) { if (glow[c]) return glow[c]; const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d', CPU), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.13, c); q.addColorStop(.32, c + '55'); q.addColorStop(1, c + '00'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return glow[c] = k; }
  function nebula() {
    neb = document.createElement('canvas'); neb.width = 640; neb.height = 400; const x = neb.getContext('2d', CPU); x.fillStyle = '#050e0e'; x.fillRect(0, 0, 640, 400); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const t = R(), px = 60 + t * 540 + (R() - .5) * 220, py = 330 - t * 260 + (R() - .5) * 170, s = 40 + R() * 110, c = ['17,74,68', '12,52,58', '104,52,34', '20,92,80'][Math.floor(R() * 4)], q = x.createRadialGradient(px, py, 0, px, py, s); q.addColorStop(0, `rgba(${c},.16)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(0, 0, 640, 400); }
    far = Array.from({ length: 420 }, () => [R(), R(), R() * R() * 1.5 + .3, R()]);
  }
  function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; dirty = true; }
  function proj(p) {
    const x = p.x - cam.x, y = p.y - cam.y, z = p.z - cam.z, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const X = x * cy - z * sy, Z0 = x * sy + z * cy, Y = y * cp - Z0 * sp, Z = y * sp + Z0 * cp, D = 190, k = D / Math.max(30, D + Z) * cam.zoom * Math.min(W, H * 1.2) / 105;
    return { x: W / 2 + X * k + S.ox, y: H / 2 + Y * k + S.oy, k, z: Z };
  }
  S.ox = 0; S.oy = 0;
  function shipPos(s) { const G = S.G; if (s.sys >= 0) return G.sys[s.sys]; const a = G.sys[s.from], b = G.sys[s.to], L = E.laneLen(G.emp[s.e], E.laneOf(G, s.from, s.to)), t = Math.min(1, s.prog / L); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }; }
  function chevron(x, y, r, c, ang = 0) { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = c; g.strokeStyle = '#041010'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * .8, r * .75); g.lineTo(-r * .35, 0); g.lineTo(-r * .8, -r * .75); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  function refresh() { for (const c in glow) delete glow[c]; nebula(); dirty = true; }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.fillStyle = '#050e0e'; g.fillRect(0, 0, W, H); g.drawImage(neb, 0, 0, W, H);
    for (const f of far) { const x = ((f[0] - cam.yaw * .16 * f[2]) % 1 + 1) % 1 * W, y = ((f[1] - cam.pitch * .12 * f[2]) % 1 + 1) % 1 * H; g.globalAlpha = .25 + f[3] * .5; g.fillStyle = '#dff3ea'; g.fillRect(x, y, f[2], f[2]); } g.globalAlpha = 1;
    const G = S.G; if (!G) return; const me = S.me, know = i => S.demo || me.known[i], see = i => S.demo || E.canSee(G, me, i), P = G.sys.map(proj); S.P = P;
    const own = G.sys.map(s => { const m = {}; for (const i of s.planets) { const p = G.planets[i], o = S.demo || S.vis.has(s.id) ? p.owner : (me.mem || {})[i] ?? -1; if (o >= 0) m[o] = (m[o] || 0) + p.pop + 1; } return Object.keys(m).sort((a, b) => m[b] - m[a]).map(Number); });
    // territoires
    G.sys.forEach((s, i) => { if (!own[i].length) return; const p = P[i], r = 9 * p.k, c = G.emp[own[i][0]].color, q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, c + '4d'); q.addColorStop(.6, c + '22'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); });
    // voies
    const pathSet = new Set(); for (const s of S.aim?.ships || S.ships || []) { let a = s.sys >= 0 ? s.sys : s.to; for (const b of s.path) { pathSet.add(Math.min(a, b) + '-' + Math.max(a, b)); a = b; } }
    if (S.aim?.path) { let a = S.aim.from; for (const b of S.aim.path) { pathSet.add(Math.min(a, b) + '-' + Math.max(a, b)); a = b; } }
    for (const l of G.lanes) { if (!know(l.a) && !know(l.b)) continue; const a = P[l.a], b = P[l.b], on = pathSet.has(Math.min(l.a, l.b) + '-' + Math.max(l.a, l.b)), both = know(l.a) && know(l.b); g.strokeStyle = on ? '#ffe7b8' : l.red ? '#e0523f' : '#58b9ab'; g.globalAlpha = on ? 1 : both ? .55 : .25; g.lineWidth = on ? 2.5 : l.red ? 1.6 : 1.2; g.setLineDash(both || on ? [] : [4, 5]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1;
    // étoiles
    const ord = P.map((p, i) => i).sort((a, b) => P[b].z - P[a].z);
    for (const i of ord) {
      const p = P[i], s = G.sys[i], ok = know(i), v = see(i), r = (ok ? 3.6 : v ? 2.5 : 1.7) * p.k * .85 + 4; g.globalAlpha = ok ? 1 : v ? .75 : .3; g.drawImage(sprite(s.star), p.x - r, p.y - r, r * 2, r * 2); g.globalAlpha = 1;
      own[i].forEach((o, j) => { g.strokeStyle = G.emp[o].color; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 9 + j * 3.5, 0, 7); g.stroke(); });
      if (S.sel === i || S.hover === i) { g.strokeStyle = S.sel === i ? '#ffe7b8' : '#9fd8cc'; g.lineWidth = 1.5; const R = 17 + own[i].length * 2; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(p.x, p.y, R, q * 1.571 + .35, q * 1.571 + 1.22); g.stroke(); } }
    }
    // noms, sans chevauchement
    if (!S.demo) { g.font = '600 13px "Albert Sans",system-ui,sans-serif'; g.textAlign = 'center'; const used = [];
      // Portails de l'Ascension connus, ouverts ou en chantier : anneau et décompte sous le nom, prioritaires sur les noms voisins
      for (const x of E.portals(G)) { const i = x.p.sys; if (!know(i)) continue; const p = P[i], t = `Portail ${x.open ? '' : '~'}${x.left} j`, y = p.y + 42; g.strokeStyle = '#f0b4ff'; g.lineWidth = 2; g.setLineDash(x.open ? [] : [5, 4]); g.beginPath(); g.arc(p.x, p.y, 15 + own[i].length * 3.5, 0, 7); g.stroke(); g.setLineDash([]); used.push([p.x, y, g.measureText(t).width / 2 + 3], [p.x, p.y + 26, g.measureText(G.sys[i].name).width / 2 + 3, i]); g.lineWidth = 3; g.strokeStyle = '#041010'; g.strokeText(t, p.x, y); g.fillStyle = '#f0b4ff'; g.fillText(t, p.x, y); }
      const pr = i => (S.sel === i ? 9 : 0) + (own[i].includes(me.id) ? 4 : own[i].length ? 2 : know(i) ? 1 : 0); for (const i of ord.slice().sort((a, b) => pr(b) - pr(a))) { if (!see(i)) continue; const p = P[i], t = G.sys[i].name, w = g.measureText(t).width / 2 + 3, y = p.y + 26; if (used.some(u => u[3] !== i && Math.abs(u[0] - p.x) < u[2] + w && Math.abs(u[1] - y) < 14)) continue; used.push([p.x, y, w]); g.lineWidth = 3; g.strokeStyle = '#041010cc'; g.strokeText(t, p.x, y); g.fillStyle = own[i].length ? '#f3eddc' : know(i) ? '#b9d3cb' : '#7f9f98'; g.fillText(t, p.x, y); } }
    // flottes
    const st = {}; let moving = false;
    for (const s of S.seen) { const t = shipPos(s); let d = disp[s.id]; if (!d || still) d = disp[s.id] = { x: t.x, y: t.y, z: t.z }; else for (const k of 'xyz') { d[k] += (t[k] - d[k]) * .14; if (Math.abs(t[k] - d[k]) > .05) moving = true; else d[k] = t[k]; } if (s.sys >= 0 && Math.abs(t.x - d.x) + Math.abs(t.z - d.z) < .3) ((st[s.sys] ||= {})[s.e] ||= []).push(s); else { const q = proj(d), n = P[s.to >= 0 ? s.to : s.sys]; chevron(q.x, q.y, 7, G.emp[s.e].color, Math.atan2(n.y - q.y, n.x - q.x)); } }
    g.font = '700 13px "Albert Sans",system-ui,sans-serif'; g.textAlign = 'left';
    for (const i in st) Object.keys(st[i]).forEach((e, j) => { const p = P[i], x = p.x + 19, y = p.y - 13 - j * 15, c = G.emp[e].color, n = st[i][e].length; chevron(x, y, 7, c, 0); if (n > 1) { g.lineWidth = 3; g.strokeStyle = '#041010'; g.strokeText(n, x + 10, y + 5); g.fillStyle = c; g.fillText(n, x + 10, y + 5); } });
    return moving;
  }
  function loop() {
    let mv = false; for (const [a, b] of [['x', 'tx'], ['y', 'ty'], ['z', 'tz']]) { const d = cam[b] - cam[a]; if (Math.abs(d) > .02) { cam[a] += still ? d : d * .12; mv = true; } }
    if (S.demo && !still) { cam.yaw += .0009; mv = true; }
    if (mv) dirty = true; if (dirty && W) { dirty = false; if (draw()) dirty = true; } requestAnimationFrame(loop);
  }
  function init(canvas, pick) {
    cv = canvas; g = cv.getContext('2d'); onPick = pick; nebula(); resize(); new ResizeObserver(resize).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); }); addEventListener('pageshow', e => { if (e.persisted) refresh(); }); cv.addEventListener('contextrestored', refresh);
    const pt = new Map(); let moved = 0, pd = 0;
    const hit = e => { if (!S.P || S.demo) return -1; const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = -1, d = e.pointerType === 'touch' ? 30 : 22; S.P.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; m = i; } }); return m; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) moved = 0; pd = 0; });
    cv.addEventListener('pointermove', e => {
      const o = pt.get(e.pointerId); if (!o) { const h = hit(e); if (h !== S.hover) { S.hover = h; cv.style.cursor = h >= 0 ? 'pointer' : 'grab'; S.onHover?.(h); dirty = true; } return; }
      const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(d / pd); pd = d; } else if (e.shiftKey || e.buttons === 2) { const k = (S.P?.[0]?.k || 5), c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.tx = cam.x -= (dx * c + dy * -s) / k; cam.tz = cam.z -= (-dx * s - dy * c) / k; } else { cam.yaw -= dx * .006; cam.pitch = Math.max(-1.5, Math.min(1.5, cam.pitch + dy * .006)); } dirty = true;
    });
    const up = e => { const had = pt.delete(e.pointerId); if (had && e.type === 'pointerup' && moved < 8 && !pt.size) { const h = hit(e); onPick(h); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0012)); }, { passive: false }); loop();
  }
  function zoom(f) { cam.zoom = Math.max(.45, Math.min(5, cam.zoom * f)); dirty = true; }
  function focus(p, now) { cam.tx = p.x; cam.ty = p.y; cam.tz = p.z; if (now) { cam.x = p.x; cam.y = p.y; cam.z = p.z; } dirty = true; }
  return { init, S, cam, zoom, focus, redraw() { dirty = true; }, reset() { for (const k in disp) delete disp[k]; } };
})();
