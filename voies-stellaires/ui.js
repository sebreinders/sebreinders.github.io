// Interface : écrans, panneaux et actions du joueur.
{
  const E = globalThis.Engine, D = globalThis.DATA, A = globalThis.ART, M = globalThis.StarMap, $ = id => document.getElementById(id);
  const Snd = globalThis.Sound, { B, O, C, HULLS, TECH } = D, ic = A.icon, KEY = 'voies-stellaires';
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), f0 = n => Math.round(n).toLocaleString('fr-FR'), f1 = n => (Math.round(n * 10) / 10).toLocaleString('fr-FR');
  const plural = (n, s, p) => `${f0(n)} ${n > 1 ? p || s + 's' : s}`;
  const TC = { w: ['#d9d2bd', 'Neutre'], r: ['#f0795a', 'Industrie'], b: ['#6db7ea', 'Recherche'], g: ['#8bcb60', 'Prospérité'], k: ['#33413e', 'Stérile'] };
  const CARD = globalThis.ShipCard;
  let G = null, me = null, view = 'map', pid = -1, slot = null, pickd = new Set(), design = null, shipTab = 'fleet', fleetF = 'all', fresh = [], running = 0, trade = {}, hideGoals = false, inSys = false;
  const setup = { sp: 'oss', size: 40, foes: 3, diff: 1 };
  try { Object.assign(setup, JSON.parse(localStorage.getItem(KEY + '-reglages') || '{}')); } catch { }

  // --- Sauvegarde ---
  const pack = () => JSON.stringify(G);
  function save() { try { localStorage.setItem(KEY, pack()); } catch { } }
  function load(txt) { const g = JSON.parse(txt); if (!g || g.v !== 1 || !Array.isArray(g.sys) || !Array.isArray(g.emp) || !g.emp.some(e => !e.ai)) throw Error(); return g; }
  function saved() { try { const t = localStorage.getItem(KEY); return t ? load(t) : null; } catch { return null; } }
  // Parties d'avant la règle « une colonie par module » : rend une fois le vaisseau consommé avec un module inutilisé.
  function giveBack() {
    if (G.made) return giveWar(); G.made = 3; const s = G.sys.find(x => x.name === 'Acrux'); if (!s || !G.planets.some(p => p.sys === s.id && p.owner === me.id)) return null;
    const n = d => d.comps.filter(c => c === 'col').length, m = me.designs.find(d => n(d) > 1), d = JSON.parse(JSON.stringify(m || E.autoDesign(G, me, 'colony'))); while (n(d) > 1) d.comps.splice(d.comps.indexOf('col'), 1); delete d.role;
    const x = E.spawn(G, me, d, s.id); E.say(G, me.id, `Le vaisseau « ${d.name} » vous est rendu à Acrux, avec son module colonial inutilisé.`, 'exp', { sys: s.id }); return x;
  }
  // Parties d'avant la règle « un vaisseau armé survit au débarquement » : rend les vaisseaux de guerre consommés par une invasion.
  function giveWar() {
    if (G.made >= 3) return null; G.made = 3; let x = null, n = 0;
    for (const d of me.designs) {
      const t = E.stats(d); if (d.role || !t.troops || !t.dmg) continue;
      const built = G.log.filter(l => l.kind === 'bld' && l.text.endsWith(` a lancé « ${d.name} ».`)); if (!built.length) continue;
      const since = G.log.slice(G.log.indexOf(built[0])), lost = E.sum(since, l => +(/^Combat .*Pertes : (\d+) chez nous/.exec(l.text) || [0, 0])[1]), won = since.filter(l => l.kind === 'war' && l.text.endsWith(' est à nous !'));
      let miss = Math.min(won.length, built.length - G.ships.filter(s => s.e === me.id && s.d.name === d.name).length - lost); if (!(miss > 0)) continue;
      const p = G.planets[won[won.length - 1].planet], h = p.owner === me.id ? p : G.planets.find(q => q.owner === me.id); if (!h) continue;
      while (miss-- > 0) { x = E.spawn(G, me, d, h.sys); x.sent = 3; n++; }
    }
    if (x) { x.many = n; E.say(G, me.id, `${n > 1 ? `${n} vaisseaux de guerre vous sont rendus` : `Le vaisseau « ${x.d.name} » vous est rendu`} à ${G.sys[x.sys].name}.`, 'exp', { sys: x.sys }); } return x;
  }
  function start(g) { inSys = false; G = g; me = G.emp.find(e => !e.ai); Snd.theme(me.sp); Snd.mood(G.planets.some(p => p.portal) ? 'tense' : 'calm'); const back = giveBack(); view = 'map'; pickd.clear(); fresh = []; M.S.demo = false; M.S.G = G; M.S.me = me; M.S.aim = null; M.reset(); M.cam.zoom = 1.9; const h = G.planets.find(p => p.owner === me.id) || G.planets[0]; M.S.sel = h.sys; M.focus(G.sys[h.sys], true); sync(); render(); save(); before = new Set(G.log); if (back) { M.S.sel = back.sys; M.focus(G.sys[back.sys], true); pickd.add(back.id); render(); } if (G.pend?.length) nextBattle(); else if (G.event) showEvent(); else if (back?.many) { const n = back.many; delete back.many; save(); modal(`<div class="col"><h2>${n > 1 ? 'Vos vaisseaux sont' : 'Votre vaisseau est'} de retour</h2><p>${n > 1 ? `${n} vaisseaux de guerre avaient disparu` : `« ${esc(back.d.name)} » avait disparu`} en envahissant une planète. ${n > 1 ? 'Ils vous attendent' : 'Il vous attend'} à ${esc(G.sys[back.sys].name)}, sans troupes à bord : trois jours dans un système où vous avez un chantier naval suffisent pour en reprendre.</p><button class="go" data-a="close">Merci !</button></div>`); } else if (back) modal(`<div class="col"><h2>Votre vaisseau est de retour</h2><p>« ${esc(back.d.name)} » vous attend à Acrux, avec le module colonial qui n’avait pas servi. Il peut fonder une colonie.</p><button class="go" data-a="close">Merci !</button></div>`); }
  function sync() { M.S.vis = E.vision(G, me); M.S.seen = E.seenShips(G, me, M.S.vis); M.S.ships = G.ships.filter(s => pickd.has(s.id)); M.redraw(); }

  // --- Petits éléments ---
  let tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); }
  let opened = 0; // une fenêtre ignore les touches pendant un court instant, pour ne pas valider un choix en tapant vite
  function modal(html, wide) { opened = performance.now(); $('modal').innerHTML = `<div role="dialog" aria-modal="true" class="${wide ? 'wide' : ''}">${html}</div>`; $('modal').hidden = false; $('modal').querySelector('button')?.focus({ preventScroll: true }); }
  function closeModal() { $('modal').hidden = true; $('modal').innerHTML = ''; }
  const locked = () => G && ((G.over && !G.free) || G.event || G.pend?.length);
  let yes = null; function ask(t, p, label, fn) { yes = fn; modal(`<div class="col"><h2>${esc(t)}</h2><p>${esc(p)}</p><div class="row"><button class="go" data-a="yes">${esc(label)}</button><button data-a="close">Annuler</button></div></div>`); }
  const own = o => o >= 0 ? `<i class="own" style="background:${G.emp[o].color}"></i>` : '';
  const seenOwner = p => M.S.vis.has(p.sys) ? p.owner : (me.mem || {})[p.id] ?? -1;
  const head = (t, x = '') => `<div class="hd"><h2>${t}</h2><span class="sp"></span>${x}<button class="sq" data-a="go" data-v="map" aria-label="Fermer">${ic('x')}</button></div>`;
  const pct = (a, b) => Math.max(0, Math.min(100, a / b * 100));

  // --- Bandeaux ---
  function hud() {
    const cols = E.colonies(G, me), y = cols.map(p => E.yields(G, p)), ind = E.sum(y, v => v.ind), res = E.sum(y, v => v.res), pop = E.sum(cols, p => p.pop), t = me.rq && TECH[me.rq], sp = E.spec(me);
    $('top').innerHTML = `<button class="pf" data-a="power" aria-label="Pouvoir de l'espèce">${A.portrait(me.sp, me.color)}</button><span class="day">Jour ${G.day}</span>
      <span class="st" title="Industrie totale">${ic('ind', 'i')}${f0(ind)}</span><span class="st" title="Recherche par jour">${ic('res', 'r')}${f0(res)}</span><span class="st" title="Population">${ic('pop', 'c')}${f0(pop)}</span><span class="st sm" title="Flotte / capacité">${ic('ship')}${E.fleetUse(G, me)}/${E.fleetCap(G, me)}</span>
      ${gatePill()}<button class="sm" data-a="power" ${G.day < me.ready ? '' : 'style="border-color:var(--sel)"'}>${ic('power', 'c')} ${G.day < me.ready ? 'J-' + (me.ready - G.day) : sp.power}</button>
      <button class="rq" data-a="go" data-v="tech">${t ? `<span>${esc(t.name)}, ${plural(Math.ceil((t.cost - (me.rp[me.rq] || 0)) / Math.max(.1, res)), 'jour')}</span><div class="bar"><i style="width:${pct(me.rp[me.rq] || 0, t.cost)}%;background:var(--res)"></i></div>` : '<span class="bad">Choisir une recherche</span>'}</button>`;
    const off = G.offers.length, tabs = [['map', 'galaxy', 'Galaxie'], ['cols', 'planet', 'Colonies'], ['tech', 'res', 'Recherche'], ['ships', 'ship', 'Vaisseaux'], ['dip', 'dip', 'Diplomatie', off], ['log', 'log', 'Journal'], ['menu', 'menu', 'Menu']];
    $('nav').innerHTML = tabs.map(([v, i, n, k]) => `<button class="tab ${view === v || (v === 'cols' && view === 'planet') ? 'on' : ''}" data-a="go" data-v="${v}" aria-label="${n}">${ic(i)}<span>${n}</span>${k ? `<b class="n">${k}</b>` : ''}</button>`).join('') + `<span class="sp"></span><button class="sq" data-a="skip" title="Avancer jusqu'au prochain événement" aria-label="Avancer jusqu'au prochain événement">${ic(running ? 'x' : 'skip')}</button><button class="go" data-a="turn">Jour suivant</button>`;
  }
  function goals() {
    const cols = E.colonies(G, me), L = [['Choisir une recherche', me.rq || me.techs.length], ['Lancer une construction sur votre capitale', G.planets[me.home].queue.length || G.planets[me.home].b.filter(Boolean).length > 4], ['Envoyer la Sonde explorer une étoile voisine', Object.keys(me.known).length > 1], ['Fonder une colonie avec l’Arche', cols.length > 1], ['Rencontrer un autre empire', Object.keys(me.met).length]];
    if (hideGoals || L.every(x => x[1]) || G.day > 60) return ''; if (small()) return `<div class="goals one"><b>${L.filter(x => x[1]).length}/${L.length}</b><span>${L.find(x => !x[1])[0]}</span><button class="sq bare" data-a="hidegoals" aria-label="Masquer les premiers pas">${ic('x')}</button></div>`; return `<div class="goals"><div class="row nw"><h3 class="sp">Premiers pas</h3><button class="sq bare" data-a="hidegoals" aria-label="Masquer">${ic('x')}</button></div><ul>${L.map(x => `<li class="${x[1] ? 'ok' : ''}">${x[0]}</li>`).join('')}</ul></div>`;
  }
  const small = () => innerWidth <= 820;
  const evBtn = (l, i) => `<button class="ev ${l.kind === 'war' ? 'war' : ''}" data-a="ev" data-i="${i}">${ic(l.kind)}<span>${esc(l.text)}</span></button>`;
  // Portails de l'Ascension : qui, où, dans combien de temps.
  const gateAt = p => me.known[p.sys] ? `${esc(p.name)}` : 'un monde encore inexploré';
  const gateWhen = x => x.open ? `victoire dans ${plural(x.left, 'jour')}` : `ouverture dans ${plural(x.left, 'jour')} environ`;
  const gateBar = () => view !== 'map' ? '' : E.portals(G).map(x => `<button class="ev gate" data-a="gate" data-p="${x.p.id}">${ic('portail')}<b class="cd">${x.open ? '' : '~'}${x.left} j</b><span><b>${x.e === me ? 'Votre Portail' : 'Portail ' + esc(x.e.name)}</b> ${x.open ? 'ouvert' : 'en chantier'}, ${gateAt(x.p)}</span></button>`).join('');
  // Décompte visible sur tous les écrans : un Portail ouvert d'abord, le vôtre avant les autres, sinon votre chantier.
  function gatePill() {
    const x = E.portals(G).filter(x => x.open || x.e === me).sort((a, b) => b.open - a.open || (b.e === me) - (a.e === me) || a.left - b.left)[0]; if (!x) return '';
    const t = `${x.e === me ? 'Votre Portail' : 'Portail ' + esc(x.e.name)} : ${gateWhen(x)}`; return `<button class="gp ${x.e === me ? '' : 'foe'}" data-a="gate" data-p="${x.p.id}" title="${t}" aria-label="${t}">${ic('portail')}${x.open ? '' : '~'}${x.left} j</button>`;
  }
  const gateHere = p => E.portals(G).filter(x => x.p === p).map(x => `<div class="plate col gh"><h3>Portail de l’Ascension</h3><div class="row nw"><b class="cd">${x.open ? '' : '~'}${plural(x.left, 'jour')}</b><span>${x.open ? (x.e === me ? 'avant votre victoire' : 'avant leur victoire') : 'avant l’ouverture'}</span></div><div class="bar"><i style="width:${x.open ? pct(25 - x.left, 25) : pct(x.done, 1)}%;background:#d58be8"></i></div><small>${x.open ? (x.e === me ? `Ouvert depuis ${plural(25 - x.left, 'jour')} sur 25. Si la planète est conquise, le Portail est détruit.` : 'Conquérez cette planète pour détruire le Portail.') : `Chantier fait à ${f0(x.done * 100)} %. Une fois ouvert, il faut le tenir 25 jours.`}</small></div>`).join('');
  function gatePlate() {
    const L = E.portals(G); return `<div class="plate col"><h3>Portails de l’Ascension</h3>${L.length ? '' : '<small>Personne n’en construit pour l’instant.</small>'}${L.map(x => `<div class="row"><span class="sp">${own(x.e.id)}<b>${x.e === me ? 'Vous' : esc(x.e.name)}</b>, ${gateAt(x.p)}<br><small class="${x.e === me ? '' : 'bad'}">${x.open ? 'Ouvert' : `En chantier, ${f0(x.done * 100)} %`} : ${gateWhen(x)}.</small></span>${me.known[x.p.sys] ? `<button data-a="gate" data-p="${x.p.id}">Voir</button>` : ''}</div>`).join('')}<small>Un empire gagne s’il tient son Portail ouvert 25 jours. Dès l’ouverture, tous les autres lui déclarent la guerre. Conquérir la planète détruit le Portail.</small></div>`;
  }
  // Guerres et alliances entre les empires connus, les vôtres d'abord.
  const linked = (e, r) => G.emp.filter(o => o !== e && o.alive && e.rel[o.id] === r && (o === me || me.met[o.id]));
  const nameOf = e => `<span class="nm">${own(e.id)}${e === me ? 'Vous' : esc(e.name)}</span>`;
  function warPlate() {
    const K = [me, ...G.emp.filter(e => e !== me && e.alive && me.met[e.id])], pairs = r => K.flatMap((a, i) => K.slice(i + 1).filter(b => a.rel[b.id] === r).map(b => [a, b]));
    const row = (L, w, c) => L.map(([a, b]) => `<div class="duo ${a === me ? 'me' : ''}">${nameOf(a)}<b class="${c}">${w}</b>${nameOf(b)}</div>`).join(''), W = pairs('war'), Y = pairs('ally');
    return `<div class="plate col"><h3>Qui est en guerre</h3>${W.length ? row(W, 'contre', 'bad') : '<small>Aucune guerre en cours entre les peuples que vous connaissez.</small>'}${Y.length ? '<h3>Alliances</h3>' + row(Y, 'avec', 'good') : ''}</div>`;
  }
  function left() { const m = small() ? fresh.length > 3 ? 2 : 3 : 7; $('left').innerHTML = view === 'map' ? gateBar() + fresh.slice(0, m).map(l => evBtn(l, G.log.indexOf(l))).join('') + (fresh.length > m ? `<button class="ev" data-a="go" data-v="log">${ic('log')}<span>Encore ${fresh.length - m}, voir le journal</span></button>` : '') + goals() : ''; }

  // Mondes libres que le joueur connaît : seules cibles possibles d'un vaisseau colonial.
  const freeWorlds = () => G.planets.filter(p => me.known[p.sys] && seenOwner(p) < 0 && E.colonizable(G, me, { ...p, owner: -1 }));
  // Prochaine étape pour prendre une planète étrangère : guerre, puis défenses, puis débarquement.
  function siege(p, o, d, mine, st) {
    if (me.rel[o] === 'ally') return ''; if (!d) return `<small>En paix avec les ${esc(G.emp[o].name)}. Pour attaquer, déclarez d’abord la guerre dans Diplomatie.</small>`;
    const S = mine.map(x => E.stats(x.d)), n = E.sum(mine.filter(x => pickd.has(x.id)), E.aboard), all = E.sum(mine, E.aboard);
    if (p.hp > 0) return S.some(x => x.dmg) ? `<button class="go" data-a="turn">Attaquer (passe au jour suivant)</button><small>${setup.auto ? 'Le combat se résout sans vous : réglage du Menu.' : 'Le combat s’ouvre au passage du jour.'} Il faut ramener la défense à 0 avant d’envahir.</small>` : '<small>Il faut des vaisseaux armés ici pour abattre la défense.</small>';
    if (n) return `<button class="go" data-a="invade" data-p="${p.id}">Envahir, ${n} contre ${d.troops}</button>${n * .85 > d.troops ? '' : `<small class="bad">${n * 1.15 > d.troops ? 'Issue incertaine' : 'Troupes insuffisantes'} : il en faut ${Math.floor(d.troops / .85) + 1} pour être sûr de gagner.</small>`}`;
    if (all) return `<button class="go" data-a="barges">Préparer le débarquement, ${plural(all, 'troupe')}</button>`;
    if (mine.some(x => x.sent)) return `<small>Défense à 0, mais vos vaisseaux n’ont plus de troupes. Trois jours dans un système où vous avez un chantier naval suffisent pour en reprendre.</small>`;
    return `<small>Défense à 0 : envoyez des Barges d’assaut, avec au moins ${plural(Math.floor(d.troops / .85) + 1, 'troupe')}.${E.has(me, 'a2') ? '' : ` Elles demandent la découverte « ${TECH.a2.name} ».`}</small>`;
  }

  // --- Panneau du système ---
  function side() {
    const s = G.sys[M.S.sel], el = $('side'); if (view !== 'map' || !s) { el.innerHTML = ''; return; } const keep = el.scrollTop;
    const known = me.known[s.id], vis = M.S.vis.has(s.id), ships = M.S.seen.filter(x => x.sys === s.id), mine = ships.filter(x => x.e === me.id), sel = mine.filter(x => pickd.has(x.id)), st = sel.map(x => E.stats(x.d));
    const canCol = st.some(x => x.col);
    let h = `<div class="col"><div class="row nw"><h2 class="sp">${esc(s.name)}</h2>${known && !inSys ? '<button data-a="insys">Système</button>' : ''}<button class="sq bare" data-a="unsel" aria-label="Fermer">${ic('x')}</button></div>`;
    if (!known) h += `<p>${E.canSee(G, me, s.id) ? 'Système inexploré. Envoyez-y un vaisseau pour découvrir ses planètes.' : 'Étoile lointaine, encore hors d’atteinte.'}</p>`;
    else {
      if (!vis) h += '<small>Hors de vue : dernières informations connues.</small>';
      h += s.planets.map(i => {
        const p = G.planets[i], o = seenOwner(p), free = p.tiles.filter(t => t !== 'k').length, at = o >= 0 && E.war(G, me.id, o), d = at && vis ? E.defense(G, p) : null; let act = '';
        if (canCol && vis && E.colonizable(G, me, p)) act = `<button class="go" data-a="colonize" data-p="${i}">Coloniser</button><small>${(k => k > 1 ? `Utilise 1 module colonial sur ${k}. Le vaisseau reste.` : 'Le vaisseau s’y posera et deviendra la colonie.')(st.find(x => x.col).col)}</small>`;
        if (vis && o >= 0 && o !== me.id && mine.length) act = siege(p, o, d, mine, st);
        return `<div class="col" style="gap:6px"><button class="pl" data-a="planet" data-p="${i}"><img src="${A.planet(p.type, p.seed)}" alt=""><span><b>${own(o)}${esc(p.name)}</b><small>${D.SIZES[p.size][0]}, ${D.PTYPES[p.type].name.toLowerCase()}<br>${o === me.id ? `${p.pop}/${E.yields(G, p).cap} habitants` : o >= 0 ? esc(G.emp[o].name) + (d ? `, défense ${f0(p.hp)}/${d.hp}` : '') : `${free} cases libres sur ${p.tiles.length}`}${p.ruin && o < 0 ? '<br><span style="color:var(--sel)">Ruines anciennes</span>' : ''}</small></span>${o === me.id ? `<small>${p.queue.length ? ic('chantier') : p.gov ? '' : '<b class="bad">Libre</b>'}</small>` : ''}</button>${act}</div>`;
      }).join('');
      if (canCol && !s.planets.some(i => E.colonizable(G, me, G.planets[i]))) { const L = [...new Set(freeWorlds().map(p => G.sys[p.sys].name))]; h += `<small class="bad">Un vaisseau colonial ne se pose que sur un monde libre, et il n’y en a pas ici. ${L.length ? `Mondes libres connus : ${esc(L.slice(0, 4).join(', '))}${L.length > 4 ? '…' : ''}.` : 'Vous n’en connaissez plus aucun : pour vous étendre, il faut envahir avec des Barges d’assaut.'}</small>`; }
    }
    if (mine.length) {
      h += `<div class="row nw"><h3 class="sp">Vos vaisseaux</h3><button data-a="all">${sel.length === mine.length ? 'Aucun' : 'Tous'}</button></div>`;
      if (sel.length) h += `<div class="row"><button class="go sp" data-a="aim">Choisir la destination</button>${sel.some(x => x.path.length) ? '<button data-a="halt">Arrêter</button>' : ''}${sel.some(x => !E.stats(x.d).col && !E.stats(x.d).troops) ? `<button data-a="auto">${sel.every(x => x.auto) ? 'Arrêter l’exploration' : 'Explorer seul'}</button>` : ''}<button data-a="scrap">Démanteler</button></div>`; else h += '<small>Touchez un vaisseau pour lui donner un ordre.</small>';
      h += mine.map(x => { const t = E.stats(x.d), dest = x.path[x.path.length - 1]; return `<div class="flw"><button class="fl ${pickd.has(x.id) ? 'on' : ''}" data-a="pick" data-s="${x.id}" aria-pressed="${pickd.has(x.id)}">${A.ship(x.d.hull, me.color)}<span><b>${esc(x.d.name)}</b><br><small>${dest != null ? 'Vers ' + esc(G.sys[dest].name) : x.auto ? 'Exploration automatique' : t.col ? (t.col > 1 ? `Peut fonder ${t.col} colonies` : 'Peut coloniser') : x.sent ? `${plural(t.dmg, 'dégât')}, troupes débarquées` : t.troops ? plural(t.troops, 'troupe') + (t.dmg ? `, ${plural(t.dmg, 'dégât')}` : '') : t.dmg ? plural(t.dmg, 'dégât') : 'Éclaireur'}</small><div class="bar" style="height:5px"><i style="width:${pct(x.hp, t.hp)}%;background:var(--pro)"></i></div></span></button><button class="sq" data-a="card" data-s="${x.id}" aria-label="Fiche de ${esc(x.d.name)}">${ic('info')}</button></div>`; }).join('');
    }
    const others = ships.filter(x => x.e !== me.id), by = {}; for (const x of others) (by[x.e] ||= []).push(x);
    for (const e in by) h += `<h3>${own(+e)}Flotte des ${esc(G.emp[e].name)}</h3>${me.rel[e] === 'war' ? '<small class="bad">En guerre avec vous</small>' : ''}<div class="row" style="gap:4px">${by[e].slice(0, 12).map(x => `<button class="bare shb" data-a="card" data-s="${x.id}" aria-label="Fiche de ${esc(x.d.name)}">${A.ship(x.d.hull, G.emp[e].color)}</button>`).join('')}</div><small>Puissance ${f0(E.sum(by[e], x => E.strength(x.d)))}${mine.length ? `, la vôtre ici ${f0(E.sum(mine, x => E.strength(x.d)))}` : ''}</small>`;
    el.innerHTML = h + '</div>'; el.scrollTop = keep;
  }
  // --- Vue du système : s'ouvre quand on touche une étoile explorée ---
  const V = globalThis.SystemView;
  function sysView() {
    const s = G?.sys[M.S.sel], ok = !!(inSys && s && view === 'map' && !M.S.aim && me.known[s.id]); $('back').hidden = !ok; document.body.classList.toggle('insys', ok); if (!ok) return V.hide(); $('back').innerHTML = ic('next') + 'Galaxie' + (small() && fresh.length ? `<b class="n" aria-label="${plural(fresh.length, 'message')}">${fresh.length}</b>` : '');
    const by = {}; for (const x of M.S.seen) if (x.sys === s.id) (by[x.e] ||= []).push(x);
    const col = G.ships.some(x => pickd.has(x.id) && x.sys === s.id && E.stats(x.d).col), vis = M.S.vis.has(s.id);
    V.show({ id: s.id, star: s.star,
      planets: s.planets.map((i, j) => { const p = G.planets[i], o = seenOwner(p); return { id: i, type: p.type, seed: p.seed, size: p.size, a0: (p.seed % 628) / 100 + j * 2.4, short: p.name.startsWith(s.name + ' ') ? p.name.slice(s.name.length + 1) : p.name, color: o >= 0 ? G.emp[o].color : '', ruin: p.ruin && o < 0, target: col && vis && E.colonizable(G, me, p) }; }),
      exits: s.adj.map(i => { const b = G.sys[i]; return { id: i, ang: Math.atan2(b.z - s.z, b.x - s.x), name: b.name, known: me.known[i], red: E.laneOf(G, s.id, i)?.red }; }),
      fleets: Object.keys(by).sort((a, b) => (b == me.id) - (a == me.id)).map(e => ({ color: G.emp[e].color, n: by[e].length, hull: by[e].map(x => x.d.hull).sort().pop() })) });
  }
  function aimBar() { sysView(); const a = M.S.aim; $('aim').hidden = !a; if (a) $('aim').innerHTML = `<span>${a.txt || 'Touchez l’étoile de destination'}</span><button data-a="noaim">Annuler</button>`; }

  // --- Écran planète ---
  function hexRows(n) { const w = n <= 5 ? 3 : n <= 9 ? 4 : n <= 14 ? 5 : n <= 19 ? 5 : 6, r = []; let i = 0, k = 0; while (i < n) { const c = Math.min(n - i, k % 2 ? w - 1 : w); r.push(Array.from({ length: c }, (_, j) => i + j)); i += c; k++; } return r; }
  function effects(d) { return [d.ind && `+${d.ind} industrie`, d.res && `+${d.res} recherche`, d.pro && `+${d.pro} prospérité`, d.cap && `${d.cap} logements`, d.dmg && `${d.dmg} dégâts`, d.hp && `${d.hp} défense`].filter(Boolean).join(', '); }
  function planet() {
    const p = G.planets[pid], o = seenOwner(p), mine = p.owner === me.id, y = E.yields(G, p), cols = E.colonies(G, me);
    if (!mine) { slot = null; }
    const qi = (k, t) => p.queue.find(q => (k === 'o') === (q.k === 'o') && q.k !== 's' && q.t === t);
    const hexes = hexRows(p.tiles.length).map(r => `<div>${r.map(i => { const id = mine || M.S.vis.has(p.sys) ? p.b[i] : null, q = mine && qi('b', i), c = TC[p.tiles[i]]; return `<button class="hx ${id ? 'f' : ''} ${slot && slot.k === 'b' && slot.t === i ? 's' : ''} ${q ? 'q' : ''}" style="--t:${c[0]}" data-a="slot" data-k="b" data-t="${i}" ${mine ? '' : 'disabled'} aria-label="Case ${c[1].toLowerCase()}${id ? ', ' + B[id].name : ''}" title="${id ? B[id].name : 'Case ' + c[1].toLowerCase()}">${id ? ic(id) + (B[id].t > 1 ? `<i>${'•'.repeat(B[id].t)}</i>` : '') : q ? ic(q.k === 't' ? 'terra' : q.id) : ''}</button>`; }).join('')}</div>`).join('');
    const orbs = p.orb.map((id, i) => { const q = mine && qi('o', i); return `<button class="orb ${id ? 'f' : ''} ${slot && slot.k === 'o' && slot.t === i ? 's' : ''}" data-a="slot" data-k="o" data-t="${i}" ${mine ? '' : 'disabled'} title="${id ? O[id].name : 'Emplacement orbital'}" aria-label="${id ? O[id].name : 'Emplacement orbital libre'}">${id ? ic(id) : q ? ic(q.id) : ''}</button>`; }).join('');
    let right = '';
    if (mine) {
      const d = E.defense(G, p), tot = q => { const i = E.itemInfo(G, p, q); return (i.cost - q.p) / (q.k === 's' ? E.mobil(G, me) : 1); }; let acc = -p.store;
      right = `<div class="col"><div class="stats"><div><small>Industrie</small><b>${ic('ind', 'i')} ${f1(y.ind)}</b></div><div><small>Recherche</small><b>${ic('res', 'r')} ${f1(y.res)}</b></div><div><small>Prospérité</small><b>${ic('pro', 'p')} ${f1(y.pro)}</b></div><div><small>Habitants</small><b>${ic('pop', 'c')} ${p.pop}/${y.cap}</b></div></div>
      <small>${p.pop < y.cap ? `Prochain habitant dans ${plural(Math.ceil((E.growNeed(p) - p.grow) / Math.max(.1, y.pro)), 'jour')}.` : `Logements pleins : ${E.has(me, 'v1') ? 'construisez de quoi loger plus de monde' : 'la découverte « Écologie close » débloque les habitats'}.`} ${y.staff < 1 ? `<span class="bad">Il manque ${y.jobs - p.pop} habitants pour faire tourner les ${y.jobs} structures.</span>` : ''} Garnison ${d.troops}, défense ${f0(p.hp)}/${d.hp}.</small>
      ${(p.buf || []).filter(b => b.until >= G.day).map(b => `<small style="color:var(--sel)">${{ ind: 'Industrie', res: 'Recherche', pro: 'Prospérité' }[b.k]} ${b.m > 1 ? '+' : '−'}${Math.round(Math.abs(b.m - 1) * 100)} %, encore ${plural(b.until - G.day + 1, 'jour')}</small>`).join('')}<div class="plate col"><h3>File de construction</h3>${p.queue.map((q, i) => { acc += tot(q); const inf = E.itemInfo(G, p, q); return `<div class="q"><div><b>${esc(inf.name)}</b> <small>${plural(Math.max(1, Math.ceil(acc / Math.max(.1, y.ind))), 'jour')}</small><div class="bar" style="height:5px;margin-top:4px"><i style="width:${pct(q.p, inf.cost)}%"></i></div></div>${i ? `<button class="sq bare" data-a="qup" data-i="${i}" aria-label="Avancer dans la file">${ic('up')}</button>` : ''}<button class="sq bare" data-a="qdel" data-i="${i}" aria-label="Retirer">${ic('x')}</button></div>`; }).join('') || '<small>Rien en cours : 30 % de l’industrie soutient la recherche.</small>'}
      <small>Gouverneur : construit tout seul quand la file est vide.</small><div class="seg">${[['', 'Aucun'], ['eq', 'Équilibre'], ['ind', 'Industrie'], ['res', 'Savoir'], ['pro', 'Essor']].map(([k, n]) => `<button class="${p.gov === k ? 'on' : ''}" data-a="gov" data-g="${k}">${n}</button>`).join('')}</div></div>${options(p, y)}</div>`;
    } else right = `<div class="plate col"><h3>${o >= 0 ? own(o) + 'Colonie des ' + esc(G.emp[o].name) : 'Monde libre'}</h3><p>${o >= 0 ? 'Vous ne pouvez rien y construire.' : 'Amenez une Arche dans ce système pour y fonder une colonie. Il faut un module colonial par colonie ; le vaisseau se pose pour de bon avec le dernier.'}</p>${p.ruin && o < 0 ? '<p style="color:var(--sel)">Des ruines anciennes : le premier colon y gagnera une technologie.</p>' : ''}</div>`;
    const i = cols.indexOf(p), nav = mine && cols.length > 1 ? `<button data-a="planet" data-p="${cols[(i + cols.length - 1) % cols.length].id}">Précédente</button><button data-a="planet" data-p="${cols[(i + 1) % cols.length].id}">Suivante</button>` : '';
    return head(esc(p.name), `<small>${D.SIZES[p.size][0]}, ${D.PTYPES[p.type].name.toLowerCase()}</small>${nav}<button data-a="locate" data-s="${p.sys}">Voir sur la carte</button>`) + (mine || M.S.vis.has(p.sys) ? gateHere(p) : '') + `<div class="two"><div class="plate world"><img src="${A.planet(p.type, p.seed, 480)}" alt=""><div class="orbs">${orbs}</div><div class="hexes">${hexes}</div><div class="key">${Object.values(TC).map(c => `<span><b style="background:${c[0]}"></b>${c[1]}</span>`).join('')}</div></div>${right}</div>`;
  }
  function options(p, y) {
    if (!slot) return `<div class="plate col"><h3>Construire</h3><p>Touchez une case de la surface ou un emplacement en orbite.</p>${p.orb.includes('chantier') ? '<button data-a="slot" data-k="s" data-t="0">Construire un vaisseau</button>' : '<small>Un chantier naval en orbite permet de construire des vaisseaux.</small>'}</div>`;
    const days = c => plural(Math.max(1, Math.ceil(c / Math.max(.1, y.ind))), 'jour');
    if (slot.k === 's' || (slot.k === 'o' && p.orb[slot.t] === 'chantier')) return `<div class="plate col"><h3>Construire un vaisseau</h3><small>Flotte ${E.fleetUse(G, me)} sur ${E.fleetCap(G, me)} de capacité.</small>${me.designs.map((d, i) => { const s = E.stats(d); return `<button class="opt" style="grid-template-columns:72px 1fr auto" data-a="bship" data-i="${i}" ${s.err ? 'disabled' : ''}>${A.ship(d.hull, me.color)}<span><b>${esc(d.name)}</b><small>${HULLS[d.hull].name}, ${s.col ? (s.col > 1 ? `${s.col} colonies` : 'colonisation') + (freeWorlds().length ? '' : ' <b class="bad">aucun monde libre connu</b>') : s.troops ? plural(s.troops, 'troupe') : s.dmg ? s.dmg + ' dégâts, ' + s.hp + ' coque' : 'exploration'}</small></span><small>${E.shipCost(G, me, d)}, ${days(E.shipCost(G, me, d) / E.mobil(G, me))}</small></button>`; }).join('')}<button data-a="models">Dessiner un autre modèle</button></div>`;
    const L = slot.k === 'b' ? B : O, cur = (slot.k === 'b' ? p.b : p.orb)[slot.t], items = Object.keys(L).map(id => ({ k: slot.k, id, t: slot.t })); if (slot.k === 'b') items.unshift({ k: 't', t: slot.t });
    const ok = items.filter(q => E.canBuild(G, p, q)), busy = p.queue.some(q => q.k !== 's' && (q.k === 'o') === (slot.k === 'o') && q.t === slot.t), col = slot.k === 'b' ? p.tiles[slot.t] : '';
    return `<div class="plate col"><h3>${cur ? L[cur].name : slot.k === 'b' ? 'Case ' + TC[col][1].toLowerCase() : 'Emplacement orbital'}</h3>${cur ? `<small>${effects(L[cur]) || L[cur].desc || ''}</small>` : ''}${busy ? '<p>Un projet est déjà prévu ici. Pour le changer, retirez-le de la file de construction avec la croix.</p>' : gateHint(p, cur, col) + ok.map(q => { const d = q.k === 't' ? { name: 'Terraformation', desc: 'Rend la case constructible.' } : L[q.id], c = E.itemInfo(G, p, q).cost, on = (d.g === 'ind' && col === 'r') || (d.g === 'res' && col === 'b') || (d.g === 'pro' && col === 'g'), e = effects({ ...d, [d.g]: (d[d.g] || 0) + (on ? d.bonus : 0) }); return `<button class="opt" data-a="build" data-k="${q.k}" data-id="${q.id || ''}">${ic(q.k === 't' ? 'terra' : q.id)}<span><b>${d.name}</b><small>${e || d.desc}${on ? ' (bonus inclus)' : ''}</small></span><small>${c}, ${days(c)}</small></button>`; }).join('') || `<p>${col === 'k' && !cur ? 'Sol stérile : la Terraformation le rendra constructible.' : cur ? 'Aucune amélioration disponible pour l’instant.' : 'Rien à construire ici.'}</p>`}${cur && !L[cur].fixed ? '<button class="bare" data-a="raze">Démolir cette structure</button>' : ''}</div>`;
  }

  // Un seul Portail par empire : dit où est l'autre et propose de déplacer le chantier.
  function gateHint(p, cur, col) {
    if (slot.k !== 'b' || cur || col === 'k' || !E.has(me, 's6')) return ''; const o = E.colonies(G, me).find(c => c.b.includes('portail') || c.queue.some(q => q.id === 'portail')); if (!o) return '';
    if (o.b.includes('portail')) return `<small>Votre Portail de l’Ascension est déjà ouvert sur ${esc(o.name)}.</small>`;
    const c = E.itemInfo(G, p, { k: 'b', id: 'portail', t: slot.t }).cost, n = Math.max(1, Math.ceil(c / Math.max(.1, E.yields(G, p).ind)));
    return `<button class="opt" data-a="gatemove" data-p="${o.id}">${ic('portail')}<span><b>Déplacer le Portail ici</b><small>En chantier sur ${o === p ? 'une autre case' : esc(o.name)}. Il repart de zéro et passe en tête de file.</small></span><small>${c}, ${plural(n, 'jour')}</small></button>`;
  }

  // --- Flotte : tous les vaisseaux et leur position ---
  const FF = { all: ['Tous', () => 1], war: ['Combat', x => E.stats(x.d).dmg], troop: ['Troupes', x => E.stats(x.d).troops], other: ['Colonie, exploration', x => { const t = E.stats(x.d); return !t.dmg && !t.troops; }], hurt: ['Endommagés', x => x.hp < E.stats(x.d).hp - .5], foe: ['Étrangers en vue', () => 1] };
  const pool = () => fleetF === 'foe' ? M.S.seen.filter(x => x.e !== me.id) : G.ships.filter(x => x.e === me.id && FF[fleetF][1](x));
  const nm = i => esc(G.sys[i].name), dest = x => x.path.length ? x.path[x.path.length - 1] : x.sys < 0 ? x.to : -1;
  function eta(x) { const e = G.emp[x.e]; let a = x.sys, l = 0; if (a < 0) { l = E.laneLen(e, E.laneOf(G, x.from, x.to)) - x.prog; a = x.to; } for (const b of x.path) { l += E.laneLen(e, E.laneOf(G, a, b)); a = b; } return Math.max(1, Math.ceil(l / (x.gs || E.speed(G, x)))); }
  function place(x) {
    if (x.e !== me.id) return x.sys >= 0 ? nm(x.sys) : `Entre ${nm(x.from)} et ${nm(x.to)}`; const t = dest(x);
    return t < 0 ? nm(x.sys) + (x.auto ? ', exploration automatique' : '') : `${x.sys >= 0 ? `Quitte ${nm(x.sys)}` : `Entre ${nm(x.from)} et ${nm(x.to)}`}, arrive à ${nm(t)} dans ${plural(eta(x), 'jour')}`;
  }
  function groups() {
    const by = {}; for (const x of pool()) { const t = x.e === me.id ? dest(x) : -1, k = t >= 0 ? 'v' + t : x.sys >= 0 ? 's' + x.sys : `l${x.from}-${x.to}`; (by[k] ||= { k, t, s: t >= 0 ? t : x.sys >= 0 ? x.sys : x.to, L: [] }).L.push(x); }
    for (const g of Object.values(by)) g.L.sort((a, b) => a.e - b.e || E.strength(b.d) - E.strength(a.d) || a.id - b.id);
    return Object.values(by).sort((a, b) => (b.t >= 0) - (a.t >= 0) || b.L.length - a.L.length);
  }
  function fleetList() {
    const g = groups();
    const u = E.fleetUse(G, me), c = E.fleetCap(G, me), n = E.colonies(G, me).length;
    return `<p class="cap"><b class="${u > c ? 'bad' : ''}">Capacité utilisée : ${u} sur ${c}.</b> <small>5 de base, ${n} pour vos planètes, ${c - n - 5} pour leurs chantiers et docks orbitaux.${u > c ? ' Vous avez perdu des planètes ou reçu des vaisseaux : vous gardez votre flotte, mais aucun nouveau vaisseau ne sortira avant de repasser sous la limite.' : ''}</small></p><div class="row chipsel">${Object.entries(FF).map(([k, [n]]) => `<button class="${fleetF === k ? 'on' : ''}" data-a="ff" data-k="${k}">${n}</button>`).join('')}</div>${g.length ? '' : `<p>${fleetF === 'foe' ? 'Aucun vaisseau étranger dans votre champ de vision.' : 'Aucun vaisseau ici. Un chantier naval en orbite permet d’en construire.'}</p>`}<div class="col" style="gap:20px">${g.map(({ k, t, s, L }) => `<section class="fg"><button class="gh2" data-a="locate" data-s="${s}">${ic(t >= 0 || k[0] === 'l' ? 'drv' : 'galaxy')}<span><b>${t >= 0 ? 'En route vers ' + nm(t) : k[0] === 'l' ? place(L[0]) : nm(s)}</b><small>${plural(L.length, 'vaisseau', 'vaisseaux')}, puissance ${f0(E.sum(L, x => E.strength(x.d)))}</small></span><small>Voir sur la carte</small></button><div class="fgrid">${L.map(x => { const T = E.stats(x.d); return `<button class="fc" data-a="card" data-s="${x.id}">${A.ship(x.d.hull, G.emp[x.e].color)}<span><b>${x.e === me.id ? '' : own(x.e)}${esc(x.d.name)}</b>${CARD.chips(x.d, x)}${t >= 0 ? `<small>${x.sys >= 0 ? 'Part de ' + nm(x.sys) : 'Vient de ' + nm(x.from)}, ${plural(eta(x), 'jour')}</small>` : ''}<span class="bar"><i style="width:${pct(x.hp, T.hp)}%;background:${x.hp / T.hp > .35 ? 'var(--pro)' : 'var(--hot)'}"></i></span></span></button>`; }).join('')}</div></section>`).join('')}</div>`;
  }
  function shipModal(id) {
    const x = G.ships.find(s => s.id === id); if (!x) return; const e = G.emp[x.e], mine = e === me, L = view === 'ships' ? groups().flatMap(g => g.L) : [], i = L.indexOf(x), nx = k => L[(i + k + L.length) % L.length].id;
    modal(`<div class="col">${CARD.full(x.d, { hp: x.hp, sent: x.sent, color: e.color, owner: mine ? 'Votre flotte' : e.name, where: place(x) })}${x.sent ? '<small>Les troupes se reforment en trois jours dans un système où vous avez un chantier naval.</small>' : ''}<div class="row">${mine && x.sys >= 0 ? `<button class="go" data-a="sendone" data-s="${x.id}">Choisir une destination</button>` : ''}<button data-a="seeship" data-s="${x.id}">Voir sur la carte</button></div><div class="row">${i >= 0 && L.length > 1 ? `<button data-a="card" data-s="${nx(-1)}">Précédent</button><button data-a="card" data-s="${nx(1)}">Suivant</button>` : ''}<button data-a="close">Fermer</button></div></div>`);
  }

  // --- Modèles : galerie, puis atelier ---
  function gallery() {
    return `<p style="color:var(--dim);margin-bottom:14px">Choisissez un modèle à adapter, ou partez d’une coque vide. Les modèles fournis suivent vos découvertes.</p><div class="mods"><button class="mod new" data-a="dnew">${ic('plus')}<b>Nouveau modèle</b><small>Partir d’une coque vide</small></button>${me.designs.map((x, i) => { const s = E.stats(x); return `<div class="mod">${A.blueprint(x, me.color)}<div class="row nw"><h3 class="sp">${esc(x.name)}</h3><small>Coût ${E.shipCost(G, me, x)}</small></div><small>${HULLS[x.hull].name}, ${CARD.role(s).toLowerCase()}${x.role ? '' : ', dessiné par vous'}</small>${CARD.chips(x)}<div class="row nw"><button class="sp" data-a="dcopy" data-i="${i}">${x.role ? 'Adapter une copie' : 'Modifier'}</button>${x.role ? '' : `<button class="sq" data-a="ddel" data-i="${i}" aria-label="Supprimer ${esc(x.name)}">${ic('x')}</button>`}</div></div>`; }).join('')}</div>`;
  }
  const KIND = [['drv', 'Moteurs'], ['gen', 'Énergie'], ['wpn', 'Armes'], ['shd', 'Boucliers'], ['arm', 'Blindage'], ['rep', 'Réparation'], ['trp', 'Troupes'], ['col', 'Colonisation'], ['scn', 'Capteurs']], KI = { col: 'colony' }, kic = k => ic(KI[k] || k);
  const variants = k => Object.keys(C).filter(c => C[c].k === k && E.has(me, C[c].tech));
  function atelier() {
    const d = design, s = E.stats(d), free = s.slots - d.comps.length, cnt = c => d.comps.filter(x => x === c).length;
    const row = (k, n) => { const V = variants(k), has = V.filter(cnt); if (!V.length) return ''; const R = has.length ? has : [V[V.length - 1]];
      return R.map((c, i) => `<div class="eq">${kic(k)}<div><b>${i ? '' : n}</b>${V.length > 1 ? `<select data-swap="${c}" aria-label="Type, ${n}">${V.map(v => `<option value="${v}" ${v === c ? 'selected' : ''} ${v !== c && has.includes(v) ? 'disabled' : ''}>${C[v].name}</option>`).join('')}</select>` : `<span>${C[c].name}</span>`}<small>${C[c].desc}${C[c].use ? `, consomme ${C[c].use}` : ''}, coût ${C[c].cost}</small></div><div class="step"><button class="sq" data-a="dec" data-c="${c}" ${cnt(c) ? '' : 'disabled'} aria-label="Retirer ${C[c].name}">${ic('minus')}</button><b>${cnt(c)}</b><button class="sq" data-a="comp" data-c="${c}" ${free ? '' : 'disabled'} aria-label="Ajouter ${C[c].name}">${ic('plus')}</button></div></div>`).join('') + (k === 'wpn' && has.length && has.length < V.length && free ? `<button class="more" data-a="comp" data-c="${V.filter(v => !cnt(v)).pop()}">Ajouter un autre type d’arme</button>` : ''); };
    const sorted = KIND.flatMap(([k]) => d.comps.filter(c => C[c].k === k).sort());
    return `<div class="two edit"><div class="plate col"><div class="row nw"><label class="sp">Nom du modèle<input id="dname" maxlength="20" value="${esc(d.name)}"></label></div>
      <div class="hullsel">${Object.entries(HULLS).map(([h, x]) => { const ok = E.has(me, x.tech); return `<button class="${d.hull === h ? 'on' : ''}" data-a="hull" data-h="${h}" ${ok ? '' : 'disabled'}>${A.ship(h, me.color)}<b>${x.name}</b><small>${ok ? `${x.slots} cases, taille ${x.size}` : 'Requiert ' + TECH[x.tech].name}</small></button>`; }).join('')}</div>
      ${A.blueprint(d, me.color)}
      <div class="cells" aria-label="Cases du vaisseau">${Array.from({ length: s.slots }, (_, i) => sorted[i] ? `<button class="k-${C[sorted[i]].k}" data-a="dec" data-c="${sorted[i]}" title="Retirer : ${C[sorted[i]].name}" aria-label="Retirer ${C[sorted[i]].name}">${kic(C[sorted[i]].k)}</button>` : '<span></span>').join('')}</div>
      <div class="stats"><div><small>Attaque</small><b>${s.dmg}</b>${s.dmg ? `<small>portée ${CARD.range(d)}</small>` : ''}</div><div><small>Coque</small><b>${s.hp}</b>${s.sh ? `<small>+ ${s.sh} de bouclier</small>` : ''}</div><div><small>Vitesse</small><b>${f1(s.spd)}</b></div><div><small>Troupes</small><b>${s.troops}</b></div></div></div>
      <div class="plate col"><h3>Équipement</h3><div class="col" style="gap:5px"><small>Remplir automatiquement pour :</small><div class="row fill">${[['war', 'Combat'], ['troop', 'Invasion'], ['colony', 'Colonie'], ['scout', 'Exploration']].filter(([r]) => r !== 'troop' || E.has(me, 'a2')).map(([r, n]) => `<button data-a="dauto" data-r="${r}">${n}</button>`).join('')}<button data-a="dclear">Vider</button></div></div>${KIND.map(([k, n]) => row(k, n)).join('')}</div></div>
      <div class="savebar"><div><b>${d.comps.length}/${s.slots} cases</b><span class="${s.use > s.pow ? 'bad' : ''}">Énergie ${s.use}/${s.pow}</span><span>Coût ${E.shipCost(G, me, d)}</span>${s.err ? `<small class="bad">${s.err}</small>` : ''}</div><button data-a="shiptab" data-k="models">Retour</button><button class="go" data-a="dsave" ${s.err ? 'disabled' : ''}>Enregistrer</button></div>`;
  }

  // --- Autres écrans ---
  const SC = {
    planet,
    cols() { const c = E.colonies(G, me); return head('Colonies', `<small>${plural(c.length, 'monde')}</small>`) + `<div class="plate" style="padding:4px"><table><thead><tr><th>Planète</th><th>Hab.</th><th>Ind.</th><th>Rech.</th><th class="o">Prosp.</th><th>Projet</th><th class="o">Gouverneur</th></tr></thead><tbody>${c.map(p => { const y = E.yields(G, p), q = p.queue[0]; return `<tr data-a="planet" data-p="${p.id}" tabindex="0"><td><img src="${A.planet(p.type, p.seed)}" alt=""><b>${esc(p.name)}</b></td><td>${p.pop}/${y.cap}</td><td>${f1(y.ind)}</td><td>${f1(y.res)}</td><td class="o">${f1(y.pro)}</td><td>${q ? esc(E.itemInfo(G, p, q).name) : p.gov ? 'Au repos' : '<span class="bad">Libre</span>'}</td><td class="o">${{ '': 'Aucun', eq: 'Équilibre', ind: 'Industrie', res: 'Savoir', pro: 'Essor' }[p.gov]}</td></tr>`; }).join('')}</tbody></table></div>`; },
    tech() {
      const r = Math.max(.1, E.research(G, me)), av = E.available(me), path = new Set(); (function walk(t) { if (!t || me.techs.includes(t) || path.has(t)) return; path.add(t); TECH[t].req.forEach(walk); })(me.goal);
      return head('Recherche', `<small>${f0(r)} points par jour</small>`) + `<p style="margin-bottom:16px;color:var(--dim)">Touchez une découverte, même lointaine : vos savants suivront le chemin qui y mène.</p><div class="scroll"><div class="tree">${D.BR.map(([b, n]) => `<h3>${n}</h3>` + [1, 2, 3, 4, 5, 6].map(t => { const L = Object.values(TECH).filter(x => x.br === b && x.tier === t); return `<div class="col" style="gap:7px">${L.map(x => { const done = me.techs.includes(x.id), cur = me.rq === x.id; return `<button class="tc ${done ? 'done' : av.includes(x.id) ? 'av' : ''} ${cur ? 'cur' : path.has(x.id) ? 'path' : ''}" data-a="tech" data-t="${x.id}" ${done ? 'aria-disabled="true"' : ''}><b>${x.name}</b><small>${x.desc}</small>${done ? '' : `<small>${plural(Math.ceil((x.cost - (me.rp[x.id] || 0)) / r), 'jour')}${av.includes(x.id) ? '' : '. Après ' + x.req.filter(q => !me.techs.includes(q)).map(q => TECH[q].name).join(', ')}</small>`}${me.rp[x.id] && !done ? `<div class="bar" style="height:5px"><i style="width:${pct(me.rp[x.id], x.cost)}%;background:var(--res)"></i></div>` : ''}</button>`; }).join('')}</div>`; }).join('')).join('')}</div></div>`;
    },
    ships() {
      const tab = (k, n) => `<button class="${shipTab === k || (k === 'models' && shipTab === 'edit') ? 'on' : ''}" data-a="shiptab" data-k="${k}">${n}</button>`;
      return head('Vaisseaux', `<small>Flotte ${E.fleetUse(G, me)} sur ${E.fleetCap(G, me)}</small>`) + `<div class="tabs">${tab('fleet', 'Ma flotte')}${tab('models', 'Modèles')}</div>` + (shipTab === 'fleet' ? fleetList() : shipTab === 'edit' && design ? atelier() : gallery());
    },
    dip() {
      const L = G.emp.filter(e => e !== me && me.met[e.id]), mp = E.power(G, me), off = G.offers.map((o, i) => `<div class="plate row"><div style="width:52px;height:60px">${A.portrait(G.emp[o.from].sp, G.emp[o.from].color)}</div><p class="sp">Les ${esc(G.emp[o.from].name)} vous proposent ${o.type === 'peace' ? 'la paix' : 'une alliance'}.</p><button class="go" data-a="accept" data-i="${i}">Accepter</button><button data-a="refuse" data-i="${i}">Refuser</button></div>`).join('');
      const rank = G.emp.filter(e => e === me || me.met[e.id]).sort((a, b) => E.score(G, b) - E.score(G, a)), top = Math.max(1, E.score(G, rank[0]));
      return head('Diplomatie') + `<div class="col" style="gap:16px">${off}<div class="cards">${warPlate()}${gatePlate()}</div>${L.length ? '' : '<div class="plate"><p>Vous n’avez encore rencontré personne. Explorez plus loin.</p></div>'}<div class="cards">${L.map(e => { const r = me.rel[e.id], at = e.att[me.id], pw = E.power(G, e), tr = Math.max(0, (me.truce[e.id] || 0) - G.day); return `<div class="plate emp"><div class="pf">${A.portrait(e.sp, e.color)}</div><div class="in"><h3>${esc(e.name)}</h3><small>${E.spec(e).desc}</small>${e.alive ? `<b class="${r === 'war' ? 'bad' : r === 'ally' ? 'good' : ''}">${r === 'war' ? 'Guerre avec vous' : r === 'ally' ? 'Votre allié' : 'En paix avec vous'}${tr ? `, trêve ${tr} j` : ''}</b>${(w => w.length ? `<small>En guerre contre ${r === 'war' ? 'vous et ' : ''}${w.map(o => esc(o.name)).join(', ')}.</small>` : '')(linked(e, 'war').filter(o => o !== me))}<div class="att" title="Humeur ${Math.round(at)}"><i style="left:${(at + 100) / 2}%"></i></div><small>${at > 35 ? 'Vous admirent' : at > 10 ? 'Bien disposés' : at > -15 ? 'Réservés' : at > -45 ? 'Hostiles' : 'Vous haïssent'}. Flotte ${pw > mp * 1.3 ? 'plus forte' : pw < mp * .75 ? 'plus faible' : 'comparable'}.</small>` : '<b class="bad">Disparus</b>'}</div>${e.alive ? `<div class="act">${r === 'war' ? `<button data-a="prop" data-e="${e.id}" data-t="peace">Proposer la paix</button>` : `<button data-a="trade" data-e="${e.id}">Échanger un savoir</button><button data-a="prop" data-e="${e.id}" data-t="map">Partager les cartes</button>${r === 'peace' ? `<button data-a="prop" data-e="${e.id}" data-t="ally">Proposer l’alliance</button><button data-a="war" data-e="${e.id}" ${E.canWar(G, me.id, e.id) ? '' : 'disabled'}>Déclarer la guerre</button>` : `<button data-a="break" data-e="${e.id}">Rompre l’alliance</button>`}`}</div>` : ''}</div>`; }).join('')}</div>
      <div class="plate col"><h3>Classement connu</h3>${rank.map(e => `<div class="row nw"><span style="width:110px">${own(e.id)}${esc(e.name)}</span><div class="bar sp"><i style="width:${pct(E.score(G, e), top)}%;background:${e.color}"></i></div><b style="width:52px;text-align:right">${f0(E.score(G, e))}</b></div>`).join('')}</div></div>`;
    },
    log() { let d = 0; return head('Journal') + `<div class="col" style="gap:6px;max-width:760px">${G.log.map((l, i) => [l, i]).reverse().map(([l, i]) => (l.day !== d ? (d = l.day, `<h3 style="margin-top:10px">Jour ${d}</h3>`) : '') + evBtn(l, i)).join('') || '<p>Rien à signaler pour l’instant.</p>'}</div>`; },
    menu() {
      return head('Menu') + `<div class="two"><div class="plate col"><h3>Comment gagner</h3><p><b>Domination.</b> Réunir plus de 60 % de la population de la galaxie sur au moins dix planètes.</p><p><b>Conquête.</b> Être le dernier empire en vie.</p><p><b>Concorde.</b> Après le jour 80, être allié à tous les empires survivants.</p><p><b>Ascension.</b> Construire le Portail et le tenir 25 jours. Dès son ouverture, presque tous les autres peuples vous attaqueront. Ils peuvent aussi bâtir le leur : surveillez-les.</p>
      <h3>L’essentiel</h3><p>Chaque structure emploie un habitant. S’il en manque, toute la planète ralentit. La prospérité fait naître de nouveaux habitants, les logements fixent la limite.</p><p>Posez les usines sur les cases rouges, les laboratoires sur les bleues et les serres sur les vertes.</p><p>Les voies rouges prennent trois fois plus de temps, jusqu’à ce que vous les maîtrisiez.</p><p>En guerre, une bataille s’ouvre dès que des ennemis se croisent : dirigez-la vous-même ou laissez vos officiers faire. Quand la défense d’une planète tombe à zéro, envahissez-la avec des Barges. Une Barge se pose pour de bon ; un vaisseau armé qui transporte des troupes reste en orbite, puis en reprend en trois jours près d’un de vos chantiers navals.</p><p><small>Clavier : Espace pour le jour suivant, Échap pour revenir à la carte. Majuscule et glisser pour déplacer la carte.</small></p></div>
      <div class="col"><div class="plate col"><h3>Réglages</h3><button class="${Snd.S.music ? 'on' : ''}" data-a="sound" data-k="music" aria-pressed="${!!Snd.S.music}">Musique : ${Snd.S.music ? 'oui' : 'non'}</button>${Snd.S.music ? `<label>Volume de la musique<input id="vol" type="range" min="5" max="100" value="${Math.round(Snd.S.vol * 100)}"></label><div class="row nw"><small class="sp">${Snd.title ? `En cours : <b>${Snd.title}</b>` : ''}</small><button data-a="track">Morceau suivant</button></div>` : ''}<button class="${Snd.S.fx ? 'on' : ''}" data-a="sound" data-k="fx" aria-pressed="${!!Snd.S.fx}">Effets sonores : ${Snd.S.fx ? 'oui' : 'non'}</button><button class="${setup.auto ? '' : 'on'}" data-a="tauto" aria-pressed="${!setup.auto}">Batailles : ${setup.auto ? 'résolues sans moi' : 'je commande'}</button></div><div class="plate col"><h3>Partie</h3><p>Elle s’enregistre toute seule à chaque jour, dans ce navigateur.</p><button data-a="go" data-v="log">Lire le journal</button><button data-a="export">Copier un code de sauvegarde</button><button data-a="import">Reprendre depuis un code</button><button data-a="quit">Revenir à l’accueil</button><small>Version ${VER} du jeu.</small></div></div></div>`;
    }
  };
  function home() {
    const s0 = saved(), s = s0?.over && !s0.free ? null : s0, sp = D.SPECIES.find(x => x.id === setup.sp), sel = (id, l, o) => `<label>${l}<select id="${id}">${o.map(([v, t]) => `<option value="${v}" ${+v === setup[id] ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    return `<form id="new"><h1>Voies stellaires</h1><p class="lead">Une étoile, un peuple, une seule planète. Explorez les voies, bâtissez un empire et décidez du sort de la galaxie.</p>${s ? `<div><button type="button" class="go" data-a="resume">Reprendre la partie, jour ${s.day}</button></div>` : ''}<h3>Votre peuple</h3><div class="sps">${D.SPECIES.map(x => `<button type="button" class="${x.id === setup.sp ? 'on' : ''}" data-a="sp" data-s="${x.id}" aria-label="${x.name}" aria-pressed="${x.id === setup.sp}">${A.portrait(x.id, x.color)}</button>`).join('')}</div><div style="min-height:104px"><h3 style="margin-bottom:6px">${sp.name}</h3><p>${sp.desc} ${sp.trait}.</p><p><b>${sp.power}.</b> ${sp.pdesc}</p></div><div class="f3">${sel('size', 'Galaxie', [[24, 'Petite, 24 étoiles'], [40, 'Moyenne, 40 étoiles'], [64, 'Grande, 64 étoiles']])}${sel('foes', 'Adversaires', [1, 2, 3, 4, 5, 6].map(n => [n, n]))}${sel('diff', 'Difficulté', [[0, 'Paisible'], [1, 'Équilibrée'], [2, 'Rude'], [3, 'Impitoyable']])}</div><div class="row"><button class="${s ? '' : 'go'}" type="submit">Nouvelle partie</button><button type="button" class="bare" data-a="import">Reprendre depuis un code</button></div><small>Version ${VER}</small></form>`;
  }
  let demoG = null;
  function goHome() { G = null; me = null; Snd.theme('title'); Snd.mood('calm'); sysView(); demoG ||= E.newGame({ seed: 4242, systems: 64, species: ['oss', 'drak', 'velyn', 'korr', 'myr'], diff: 1, allAI: true }); if (demoG.day < 2) for (let i = 0; i < 45; i++) E.endTurn(demoG); Object.assign(M.S, { G: demoG, demo: true, seen: demoG.ships, sel: -1, aim: null, ships: [] }); M.reset(); M.cam.zoom = 1.15; M.focus({ x: 0, y: 0, z: 0 }, true); view = 'home'; render(); }

  function render() {
    const sc = $('screen'), keep = sc.scrollTop, sx = sc.querySelector('.scroll')?.scrollLeft || 0, same = sc.dataset.v === view + pid; $('hud').hidden = !G; sc.hidden = view === 'map'; sc.className = view === 'home' ? 'home' : '';
    const f = document.activeElement, fk = f?.dataset?.a ? [...f.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : '';
    if (view !== 'map') { sc.innerHTML = view === 'home' ? home() : SC[view](); sc.scrollTop = same ? keep : 0; const q = sc.querySelector('.scroll'); if (q && same) q.scrollLeft = sx; } sc.dataset.v = view + pid;
    if (G) { hud(); left(); side(); aimBar(); M.S.ox = view === 'map' && innerWidth > 820 && M.S.sel >= 0 ? -180 : 0; M.S.oy = view === 'map' && innerWidth <= 820 && M.S.sel >= 0 ? -innerHeight * .2 : 0; } else { M.S.ox = innerWidth > 820 ? innerWidth * .22 : 0; M.S.oy = 0; }
    if (fk && document.activeElement === document.body) document.querySelector(fk)?.focus({ preventScroll: true });
    M.redraw();
  }
  function go(v) { view = v; slot = null; M.S.aim = null; render(); }

  // --- Déroulement ---
  // Renvoie true si le tour est fini, false s'il attend le joueur (bataille, événement, fin de partie).
  // Une partie reprise depuis un code ne rejoue pas les mêmes hasards.
  function reroll(g) { g.rng = (g.rng ^ (Math.random() * 4294967296)) | 0; if (g.day >= 14) g.evNext = g.day + 1 + Math.floor(Math.random() * 12); g.evSeen = (g.evSeen || []).slice(-4).sort(() => Math.random() - .5); }
  function turn() {
    fresher();
    if (G) Snd.mood(G.planets.some(p => p.portal) ? 'tense' : 'calm');
    if (!G || (G.over && !G.free)) { if (G?.over) ending(); return false; } if (G.pend?.length) { nextBattle(); return false; } if (G.event) { showEvent(); return false; }
    before = new Set(G.log); E.beginTurn(G); if (!G.pend.length) return endOfTurn();
    if (setup.auto) { const L = G.pend.slice(); for (const s of L) globalThis.Tactics.auto(G, s, me.id); return endOfTurn(); }
    view = 'map'; sync(); render(); save(); nextBattle(); return false;
  }
  let before = new Set();
  function nextBattle() {
    const TT = globalThis.Tactics; while (G.pend.length && !TT.engaged(G, G.pend[0], me.id)) G.pend.shift(); if (!G.pend.length) { endOfTurn(); return; }
    const sid = G.pend[0], L = TT.present(G, sid), pw = f => Math.round(E.sum(L.filter(f), a => a.s ? E.strength(a.s.d) * Math.sqrt(a.s.hp / E.stats(a.s.d).hp) : (d => Math.sqrt(d.dmg * a.p.hp))(E.defense(G, a.p)))), foe = [...new Set(L.filter(a => E.war(G, me.id, a.e)).map(a => a.e))], A1 = pw(a => a.e === me.id), B1 = pw(a => foe.includes(a.e)), n = f => plural(L.filter(f).length, 'unité');
    inSys = false; M.S.sel = sid; M.focus(G.sys[sid]); render(); Snd.play('war'); modal(`<div class="col"><h2>Combat à ${esc(G.sys[sid].name)}</h2><div class="vs"><div><small>${own(me.id)}${esc(me.name)}</small><b>${f0(A1)}</b><small>${n(a => a.e === me.id)}</small></div><span>contre</span><div><small>${foe.map(e => own(e) + esc(G.emp[e].name)).join(', ')}</small><b>${f0(B1)}</b><small>${n(a => foe.includes(a.e))}</small></div></div><button class="go" data-a="fight">Prendre le commandement</button><div class="row"><button class="sp" data-a="autofight">Résoudre sans moi</button>${L.some(a => a.s && a.e === me.id) ? '<button class="sp" data-a="retreat">Se replier</button>' : ''}</div><label class="row nw"><input id="auto" type="checkbox" style="width:22px;min-height:22px;flex:none"> <span>Toujours résoudre sans moi <small>(modifiable dans le Menu)</small></span></label></div>`);
  }
  function battleDone(sid) { G.pend = G.pend.filter(s => s !== sid); Snd.mood(G.planets.some(p => p.portal) ? 'tense' : 'calm'); sync(); if (setup.auto) { for (const s of G.pend.slice()) globalThis.Tactics.auto(G, s, me.id); G.pend = []; } G.pend.length ? (save(), nextBattle()) : endOfTurn(); }
  function showEvent() { const v = globalThis.Events.view(G); Snd.play('evt'); modal(`<div class="col"><h2>${esc(v.title)}</h2><p>${esc(v.text)}</p>${v.opts.map((o, i) => `<button class="choice" data-a="choose" data-i="${i}"><b>${esc(o[0])}</b><small>${esc(o[1])}</small></button>`).join('')}</div>`); }
  function endOfTurn() {
    E.finishTurn(G); fresh = G.log.filter(l => !before.has(l)).sort((a, b) => 'war evt dip sci col exp idle bld'.indexOf(a.kind) - 'war evt dip sci col exp idle bld'.indexOf(b.kind)); pickd = new Set([...pickd].filter(i => G.ships.some(s => s.id === i))); if (view === 'planet' && G.planets[pid].owner !== me.id) slot = null;
    sync(); render(); save(); const k = ['war', 'sci', 'col', 'dip'].find(k => fresh.some(l => l.kind === k)); Snd.play(k || 'turn'); if (G.over && !G.free) { stop(); ending(); return false; } if (G.event) { stop(); showEvent(); return false; }
    const g = fresh.find(l => l.gate && G.planets[l.planet].portal); if (g) {
      const p = G.planets[g.planet], us = p.owner === me.id, n = esc(p.name), X = esc(G.emp[p.owner].name); stop();
      modal(us ? `<div class="col"><h2>Votre Portail est ouvert</h2><p>Tenez ${n} pendant 25 jours et vous gagnez la partie. Le décompte reste affiché en haut de l’écran.</p><p><b class="bad">Tous les autres empires vous déclarent la guerre</b> et cessent de se battre entre eux. Leurs flottes vont converger vers ${n} : rassemblez-y la vôtre. Leurs chantiers navals tournent deux fois plus vite.</p><button class="go" data-a="close">Compris</button></div>`
        : `<div class="col"><h2>Les ${X} ont ouvert un Portail</h2><p>S’ils tiennent ${me.known[p.sys] ? n : 'leur planète'} pendant 25 jours, ils gagnent la partie.</p><p><b class="bad">Toute la galaxie leur déclare la guerre, vous aussi.</b> Conquérez la planète pour détruire le Portail.</p><button class="go" data-a="close">Compris</button></div>`); return false; } return true;
  }
  function stop() { clearTimeout(running); running = 0; if (G) hud(); }
  function skip() { if (running) return stop(); let n = 0; const step = () => { running = 0; const o = G.offers.length; if (!turn()) return; if (++n < 30 && !G.over && G.offers.length <= o && !fresh.some(l => l.kind !== 'bld')) { running = setTimeout(step, 170); hud(); } }; step(); }
  function ending() {
    const w = G.emp[G.over.win], win = w === me || (G.over.how === 'concorde'), T = { conquête: 'Il ne reste qu’un empire debout.', domination: 'La plupart des êtres vivants de la galaxie obéissent à une seule loi.', ascension: 'Le Portail s’est ouvert. Un peuple entier a franchi le seuil.', concorde: 'Tous les peuples marchent désormais ensemble.' };
    const rank = G.emp.filter(e => e.alive || e === me).map(e => [e, e.alive ? E.score(G, e) : 0]).sort((a, b) => (b[0] === w) - (a[0] === w) || b[1] - a[1]);
    Snd.play(win ? 'win' : 'loss'); bilan = `<div class="col"><h2>Bilan, jour ${G.day}</h2><div class="plate col">${rank.map(([e, pts], i) => `<div class="row nw"><span class="sp">${i + 1}. ${own(e.id)}<b>${e === me ? 'Vous' : esc(e.name)}</b><br><small>${e.alive ? `${plural(E.colonies(G, e).length, 'planète')}, ${plural(e.techs.length, 'découverte')}` : 'Empire disparu'}</small></span><b>${f0(pts)}</b></div>`).join('')}</div><div class="row"><button data-a="close">Revoir l’image</button><button class="go" data-a="quit">Nouvelle partie</button></div></div>`;
    closeModal(); globalThis.Ending.show(G, `<div class="who">${A.portrait(w.sp, w.color)}</div><h1>${win ? 'Victoire' : 'Défaite'}</h1><p><b>${{ ascension: 'Ascension', domination: 'Domination', conquête: 'Conquête', concorde: 'Concorde' }[G.over.how]}, au jour ${G.day}.</b> ${T[G.over.how]}${win ? '' : ` Ce sont les ${esc(w.name)} qui l’emportent.`}</p><div class="row"><button class="go" data-a="bilan">Voir le bilan</button><button data-a="quit">Nouvelle partie</button></div>`);
  }
  let bilan = '';
  // Un onglet resté ouvert peut faire tourner une ancienne version : on compare avec celle du site et on propose de recharger.
  const VER = +(/v=(\d+)/.exec(document.currentScript?.src || '') || [0, 0])[1]; let asked = -1e9;
  async function fresher() {
    if (document.hidden || performance.now() - asked < 120000) return; asked = performance.now();
    try { const v = +(/ui\.js\?v=(\d+)/.exec(await (await fetch('index.html?t=' + Date.now(), { cache: 'no-store' })).text()) || [0, 0])[1]; if (v > VER) $('upd').hidden = false; } catch { }
  }
  document.addEventListener('visibilitychange', fresher);
  let raf = 0; function replay(rec) {
    modal(`<div class="col"><div class="row nw"><h2 class="sp">Combat à ${esc(G.sys[rec.sys].name)}</h2><button class="sq" data-a="close" aria-label="Fermer">${ic('x')}</button></div><canvas id="bt" aria-label="Rejeu du combat"></canvas><div class="row"><button data-a="rebattle" data-b="${rec.day}:${rec.sys}">Revoir</button></div></div>`, true);
    const c = $('bt'), g = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight, dp = Math.min(2, devicePixelRatio || 1); c.width = W * dp; c.height = H * dp; g.scale(dp, dp);
    const U = rec.units.map(u => ({ ...u })), foe = u => u.e !== me.id && me.rel[u.e] !== 'ally', im = {}; [[0, W * .2], [1, W * .8]].forEach(([s, x]) => { const L = U.filter(u => +foe(u) === s), cols = Math.ceil(L.length / 7); L.forEach((u, i) => { const cN = Math.floor(i / 7), inCol = Math.min(7, L.length - cN * 7); u.x = x + (cN - (cols - 1) / 2) * 74 * (s ? 1 : -1); u.y = H * ((i % 7) + 1) / (inCol + 1); u.s = s; if (u.planet) { im[i + s * 99] = new Image(); im[i + s * 99].src = A.planet(u.planet, u.n.length * 7); u.im = im[i + s * 99]; } }); });
    const shots = []; rec.ev.forEach((r, k) => r.forEach((s, i) => shots.push({ t: k * 1500 + 300 + (i / r.length) * 1000, s }))); const t0 = performance.now(), end = rec.ev.length * 1500 + 700, P = {}, path = h => P[h] ||= A.HULL[h].map(d => new Path2D(d)); let done = 0; cancelAnimationFrame(raf);
    const tick = now => {
      if (!$('bt') || $('bt') !== c) return; const t = now - t0; g.fillStyle = '#050e0e'; g.fillRect(0, 0, W, H); g.fillStyle = '#bfe0d5'; for (let i = 0; i < 90; i++) g.fillRect(i * 97.3 % W, i * 53.7 % H, 1.2, 1.2);
      while (done < shots.length && shots[done].t < t - 220) { const [, j, , d] = shots[done++].s, u = U[j]; if (d) { const a = Math.min(u.sh, d); u.sh -= a; u.hp -= d - a; if (u.hp <= 0 && !u.dead) u.dead = t; } }
      for (const u of U) { const col = G.emp[u.e].color, z = u.dead ? Math.min(1, (t - u.dead) / 500) : 0; if (z >= 1 && !u.planet) continue; g.save(); g.translate(u.x, u.y); g.globalAlpha = 1 - z * .8; if (u.planet) { if (u.im.complete) g.drawImage(u.im, -42, -42, 84, 84); } else { const k = { h1: .42, h2: .55, h3: .72, h4: .95 }[u.hull]; g.scale(u.s ? -k : k, k); g.translate(-50, -25); const p = path(u.hull); g.fillStyle = col; g.fill(p[1]); g.fillStyle = '#d8d3c2'; g.fill(p[0]); g.fillStyle = col; g.fill(p[2]); } g.restore(); if (z) { g.globalAlpha = 1 - z; g.fillStyle = '#ffcf8a'; g.beginPath(); g.arc(u.x, u.y, 6 + z * 32, 0, 7); g.fill(); g.globalAlpha = 1; } else { const w = 46; g.fillStyle = '#12312d'; g.fillRect(u.x - w / 2, u.y + (u.planet ? 46 : 22), w, 4); g.fillStyle = '#9ad66f'; g.fillRect(u.x - w / 2, u.y + (u.planet ? 46 : 22), w * Math.max(0, u.hp / u.max), 4); } }
      for (const { t: a, s: [i, j, w, d] } of shots) { const q = (t - a) / 260; if (q < 0 || q > 1) continue; const u = U[i], v = U[j], dy = d ? 0 : 26; g.strokeStyle = C[w].col; g.lineWidth = 2.5; g.globalAlpha = 1 - q * .6; g.beginPath(); const p0 = Math.max(0, q - .45), l = (p, q2) => p + (q2 - p); const X = k => u.x + (v.x - u.x) * k, Y = k => u.y + (v.y + dy - u.y) * k; g.moveTo(X(p0), Y(p0)); g.lineTo(X(Math.min(1, q * 1.3)), Y(Math.min(1, q * 1.3))); g.stroke(); g.globalAlpha = 1; }
      if (t < end) raf = requestAnimationFrame(tick);
    }; raf = requestAnimationFrame(tick);
  }
  const findBattle = k => G.battles.find(b => b.day + ':' + b.sys === k);

  // --- Actions ---
  function launch(to) {
    const a = M.S.aim, r = E.order(G, a.ships, to); if (r === null) return toast('Aucune voie connue ne mène là-bas.'); for (const s of a.ships) s.auto = 0; M.S.aim = null;
    toast(r ? `Arrivée à ${G.sys[to].name} dans ${plural(r, 'jour')}` : 'Déjà sur place'); sync(); render(); save();
  }
  function select(i) { if (M.S.aim) { if (i >= 0) launch(i); return; } if (i < 0) return; M.S.sel = i; inSys = !!me.known[i]; M.focus(G.sys[i]); pickd.clear(); sync(); render(); }
  M.S.onHover = i => { const a = M.S.aim; if (!a) return; a.path = null; a.txt = ''; if (i >= 0) { const s = a.ships[0], r = E.route(G, me, s.sys, i), v = Math.min(...a.ships.map(x => E.speed(G, x))); if (r) { a.from = s.sys; a.path = r.path; a.txt = `${esc(G.sys[i].name)} : ${plural(Math.ceil(r.len / v), 'jour')}`; } else a.txt = 'Aucune voie connue'; } aimBar(); };
  const chosen = () => G.ships.filter(s => pickd.has(s.id) && s.e === me.id && s.sys === M.S.sel), done = () => { sync(); render(); save(); };
  const setAuto = v => { setup.auto = v; try { localStorage.setItem(KEY + '-reglages', JSON.stringify(setup)); } catch { } };
  const ACT = {
    fight() { const s = G.pend[0]; closeModal(); if (setup.auto) return ACT.autofight(); globalThis.BattleView.open(G, s, me.id, () => battleDone(s)); }, autofight() { const s = G.pend[0]; closeModal(); const r = globalThis.Tactics.auto(G, s, me.id); toast(`Pertes : ${r.lost} chez nous, ${r.killed} en face`); battleDone(s); }, retreat() { const s = G.pend[0]; closeModal(); const r = globalThis.Tactics.retreat(G, s, me.id); toast(r.lost ? `Repli : ${plural(r.lost, 'vaisseau perdu', 'vaisseaux perdus')}` : 'Repli réussi'); battleDone(s); },
    choose(d) { const v = globalThis.Events.view(G), t = globalThis.Events.choose(G, +d.i); Snd.play('dip'); modal(`<div class="col"><h2>${esc(v.title)}</h2><p>${esc(t)}</p><button class="go" data-a="close">Continuer</button></div>`); done(); },
    track() { const t = Snd.skip(); if (t) toast(`« ${t} »`); render(); }, sound(d) { Snd.set(d.k, Snd.S[d.k] ? 0 : 1); render(); }, tauto() { setAuto(!setup.auto); render(); },
    go(d) { if (d.v === 'map' && view === 'map') inSys = false; go(d.v); }, turn() { stop(); turn(); }, skip, close: closeModal, yes() { const f = yes; closeModal(); f?.(); }, hidegoals() { hideGoals = true; left(); }, unsel() { inSys = false; M.S.sel = -1; pickd.clear(); done(); },
    sp(d) { setup.sp = d.s; render(); }, resume() { const s = saved(); s ? start(s) : render(); }, reload() { if (G) save(); location.reload(); }, bilan() { modal(bilan); }, quit() { globalThis.Ending.hide(); closeModal(); stop(); if (G) save(); goHome(); },
    planet(d) { pid = +d.p; slot = null; if (!me.known[G.planets[pid].sys]) return; view = 'planet'; render(); }, locate(d) { inSys = false; M.S.sel = +d.s; M.focus(G.sys[d.s]); go('map'); },
    pick(d) { const i = +d.s; pickd.has(i) ? pickd.delete(i) : pickd.add(i); done(); }, all() { const m = G.ships.filter(s => s.e === me.id && s.sys === M.S.sel), all = m.every(s => pickd.has(s.id)); m.forEach(s => all ? pickd.delete(s.id) : pickd.add(s.id)); done(); },
    barges() { for (const x of G.ships) if (x.e === me.id && x.sys === M.S.sel && E.aboard(x)) pickd.add(x.id); done(); }, insys() { inSys = true; render(); }, galaxy() { inSys = false; render(); }, aim() { inSys = false; side(); M.S.aim = { ships: chosen() }; aimBar(); }, noaim() { M.S.aim = null; aimBar(); M.redraw(); }, halt() { chosen().forEach(s => { s.path = []; s.auto = 0; }); done(); },
    auto() { const c = chosen(), on = !c.every(s => s.auto); c.forEach(s => { const t = E.stats(s.d); if (!t.col && !t.troops) { s.auto = on ? 1 : 0; if (!on) s.path = []; } }); if (on) E.autoScout(G, me); done(); },
    scrap() { const c = chosen(); ask('Démanteler ?', `${plural(c.length, 'vaisseau', 'vaisseaux')} disparaîtr${c.length > 1 ? 'ont' : 'a'} pour de bon.`, 'Démanteler', () => { G.ships = G.ships.filter(s => !c.includes(s)); pickd.clear(); done(); }); },
    colonize(d) { const s = chosen().find(x => E.stats(x.d).col), p = G.planets[d.p]; if (s && E.colonize(G, s, p)) { const n = esc(s.d.name), left = G.ships.includes(s) ? E.stats(s.d).col : 0; if (!left) pickd.delete(s.id); toast(`Colonie fondée sur ${p.name}. ${left ? `Encore ${plural(left, 'module colonial', 'modules coloniaux')} à bord.` : 'Le vaisseau en est la première base.'}`); fresh = G.log.filter(l => l.day === G.day && l.kind === 'sci').slice(-2); done();
      if (E.colonies(G, me).length === 2) modal(`<div class="col"><div class="row nw"><img src="${A.planet(p.type, p.seed)}" alt="" width="96" height="96"><h2 class="sp">${esc(p.name)} est à vous</h2></div><p>${left ? `Un module colonial de « ${n} » est devenu la Base coloniale, premier bâtiment de ce monde. Il reste ${plural(left, 'module', 'modules')} à bord : le vaisseau peut encore fonder ${left > 1 ? 'autant de colonies' : 'une colonie'}, puis il s’y posera pour de bon.` : `Le vaisseau « ${n} » ne reviendra pas : il s’est posé et sa coque est devenue la Base coloniale, premier bâtiment de ce monde.`}</p><p>Chaque colonie demande un module colonial. Un vaisseau qui en porte plusieurs peut fonder plusieurs colonies.</p><button class="go" data-a="landed" data-p="${p.id}">Voir la colonie</button><button data-a="close">Rester sur la carte</button></div>`); } },
    landed(d) { closeModal(); ACT.planet(d); },
    invade(d) {
      // n'engage que les troupes nécessaires pour l'emporter à coup sûr, d'abord celles des vaisseaux qui survivent au débarquement
      const p = G.planets[d.p], need = E.defense(G, p).troops, use = []; let n = 0; for (const s of chosen().filter(E.aboard).sort((a, b) => !!E.stats(b.d).dmg - !!E.stats(a.d).dmg)) { if (n * .85 > need) break; use.push(s); n += E.aboard(s); }
      const r = E.invade(G, use, p); if (!r) return; toast(r.err || (r.win ? 'Planète conquise !' : 'L’assaut a échoué.')); done(); },
    slot(d) { slot = { k: d.k, t: +d.t }; render(); if (innerWidth <= 820) $('screen').querySelector('.two .plate:last-child')?.scrollIntoView({ block: 'nearest' }); },
    build(d) { const p = G.planets[pid], q = { k: d.k, t: slot.t }; if (d.id) q.id = d.id; if (E.enqueue(G, p, q)) { slot = null; done(); } }, bship(d) { if (E.enqueue(G, G.planets[pid], { k: 's', d: JSON.parse(JSON.stringify(me.designs[d.i])) })) { toast('Ajouté à la file'); done(); } },
    gatemove(d) {
      const o = G.planets[d.p], p = G.planets[pid], t = slot.t, q = o.queue.find(x => x.id === 'portail'); if (!q) return done();
      ask('Déplacer le Portail ?', `Le chantier de ${o.name} est abandonné (${f0(q.p / E.itemInfo(G, o, q).cost * 100)} % faits) et repart de zéro sur ${p.name}.`, 'Déplacer', () => { const old = o.queue; o.queue = old.filter(x => x !== q); if (E.enqueue(G, p, { k: 'b', id: 'portail', t }, true)) toast('Portail en chantier sur ' + p.name); else o.queue = old; slot = null; done(); });
    },
    qdel(d) { G.planets[pid].queue.splice(d.i, 1); done(); }, qup(d) { const q = G.planets[pid].queue, i = +d.i;[q[i - 1], q[i]] = [q[i], q[i - 1]]; done(); }, gov(d) { G.planets[pid].gov = d.g; done(); },
    raze() { const p = G.planets[pid], s = slot; ask('Démolir ?', 'La structure sera perdue, sans remboursement.', 'Démolir', () => { (s.k === 'b' ? p.b : p.orb)[s.t] = null; p.queue = p.queue.filter(q => q.k === 's' || (q.k === 'o') !== (s.k === 'o') || q.t !== s.t); p.hp = Math.min(p.hp, E.defense(G, p).hp); if (!p.b.includes('portail')) p.portal = 0; slot = null; done(); }); },
    tech(d) { if (me.techs.includes(d.t)) return; me.goal = d.t; me.rq = E.nextFor(me, d.t); done(); },
    hull(d) { design.hull = d.h; design.comps = design.comps.slice(0, HULLS[d.h].slots); render(); }, dclear() { design.comps = []; render(); },
    comp(d) {
      const N = HULLS[design.hull].slots, L = design.comps, over = () => { const s = E.stats(design); return s.use > s.pow; }; if (L.length >= N) return; L.push(d.c); let k = 0; const g = variants('gen').pop();
      if (C[d.c].k !== 'gen') while (over() && L.length < N) { L.push(g); k++; } if (k) toast('Générateur ajouté pour l’alimenter'); render();
    },
    dec(d) { const i = design.comps.lastIndexOf(d.c); if (i >= 0) design.comps.splice(i, 1); render(); },
    dauto(d) { const a = E.autoDesign(G, me, d.r), full = E.autoDesign(G, me, d.r).hull; design = { name: design.name, hull: full, comps: a.comps }; render(); },
    dnew() { design = { name: 'Nouveau modèle', hull: Object.keys(HULLS).filter(h => E.has(me, HULLS[h].tech)).pop(), comps: [] }; shipTab = 'edit'; render(); $('screen').scrollTop = 0; },
    models() { shipTab = 'models'; go('ships'); }, shiptab(d) { shipTab = d.k; render(); $('screen').scrollTop = 0; }, ff(d) { fleetF = d.k; render(); }, card(d) { shipModal(+d.s); },
    seeship(d) { const x = G.ships.find(s => s.id === +d.s); closeModal(); if (x) ACT.locate({ s: x.sys >= 0 ? x.sys : x.to }); },
    sendone(d) { const x = G.ships.find(s => s.id === +d.s); closeModal(); if (!x || x.sys < 0) return; ACT.locate({ s: x.sys }); pickd = new Set([x.id]); sync(); render(); ACT.aim(); },
    dsave() { const n = design.name.trim() || 'Sans nom', i = me.designs.findIndex(x => !x.role && x.name === n), x = { name: n, hull: design.hull, comps: design.comps.slice() }; i < 0 ? me.designs.push(x) : me.designs[i] = x; toast(`« ${n} » enregistré`); shipTab = 'models'; done(); $('screen').scrollTop = 0; }, dcopy(d) { const x = me.designs[d.i]; design = { name: x.role ? x.name + ' bis' : x.name, hull: x.hull, comps: x.comps.slice() }; shipTab = 'edit'; render(); $('screen').scrollTop = 0; }, ddel(d) { const x = me.designs[d.i]; ask('Supprimer ce modèle ?', `« ${x.name} » disparaîtra de la liste. Les vaisseaux déjà construits restent.`, 'Supprimer', () => { me.designs = me.designs.filter(y => y !== x); done(); }); },
    prop(d) { const e = G.emp[d.e], r = E.propose(G, me.id, e.id, d.t); reply(e, r); done(); }, war(d) { const e = G.emp[d.e]; ask('Déclarer la guerre ?', `Les ${e.name} ne l’oublieront pas, et leurs alliés non plus.`, 'Déclarer la guerre', () => { E.setRel(G, me.id, e.id, 'war'); done(); }); }, break(d) { E.setRel(G, me.id, +d.e, 'peace'); G.emp[d.e].att[me.id] -= 25; done(); },
    accept(d) { const o = G.offers[d.i]; E.apply(G, o.from, o.to, o.type); G.offers = G.offers.filter(x => x !== o); done(); }, refuse(d) { const o = G.offers[d.i]; G.offers.splice(d.i, 1); G.emp[o.from].att[me.id] -= 4; done(); },
    trade(d) { trade = { e: +d.e }; const e = G.emp[d.e], opt = (a, b) => a.techs.filter(t => !b.techs.includes(t) && TECH[t].req.every(q => b.techs.includes(q))).map(t => `<option value="${t}">${TECH[t].name} (${TECH[t].cost})</option>`).join(''); modal(`<div class="col"><h2>Échange avec les ${esc(e.name)}</h2><label class="col" style="gap:5px">Vous donnez<select id="give"><option value="">Rien</option>${opt(me, e)}</select></label><label class="col" style="gap:5px">Vous recevez<select id="get"><option value="">Rien</option>${opt(e, me)}</select></label><small>Offrir une découverte sans rien demander améliore l’humeur.</small><div class="row"><button class="go" data-a="dotrade">Proposer</button><button data-a="close">Annuler</button></div></div>`); },
    dotrade() { const g = $('give').value, t = $('get').value; if (!g && !t) return; const e = G.emp[trade.e], r = E.propose(G, me.id, e.id, 'tech', g, t); closeModal(); if (r.ok && !me.rq && me.goal && !me.techs.includes(me.goal)) me.rq = E.nextFor(me, me.goal); reply(e, r); done(); },
    power() { const s = E.spec(me), ok = G.day >= me.ready; ask(s.power, s.pdesc + (ok ? ` Puis ${s.cd} jours d’attente.` : ` Disponible dans ${plural(me.ready - G.day, 'jour')}.`), 'Utiliser', () => { if (E.usePower(G, me)) { toast(s.power); done(); } }); $('modal').querySelector('.go').disabled = !ok; },
    gate(d) { const p = G.planets[d.p]; if (p.owner === me.id) return ACT.planet({ p: p.id }); if (me.known[p.sys]) ACT.locate({ s: p.sys }); else go('dip'); },
    ev(d) { const l = G.log[d.i]; if (!l) return; if (l.battle && findBattle(l.battle)) return replay(findBattle(l.battle)); if (l.screen || l.tech) return go('tech'); if (l.emp != null) return go('dip'); if (l.planet != null && G.planets[l.planet].owner === me.id) return ACT.planet({ p: l.planet }); const s = l.sys ?? (l.planet != null ? G.planets[l.planet].sys : null); if (s != null) ACT.locate({ s }); },
    rebattle(d) { const b = findBattle(d.b); if (b) replay(b); },
    export() { const t = pack(), ok = () => toast('Code copié'); (navigator.clipboard?.writeText(t) || Promise.reject()).then(ok, () => { modal(`<div class="col"><h2>Code de sauvegarde</h2><p>Copiez ce texte et gardez-le.</p><textarea id="code" rows="6" readonly></textarea><button data-a="close">Fermer</button></div>`); $('code').value = t; $('code').select(); }); },
    import() { modal(`<div class="col"><h2>Reprendre une partie</h2><label class="col" style="gap:5px">Collez votre code<textarea id="code" rows="6"></textarea></label><div class="row"><button class="go" data-a="doimport">Reprendre</button><button data-a="close">Annuler</button></div></div>`); }, doimport() { try { const g = load($('code').value.trim()); reroll(g); closeModal(); start(g); } catch { toast('Ce code n’est pas valide.'); } }
  };
  function reply(e, r) { modal(`<div class="row nw" style="align-items:flex-start"><div class="who">${A.portrait(e.sp, e.color)}</div><div class="col"><h3>${esc(e.name)}</h3><p>« ${r.why} »</p><b class="${r.ok ? 'good' : 'bad'}">${r.ok ? 'Accepté' : 'Refusé'}</b><button data-a="close">Bien</button></div></div>`); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); Snd.wake(); if (e.isTrusted && $('modal').contains(e.target) && performance.now() - opened < 350) return; if (b && !b.disabled) { if (!['turn', 'skip'].includes(b.dataset.a)) Snd.play(['build', 'bship'].includes(b.dataset.a) ? 'build' : b.dataset.a === 'colonize' ? 'col' : 'click'); ACT[b.dataset.a]?.(b.dataset); } else if (e.target === $('modal') && !locked()) closeModal(); });
  document.addEventListener('input', e => { if (e.target.id === 'vol') return Snd.set('vol', e.target.value / 100); if (e.target.id === 'dname') design.name = e.target.value; const sw = e.target.dataset?.swap; if (sw) { const v = e.target.value; if (design.comps.includes(sw)) design.comps = design.comps.map(c => c === sw ? v : c); else if (design.comps.length < HULLS[design.hull].slots) design.comps.push(v); render(); } if (e.target.id === 'auto') setAuto(e.target.checked); if (['size', 'foes', 'diff'].includes(e.target.id)) setup[e.target.id] = +e.target.value; });
  document.addEventListener('submit', e => {
    e.preventDefault(); if (e.target.id !== 'new') return; const go2 = () => { try { localStorage.setItem(KEY + '-reglages', JSON.stringify(setup)); } catch { } const o = D.SPECIES.map(s => s.id).filter(s => s !== setup.sp).sort(() => Math.random() - .5); hideGoals = false; start(E.newGame({ seed: Math.floor(Math.random() * 1e9), systems: setup.size, species: [setup.sp, ...o.slice(0, setup.foes)], diff: setup.diff })); };
    (g => g && !(g.over && !g.free))(saved()) ? ask('Commencer une nouvelle partie ?', 'Elle remplacera la partie enregistrée dans ce navigateur.', 'Nouvelle partie', go2) : go2();
  });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName); if (e.key === 'Enter' && e.target.tagName === 'TR') return e.target.click(); if (!G || typing || !$('battle').hidden) return;
    if (e.key === 'Escape') { if (!$('modal').hidden) { if (!locked()) closeModal(); } else if (M.S.aim) ACT.noaim(); else if (view !== 'map') go('map'); else if (inSys) ACT.galaxy(); }
    if (e.key === ' ' && $('modal').hidden && (!e.target.closest('button') || e.target.dataset.a === 'turn')) { e.preventDefault(); ACT.turn(); }
  });
  addEventListener('resize', () => { if (!$('dname') || document.activeElement !== $('dname')) render(); });
  V.init($('sys'), { planet: i => { Snd.play('click'); ACT.planet({ p: i }); }, exit: i => { Snd.play('click'); select(i); } }); M.init($('map'), select); fresher(); globalThis.JEU = { get G() { return G; }, start, render, sync };
  const hot = globalThis.claude?.hot; hot?.snapshot?.(() => G ? { g: G } : {});
  const boot = d => { if (d?.g?.v === 1) start(d.g); else goHome(); }; hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
