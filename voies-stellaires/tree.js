// Arbre des recherches : un seul dessin, avec les liens. Vertical et tout en icônes sur téléphone, horizontal avec les textes sur grand écran.
globalThis.TechTree = (() => {
  const E = globalThis.Engine, A = globalThis.ART, { TECH } = globalThis.DATA, f0 = n => Math.round(n).toLocaleString('fr-FR'), days = n => `${f0(n)} jour${n > 1 ? 's' : ''}`;
  // place de chaque découverte : [couloir, rang, icône]
  const AT = {
    v1: [0, 1, 'cap'], v2: [0, 2, 'terra'], v5: [0, 3, 'station'], v3: [1, 2, 'pro'], v4: [1, 3, 'capital'], v6: [1, 5, 'planet'],
    i1: [2, 1, 'ship'], i2: [2, 2, 'ind'], i3: [2, 3, 'reseau'], i5: [2, 5, 'feu'], i4: [3, 3, 'dock'], i6: [3, 5, 'chantier'],
    d1: [4, 1, 'shd'], d2: [4, 2, 'batterie'], d3: [4, 3, 'arm'], d4: [4, 4, 'rep'], d5: [4, 5, 'citadelle'],
    a1: [5, 1, 'wpn'], a2: [6, 2, 'trp'], a3: [5, 3, 'ogive'], a4: [5, 4, 'war'], a5: [5, 6, 'trou'],
    p1: [7, 1, 'drv'], p2: [6, 3, 'scn'], p3: [7, 3, 'gen'], p4: [7, 4, 'next'], p5: [7, 5, 'pli'],
    s1: [8, 1, 'exp'], s2: [8, 2, 'res'], s3: [8, 3, 'institut'], s4: [8, 4, 'galaxy'], s5: [8, 5, 'evt'], s6: [8, 6, 'portail']
  };
  const HEAD = [['Vie', .5], ['Industrie', 2.5], ['Défense', 3.92], ['Armes', 5.08], ['Moteurs', 6.85], ['Savoir', 8]], ROW = [['Vie', .5], ['Industrie', 2.5], ['Défense', 4], ['Armement', 5], ['Propulsion', 7], ['Savoir', 8]], N = 9;
  const kids = id => Object.values(TECH).filter(x => x.req.includes(id)), up = (id, S = new Set()) => { if (!S.has(id)) { S.add(id); TECH[id].req.forEach(r => up(r, S)); } return S; };
  const first = me => me.rq || me.goal && !me.techs.includes(me.goal) && me.goal || E.available(me).sort((a, b) => TECH[a].cost - TECH[b].cost)[0] || 's6';
  const todo = (me, id) => [...up(id)].filter(t => !me.techs.includes(t)), need = (me, L) => L.reduce((s, t) => s + TECH[t].cost - (me.rp[t] || 0), 0);
  // coude arrondi : descend (ou avance) depuis le parent, traverse, puis rejoint l'enfant
  function link(a, b, mid, flat) {
    const [x1, y1] = flat ? [a[1], a[0]] : a, [x2, y2] = flat ? [b[1], b[0]] : b, p = (x, y) => flat ? `${y.toFixed(1)} ${x.toFixed(1)}` : `${x.toFixed(1)} ${y.toFixed(1)}`; if (Math.abs(x1 - x2) < 1) return `M${p(x1, y1)}L${p(x2, y2)}`;
    const s = Math.sign(x2 - x1), r = Math.min(7, Math.abs(x2 - x1) / 2, Math.abs(mid - y1) || 1); return `M${p(x1, y1)}L${p(x1, mid - r)}Q${p(x1, mid)} ${p(x1 + s * r, mid)}L${p(x2 - s * r, mid)}Q${p(x2, mid)} ${p(x2, mid + r)}L${p(x2, y2)}`;
  }
  function draw(G, me, sel, W, wide, rowH) {
    const r = Math.max(.1, E.research(G, me)), av = new Set(E.available(me)), goal = new Set(me.goal && !me.techs.includes(me.goal) ? todo(me, me.goal) : []), chain = sel ? up(sel) : new Set(), next = new Set(sel ? kids(sel).map(x => x.id) : []);
    // u : pas entre couloirs ; v : pas entre rangs ; w, h : taille d'une découverte
    const lead = wide ? 104 : 22, gap = wide ? 34 : rowH, u = wide ? 100 : W / N, v = wide ? (W - lead + gap) / 6 : rowH, w = wide ? v - gap : Math.min(38, u - 3), h = wide ? 92 : Math.min(38, rowH - 12);
    const c = id => { const [l, k] = AT[id]; return wide ? [lead + (k - 1) * v, l * u + 4] : [(l + .5) * u - w / 2, lead + (k - 1) * v]; }, H = wide ? N * u : lead + 5 * v + h + 4;
    const L = []; for (const x of Object.values(TECH)) for (const q of x.req) {
      const [ax, ay] = c(q), [bx, by] = c(x.id), late = x.id === 'p2', far = q === 'i5' && x.id === 's6' ? .7 : x.id === 'a5' && q === 'p5' ? .3 : .5, space = wide ? gap : v - h, from = wide ? [ax + w, ay + h / 2] : [ax + w / 2, ay + h], to = wide ? [bx, by + h / 2] : [bx + w / 2, by];
      const e = wide ? 0 : 1, mid = late ? to[e] - space * .5 : from[e] + space * (far === .5 && q === 'p5' ? .7 : far), done = me.techs.includes(q) && me.techs.includes(x.id), on = chain.has(x.id) || q === sel, k = done ? 'ok' : goal.has(x.id) ? 'go' : '';
      L.push([on ? 1 : 0, `<path class="${k} ${on ? 'on' : ''}" d="${link(from, to, mid, wide)}"/>`]);
    }
    const node = x => {
      const done = me.techs.includes(x.id), cur = me.rq === x.id, [a, b] = c(x.id), P = done ? 100 : Math.min(100, (me.rp[x.id] || 0) / x.cost * 100), cls = `${done ? 'done' : av.has(x.id) ? 'av' : ''} ${cur ? 'cur' : goal.has(x.id) ? 'path' : ''} ${sel === x.id ? 'sel' : chain.has(x.id) ? 'up' : next.has(x.id) ? 'nx' : ''}`, st = `style="left:${a.toFixed(1)}px;top:${b.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h}px"`;
      if (!wide) return `<button class="tn ${cls}" data-a="tsel" data-t="${x.id}" ${st} aria-label="${x.name}${done ? ', acquise' : cur ? ', en cours' : av.has(x.id) ? ', possible' : ''}" aria-pressed="${sel === x.id}">${A.icon(AT[x.id][2])}${P && !done ? `<i style="width:${P}%"></i>` : ''}</button>`;
      return `<button class="tc ${cls}" data-a="tech" data-t="${x.id}" ${st} ${done ? 'aria-disabled="true"' : ''}><b>${x.name}</b><small>${x.desc}${done ? '' : ` <em>${days(Math.max(1, Math.ceil((x.cost - (me.rp[x.id] || 0)) / r)))}</em>`}</small>${P && !done ? `<i style="width:${P}%"></i>` : ''}</button>`;
    };
    const heads = wide ? ROW.map(([n, l]) => `<h3 style="top:${l * u + 4 + h / 2}px">${n}</h3>`).join('') : HEAD.map(([n, l]) => `<small class="th" style="left:${(l + .5) * u}px">${n}</small>`).join('');
    return `<div class="tt ${wide ? 'wide' : 'tall'}" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" aria-hidden="true">${L.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}</svg>${heads}${Object.values(TECH).map(node).join('')}</div>`;
  }
  // fiche de la découverte touchée (téléphone)
  function card(G, me, id) {
    const x = TECH[id], r = Math.max(.1, E.research(G, me)), done = me.techs.includes(id), L = todo(me, id), cur = me.goal === id || me.rq === id && !me.goal, K = kids(id), chip = t => `<button class="tchip ${me.techs.includes(t.id) ? 'ok' : ''}" data-a="tsel" data-t="${t.id}">${A.icon(AT[t.id][2])}${t.name}</button>`;
    const n = Math.max(1, Math.ceil(need(me, L) / r)), when = `${L.length > 1 ? `${L.length} étapes, ` : ''}${days(n)}`;
    return `<div class="tcard"><div class="row nw"><span class="tn big ${done ? 'done' : ''}">${A.icon(AT[id][2])}</span><div class="sp"><h3>${x.name}</h3><small>${x.desc}</small></div></div>
      ${x.req.length ? `<div class="tl"><small>Demande</small>${x.req.map(q => chip(TECH[q])).join('')}</div>` : ''}${K.length ? `<div class="tl"><small>Ouvre</small>${K.map(chip).join('')}</div>` : ''}
      ${done ? '<b class="good">Découverte acquise</b>' : cur ? `<b style="color:var(--sel)">En cours, encore ${when}</b>` : `<button class="go" data-a="tech" data-t="${id}">Rechercher (${when})</button>`}</div>`;
  }
  return { draw, card, first };
})();
