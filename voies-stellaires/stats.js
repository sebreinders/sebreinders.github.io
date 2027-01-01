// Statistiques anonymes : une ligne par partie, envoyée à la feuille Google du créateur du jeu. Aucun nom, aucun identifiant de joueur.
globalThis.Stats = (() => {
  const URL_FEUILLE = 'https://script.google.com/macros/s/AKfycbwzDHuwwvXwQ_qeyd32NFrVxaHYCrhEhJMtWYBw4o3_9piFjM_9XDI1d7FqHtX_15HeyA/exec'; // adresse « /exec » du script publié ; vide = aucune statistique, aucun message
  const AFFICHER = false; // true : phrase d'information et bouton « Ne pas participer » (à remettre avant d'ouvrir le jeu au public)
  const ACCORD = false;   // false : actif sauf refus ; true : rien ne part tant que le joueur n'a pas dit oui
  const SITE = 'sebreinders.github.io', HOW = { 'conquête': 'conquete', 'domination': 'domination', 'concorde': 'concorde', 'ascension': 'ascension' };
  let last = null, sent = '';
  const ready = () => !!URL_FEUILLE && location.hostname === SITE, on = s => ready() && (s.stats ?? !ACCORD);
  function line(G) {
    const me = G.emp.find(e => !e.ai), o = G.over; if (!me) return null;
    return { id: G.sid, origine: G.sor, peuple: me.sp, etoiles: G.sys.length, adversaires: G.emp.length - 1, difficulte: G.diff, jour: G.day, issue: o ? o.win === me.id ? 'victoire' : 'defaite' : 'en cours', fin: o ? HOW[String(o.how).toLowerCase()] || 'autre' : '', appareil: matchMedia('(pointer:coarse)').matches ? 'mobile' : 'ordinateur', version: last.ver };
  }
  // sid : numéro tiré au hasard pour la partie, sans lien avec le joueur
  const tag = (G, from) => { G.sid = 'p' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join(''); G.sor = from; };
  function send() {
    if (!last || !on(last.setup)) return; const l = line(last.G), t = l && JSON.stringify(l); if (!t || t === sent) return; sent = t;
    fetch(URL_FEUILLE, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, body: t }).catch(() => { }); // texte simple : pas de question préalable du navigateur
  }
  // début de partie (from : nouvelle, lien), puis un point tous les dix jours, à la fin et quand on quitte la page
  function begin(G, from, setup, ver) { if (!ready()) return; tag(G, from); last = { G, setup, ver }; send(); }
  function tick(G, setup, ver) { if (!ready()) return; if (!G.sid) tag(G, 'ancienne'); const end = G.over && !G.sfin; if (end) G.sfin = 1; last = { G, setup, ver }; if (end || G.day % 10 === 0) send(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); });
  return { url: () => ready() ? URL_FEUILLE : '', ready, on, begin, tick, shown: () => AFFICHER && ready() };
})();
