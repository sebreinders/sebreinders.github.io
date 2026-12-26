// Combat tactique sur hexagones. Une bataille T est temporaire : seul le résultat (finish) modifie la partie.
globalThis.Tactics = (() => {
  const E = globalThis.Engine, { C, HULLS } = globalThis.DATA, W = 15, H = 9, ROUNDS = 10;
  const RANGE = { w1: 3, w2: 3, w3: 6, w4: 4, w5: 5 };
  // hexagones « pointe en haut », lignes impaires décalées
  const cube = (x, y) => { const q = x - (y - (y & 1)) / 2; return [q, y, -q - y]; };
  const dist = (a, b) => { const A = cube(a.x, a.y), B = cube(b.x, b.y); return Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]), Math.abs(A[2] - B[2])); };
  const near = (x, y) => (y & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]).map(d => [x + d[0], y + d[1]]).filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < W && p[1] < H);
  const key = (x, y) => x + ',' + y, live = u => u.hp > 0 && !u.out;

  function present(G, sid) {
    const L = G.ships.filter(s => s.sys === sid).map(s => ({ e: s.e, s, arm: E.stats(s.d).dmg > 0 }));
    for (const i of G.sys[sid].planets) { const p = G.planets[i]; if (p.owner >= 0 && p.hp > 0) L.push({ e: p.owner, p, arm: E.defense(G, p).dmg > 0 }); }
    return L;
  }
  // le joueur e est-il engagé dans un vrai combat ici ?
  const engaged = (G, sid, e) => { const L = present(G, sid); return L.some(a => a.e === e && L.some(b => E.war(G, e, b.e) && (a.arm || b.arm))); };

  function start(G, sid, me) {
    const L = present(G, sid), T = { sys: sid, me, round: 1, max: ROUNDS, W, H, units: [], rock: {}, fog: {}, ev: [[]] }, occ = {};
    const place = (u, left, planet) => { for (let c = 0; c < W; c++) for (let k = 0; k < H; k++) { const y = Math.floor(H / 2) + (k % 2 ? 1 : -1) * Math.ceil(k / 2), x = left ? (planet ? 0 : 1) + c : W - 1 - (planet ? 0 : 1) - c; if (x < 0 || x >= W || y < 0 || y >= H || occ[key(x, y)]) continue; occ[key(x, y)] = 1; u.x = x; u.y = y; return; } };
    const inn = L.filter(a => L.some(b => E.war(G, a.e, b.e))).sort((a, b) => !!b.p - !!a.p || (b.s ? E.strength(b.s.d) : 0) - (a.s ? E.strength(a.s.d) : 0));
    for (const a of inn) {
      const left = a.e === me || !E.war(G, me, a.e), u = { i: T.units.length, e: a.e, left };
      if (a.p) { const d = E.defense(G, a.p), n = d.dmg ? Math.ceil(d.dmg / 14) : 0; Object.assign(u, { pid: a.p.id, n: a.p.name, type: a.p.type, seed: a.p.seed, hp: a.p.hp, max: d.hp, sh: 0, shm: 0, mv: 0, wpn: Array(n).fill('w2'), pd: n ? d.dmg / n : 0, range: 5 }); }
      else { const s = a.s, t = E.stats(s.d); Object.assign(u, { sid: s.id, n: s.d.name, hull: s.d.hull, hp: s.hp, max: t.hp, sh: t.sh, shm: t.sh, wpn: t.wpn.slice(), mv: Math.max(2, Math.min(6, 2 + Math.round(t.spd / 9) - (HULLS[s.d.hull].size > 3 ? 1 : 0))) }); }
      u.hp0 = u.hp; place(u, left, !!a.p); T.units.push(u);
    }
    for (let i = 0; i < 17; i++) { const x = 4 + Math.floor(E.rnd(G) * (W - 8)), y = Math.floor(E.rnd(G) * H); if (!occ[key(x, y)]) (i < 9 ? T.rock : T.fog)[key(x, y)] = 1; }
    for (const k in T.rock) delete T.fog[k];
    return T;
  }
  const at = (T, x, y) => T.units.find(u => live(u) && u.x === x && u.y === y);
  // cases accessibles : { "x,y": [chemin] }
  function moves(T, u) {
    const out = {}; if (u.moved || !u.mv || !live(u)) return out; const seen = { [key(u.x, u.y)]: 1 }; let f = [[u.x, u.y, []]];
    for (let n = 0; n < u.mv; n++) { const g = []; for (const [x, y, p] of f) for (const [a, b] of near(x, y)) { const k = key(a, b); if (seen[k] || T.rock[k]) continue; const o = at(T, a, b); if (o && (o.pid != null || o.left !== u.left)) continue; seen[k] = 1; const q = [...p, [a, b]]; if (!o) out[k] = q; g.push([a, b, q]); } f = g; }
    return out;
  }
  const reach = (u, w) => u.range || RANGE[w];
  function chance(T, from, v, w) { const d = dist(from, v), c = (w === 'w3' ? .78 : .98 - d * .07) - (T.fog[key(v.x, v.y)] ? .25 : 0) + (v.pid != null ? .15 : 0); return Math.max(.2, Math.min(.97, c)); }
  const force = (G, u) => { const e = G.emp[u.e]; return (E.spec(e).mult.dmg || 1) * (E.fx(G, e, 'rage') ? 2 : 1); };
  const foes = (G, T, u) => T.units.filter(v => live(v) && E.war(G, u.e, v.e));
  const inRange = (u, v, from = u) => u.wpn.filter(w => reach(u, w) >= dist(from, v));
  function expect(G, T, u, v, from = u) { return inRange(u, v, from).reduce((s, w) => s + chance(T, from, v, w) * (u.pd || C[w].dmg), 0) * force(G, u); }

  function move(T, u, x, y) { const p = moves(T, u)[key(x, y)]; if (!p) return null; const ev = { k: 'm', i: u.i, path: [[u.x, u.y], ...p] }; u.x = x; u.y = y; u.moved = 1; return ev; }
  function fire(G, T, u, v) {
    if (u.fired || !live(u) || !live(v) || !E.war(G, u.e, v.e)) return null; const ws = inRange(u, v); if (!ws.length) return null; u.fired = 1; const sh = [], m = force(G, u);
    for (const w of ws) { if (v.hp <= 0) break; const hit = E.rnd(G) < chance(T, u, v, w), d = hit ? Math.round((u.pd || C[w].dmg) * m * (.8 + E.rnd(G) * .4)) : 0, a = Math.min(v.sh, d); v.sh -= a; v.hp = Math.max(0, v.hp - (d - a)); sh.push({ w, d, a }); T.ev[T.ev.length - 1].push([u.i, v.i, w, d - a]); }
    return { k: 'f', i: u.i, j: v.i, sh, dead: v.hp <= 0, hp: v.hp, s: v.sh };
  }
  // joue toutes les unités encore disponibles d'un empire
  function ai(G, T, e) {
    const out = [], mine = T.units.filter(u => u.e === e && live(u) && !u.flee).sort((a, b) => (b.wpn.length > 0) - (a.wpn.length > 0));
    for (const u of mine) {
      const F = foes(G, T, u); if (!F.length) break; const M = moves(T, u), cells = [[u.x, u.y], ...Object.keys(M).map(k => k.split(',').map(Number))]; let b = null;
      for (const [x, y] of cells) {
        const p = { x, y }, cover = T.fog[key(x, y)] ? 2 : 0, nd = Math.min(...F.map(v => dist(p, v))); let s = cover, t = null;
        if (!u.wpn.length) s += Math.min(nd, 9);
        else { if (!u.fired) for (const v of F) { let q = expect(G, T, u, v, p); if (!q) continue; if (q >= v.hp + v.sh) q = (v.hp + v.sh) * 1.6; if (!v.wpn.length) q *= .7; if (q > (t ? t[0] : 0)) t = [q, v]; } s += t ? 100 + t[0] * 3 + nd * .4 : -nd * 5; }
        if (!b || s > b[0]) b = [s, x, y, t && t[1]];
      }
      if (b[1] !== u.x || b[2] !== u.y) out.push(move(T, u, b[1], b[2])); if (b[3]) { const f = fire(G, T, u, b[3]); if (f) out.push(f); }
    }
    return out.filter(Boolean);
  }
  const others = T => [...new Set(T.units.map(u => u.e))].filter(e => e !== T.me);
  const over = (G, T) => T.round > T.max || !T.units.some(a => live(a) && a.wpn.length && foes(G, T, a).length) || !T.units.some(u => u.e === T.me && live(u));
  function next(T) { for (const u of T.units) { if (u.flee && live(u)) u.out = 1; u.moved = u.fired = 0; if (live(u)) u.sh = Math.min(u.shm, u.sh + u.shm * .25); } T.round++; T.ev.push([]); }

  function finish(G, T) {
    const lost = {}, sy = G.sys[T.sys], me = G.emp[T.me];
    for (const u of T.units) { if (u.pid != null) G.planets[u.pid].hp = u.hp; else { const s = G.ships.find(x => x.id === u.sid); if (!s) continue; s.hp = u.hp; if (u.hp <= 0) lost[u.e] = (lost[u.e] || 0) + 1; else if (u.out) { const R = E.colonies(G, G.emp[u.e]).filter(p => p.sys !== T.sys).map(p => [p.sys, E.route(G, G.emp[u.e], T.sys, p.sys)]).filter(r => r[1]).sort((a, b) => a[1].len - b[1].len)[0]; if (R) E.order(G, [s], R[0]); } } }
    G.ships = G.ships.filter(s => s.hp > 0);
    G.battles.push({ sys: T.sys, day: G.day, units: T.units.map(u => ({ n: u.n, e: u.e, hull: u.hull, planet: u.type, hp: u.hp0, max: u.max, sh: 0 })), ev: T.ev.filter(r => r.length) }); G.battles = G.battles.slice(-12);
    const fe = others(T).filter(e => E.war(G, T.me, e)), a = lost[T.me] || 0, b = fe.reduce((s, e) => s + (lost[e] || 0), 0), hold = !T.units.some(u => live(u) && fe.includes(u.e)), gone = !T.units.some(u => live(u) && u.e === T.me);
    if (a + b) E.note(G, 'fight', { s: T.sys, l: a, k: b }); if (a + b || !hold) E.say(G, T.me, `Combat à ${sy.name}. Pertes : ${a} chez nous, ${b} en face.`, 'war', { sys: T.sys, battle: G.day + ':' + T.sys });
    for (const e of fe) E.say(G, e, `Combat à ${sy.name} contre les ${me.name}.`, 'war', { sys: T.sys });
    return { lost: a, killed: b, res: hold ? 'win' : gone ? 'loss' : 'draw' };
  }
  function auto(G, sid, me, T = start(G, sid, me)) { while (!over(G, T)) { ai(G, T, me); for (const e of others(T)) ai(G, T, e); next(T); } return finish(G, T); }
  function retreat(G, sid, me) { const T = start(G, sid, me); for (const u of T.units) if (u.e === me && u.pid == null) u.flee = 1; if (T.units.some(u => u.e === me && u.pid != null)) return auto(G, sid, me, T); for (const e of others(T)) ai(G, T, e); next(T); return finish(G, T); }
  return { start, engaged, present, moves, move, fire, ai, others, over, next, finish, auto, retreat, dist, near, inRange, expect, chance, live, at, foes, reach, W, H, RANGE };
})();
