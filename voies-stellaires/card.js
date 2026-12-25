// Carte de visite d'un vaisseau : même présentation dans la flotte, l'atelier et les batailles.
globalThis.ShipCard = (() => {
  const E = globalThis.Engine, A = globalThis.ART, { C, HULLS } = globalThis.DATA, R = globalThis.Tactics.RANGE, ic = A.icon;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), n1 = n => (Math.round(n * 10) / 10).toLocaleString('fr-FR'), pl = (n, a, b) => n + ' ' + (n > 1 ? b : a);
  const range = d => Math.max(0, ...d.comps.map(c => R[c] || 0));
  const role = s => s.col ? 'Colonisation' : s.troops && s.dmg ? 'Combat et invasion' : s.troops ? 'Invasion' : s.dmg ? 'Combat' : 'Exploration';
  const chip = (i, v, t, c = '') => `<span class="chip ${c}" title="${t}" aria-label="${t} ${v}">${ic(i)}${v}</span>`;
  // résumé en une ligne
  function chips(d, o = {}) {
    const s = E.stats(d), tr = o.sent ? 0 : s.troops;
    return `<span class="chips">${s.dmg ? chip('wpn', s.dmg, 'Attaque', 'a') : ''}${s.sh ? chip('shd', s.sh, 'Bouclier', 's') : ''}${chip('arm', s.hp, 'Coque')}${s.troops ? chip('trp', tr, 'Troupes', 't') : ''}${s.col ? chip('colony', s.col, 'Modules coloniaux', 't') : ''}${chip('drv', n1(s.spd), 'Vitesse')}</span>`;
  }
  const cell = (i, l, v, x = '', c = '') => `<div class="${c}"><small>${ic(i)} ${l}</small><b>${v}</b>${x ? `<small>${x}</small>` : ''}</div>`;
  // fiche complète ; o : { hp, sh, sent, color, owner, name, where, foe, mv, note }
  function full(d, o = {}) {
    const s = E.stats(d), hp = Math.round(o.hp ?? s.hp), by = {}; for (const c of d.comps) by[c] = (by[c] || 0) + 1; const L = k => Object.keys(by).filter(c => C[c].k === k), r = range(d);
    return `<div class="card"><div class="cv">${A.blueprint(d, o.color || '#7cc4f2')}</div><div class="ct"><h3>${esc(o.name || d.name)}</h3><small>${HULLS[d.hull].name}, ${role(s).toLowerCase()}${o.owner ? `<br><span class="own" style="background:${o.color}"></span>${esc(o.owner)}` : ''}${o.where ? '<br>' + o.where : ''}</small></div>
      <div class="hpb"><small>Coque ${hp}/${s.hp}</small><div class="bar"><i style="width:${Math.max(0, Math.min(100, hp / s.hp * 100))}%;background:${hp / s.hp > .35 ? 'var(--pro)' : 'var(--hot)'}"></i></div></div>
      <div class="cs">${cell('wpn', 'Attaque', s.dmg || 'Aucune', r ? 'portée ' + r : '', 'a')}${cell('shd', 'Bouclier', o.sh != null ? `${Math.round(o.sh)}/${s.sh}` : s.sh || 'Aucun', '', 's')}${cell('trp', 'Troupes', s.troops ? (o.sent ? 0 : s.troops) : 'Aucune', o.sent ? 'débarquées' : '', 't')}${cell('drv', o.mv != null ? 'Déplacement' : 'Vitesse', o.mv != null ? pl(o.mv, 'case', 'cases') : n1(s.spd))}</div>
      ${L('wpn').length ? `<ul>${L('wpn').map(c => `<li><i style="background:${C[c].col}"></i>${by[c]} × ${C[c].name}<small>${C[c].dmg} dégâts, portée ${R[c]}</small></li>`).join('')}</ul>` : ''}${s.rep ? `<small>${ic('rep')} Répare ${Math.round(s.rep * 100)} % de sa coque par jour</small>` : ''}${s.col ? `<small>${ic('colony')} Peut fonder ${pl(s.col, 'colonie', 'colonies')}</small>` : ''}${s.scan ? `<small>${ic('scn')} Voit les systèmes voisins</small>` : ''}${o.note || ''}</div>`;
  }
  return { full, chips, role, range, chip };
})();
