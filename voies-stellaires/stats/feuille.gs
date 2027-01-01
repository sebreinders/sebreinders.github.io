// Voies stellaires : statistiques et passage d'un appareil à l'autre, dans cette feuille Google.
// À coller dans Extensions > Apps Script, puis à publier comme application Web.

const COLONNES = ['Partie', 'Début', 'Dernière nouvelle', 'Origine', 'Peuple', 'Étoiles', 'Adversaires', 'Difficulté', 'Dernier jour', 'Issue', 'Fin', 'Appareil', 'Version'];
const PEUPLES = { velyn: 'Velyndres', korr: 'Korrigath', oss: 'Ossilens', aethi: 'Aéthi', drak: 'Drakhan', myr: 'Myriade', selen: 'Sélénites', umbr: 'Umbrans' };
const NIVEAUX = ['Paisible', 'Équilibrée', 'Rude', 'Impitoyable'];
const FINS = { '': '', conquete: 'Conquête', domination: 'Domination', concorde: 'Concorde', ascension: 'Ascension', autre: 'Autre' };
const MAX_LIGNES = 20000;
const SIGNES = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sans 0, O, 1, I, L, faciles à confondre
const JOURS = 7, MAX_RELAIS = 200, MORCEAU = 40000, MAX_PARTIE = 200000;

// Avec ?code=… : rend la partie en attente. Sans code : permet de vérifier que la publication fonctionne.
function doGet(e) {
  const code = e && e.parameter && e.parameter.code;
  if (code) return json(reprendre(String(code)));
  return ContentService.createTextOutput('Voies stellaires : la feuille est prête (statistiques et codes).');
}

// Reçoit une ligne du jeu. Tout ce qui n'a pas la forme attendue est ignoré.
function doPost(e) {
  const verrou = LockService.getScriptLock();
  try {
    const texte = e.postData.contents;
    if (texte.length > 600) {
      const g = JSON.parse(texte);
      if (g.action !== 'garder' || typeof g.partie !== 'string' || g.partie.length > MAX_PARTIE || !/^[\w-]+$/.test(g.partie)) return json({ ok: false });
      verrou.waitLock(20000);
      return json({ ok: true, code: garder(g.partie) });
    }
    const v = verifier(JSON.parse(texte));
    if (!v) return reponse('ignoré');
    verrou.waitLock(20000);
    noter(v);
    return reponse('ok');
  } catch (erreur) {
    return reponse('ignoré');
  } finally {
    verrou.releaseLock();
  }
}

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// --- Passage d'un appareil à l'autre : onglet « Relais », une ligne par code, effacée après sept jours ---
function feuilleRelais() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  let f = classeur.getSheetByName('Relais');
  if (!f) { f = classeur.insertSheet('Relais'); f.appendRow(['Code', 'Déposée le', 'Partie (compressée)']); f.setFrozenRows(1); }
  return f;
}

const perime = date => Date.now() - new Date(date).getTime() > JOURS * 864e5;

function menage(f, garde) {
  const n = f.getLastRow() - 1;
  if (n < 1) return;
  const dates = f.getRange(2, 2, n, 1).getValues();
  for (let i = n - 1; i >= 0; i--) if (perime(dates[i][0]) || i < n - garde) f.deleteRow(i + 2);
}

function garder(partie) {
  const f = feuilleRelais();
  menage(f, MAX_RELAIS - 1);
  let code;
  do code = Array.from({ length: 6 }, () => SIGNES[Math.floor(Math.random() * SIGNES.length)]).join(''); while (ligneRelais(f, code));
  const morceaux = []; // une cellule est limitée à 50 000 signes ; « z: » évite que Google y voie une formule
  for (let i = 0; i < partie.length; i += MORCEAU) morceaux.push('z:' + partie.slice(i, i + MORCEAU));
  f.appendRow(['c:' + code, new Date()].concat(morceaux));
  return code;
}

function ligneRelais(f, code) {
  const n = f.getLastRow() - 1, t = n > 0 && f.getRange(2, 1, n, 1).createTextFinder('c:' + code).matchEntireCell(true).findNext();
  return t ? t.getRow() : 0;
}

function reprendre(code) {
  if (!/^[2-9A-HJKMNP-Z]{6}$/.test(code)) return { ok: false };
  const f = feuilleRelais(), r = ligneRelais(f, code);
  if (!r) return { ok: false };
  const l = f.getRange(r, 1, 1, 2 + Math.ceil(MAX_PARTIE / MORCEAU)).getValues()[0];
  if (perime(l[1])) return { ok: false };
  return { ok: true, partie: l.slice(2).map(x => String(x).slice(2)).join('') };
}

function reponse(t) { return ContentService.createTextOutput(t); }

function verifier(d) {
  const entier = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const parmi = (x, liste) => typeof x === 'string' && liste.indexOf(x) >= 0;
  const bon = typeof d.id === 'string' && /^p[0-9a-f]{12}$/.test(d.id)
    && parmi(d.origine, ['nouvelle', 'lien', 'ancienne']) && parmi(d.peuple, Object.keys(PEUPLES))
    && entier(d.etoiles, 5, 200) && entier(d.adversaires, 1, 8) && entier(d.difficulte, 0, 3) && entier(d.jour, 1, 5000)
    && parmi(d.issue, ['en cours', 'victoire', 'defaite']) && parmi(d.fin, Object.keys(FINS))
    && parmi(d.appareil, ['mobile', 'ordinateur']) && entier(d.version, 1, 9999);
  return bon ? d : null;
}

function feuilleParties() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  let f = classeur.getSheetByName('Parties');
  if (!f) {
    f = classeur.insertSheet('Parties');
    f.appendRow(COLONNES);
    f.getRange(1, 1, 1, COLONNES.length).setFontWeight('bold');
    f.setFrozenRows(1);
  }
  return f;
}

// Une partie = une ligne, mise à jour au fil des jours.
function noter(d) {
  const f = feuilleParties(), derniere = f.getLastRow(), maintenant = new Date();
  const trouve = derniere > 1 ? f.getRange(2, 1, derniere - 1, 1).createTextFinder(d.id).matchEntireCell(true).findNext() : null;
  if (!trouve && derniere > MAX_LIGNES) return;
  const avant = trouve ? f.getRange(trouve.getRow(), 1, 1, COLONNES.length).getValues()[0] : null;
  const fini = avant && avant[9] !== 'En cours' && d.issue === 'en cours'; // une partie terminée le reste
  const issue = { 'en cours': 'En cours', victoire: 'Victoire', defaite: 'Défaite' }[d.issue];
  const ligne = [d.id, avant ? avant[1] : maintenant, maintenant, d.origine, PEUPLES[d.peuple], d.etoiles, d.adversaires, NIVEAUX[d.difficulte],
    avant ? Math.max(avant[8], d.jour) : d.jour, fini ? avant[9] : issue, fini ? avant[10] : FINS[d.fin], d.appareil, d.version];
  if (trouve) f.getRange(trouve.getRow(), 1, 1, ligne.length).setValues([ligne]); else f.appendRow(ligne);
}

// La synthèse se refait à chaque ouverture de la feuille, ou par le menu « Voies stellaires ».
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Voies stellaires').addItem('Mettre à jour la synthèse', 'synthese').addToUi();
  synthese();
  menage(feuilleRelais(), MAX_RELAIS);
}

function synthese() {
  const f = feuilleParties(), n = f.getLastRow() - 1;
  const parties = n > 0 ? f.getRange(2, 1, n, COLONNES.length).getValues() : [];
  const compte = (l, k, v) => l.filter(x => x[k] === v).length;
  const moyenne = l => l.length ? Math.round(l.reduce((s, x) => s + x[8], 0) / l.length) : '';
  const bloc = (titre, colonne) => {
    const noms = [...new Set(parties.map(x => x[colonne]))].filter(x => x !== '').sort();
    return [[titre, 'Parties', 'Victoires', 'Défaites', 'En cours ou arrêtées', 'Dernier jour, en moyenne']].concat(noms.map(v => {
      const l = parties.filter(x => x[colonne] === v);
      return [v, l.length, compte(l, 9, 'Victoire'), compte(l, 9, 'Défaite'), compte(l, 9, 'En cours'), moyenne(l)];
    })).concat([['', '', '', '', '', '']]);
  };
  const tranches = [['Jour d’arrêt des parties non finies', 'Parties', '', '', '', '']].concat([[1, 10], [11, 30], [31, 60], [61, 120], [121, 250], [251, 5000]].map(t =>
    [t[1] === 5000 ? 'Après le jour 250' : 'Jours ' + t[0] + ' à ' + t[1], parties.filter(x => x[9] === 'En cours' && x[8] >= t[0] && x[8] <= t[1]).length, '', '', '', '']), [['', '', '', '', '', '']]);
  const total = [['Ensemble', 'Parties', 'Victoires', 'Défaites', 'En cours ou arrêtées', 'Dernier jour, en moyenne'],
    ['Toutes', parties.length, compte(parties, 9, 'Victoire'), compte(parties, 9, 'Défaite'), compte(parties, 9, 'En cours'), moyenne(parties)], ['', '', '', '', '', '']];
  const blocs = [total, bloc('Peuple', 4), bloc('Difficulté', 7), bloc('Type de fin', 10), bloc('Taille de la galaxie', 5), bloc('Adversaires', 6), bloc('Appareil', 11), bloc('Origine', 3), tranches];

  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  const s = classeur.getSheetByName('Synthèse') || classeur.insertSheet('Synthèse');
  s.clear();
  let ligne = 1;
  blocs.forEach(b => {
    s.getRange(ligne, 1, b.length, 6).setValues(b);
    s.getRange(ligne, 1, 1, 6).setFontWeight('bold').setBackground('#f3dcc8');
    ligne += b.length;
  });
  s.setColumnWidth(1, 240);
}
