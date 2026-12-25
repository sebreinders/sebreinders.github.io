// Événements à choix du joueur. L'état ne garde que { id, p, o } ; textes et effets sont ici.
globalThis.Events = (() => {
  const E = globalThis.Engine, r = G => E.rnd(G), cols = (G, e) => E.colonies(G, e);
  const buf = (G, p, k, m, days) => { p.buf = (p.buf || []).filter(b => b.until >= G.day); p.buf.push({ k, m, until: G.day + days - 1 }); };
  const all = (G, e, k, m, d) => cols(G, e).forEach(p => buf(G, p, k, m, d));
  const bank = (G, e, days) => { const n = Math.round(E.research(G, e) * days) + 10; e.bank = (e.bank || 0) + n; return n; };
  const spend = (G, e, days) => { const t = e.rq; if (t) e.rp[t] = Math.max(0, (e.rp[t] || 0) - E.research(G, e) * days); };
  const push = (G, p, n) => { p.store = (p.store || 0); p.gift = (p.gift || 0) + n; };
  const de = n => (/^[aeiouyhéèêàâîôûAEIOUYHÉÈÊÀÂÎÔÛ]/.test(n) ? 'd’' : 'de ') + n;
  const L = [
    { id: 'spores', t: 'Spores dans les serres', x: (p) => `Une moisissure lumineuse envahit les cultures de ${p.name}. Elle abîme les récoltes, mais fascine les botanistes.`, o: [
      ['Tout brûler', 'Prospérité réduite de moitié ici pendant 5 jours.', (G, e, p) => { buf(G, p, 'pro', .5, 5); return 'Les serres repartent de zéro, saines.'; }],
      ['L’étudier', 'Une chance sur deux de gagner 6 jours de recherche, sinon 1 habitant perdu.', (G, e, p) => { if (r(G) < .5) return `La moisissure livre ses secrets : ${bank(G, e, 6)} points de recherche.`; p.pop = Math.max(1, p.pop - 1); return 'L’étude tourne mal. Un quartier entier est évacué.'; }]] },
    { id: 'greve', t: 'Les ateliers s’arrêtent', c: (G, e, p) => p.pop >= 5, x: p => `Les ouvriers ${de(p.name)} posent leurs outils. Ils demandent du repos et de meilleurs logements.`, o: [
      ['Accorder dix jours plus calmes', 'Industrie −25 %, prospérité +50 % ici pendant 10 jours.', (G, e, p) => { buf(G, p, 'ind', .75, 10); buf(G, p, 'pro', 1.5, 10); return 'Les rues se remplissent d’enfants et de musique.'; }],
      ['Refuser', 'Une chance sur deux que tout rentre dans l’ordre, sinon industrie nulle 6 jours.', (G, e, p) => { if (r(G) < .5) return 'Le travail reprend dès le lendemain, à contrecœur.'; buf(G, p, 'ind', .05, 6); return 'La grève se durcit. Plus une machine ne tourne.'; }]] },
    { id: 'epave', t: 'Une épave à la dérive', x: (p, s) => `Un vaisseau très ancien traverse le système ${de(s.name)}. Sa coque est intacte et ses soutes sont scellées.`, o: [
      ['La remettre en état', 'Vous gagnez un vaisseau de guerre.', (G, e, p) => { E.spawn(G, e, { ...E.autoDesign(G, e, 'war'), name: 'Revenant', role: '' }, p.sys); return 'Le « Revenant » rejoint votre flotte.'; }],
      ['Démonter ses moteurs', 'Gagne 5 jours de recherche.', (G, e) => `Vos savants en tirent ${bank(G, e, 5)} points de recherche.`]] },
    { id: 'refugies', t: 'Des réfugiés demandent asile', x: p => `Un convoi venu d’un monde mort se met en orbite autour ${de(p.name)}.`, o: [
      ['Les accueillir', '+3 habitants ici, mais industrie −20 % pendant 8 jours.', (G, e, p) => { p.pop += Math.max(1, Math.min(3, E.yields(G, p).cap + 1 - p.pop)); buf(G, p, 'ind', .8, 8); return 'De nouvelles langues résonnent sur les marchés.'; }],
      ['Les guider ailleurs', 'Les empires connus apprécient votre geste.', (G, e) => { for (const o of G.emp) if (o !== e && e.met[o.id]) o.att[e.id] += 6; return 'Le convoi trouve refuge plus loin et parle de vous en bien.'; }]] },
    { id: 'filon', t: 'Un filon sous la croûte', x: p => `Les sondes révèlent un métal rare sous ${p.name}. Le gisement est instable.`, o: [
      ['Exploiter vite', 'Industrie doublée ici 8 jours. Un risque sur quatre de perdre 2 habitants.', (G, e, p) => { buf(G, p, 'ind', 2, 8); if (r(G) < .25) { p.pop = Math.max(1, p.pop - 2); return 'Le métal afflue, mais une galerie s’effondre.'; } return 'Le métal afflue dans les hangars.'; }],
      ['Exploiter prudemment', 'Industrie +35 % ici pendant 14 jours.', (G, e, p) => { buf(G, p, 'ind', 1.35, 14); return 'Les foreuses avancent lentement et sûrement.'; }]] },
    { id: 'prophete', t: 'La voix du désert', c: (G, e) => cols(G, e).length > 2, x: p => `Sur ${p.name}, une prophétesse attire des foules. Elle dit entendre les voies chanter.`, o: [
      ['L’inviter à la capitale', 'Prospérité +30 % partout, recherche −15 %, pendant 10 jours.', (G, e) => { all(G, e, 'pro', 1.3, 10); all(G, e, 'res', .85, 10); return 'Votre peuple chante avec elle.'; }],
      ['L’interroger scientifiquement', 'Révèle toute la galaxie pendant 6 jours.', (G, e) => { e.fx.eye = G.day + 5; return 'Elle entend vraiment les voies. Vos cartes s’illuminent.'; }]] },
    { id: 'sonde', t: 'Un signal codé', c: (G, e) => Object.keys(e.met).length > 0, x: (p, s, o) => `Vos antennes captent les archives d’un vaisseau des ${o.name}. Ils ignorent que vous les lisez.`, foe: 1, o: [
      ['Copier les archives', 'Une technologie à portée si possible. Un risque sur trois d’être découvert.', (G, e, p, o) => { const T = globalThis.DATA.TECH, l = o.techs.filter(t => !e.techs.includes(t) && T[t].req.every(q => e.techs.includes(q))).sort((a, b) => T[a].tier - T[b].tier); let s; if (l.length) { E.learn(G, e, l[0]); s = `Vous apprenez : ${T[l[0]].name}.`; } else s = `Rien d’inédit, mais ${bank(G, e, 3)} points de recherche.`; if (r(G) < .34) { o.att[e.id] -= 25; s += ` Les ${o.name} l’ont su et sont furieux.`; } return s; }],
      ['Les prévenir de la fuite', 'Leur humeur envers vous s’améliore nettement.', (G, e, p, o) => { o.att[e.id] += 18; return `Les ${o.name} vous remercient de votre loyauté.`; }]] },
    { id: 'tempete', t: 'Tempête d’ions', x: (p, s) => `Une tempête frappe ${s.name}. Les boucliers civils ne tiendront pas partout.`, o: [
      ['Protéger la population', 'Industrie de ce monde à l’arrêt pendant 4 jours.', (G, e, p) => { buf(G, p, 'ind', .05, 4); return 'Tout le monde est à l’abri. Les machines attendront.'; }],
      ['Protéger les usines', '1 habitant perdu, industrie +20 % pendant 5 jours.', (G, e, p) => { p.pop = Math.max(1, p.pop - 1); buf(G, p, 'ind', 1.2, 5); return 'Les usines ont tenu. Pas tous les quartiers.'; }]] },
    { id: 'genie', t: 'Une enfant prodige', x: p => `À ${p.name}, une enfant corrige les équations de vos meilleurs savants.`, o: [
      ['Lui confier un laboratoire', 'Recherche +50 % sur ce monde pendant 15 jours.', (G, e, p) => { buf(G, p, 'res', 1.5, 15); return 'Elle réclame des crayons, beaucoup de crayons.'; }],
      ['Lui faire visiter l’empire', 'Prospérité +20 % partout pendant 10 jours.', (G, e) => { all(G, e, 'pro', 1.2, 10); return 'Partout, les écoles se remplissent.'; }]] },
    { id: 'mutins', t: 'Mutinerie à bord', c: (G, e) => E.fleet(G, e).filter(s => E.stats(s.d).dmg).length > 2, x: () => 'Un équipage refuse d’obéir. Les autres regardent comment vous allez réagir.', o: [
      ['Négocier', 'Industrie −10 % partout pendant 6 jours pour payer les soldes.', (G, e) => { all(G, e, 'ind', .9, 6); return 'Les soldes sont payées, l’ordre revient.'; }],
      ['Les laisser partir', 'Vous perdez votre vaisseau de guerre le plus faible.', (G, e) => { const s = E.fleet(G, e).filter(x => E.stats(x.d).dmg).sort((a, b) => E.strength(a.d) - E.strength(b.d))[0]; if (s) G.ships = G.ships.filter(x => x !== s); return s ? `« ${s.d.name} » disparaît dans une voie, pour toujours.` : 'Ils sont déjà partis.'; }]] },
    { id: 'marche', t: 'La caravane des marchands', x: (p) => `Des marchands sans patrie s’arrêtent à ${p.name}. Ils achètent du savoir et vendent des machines.`, o: [
      ['Acheter des machines', 'Avance la construction ici de 80 points, coûte 3 jours de recherche.', (G, e, p) => { spend(G, e, 3); push(G, p, 80); return 'Les cales se vident sur vos chantiers.'; }],
      ['Leur acheter des cartes', 'Les systèmes voisins de vos frontières sont révélés.', (G, e) => { let n = 0; for (const s of G.sys) if (!e.known[s.id] && E.canSee(G, e, s.id)) { e.known[s.id] = 1; n++; } return n ? `${n} systèmes ajoutés à vos cartes.` : 'Leurs cartes sont plus vieilles que les vôtres.'; }]] },
    { id: 'frontiere', t: 'Incident de frontière', c: (G, e) => G.emp.some(o => o !== e && o.alive && e.met[o.id] && e.rel[o.id] === 'peace'), foe: 1, peace: 1, x: (p, s, o) => `Une patrouille des ${o.name} a tiré sur l’un de vos cargos. Ils parlent d’une erreur.`, o: [
      ['Accepter leurs excuses', 'L’humeur des deux peuples s’améliore.', (G, e, p, o) => { o.att[e.id] += 12; return 'L’affaire est close autour d’un verre.'; }],
      ['Exiger réparation', 'Une chance sur deux d’obtenir 100 points de construction, sinon leur humeur se dégrade.', (G, e, p, o) => { if (r(G) < .5) { push(G, p, 100); return `Ils paient. Les machines arrivent à ${p.name}.`; } o.att[e.id] -= 18; return 'Ils quittent la table en silence.'; }]] },
    { id: 'jardin', t: 'La forêt qui marche', c: (G, e, p) => p.tiles.includes('k'), x: p => `Sur ${p.name}, une forêt avance d’un kilomètre par nuit et rend fertile le sol stérile.`, o: [
      ['La laisser passer', 'Une case stérile devient fertile. Industrie −30 % ici pendant 6 jours.', (G, e, p) => { p.tiles[p.tiles.indexOf('k')] = 'g'; buf(G, p, 'ind', .7, 6); return 'Là où il n’y avait que pierre, une prairie pousse.'; }],
      ['En prélever des graines', 'Prospérité +50 % ici pendant 12 jours.', (G, e, p) => { buf(G, p, 'pro', 1.5, 12); return 'Les graines prennent dans toutes les serres.'; }]] }
  ];
  const get = id => L.find(x => x.id === id);
  function roll(G) {
    const e = G.emp.find(x => !x.ai); if (!e || !e.alive || G.event || G.day < 14 || G.day < (G.evNext || 0) || r(G) > .12) return;
    const C = cols(G, e), p = C[Math.floor(r(G) * C.length)], seen = G.evSeen ||= [], foe = pc => G.emp.filter(o => o !== e && o.alive && e.met[o.id] && (!pc || e.rel[o.id] === 'peace'));
    const pool = L.filter(x => !seen.includes(x.id) && (!x.c || x.c(G, e, p)) && (!x.foe || foe(x.peace).length)); if (!pool.length) { G.evSeen = seen.slice(-3); return; }
    const x = pool[Math.floor(r(G) * pool.length)], F = foe(x.peace); G.event = { id: x.id, p: p.id, o: x.foe ? F[Math.floor(r(G) * F.length)].id : -1 }; seen.push(x.id); G.evNext = G.day + 12;
  }
  function view(G) { const v = G.event, x = v && get(v.id); return x && { title: x.t, text: x.x(G.planets[v.p], G.sys[G.planets[v.p].sys], G.emp[v.o]), opts: x.o.map(o => [o[0], o[1]]) }; }
  function choose(G, i) { const v = G.event, x = get(v.id), e = G.emp.find(q => !q.ai); G.event = null; E.note(G, 'evt', { n: x.t }); const t = x.o[i][2](G, e, G.planets[v.p], G.emp[v.o]); E.say(G, e.id, `${x.t} : ${t}`, 'evt', { planet: v.p }); return t; }
  return { roll, view, choose, list: L };
})();
