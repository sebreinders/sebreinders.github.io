// Moteur du jeu : aucune dépendance au navigateur. L'état G est un objet JSON simple.
globalThis.Engine = (() => {
  const { SPECIES, B, O, HULLS, C, TECH, PTYPES, SIZES, NAMES } = globalThis.DATA;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const best = (a, f) => { let b = null, v = -Infinity; for (const x of a) { const s = f(x); if (s > v) { v = s; b = x; } } return b; };

  // --- Hasard reproductible -------------------------------------------------
  function rnd(G) { G.rng = (G.rng + 0x6D2B79F5) | 0; let t = Math.imul(G.rng ^ G.rng >>> 15, 1 | G.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const ri = (G, n) => Math.floor(rnd(G) * n);
  const pick = (G, a) => a[ri(G, a.length)];
  const shuffle = (G, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(G, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };

  // --- Création de la galaxie -----------------------------------------------
  function makePlanet(G, sys, n, type, size) {
    const P = PTYPES[type], tot = sum(P.mix, x => x), tiles = [];
    for (let i = 0; i < SIZES[size][1]; i++) { let r = rnd(G) * tot, k = 0; while ((r -= P.mix[k]) >= 0) k++; tiles.push('wrbgk'[k]); }
    if (tiles.every(t => t === 'k')) tiles[0] = 'w';
    const p = { id: G.planets.length, sys: sys.id, name: sys.name + ' ' + ['I', 'II', 'III', 'IV', 'V', 'VI'][n], type, size, tiles, b: tiles.map(() => null), orb: Array(SIZES[size][2]).fill(null), owner: -1, pop: 0, grow: 0, queue: [], store: 0, gov: '', hp: 0, seed: ri(G, 1e6) };
    if (rnd(G) < .09) p.ruin = 1;
    G.planets.push(p); sys.planets.push(p.id); return p;
  }
  function newGame(o) {
    const G = { v: 1, made: 3, seed: o.seed >>> 0, rng: o.seed | 0, day: 1, sys: [], lanes: [], planets: [], ships: [], emp: [], nid: 1, log: [], chron: [], battles: [], offers: [], over: null, diff: o.diff ?? 1 };
    const n = o.systems, names = shuffle(G, NAMES.slice()), R = 17 * Math.cbrt(n);
    while (G.sys.length < n) {
      let q, tries = 0;
      do { const a = rnd(G) * 6.283, r = R * Math.sqrt(rnd(G)); q = { x: Math.cos(a) * r, z: Math.sin(a) * r, y: (rnd(G) - .5) * R * .7 * (1 - r / R * .5) }; tries++; }
      while (tries < 200 && G.sys.some(s => Math.hypot(s.x - q.x, s.y - q.y, s.z - q.z) < 15 - tries * .04));
      G.sys.push({ id: G.sys.length, name: names[G.sys.length % names.length] + (G.sys.length >= names.length ? ' B' : ''), ...q, star: pick(G, ['#ffd9a0', '#ff9d6b', '#fff3df', '#bfe0ff', '#ffc4b0', '#d8fff0']), planets: [], adj: [] });
    }
    const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    const lane = (a, b, red) => { G.lanes.push({ a: a.id, b: b.id, len: Math.round(D(a, b)), red: red ? 1 : 0 }); a.adj.push(b.id); b.adj.push(a.id); };
    const inn = new Set([0]);
    while (inn.size < n) { let m = null; for (const i of inn) for (const s of G.sys) if (!inn.has(s.id)) { const d = D(G.sys[i], s); if (!m || d < m[0]) m = [d, G.sys[i], s]; } lane(m[1], m[2]); inn.add(m[2].id); }
    const pairs = []; for (const a of G.sys) for (const b of G.sys) if (a.id < b.id && !a.adj.includes(b.id)) pairs.push([D(a, b), a, b]);
    pairs.sort((a, b) => a[0] - b[0]); let extra = Math.round(n * .55);
    for (const [, a, b] of pairs) { if (!extra) break; if (a.adj.length > 4 || b.adj.length > 4 || rnd(G) < .35) continue; lane(a, b, rnd(G) < .4); extra--; }
    const ne = o.species.length, homes = [best(G.sys, s => Math.hypot(s.x, s.z))];
    while (homes.length < ne) homes.push(best(G.sys.filter(s => !homes.includes(s)), s => Math.min(...homes.map(h => D(h, s))) - Math.hypot(s.x, s.z) * .1));
    shuffle(G, homes);
    const types = Object.keys(PTYPES);
    for (const s of G.sys) {
      if (homes.includes(s)) { makePlanet(G, s, 0, pick(G, types), 0); makePlanet(G, s, 1, 'terre', 3); makePlanet(G, s, 2, pick(G, ['ocean', 'desert', 'cristal']), 2); }
      else { const k = pick(G, [1, 1, 2, 2, 3, 3, 4]); for (let i = 0; i < k; i++) makePlanet(G, s, i, pick(G, types), pick(G, [0, 1, 1, 2, 2, 3, 3, 4])); }
    }
    o.species.forEach((sid, i) => {
      const sp = SPECIES.find(s => s.id === sid), h = homes[i];
      const e = { id: i, sp: sid, name: sp.name, color: sp.color, ai: i > 0 || !!o.allAI, alive: 1, known: {}, techs: [], rp: {}, rq: null, designs: [], rel: {}, att: {}, truce: {}, met: {}, ready: 12, fx: {}, home: 0, plan: null, hist: [] };
      G.emp.push(e);
      const p = G.planets[h.planets[1]];
      p.tiles = shuffle(G, 'wwwwwwrrrrbbbbggggk'.split('')); p.ruin = 0; p.b.fill(null);
      const at = c => p.tiles.findIndex((t, j) => t === c && !p.b[j]);
      p.b[at('w')] = 'capital'; p.b[at('r')] = 'usine'; p.b[at('b')] = 'labo'; p.b[at('g')] = 'serre';
      p.orb[0] = 'chantier'; p.owner = i; p.pop = 5; p.home = 1; e.home = p.id; p.hp = defense(G, p).hp;
      p.gov = e.ai ? 'eq' : '';
      explore(G, e, h.id);
      e.designs = ['scout', 'colony', 'war'].map(r => autoDesign(G, e, r));
      spawn(G, e, e.designs[0], h.id); spawn(G, e, e.designs[1], h.id);
    });
    for (const a of G.emp) for (const b of G.emp) if (a !== b) { a.rel[b.id] = 'peace'; a.att[b.id] = (rnd(G) - .5) * 20; }
    contacts(G);
    return G;
  }

  // --- Consultation ----------------------------------------------------------
  const spec = e => SPECIES.find(s => s.id === e.sp);
  const mult = (e, k) => spec(e).mult[k] || 1;
  const has = (e, t) => !t || e.techs.includes(t);
  const colonies = (G, e) => G.planets.filter(p => p.owner === e.id);
  const fleet = (G, e) => G.ships.filter(s => s.e === e.id);
  const laneOf = (G, a, b) => G.lanes.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  const war = (G, a, b) => a !== b && a >= 0 && b >= 0 && G.emp[a].rel[b] === 'war';
  const fx = (G, e, k) => (e.fx[k] || 0) >= G.day;

  function yields(G, p) {
    const r = { ind: 0, res: 0, pro: 0, cap: 0, jobs: 0, staff: 1 };
    if (p.owner < 0) return r;
    const e = G.emp[p.owner]; let ip = 0, rp = 0;
    p.b.forEach((id, i) => {
      if (!id) return; const b = B[id], c = p.tiles[i]; r.jobs++;
      const on = (b.g === 'ind' && c === 'r') || (b.g === 'res' && c === 'b') || (b.g === 'pro' && c === 'g');
      r.ind += (b.ind || 0) + (on && b.g === 'ind' ? b.bonus : 0); r.res += (b.res || 0) + (on && b.g === 'res' ? b.bonus : 0);
      r.pro += (b.pro || 0) + (on && b.g === 'pro' ? b.bonus : 0); r.cap += b.cap || 0; ip += b.indp || 0; rp += b.resp || 0;
    });
    for (const id of p.orb) if (id) { r.cap += O[id].cap || 0; r.pro += O[id].pro || 0; }
    r.staff = Math.min(1, p.pop / Math.max(1, r.jobs));
    const ai = e.ai ? [.7, .95, 1.2, 1.5][G.diff] : 1;
    r.ind = (r.ind * r.staff + (has(e, 'i3') ? 3 : 0)) * (1 + ip) * mult(e, 'ind') * (fx(G, e, 'ind') ? 2 : 1) * ai;
    r.res = r.res * r.staff * (1 + rp + (has(e, 's1') ? .1 : 0) + (has(e, 's5') ? .2 : 0)) * mult(e, 'res') * ai;
    r.pro = r.pro * r.staff * (1 + (has(e, 'v6') ? .2 : 0)) * mult(e, 'pro') * ai;
    for (const b of p.buf || []) if (b.until >= G.day) r[b.k] *= b.m;
    if (!p.queue.length) { r.idle = r.ind * .3; r.res += r.idle; }
    return r;
  }
  const growNeed = p => 8 + p.pop * 5;
  const research = (G, e) => sum(colonies(G, e), p => yields(G, p).res);
  function defense(G, p) { const r = { dmg: 0, hp: 0, troops: 0 }; for (const [l, D] of [[p.b, B], [p.orb, O]]) for (const id of l) if (id) { r.dmg += D[id].dmg || 0; r.hp += D[id].hp || 0; r.troops += D[id].troops || 0; } r.troops += Math.ceil(p.pop * .5); return r; }
  function stats(d) {
    const H = HULLS[d.hull], r = { hp: H.hp, dmg: 0, sh: 0, pow: 0, use: 0, spd: 0, cost: H.cost, troops: 0, col: 0, rep: 0, scan: 0, slots: H.slots, size: H.size, wpn: [] }; let nd = 0;
    for (const id of d.comps) { const c = C[id]; r.cost += c.cost; r.pow += c.pow || 0; r.use += c.use || 0; r.hp += c.hp || 0; r.sh += c.sh || 0; r.troops += c.troops || 0; r.rep = Math.min(.45, r.rep + (c.rep || 0)); r.scan = Math.max(r.scan, c.scan || 0); if (c.k === 'col') r.col++; if (c.dmg) { r.dmg += c.dmg; r.wpn.push(id); } if (c.spd) { nd++; r.spd = Math.max(r.spd, c.spd); } }
    r.spd *= 1 + .25 * Math.max(0, nd - 1);
    r.err = d.comps.length > H.slots ? 'Trop de composants.' : r.use > r.pow ? 'Énergie insuffisante : ajoutez un générateur.' : !r.spd ? 'Il faut au moins un moteur.' : '';
    return r;
  }
  const shipCost = (G, e, d) => Math.round(stats(d).cost * mult(e, 'ship'));
  const strength = d => { const s = stats(d); return Math.sqrt(s.dmg * (s.hp + s.sh * 2)); };
  const power = (G, e) => sum(fleet(G, e), s => strength(s.d) * (s.hp / stats(s.d).hp));
  const fleetCap = (G, e) => 5 + sum(colonies(G, e), p => 1 + sum(p.orb, o => o ? O[o].fleet || 0 : 0));
  const fleetUse = (G, e) => sum(fleet(G, e), s => HULLS[s.d.hull].size);
  const score = (G, e) => e.alive ? Math.round(sum(colonies(G, e), p => p.pop * 3 + 5) + sum(e.techs, t => TECH[t].tier * 6) + power(G, e) / 4) : 0;

  function autoDesign(G, e, role) {
    const av = k => Object.keys(C).filter(c => C[c].k === k && has(e, C[c].tech)), last = k => av(k).pop();
    const hulls = Object.keys(HULLS).filter(h => has(e, HULLS[h].tech)), hull = role === 'war' ? hulls.pop() : role === 'troop' ? (hulls[1] || hulls[0]) : 'h1';
    const N = HULLS[hull].slots, gen = last('gen'), comps = [];
    const st = () => stats({ hull, comps });
    const add = c => { const s = st(); if (!c || comps.length >= N) return false; if (s.use + (C[c].use || 0) > s.pow) { if (comps.length + 2 > N) return false; comps.push(gen); } comps.push(c); return true; };
    add(last('drv'));
    if (role === 'scout') { add(last('scn')); add(last('drv')); }
    if (role === 'colony') { add('col'); add(last('drv')); }
    if (role === 'troop') { while (comps.length < N - 1 && add('trp')); }
    if (role === 'war') { if (N > 10) { add(last('drv')); add(last('rep')); } const seq = [last('wpn'), last('shd') || 'ar1', last('wpn'), last('arm')]; let i = 0; while (add(seq[i++ % 4])); }
    while (comps.length < N && role !== 'colony' && role !== 'scout') comps.push(last('arm'));
    const names = { scout: 'Sonde', colony: 'Arche', war: { h1: 'Dard', h2: 'Lancier', h3: 'Rempart', h4: 'Colosse' }[hull], troop: 'Barge' };
    return { name: names[role], hull, comps, role };
  }

  // --- Visibilité et contacts --------------------------------------------------
  function explore(G, e, sid) { if (e.known[sid]) return false; e.known[sid] = 1; return true; }
  const canSee = (G, e, sid) => e.known[sid] || G.sys[sid].adj.some(a => e.known[a]);
  function vision(G, e) {
    const v = new Set(); if (fx(G, e, 'eye')) { G.sys.forEach(s => v.add(s.id)); return v; }
    const spread = (s, r) => { let f = [s]; v.add(s); while (r-- > 0) { const n = []; for (const x of f) for (const y of G.sys[x].adj) if (!v.has(y)) { v.add(y); n.push(y); } f = n; } };
    for (const o of G.emp) if (o === e || (o.alive && e.rel[o.id] === 'ally')) {
      for (const p of G.planets) if (p.owner === o.id) spread(p.sys, Math.max(0, ...p.orb.map(x => x ? O[x].scan || 0 : 0)));
      for (const s of G.ships) if (s.e === o.id && s.sys >= 0) spread(s.sys, stats(s.d).scan);
    }
    return v;
  }
  const seenShips = (G, e, v) => G.ships.filter(s => s.e === e.id || (s.sys >= 0 ? v.has(s.sys) : v.has(s.from) && v.has(s.to)));
  function contacts(G) {
    for (const e of G.emp) {
      if (!e.alive) continue; const v = vision(G, e);
      for (const s of v) explore(G, e, s);
      if (!e.ai) { e.mem ||= {}; for (const p of G.planets) if (v.has(p.sys)) e.mem[p.id] = p.owner; }
      const meet = o => { if (o >= 0 && o !== e.id && !e.met[o]) { e.met[o] = 1; G.emp[o].met[e.id] = 1; const sb = mult(e, 'dip') === 1 && spec(e).mult.dip ? 25 : 0, so = spec(G.emp[o]).mult.dip ? 25 : 0; e.att[o] += sb + so; G.emp[o].att[e.id] += sb + so; for (const [a, b] of [[e.id, o], [o, e.id]]) if (!G.emp[a].ai) note(G, 'meet', { a: b }); for (const [a, b] of [[e.id, o], [o, e.id]]) say(G, a, `Premier contact avec les ${G.emp[b].name}.`, 'dip', { emp: b }); } };
      for (const p of G.planets) if (p.owner >= 0 && v.has(p.sys)) meet(p.owner);
      for (const s of G.ships) if (s.sys >= 0 && v.has(s.sys)) meet(s.e);
    }
  }
  const note = (G, t, x) => { (G.chron ||= []).push({ d: G.day, t, ...x }); };
  function say(G, e, text, kind, ref) { if (e >= 0 && !G.emp[e].ai) { G.log.push({ day: G.day, text, kind, ...ref }); if (G.log.length > 250) G.log.shift(); } }

  // --- Vaisseaux ---------------------------------------------------------------
  function spawn(G, e, d, sid) { const s = { id: G.nid++, e: e.id, d: JSON.parse(JSON.stringify(d)), hp: stats(d).hp, sys: sid, from: -1, to: -1, prog: 0, path: [], gs: 0 }; G.ships.push(s); return s; }
  const speed = (G, s) => stats(s.d).spd * mult(G.emp[s.e], 'spd');
  const laneLen = (e, l) => l.len * (l.red && !has(e, 'p4') ? 3 : 1);
  function route(G, e, from, to) {
    if (from === to) return { path: [], len: 0 };
    const dist = { [from]: 0 }, prev = {}, open = new Set([from]);
    while (open.size) {
      let c = -1; for (const x of open) if (c < 0 || dist[x] < dist[c]) c = x; open.delete(c); if (c === to) break;
      if (!e.known[c]) continue;
      for (const n of G.sys[c].adj) { const d = dist[c] + laneLen(e, laneOf(G, c, n)); if (!(n in dist) || d < dist[n]) { dist[n] = d; prev[n] = c; open.add(n); } }
    }
    if (!(to in dist)) return null; const path = []; for (let x = to; x !== from; x = prev[x]) path.unshift(x); return { path, len: dist[to] };
  }
  function order(G, ships, to) {
    const mv = ships.filter(s => s.sys >= 0); if (!mv.length) return null; const gs = Math.min(...mv.map(s => speed(G, s))); let eta = 0;
    for (const s of mv) { const r = route(G, G.emp[s.e], s.sys, to); if (!r) return null; s.path = r.path; s.gs = gs; eta = Math.max(eta, Math.ceil(r.len / gs)); }
    return eta;
  }
  function blocked(G, s) {
    return G.ships.some(o => o.sys === s.sys && war(G, s.e, o.e) && stats(o.d).dmg) || G.sys[s.sys].planets.some(i => { const p = G.planets[i]; return war(G, s.e, p.owner) && p.hp > 0 && defense(G, p).dmg; });
  }
  function moveShips(G) {
    for (const s of G.ships) {
      const e = G.emp[s.e]; let left = s.gs || speed(G, s), hops = 0;
      while (left > 0 && hops++ < 12) {
        if (s.sys >= 0) { if (!s.path.length) { s.gs = 0; break; } s.from = s.sys; s.to = s.path.shift(); s.prog = 0; s.sys = -1; }
        const L = laneLen(e, laneOf(G, s.from, s.to));
        if (s.prog + left >= L) {
          left -= L - s.prog; s.sys = s.to; s.from = s.to = -1; s.prog = 0;
          if (explore(G, e, s.sys)) say(G, e.id, `${G.sys[s.sys].name} exploré : ${G.sys[s.sys].planets.length} planète(s).`, 'exp', { sys: s.sys });
          if (blocked(G, s)) { s.path = []; s.gs = 0; break; }
        } else { s.prog += left; left = 0; }
      }
    }
  }
  const colonizable = (G, e, p) => p.owner < 0 && (p.tiles.some(t => t !== 'k') || spec(e).mult.black);
  function colonize(G, s, p) {
    const e = G.emp[s.e]; if (s.sys !== p.sys || !stats(s.d).col || !colonizable(G, e, p)) return false;
    p.owner = e.id; p.pop = 1; p.grow = 0; p.queue = []; p.store = 0; p.b.fill(null); p.orb.fill(null);
    let t = p.tiles.indexOf('w'); if (t < 0) t = p.tiles.findIndex(c => c !== 'k'); if (t < 0) t = 0;
    p.b[t] = 'colony'; p.hp = defense(G, p).hp; p.gov = e.ai ? 'eq' : 'eq'; const more = stats(s.d).col > 1; if (more) { s.d.comps.splice(s.d.comps.indexOf('col'), 1); s.goal = null; } else G.ships = G.ships.filter(x => x !== s);
    if (!e.ai) note(G, 'col', { a: e.id, p: p.id }); say(G, e.id, `Colonie fondée sur ${p.name}. ${more ? 'Le vaisseau garde ses autres modules coloniaux.' : 'Le vaisseau colonial en est devenu la première base.'}`, 'col', { planet: p.id });
    if (p.ruin) { p.ruin = 0; const l = available(e); if (l.length) { const t = pick(G, l); say(G, e.id, `Des ruines anciennes sur ${p.name} livrent un secret.`, 'sci', { planet: p.id }); learn(G, e, t); } }
    return true;
  }
  // Troupes présentes à bord : un vaisseau armé qui a débarqué les siennes doit en reprendre dans un de ses ports.
  const RELOAD = 3, aboard = s => s.sent ? 0 : stats(s.d).troops;
  const docked = (G, s) => s.sys >= 0 && G.sys[s.sys].planets.some(i => G.planets[i].owner === s.e && G.planets[i].orb.includes('chantier') && !threatened(G, G.planets[i]));
  function invade(G, ships, p) {
    const at = ships.filter(s => s.sys === p.sys && aboard(s)); if (!at.length || p.owner < 0) return null; const a = at[0].e, d = p.owner;
    if (!war(G, a, d)) return { err: 'Vous n’êtes pas en guerre.' }; if (p.hp > 0) return { err: 'Les défenses de la planète tiennent encore.' };
    const n = sum(at, aboard), g = defense(G, p).troops, roll = n * (.85 + rnd(G) * .3), win = roll > g;
    // Une barge sans arme se pose pour de bon ; un vaisseau de guerre reste en orbite, sans ses troupes.
    for (const s of at) if (stats(s.d).dmg) s.sent = RELOAD; G.ships = G.ships.filter(s => !at.includes(s) || s.sent); const E = G.emp;
    if (win) {
      note(G, 'take', { a, b: d, p: p.id, h: G.emp[d].home === p.id ? 1 : 0 }); if (p.portal) note(G, 'shut', { a, b: d, p: p.id });
      p.owner = a; p.pop = Math.max(1, Math.floor(p.pop * .6)); p.queue = []; p.store = 0; p.gov = 'eq'; p.home = 0; p.hp = 0; p.b = p.b.map(b => b === 'portail' ? null : b); if (p.portal) p.portal = 0;
      E[d].att[a] -= 30; say(G, a, `${p.name} est à nous !`, 'war', { planet: p.id }); say(G, d, `${p.name} est tombée aux mains des ${E[a].name}.`, 'war', { planet: p.id });
    } else { p.pop = Math.max(1, p.pop - Math.floor(n / 3)); say(G, a, `L’assaut sur ${p.name} a échoué.`, 'war', { planet: p.id }); say(G, d, `${p.name} a repoussé un assaut des ${E[a].name}.`, 'war', { planet: p.id }); }
    checkAlive(G); return { win, n, g };
  }

  // --- Construction --------------------------------------------------------------
  function itemInfo(G, p, q) {
    const e = G.emp[p.owner];
    if (q.k === 'b') return { name: B[q.id].name, cost: B[q.id].cost }; if (q.k === 'o') return { name: O[q.id].name, cost: O[q.id].cost };
    if (q.k === 't') return { name: 'Terraformation', cost: 60 }; return { name: 'Vaisseau « ' + q.d.name + ' »', cost: shipCost(G, e, q.d) };
  }
  function canBuild(G, p, q) {
    const e = G.emp[p.owner], other = p.queue.filter(x => x !== q);
    if (q.k === 's') return p.orb.includes('chantier') && !stats(q.d).err;
    if (other.some(x => x.k !== 's' && x.t === q.t && (x.k === 'o') === (q.k === 'o'))) return false;
    if (q.k === 't') return has(e, 'v2') && p.tiles[q.t] === 'k';
    const D = q.k === 'b' ? B[q.id] : O[q.id], L = q.k === 'b' ? p.b : p.orb;
    if (!D || D.fixed || !has(e, D.tech) || q.t < 0 || q.t >= L.length) return false;
    if (D.uniq && (L.includes(q.id) || other.some(x => x.id === q.id))) return false;
    if (q.id === 'portail' && colonies(G, e).some(c => c !== p && (c.b.includes('portail') || c.queue.some(x => x.id === 'portail')))) return false;
    if (q.k === 'b' && p.tiles[q.t] === 'k' && !spec(e).mult.black) return false;
    const cur = L[q.t]; if (!cur) return true; return q.k === 'b' && B[cur].g === D.g && !!D.g && D.t > B[cur].t;
  }
  function enqueue(G, p, q, front) { if (!canBuild(G, p, q)) return false; q.p = 0; front ? p.queue.unshift(q) : p.queue.push(q); return true; }
  function govPick(G, p) {
    const e = G.emp[p.owner], y = yields(G, p), W = { eq: [1, 1.05, .8], ind: [1.8, .6, .7], res: [.6, 1.9, .7], pro: [.8, .8, 1.6] }[p.gov] || [1, 1, 1];
    const cand = [], late = y.ind / 12, need = p.pop >= y.cap - 1;
    if (!p.orb.includes('chantier') && p.orb.includes(null) && y.ind >= 7 && SIZES[p.size][2] > 1) cand.push([{ k: 'o', id: 'chantier', t: p.orb.indexOf(null) }, .03]);
    const free = p.pop >= y.jobs;
    for (const id in B) {
      const b = B[id]; if (b.fixed || !has(e, b.tech)) continue;
      for (let t = 0; t < p.tiles.length; t++) {
        const q = { k: 'b', id, t }; if (!canBuild(G, p, q)) continue;
        if (id === 'portail') { if (e.ai && y.ind > 25) cand.push([q, 9]); continue; }
        const cur = p.b[t] ? B[p.b[t]] : {}, c = p.tiles[t]; if (!p.b[t] && !free) continue;
        const on = (b.g === 'ind' && c === 'r') || (b.g === 'res' && c === 'b') || (b.g === 'pro' && c === 'g'), bo = on ? b.bonus - (cur.bonus || 0) : 0;
        const pr = y.pro < 4 ? 1.8 : y.pro > 10 ? .35 : 1, d = k => (b[k] || 0) - (cur[k] || 0);
        let v = (d('ind') + (b.g === 'ind' ? bo : 0)) * W[0] * (y.ind < 8 ? 1.7 : 1) + (d('res') + (b.g === 'res' ? bo : 0)) * W[1] + (d('pro') + (b.g === 'pro' ? bo : 0)) * W[2] * pr + d('cap') * (need ? 1.3 : .25);
        if (b.indp) v = y.ind * .28 * W[0]; if (b.resp) v = y.res * .28 * W[1]; if (id === 'bunker') v = p.home ? 1 : .3;
        if (!on && !p.b[t] && 'rbg'.includes(c)) v *= .7;
        cand.push([q, v / (b.cost + 25)]);
      }
    }
    if (p.orb.includes(null)) { const t = p.orb.lastIndexOf(null), atw = Object.values(e.rel).includes('war'); for (const id of ['dock', 'station', 'veille', 'batterie', 'dome', 'citadelle']) { const q = { k: 'o', id, t }; if (canBuild(G, p, q)) cand.push([q, { dock: fleetUse(G, e) > fleetCap(G, e) * .7 ? .035 : .008, station: need ? .045 : .01, veille: .008, batterie: atw ? .035 : .012, dome: atw ? .03 : .01, citadelle: atw ? .035 : .012 }[id] * (y.ind > 9 ? 1 : .3)]); } }
    if (has(e, 'v2') && !spec(e).mult.black && free && !p.b.some((b, i) => !b && p.tiles[i] !== 'k')) { const t = p.tiles.indexOf('k'); if (t >= 0 && canBuild(G, p, { k: 't', t })) cand.push([{ k: 't', t }, .028]); }
    const b = best(cand, c => c[1]); return b && b[1] > .006 / (1 + late * .1) ? b[0] : null;
  }
  // Portails de l'Ascension, ouverts ou en chantier, du plus urgent au moins urgent. « left » compte les jours restants.
  function portals(G) {
    const L = []; for (const p of G.planets) {
      if (p.owner < 0) continue; const q = p.queue.find(x => x.id === 'portail');
      if (p.portal) L.push({ p, e: G.emp[p.owner], open: 1, left: Math.max(0, 25 - (G.day - p.portal)) });
      else if (q && q.p > 0) { const c = itemInfo(G, p, q).cost; L.push({ p, e: G.emp[p.owner], open: 0, done: q.p / c, left: Math.ceil((c - q.p) / Math.max(.1, yields(G, p).ind)) }); }
    }
    return L.sort((a, b) => b.open - a.open || a.left - b.left);
  }
  // Prévient tout le monde, une seule fois, qu'un Portail est en chantier.
  function rumour(G) { for (const { p, e, open } of portals(G)) { const q = p.queue.find(x => x.id === 'portail'); if (open || q.told) continue; q.told = 1; for (const o of G.emp) if (o !== e) say(G, o.id, `Les ${e.name} construisent un Portail de l’Ascension sur ${o.known[p.sys] ? p.name : 'un monde lointain'}.`, 'war', { planet: p.id }); } }
  // Mobilisation : face à un Portail ennemi ouvert, les chantiers navals travaillent deux fois plus vite.
  const mobil = (G, e) => G.planets.some(p => p.portal && p.owner >= 0 && war(G, e.id, p.owner)) ? 2 : 1;
  function produce(G, e) {
    const mb = mobil(G, e);
    for (const p of colonies(G, e)) {
      if (p.gov && !p.queue.length) { const q = govPick(G, p); if (q) enqueue(G, p, q); }
      const y = yields(G, p); let w = p.queue.length ? y.ind + p.store + (p.gift || 0) : 0; p.store = 0; if (p.queue.length) p.gift = 0;
      while (p.queue.length && w > 0) {
        const q = p.queue[0]; if (!canBuild(G, p, q)) { p.queue.shift(); continue; }
        const cost = itemInfo(G, p, q).cost, m = q.k === 's' ? mb : 1, use = Math.min(w, (cost - q.p) / m); q.p += use * m; w -= use; if (q.p < cost - 1e-6) break;
        if (q.k === 's' && fleetUse(G, e) + HULLS[q.d.hull].size > fleetCap(G, e)) { if (!q.warn) { q.warn = 1; say(G, e.id, `${p.name} : capacité de flotte atteinte, le vaisseau attend.`, 'bld', { planet: p.id }); } if (e.ai) p.queue.shift(); break; }
        p.queue.shift(); finish(G, e, p, q);
      }
      p.store = Math.min(w, y.ind);
      const max = y.cap; if (p.pop < max) { p.grow += y.pro; while (p.grow >= growNeed(p) && p.pop < max) { p.grow -= growNeed(p); p.pop++; } } else { p.grow = 0; if (p.pop > max) p.pop--; }
    }
  }
  function finish(G, e, p, q) {
    if (q.k === 's') { const s = spawn(G, e, q.d, p.sys); say(G, e.id, `${p.name} a lancé « ${s.d.name} ».`, 'bld', { planet: p.id, sys: p.sys }); return; }
    if (q.k === 't') p.tiles[q.t] = 'w'; else if (q.k === 'b') p.b[q.t] = q.id; else { p.orb[q.t] = q.id; if (!threatened(G, p)) p.hp += O[q.id].hp || 0; }
    if (q.id === 'portail') { p.portal = G.day; note(G, 'gate', { a: e.id, p: p.id }); for (const o of G.emp) { if (o !== e) { o.att[e.id] -= 50; say(G, o.id, `Les ${e.name} ont ouvert un Portail de l’Ascension sur ${G.emp[o.id].known[p.sys] ? p.name : 'un monde lointain'}. Il reste 25 jours pour le prendre.`, 'war', { planet: p.id, gate: 1 }); } } }
    if (q.id === 'portail') say(G, e.id, `Votre Portail de l’Ascension est ouvert sur ${p.name}. Tenez 25 jours pour gagner.`, 'evt', { planet: p.id, gate: 1 });
    else if (!p.gov || q.k !== 'b') say(G, e.id, `${p.name} : ${itemInfo(G, p, q).name}, terminé.`, 'bld', { planet: p.id });
    if (!p.gov && !p.queue.length) say(G, e.id, `${p.name} n’a plus rien à construire.`, 'idle', { planet: p.id });
  }

  // --- Recherche -------------------------------------------------------------------
  const available = e => Object.keys(TECH).filter(t => !e.techs.includes(t) && TECH[t].req.every(r => e.techs.includes(r)));
  function learn(G, e, t) { if (e.techs.includes(t)) return; e.techs.push(t); if (e.rq === t) e.rq = null; say(G, e.id, `Découverte : ${TECH[t].name}. ${TECH[t].desc}`, 'sci', { tech: t }); if (e.ai) return; for (const d of e.designs) if (d.role) Object.assign(d, autoDesign(G, e, d.role)); if (t === 'a2' && !e.designs.some(d => d.role === 'troop')) e.designs.push(autoDesign(G, e, 'troop')); }
  function aiTech(G, e) { const atw = Object.values(e.rel).includes('war'); return best(available(e), t => { const x = TECH[t]; return ({ i: 1.3, v: 1.2, s: 1.25, p: .9, a: atw ? 1.5 : .8, d: atw ? 1.2 : .8 }[x.br] + (t === 's6' ? 2 : 0)) * (.8 + ((e.id * 7 + t.charCodeAt(0) * 3 + t.charCodeAt(1)) % 5) * .1) / Math.sqrt(x.cost); }); }
  function study(G, e) {
    let r = research(G, e), n = 0;
    while (r > 0 && n++ < 5) {
      if (!e.rq) { if (e.goal && !e.techs.includes(e.goal)) e.rq = nextFor(e, e.goal); else if (e.ai) e.rq = aiTech(G, e); }
      if (!e.rq) { if (!e.ai && available(e).length) { e.bank = Math.min((e.bank || 0) + r, 400); say(G, e.id, 'Aucune recherche en cours.', 'idle', { screen: 'tech' }); } break; }
      r += e.bank || 0; e.bank = 0; const t = e.rq, c = TECH[t].cost, u = Math.min(r, c - (e.rp[t] || 0)); e.rp[t] = (e.rp[t] || 0) + u; r -= u; if (e.rp[t] >= c - 1e-6) learn(G, e, t);
    }
  }
  function nextFor(e, goal) { if (e.techs.includes(goal)) return null; for (const r of TECH[goal].req) { const n = nextFor(e, r); if (n) return n; } return goal; }

  // --- Combat -------------------------------------------------------------------------
  function threatened(G, p) { return G.ships.some(s => s.sys === p.sys && war(G, s.e, p.owner) && stats(s.d).dmg); }
  function battles(G, skip = []) {
    for (const sy of G.sys) {
      if (skip.includes(sy.id)) continue;
      const U = [];
      for (const s of G.ships) if (s.sys === sy.id) { const t = stats(s.d); U.push({ s, e: s.e, hp: s.hp, max: t.hp, sh: t.sh, wpn: t.wpn, n: s.d.name, hull: s.d.hull }); }
      for (const i of sy.planets) { const p = G.planets[i]; if (p.owner >= 0 && p.hp > 0) { const d = defense(G, p); U.push({ p, e: p.owner, hp: p.hp, max: d.hp, sh: 0, dmg: d.dmg, n: p.name, type: p.type }); } }
      const armed = u => u.p ? u.dmg > 0 : u.wpn.length > 0;
      if (!U.some(a => armed(a) && U.some(b => war(G, a.e, b.e)))) continue;
      const rec = { sys: sy.id, day: G.day, units: U.map(u => ({ n: u.n, e: u.e, hull: u.hull, planet: u.p ? u.type : undefined, hp: u.hp, max: u.max, sh: u.sh })), ev: [] };
      for (let r = 0; r < 4; r++) {
        const round = []; const fire = [];
        U.forEach((u, i) => {
          if (u.hp <= 0) return; const e = G.emp[u.e], m = mult(e, 'dmg') * (fx(G, e, 'rage') ? 2 : 1);
          const shots = u.p ? (u.dmg ? Array(Math.max(1, Math.ceil(u.dmg / 14))).fill(['w2', u.dmg / Math.ceil(u.dmg / 14)]) : []) : u.wpn.map(w => [w, C[w].dmg]);
          for (const [w, d] of shots) { let T = []; U.forEach((v, j) => { if (v.hp > 0 && war(G, u.e, v.e)) T.push(j); }); const S = T.filter(j => !U[j].p); if (S.length) T = S; if (!T.length) return; const j = pick(G, T); fire.push([i, j, w, rnd(G) < .78 ? Math.round(d * m * (.8 + rnd(G) * .4)) : 0]); }
        });
        for (const f of fire) { const v = U[f[1]]; if (f[3] && v.hp > 0) { const a = Math.min(v.sh, f[3]); v.sh -= a; v.hp -= f[3] - a; } round.push(f); }
        if (round.length) rec.ev.push(round);
      }
      const lost = {};
      for (const u of U) { if (u.p) u.p.hp = Math.max(0, u.hp); else { u.s.hp = u.hp; if (u.hp <= 0) lost[u.e] = (lost[u.e] || 0) + 1; } }
      G.ships = G.ships.filter(s => s.hp > 0);
      const sides = [...new Set(U.map(u => u.e))].filter(e => U.some(u => war(G, e, u.e)));
      for (const e of sides) if (!G.emp[e].ai && Object.keys(lost).length) { note(G, 'fight', { s: sy.id, l: lost[e] || 0, k: sum(sides.filter(x => war(G, e, x)), f => lost[f] || 0) }); G.battles.push(rec); const foes = sides.filter(x => war(G, e, x)); say(G, e, `Combat à ${sy.name}. Pertes : ${lost[e] || 0} chez nous, ${sum(foes, f => lost[f] || 0)} en face.`, 'war', { sys: sy.id, battle: G.day + ':' + sy.id }); }
    }
    G.battles = G.battles.slice(-12);
  }
  function mend(G) {
    for (const p of G.planets) if (p.owner >= 0 && !threatened(G, p)) { const m = defense(G, p).hp; p.hp = Math.min(m, p.hp + m * .12); }
    for (const s of G.ships) { const t = stats(s.d); if (s.sent && docked(G, s)) s.sent--; if (s.hp < t.hp) { const dock = docked(G, s); s.hp = Math.min(t.hp, s.hp + t.hp * (t.rep + (dock ? .2 : .02))); } }
  }

  // --- Diplomatie ------------------------------------------------------------------------
  const gateOf = (G, e) => G.planets.find(p => p.owner === e && p.portal);
  // Un Portail ouvert dresse toute la galaxie contre son bâtisseur : trêves et alliances tombent, et les rivaux cessent de se battre entre eux.
  function rally(G) {
    const L = G.planets.filter(p => p.portal); if (!L.length) return;
    for (const g of L) { const X = G.emp[g.owner]; let n = 0; for (const o of G.emp) if (o !== X && o.alive) { if (o.rel[X.id] !== 'war') n++; o.rel[X.id] = X.rel[o.id] = 'war'; o.met[X.id] = X.met[o.id] = 1; delete o.truce[X.id]; delete X.truce[o.id]; if (o.ai) for (const s of G.sys) o.known[s.id] = 1; }
      if (n) { G.offers = []; for (const o of G.emp) say(G, o.id, o === X ? 'Tous les autres empires vous déclarent la guerre pour abattre votre Portail. Leurs chantiers navals tournent deux fois plus vite.' : `Toute la galaxie entre en guerre contre les ${X.name} pour abattre leur Portail. Vos chantiers navals tournent deux fois plus vite.`, 'war', { planet: g.id }); } }
    const own = new Set(L.map(g => g.owner)), R = G.emp.filter(o => o.alive && o.ai && !own.has(o.id)); for (const a of R) for (const b of R) if (a !== b && a.rel[b.id] === 'war') a.rel[b.id] = b.rel[a.id] = 'peace';
  }
  function setRel(G, a, b, r) {
    const A = G.emp[a], Z = G.emp[b], old = A.rel[b]; if (old === r) return; A.rel[b] = Z.rel[a] = r; G.offers = G.offers.filter(o => !(o.from === a && o.to === b) && !(o.from === b && o.to === a));
    if (r !== 'war' && (gateOf(G, a) || gateOf(G, b))) { A.rel[b] = Z.rel[a] = old; return; }
    note(G, r, { a, b, ...(old === 'ally' && r === 'peace' ? { br: 1 } : {}) }); if (r === 'war') { Z.att[a] -= 35; A.att[b] -= 10; for (const o of G.emp) if (o.id !== a && o.id !== b && o.alive) { if (o.rel[b] === 'ally') { o.att[a] -= 30; if (o.ai && o.rel[a] !== 'war' && o.rel[a] !== 'ally') setRel(G, o.id, a, 'war'); } else if (o.met[a] && o.met[b]) o.att[a] -= 4; } }
    if (r === 'peace' && old === 'war') { A.truce[b] = Z.truce[a] = G.day + 20; A.att[b] += 15; Z.att[a] += 15; }
    if (r === 'ally') { A.att[b] += 15; Z.att[a] += 15; }
    const w = { war: 'La guerre est déclarée', peace: old === 'ally' ? 'L’alliance est rompue' : 'La paix est signée', ally: 'Une alliance est conclue' }[r];
    for (const [x, y] of [[A, Z], [Z, A]]) say(G, x.id, `${w} avec les ${y.name}.`, 'dip', { emp: y.id });
    for (const o of G.emp) if (o !== A && o !== Z && o.met[a] && o.met[b]) say(G, o.id, `${A.name} et ${Z.name} : ${w.toLowerCase()}.`, 'dip', { emp: a });
  }
  const canWar = (G, a, b) => (G.emp[a].truce[b] || 0) < G.day && G.emp[a].rel[b] !== 'war';
  // L'IA b répond à une proposition de a. Renvoie {ok, why}
  function answer(G, a, b, type, give, get) {
    const Z = G.emp[b], A = G.emp[a], at = Z.att[a], N = spec(Z).neg || {}, V = N.tech || 1, ratio = (power(G, A) + 20) / (power(G, Z) + 20);
    if (type !== 'map' && type !== 'tech' && (gateOf(G, a) || gateOf(G, b))) return { ok: false, why: gateOf(G, a) ? 'Pas tant que votre Portail sera ouvert.' : 'Rien ne nous arrêtera si près du but.' };
    if (type === 'peace') { const ok = at + (N.peace || 0) + (ratio - 1) * (N.str || 45) > -18 || rnd(G) < .08; return { ok, why: ok ? 'Que les armes se taisent.' : 'Votre sang n’a pas encore assez coulé.' }; }
    if (type === 'ally') { const ok = at > (N.ally || 35) && (!N.proud || ratio > 1); return { ok, why: ok ? 'Nos étoiles brilleront ensemble.' : 'Nous ne vous connaissons pas assez pour cela.' }; }
    if (type === 'tech') { const v = (give ? TECH[give].cost : 0) - (get ? TECH[get].cost : 0) * (at > 35 ? .8 : at > 0 ? 1 : 1.3) * V, ok = v >= 0 && at > -40 && A.rel[b] !== 'war'; return { ok, why: ok ? 'Le savoir gagne à circuler.' : A.rel[b] === 'war' || at <= -40 ? 'Nous ne partageons rien avec vous.' : 'Cet échange nous désavantage.' }; }
    if (type === 'map') { const ok = at > (N.map ?? -10) && A.rel[b] !== 'war'; return { ok, why: ok ? 'Voici nos cartes. Montrez les vôtres.' : 'Nos cartes restent secrètes.' }; }
  }
  function apply(G, a, b, type, give, get) {
    if (type === 'peace' || type === 'ally') setRel(G, a, b, type);
    if (type === 'tech') { if (give) { learn(G, G.emp[b], give); G.emp[b].att[a] += get ? 4 : 5 + TECH[give].tier * 4; } if (get) learn(G, G.emp[a], get); }
    if (type === 'map') { const k = { ...G.emp[a].known, ...G.emp[b].known }; G.emp[a].known = { ...k }; G.emp[b].known = { ...k }; G.emp[b].att[a] += 3; }
  }
  function propose(G, a, b, type, give, get) { const Z = G.emp[b]; if ((Z.irk || {})[a] === G.day + type) return { ok: false, why: 'Nous avons déjà répondu aujourd’hui.' }; const r = answer(G, a, b, type, give, get); if (r.ok) apply(G, a, b, type, give, get); else { (Z.irk ||= {})[a] = G.day + type; } return r; }
  function aiDiplomacy(G, e) {
    const mine = power(G, e) + 10, T = spec(e).temper;
    for (const o of G.emp) {
      if (o === e || !o.alive || !e.met[o.id]) continue; const r = e.rel[o.id], th = power(G, o) + 10;
      const near = colonies(G, o).some(p => G.sys[p.sys].adj.some(x => G.sys[x].planets.some(i => G.planets[i].owner === e.id)));
      e.att[o.id] += (r === 'ally' ? .15 : r === 'war' ? .1 : .06) - (near && r !== 'ally' ? .34 * T : 0) - (score(G, o) > score(G, e) * 1.6 ? .1 : 0); e.att[o.id] = Math.max(-100, Math.min(100, e.att[o.id]));
      const wars = Object.values(e.rel).filter(x => x === 'war').length;
      if (o.portalSeen && r === 'peace' && canWar(G, e.id, o.id) && rnd(G) < .35) { setRel(G, e.id, o.id, 'war'); continue; }
      if (r === 'peace' && canWar(G, e.id, o.id) && G.day > (o.ai ? 45 : [110, 75, 55, 45][G.diff]) && wars < 1 + (G.diff > 1) && rnd(G) < .05 * T * (.5 + G.diff * .4) && ((e.att[o.id] < -10 && mine > th * (1.15 - T * .2)) )) { setRel(G, e.id, o.id, 'war'); continue; }
      const offer = type => { if (o.ai) { if (answer(G, e.id, o.id, type).ok) apply(G, e.id, o.id, type); } else if (!G.offers.some(x => x.from === e.id)) G.offers.push({ from: e.id, to: o.id, type, day: G.day }); };
      if (r === 'war' && !o.portalSeen && !e.portalSeen && (th > mine * 1.3 || e.att[o.id] > 0) && rnd(G) < .04) offer('peace');
      if (r === 'peace' && e.att[o.id] > 40 && rnd(G) < .04) offer('ally');
      if (r === 'peace' && o.ai && e.att[o.id] > 0 && rnd(G) < .01) { const g = e.techs.filter(t => !o.techs.includes(t) && TECH[t].req.every(q => o.techs.includes(q))), h = o.techs.filter(t => !e.techs.includes(t) && TECH[t].req.every(q => e.techs.includes(q))); if (g.length && h.length) { const a = pick(G, g), b = pick(G, h); if (Math.abs(TECH[a].tier - TECH[b].tier) < 2) { learn(G, o, a); learn(G, e, b); } } }
    }
  }

  // --- Pouvoirs d'espèce --------------------------------------------------------------------
  function usePower(G, e) {
    if (G.day < e.ready) return false; const s = spec(e); e.ready = G.day + s.cd;
    ({ velyn() { for (const p of colonies(G, e)) p.pop = Math.max(p.pop, Math.min(yields(G, p).cap, p.pop + 2)); }, korr() { e.fx.ind = G.day + 5; }, oss() { const r = research(G, e) * 8; e.bank = (e.bank || 0) + r; if (!e.rq && e.ai) e.rq = aiTech(G, e); if (e.rq) { const u = Math.min(e.bank, TECH[e.rq].cost - (e.rp[e.rq] || 0)); e.rp[e.rq] = (e.rp[e.rq] || 0) + u; e.bank -= u; } }, aethi() { for (const x of fleet(G, e)) if (x.sys < 0) x.prog = 1e6; }, drak() { e.fx.rage = G.day + 4; }, myr() { for (const x of fleet(G, e)) x.hp = stats(x.d).hp; for (const p of colonies(G, e)) for (const q of p.queue) if (q.k === 's') { q.p = Math.min(shipCost(G, e, q.d) - 1, q.p + 60); break; } }, selen() { for (const o of G.emp) if (o !== e && e.rel[o.id] === 'war') setRel(G, e.id, o.id, 'peace'); }, umbr() { e.fx.eye = G.day + 9; } })[s.id]();
    say(G, e.id, `${s.power} : ${s.pdesc}`, 'sci', {}); return true;
  }

  // --- IA -------------------------------------------------------------------------------------
  function ai(G, e) {
    const cols = colonies(G, e); if (!cols.length) return; const v = vision(G, e), F = fleet(G, e), role = s => { const t = stats(s.d); return t.col ? 'col' : t.troops ? 'trp' : t.dmg ? 'war' : 'sct'; };
    const by = { col: [], trp: [], war: [], sct: [] }; for (const s of F) by[role(s)].push(s);
    const foes = G.emp.filter(o => o.alive && e.rel[o.id] === 'war'), raid = sid => sum(G.ships.filter(s => s.sys === sid && war(G, e.id, s.e) && v.has(sid)), s => strength(s.d)), danger = sid => raid(sid) + sum(G.sys[sid].planets, i => { const p = G.planets[i]; if (!war(G, e.id, p.owner)) return 0; const d = defense(G, p); return Math.sqrt((d.dmg + 1) * (p.hp + 1)); });
    // exploration
    const goal = new Set(F.flatMap(s => s.path.slice(-1)));
    for (const s of by.sct) if (s.sys >= 0 && !s.path.length) { const T = G.sys.filter(x => !e.known[x.id] && canSee(G, e, x.id) && !goal.has(x.id)).map(x => [x.id, route(G, e, s.sys, x.id)]).filter(x => x[1]); const b = best(T, x => -x[1].len); if (b) { order(G, [s], b[0]); goal.add(b[0]); } }
    // colonisation
    const claimed = new Set(by.col.map(s => s.goal).filter(x => x != null)), val = p => sum(p.tiles, t => t === 'k' ? .2 : t === 'w' ? 1 : 1.4) + (p.ruin ? 6 : 0);
    const targets = from => G.planets.filter(p => e.known[p.sys] && colonizable(G, e, p) && !claimed.has(p.id) && danger(p.sys) < 1).map(p => { const r = route(G, e, from, p.sys); return r && r.len < 130 ? [p, val(p) - r.len * .16 - (G.sys[p.sys].planets.some(i => G.planets[i].owner >= 0 && G.planets[i].owner !== e.id) ? 5 : 0)] : null; }).filter(Boolean);
    for (const s of by.col) { if (s.sys < 0 || s.path.length) continue; let p = s.goal != null ? G.planets[s.goal] : null; if (p && p.owner >= 0) p = null; if (p && s.sys === p.sys) { colonize(G, s, p); continue; } if (!p) { const t = best(targets(s.sys), x => x[1]); if (!t) continue; p = t[0]; s.goal = p.id; claimed.add(p.id); } if (s.sys === p.sys) colonize(G, s, p); else order(G, [s], p.sys); }
    // guerre
    if (e.plan && (G.planets[e.plan.p].owner < 0 || !war(G, e.id, G.planets[e.plan.p].owner) || G.day - e.plan.day > 70)) e.plan = null;
    const mine = cols.find(p => p.portal), home = mine || (G.planets[e.home].owner === e.id ? G.planets[e.home] : best(cols, p => p.pop));
    // le Portail ennemi le plus avancé est la cible de tous, même de celui qui garde le sien
    const gate = best(G.planets.filter(p => p.portal && war(G, e.id, p.owner)), p => -p.portal); if (gate) e.plan = { p: gate.id, day: G.day }; else { e.march = 0; if (mine) e.plan = null; }
    if (!e.plan && foes.length && !mine) { const T = G.planets.filter(p => war(G, e.id, p.owner) && e.known[p.sys]).map(p => [p, route(G, e, home.sys, p.sys)]).filter(x => x[1]); const b = best(T, x => -x[1].len * .7 - danger(x[0].sys) * .5 + x[0].pop * 2 + (x[0].portal ? 400 : 0)); if (b) e.plan = { p: b[0].id, day: G.day }; }
    const idle = by.war.filter(s => s.sys >= 0 && !s.path.length);
    // une flotte arrêtée devant un monde ennemi en fait sa nouvelle cible
    if (!gate && !mine) { const stop = best(idle.flatMap(s => G.sys[s.sys].planets).map(i => G.planets[i]).filter(p => war(G, e.id, p.owner)), p => -p.hp - p.pop); if (stop && !(e.plan && G.planets[e.plan.p].sys === stop.sys && G.planets[e.plan.p].hp <= 0)) e.plan = { p: stop.id, day: e.plan ? e.plan.day : G.day }; }
    const threat = best(cols.filter(p => raid(p.sys) > 0), p => p.pop), tgt = e.plan && G.planets[e.plan.p]; let needT = 0;
    if (tgt) needT = Math.ceil((defense(G, tgt).troops + 1) * (gate ? 1.6 : 1.25));
    if (threat && !e.march) { const near = idle.filter(s => s.sys !== threat.sys && !(tgt && s.sys === tgt.sys && tgt.hp <= 0)), tot = sum(by.war, s => strength(s.d)); if (tot > raid(threat.sys) * .7) order(G, near.filter(s => !tgt || s.sys !== tgt.sys), threat.sys); }
    if (gate) {
      // croisade : on se rassemble, puis tout le monde part à temps pour arriver avant la fin du décompte
      // S'il a son propre Portail, il laisse une garde : réduite si l'autre doit aboutir avant lui, forte sinon.
      const guard = new Set(); if (mine) { let k = sum(by.war, s => strength(s.d)) * (gate.portal <= mine.portal ? .2 : .6); for (const s of idle.slice().sort((a, b) => (b.sys === home.sys) - (a.sys === home.sys))) { if (k <= 0) break; guard.add(s); k -= strength(s.d); } order(G, [...guard].filter(s => s.sys !== home.sys), home.sys); }
      const T = by.trp.filter(s => s.sys >= 0 && !s.path.length), free = idle.filter(s => !guard.has(s)), here = free.filter(s => s.sys === home.sys), tr = sum(T, s => aboard(s)), r = route(G, e, home.sys, gate.sys), v = Math.min(99, ...free.concat(T).map(s => speed(G, s))), fly = r ? Math.ceil(r.len / v) + r.path.length : 99, left = 25 - (G.day - gate.portal);
      // Une vague partie et détruite : on se regroupe avant la suivante, puis tout part pour le dernier assaut.
      const away = F.some(s => (s.sys === gate.sys && !s.path.length) || s.path.at(-1) === gate.sys || (s.sys < 0 && s.to === gate.sys)); if (e.march && !away && left > fly + 3) e.march = 0;
      if (left <= fly + (e.wave === gate.portal ? 3 : 10) || (tr >= needT && sum(here, s => strength(s.d)) > danger(gate.sys) * 1.25)) { e.march = 1; if (free.length) e.wave = gate.portal; }
      const t = T.filter(s => s.sys === gate.sys && aboard(s)); if (gate.hp <= 0 && t.length && sum(t, aboard) >= defense(G, gate).troops * 1.1) invade(G, t, gate);
      if (G.planets[gate.id].owner !== e.id) { const go = free.concat(T); if (e.march) order(G, go.filter(s => s.sys !== gate.sys), gate.sys); else if (!threat) order(G, go.filter(s => s.sys !== home.sys), home.sys); }
    } else if (tgt) {
      const at = idle.filter(s => s.sys === tgt.sys), stage = home.sys, here = idle.filter(s => s.sys === stage), tr = by.trp.filter(s => s.sys >= 0 && !s.path.length), pw = sum(here, s => strength(s.d));
      if (at.length) { const t = by.trp.filter(s => s.sys === tgt.sys); if (tgt.hp <= 0 && sum(t, s => stats(s.d).troops) >= needT * .85) invade(G, t, tgt); else if (tr.length) order(G, tr.filter(s => s.sys !== tgt.sys), tgt.sys); }
      if (threat && !at.length) {} else if (pw > danger(tgt.sys) * 1.25 && here.length > 1) order(G, here.concat(tr.filter(s => s.sys === stage)), tgt.sys); else order(G, idle.filter(s => s.sys !== stage && s.sys !== tgt.sys), stage);
    } else if (!threat) order(G, idle.filter(s => s.sys !== home.sys), home.sys);
    // chantiers
    const yards = cols.filter(p => p.orb.includes('chantier') && !p.queue.some(q => q.k === 's')).sort((a, b) => yields(G, b).ind - yields(G, a).ind), room = fleetCap(G, e) - fleetUse(G, e);
    const making = r => sum(cols, p => p.queue.filter(q => q.k === 's' && q.d.role === r).length), unexplored = G.sys.some(x => !e.known[x.id] && canSee(G, e, x.id));
    for (const p of yards.slice(0, 3)) {
      if (room <= 0) break; let r = null;
      if (unexplored && by.sct.length + making('scout') < (G.day > 12 ? 2 : 1)) r = 'scout';
      else if (by.col.length + making('colony') < 1 + Math.floor(cols.length / 4) && targets(p.sys).some(t => t[1] > -2)) r = 'colony';
      else if (tgt && has(e, 'a2') && sum(by.trp, s => stats(s.d).troops) + making('troop') * 9 < needT && by.war.length > 1) r = 'troop';
      else if (yields(G, p).ind > 9 && fleetUse(G, e) < fleetCap(G, e) * (gate || mine ? 1 : foes.length ? .8 : .55) && (foes.length || rnd(G) < .25)) r = 'war';
      if (r) enqueue(G, p, { k: 's', d: autoDesign(G, e, r) }, r !== 'war' || !!foes.length);
    }
    // retrait des vieux vaisseaux quand la flotte est pleine
    if (room <= 0) { const o = best(by.war.filter(s => s.sys >= 0), s => -strength(s.d) / HULLS[s.d.hull].size); if (o && strength(o.d) / HULLS[o.d.hull].size < strength(autoDesign(G, e, 'war')) / HULLS[autoDesign(G, e, 'war').hull].size * .5) G.ships = G.ships.filter(s => s !== o); }
    if (!unexplored) for (const s of by.sct.slice(1)) G.ships = G.ships.filter(x => x !== s);
    if (G.day >= e.ready && (!['drak', 'selen'].includes(e.sp) || foes.length)) usePower(G, e);
    aiDiplomacy(G, e);
  }

  // Exploration automatique des vaisseaux du joueur marqués « auto »
  function autoScout(G, e) {
    const goal = new Set(fleet(G, e).flatMap(s => s.path.slice(-1)));
    for (const s of fleet(G, e)) if (s.auto && s.sys >= 0 && !s.path.length) {
      const b = best(G.sys.filter(x => !e.known[x.id] && canSee(G, e, x.id) && !goal.has(x.id)).map(x => [x.id, route(G, e, s.sys, x.id)]).filter(x => x[1]), x => -x[1].len);
      if (b) { order(G, [s], b[0]); goal.add(b[0]); } else { s.auto = 0; say(G, e.id, `« ${s.d.name} » n’a plus rien à explorer.`, 'exp', { sys: s.sys }); }
    }
  }

  // --- Tour de jeu ------------------------------------------------------------------------------
  function checkAlive(G) { for (const e of G.emp) if (e.alive && !G.planets.some(p => p.owner === e.id)) { e.alive = 0; note(G, 'dead', { a: e.id }); G.ships = G.ships.filter(s => s.e !== e.id); G.offers = G.offers.filter(o => o.from !== e.id); for (const o of G.emp) if (o !== e) say(G, o.id, `Les ${e.name} ont disparu de la galaxie.`, 'dip', {}); } }
  function victory(G) {
    if (G.over) return; const live = G.emp.filter(e => e.alive), tot = sum(G.planets, p => p.pop);
    if (live.length === 1) G.over = { win: live[0].id, how: 'conquête' };
    for (const e of live) { const part = sum(colonies(G, e), p => p.pop) / tot; if (e.ai && part > .45 && G.day > 40 && !e.warned) { e.warned = 1; for (const o of live) say(G, o.id, `Les ${e.name} réunissent déjà ${Math.round(part * 100)} % de la population. À 60 %, ils domineront la galaxie.`, 'war', { emp: e.id }); } if (part < .4) e.warned = 0; }
    for (const e of live) { const c = colonies(G, e); if (c.length >= 10 && sum(c, p => p.pop) > tot * .6) G.over ||= { win: e.id, how: 'domination' }; if (c.some(p => p.portal && G.day - p.portal >= 25)) G.over ||= { win: e.id, how: 'ascension' }; }
    if (live.length > 1 && G.day > 80) for (const e of live) if (!e.ai && live.every(o => o === e || e.rel[o.id] === 'ally')) G.over ||= { win: e.id, how: 'concorde' };
    const h = G.emp.find(e => !e.ai); if (!G.over && h && !h.alive) G.over = { win: best(live, e => score(G, e)).id, how: 'conquête' };
  }
  function endTurn(G) {
    if (G.over && !G.free) return G; const h = beginTurn(G);
    for (const sid of h) globalThis.Tactics.auto(G, sid, G.emp.find(e => !e.ai).id);
    return finishTurn(G);
  }
  // Le tour se joue en deux temps : les batailles du joueur (G.pend) se règlent entre les deux.
  function beginTurn(G) {
    G.offers = G.offers.filter(o => G.day - o.day < 5);
    for (const e of G.emp) if (e.alive) e.ai ? ai(G, e) : autoScout(G, e);
    moveShips(G); const me = G.emp.find(e => !e.ai);
    G.pend = me && me.alive ? G.sys.filter(s => globalThis.Tactics.engaged(G, s.id, me.id)).map(s => s.id) : [];
    battles(G, G.pend); return G.pend.slice();
  }
  function finishTurn(G) {
    G.pend = []; mend(G); contacts(G);
    for (const e of G.emp) if (e.alive) { study(G, e); produce(G, e); if (G.day % 5 === 0) e.hist.push(score(G, e)); e.portalSeen = colonies(G, e).some(p => p.portal) ? 1 : 0; } rally(G); rumour(G);
    checkAlive(G); G.day++; victory(G); if (!G.over || G.free) globalThis.Events?.roll(G); return G;
  }
  return { note, mobil, newGame, autoScout, beginTurn, finishTurn, rnd, say, spawn, endTurn, yields, growNeed, research, defense, stats, shipCost, strength, power, fleetCap, fleetUse, score, autoDesign, vision, seenShips, canSee, route, order, speed, laneOf, laneLen, colonizable, colonize, invade, aboard, portals, itemInfo, canBuild, enqueue, govPick, available, nextFor, setRel, canWar, propose, apply, usePower, spec, has, colonies, fleet, war, fx, threatened, learn, sum };
})();
