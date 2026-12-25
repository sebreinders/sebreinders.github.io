// Données du jeu : espèces, technologies, structures, composants. Modifier ici pour l'équilibrage.
globalThis.DATA = (() => {
  const SPECIES = [
    { id: 'velyn', name: 'Velyndres', color: '#7fc46a', desc: 'Forêts pensantes, lentes et patientes.', trait: 'Prospérité +25 %', mult: { pro: 1.25 }, power: 'Floraison', pdesc: '+2 habitants sur chaque colonie, dans la limite de la place disponible.', cd: 40, neg: { peace: 12, ally: 45 }, temper: .8 },
    { id: 'korr', name: 'Korrigath', color: '#e2913f', desc: 'Géants minéraux qui comptent en millénaires.', trait: 'Industrie +20 %', mult: { ind: 1.2 }, power: 'Surrégime', pdesc: 'Industrie doublée pendant 6 jours.', cd: 45, neg: { peace: -10, ally: 48 }, temper: 1 },
    { id: 'oss', name: 'Ossilens', color: '#6fb5e8', desc: 'Archivistes aux trois yeux, curieux de tout.', trait: 'Recherche +20 %', mult: { res: 1.2 }, power: 'Illumination', pdesc: 'Gagne aussitôt 8 jours de recherche.', cd: 45, neg: { tech: .8, map: -25 }, temper: .8 },
    { id: 'aethi', name: 'Aéthi', color: '#e8d06a', desc: 'Nomades de gaz qui dansent dans les voies.', trait: 'Vitesse des vaisseaux +50 %', mult: { spd: 1.5 }, power: 'Courant porteur', pdesc: 'Tous vos vaisseaux en transit atteignent leur prochaine étoile.', cd: 25, neg: { ally: 25, map: -40 }, temper: .9 },
    { id: 'drak', name: 'Drakhan', color: '#e2564b', desc: 'Clans cuirassés pour qui la guerre est un art.', trait: 'Dégâts des armes +20 %', mult: { dmg: 1.2 }, power: 'Fureur', pdesc: 'Dégâts doublés pendant 5 jours.', cd: 45, neg: { peace: -8, str: 75, proud: 1 }, temper: 1.5 },
    { id: 'myr', name: 'Myriade', color: '#d98ac0', desc: 'Un essaim, une seule volonté.', trait: 'Vaisseaux 25 % moins chers', mult: { ship: .75 }, power: 'Essaimage', pdesc: 'Répare tous vos vaisseaux et avance de 60 points chaque projet de chantier naval.', cd: 40, neg: { ally: 45, tech: 1.15 }, temper: 1.2 },
    { id: 'selen', name: 'Sélénites', color: '#d9dfe0', desc: 'Diplomates translucides à la voix de cloche.', trait: 'Relations nettement meilleures', mult: { dip: 1 }, power: 'Grande concorde', pdesc: 'Met fin à toutes vos guerres et impose une trêve de 20 jours.', cd: 60, neg: { peace: 20, ally: 25 }, temper: .5 },
    { id: 'umbr', name: 'Umbrans', color: '#9a86e0', desc: 'Ombres abyssales, à l’aise où rien ne pousse.', trait: 'Construit sur les cases noires', mult: { black: 1 }, power: 'Œil du vide', pdesc: 'Révèle toute la galaxie pendant 10 jours.', cd: 50, neg: { map: 25, tech: .9 }, temper: 1.1 }
  ];
  // g = famille (pour les améliorations sur place), t = niveau
  const B = {
    capital: { name: 'Capitale', ind: 6, res: 4, pro: 4, cap: 8, cost: 0, dmg: 8, hp: 60, fixed: 1 },
    colony: { name: 'Base coloniale', ind: 3, res: 1, pro: 2, cap: 4, cost: 0, hp: 10, fixed: 1 },
    usine: { name: 'Usine', g: 'ind', t: 1, ind: 3, bonus: 2, cost: 40, desc: 'Bonus sur case rouge.' },
    complexe: { name: 'Complexe industriel', g: 'ind', t: 2, ind: 6, bonus: 3, cost: 110, tech: 'i2', desc: 'Bonus sur case rouge.' },
    forge: { name: 'Forge stellaire', g: 'ind', t: 3, ind: 11, bonus: 5, cost: 260, tech: 'i5', desc: 'Bonus sur case rouge.' },
    labo: { name: 'Laboratoire', g: 'res', t: 1, res: 3, bonus: 2, cost: 45, desc: 'Bonus sur case bleue.' },
    centre: { name: 'Centre de recherche', g: 'res', t: 2, res: 6, bonus: 3, cost: 120, tech: 's2', desc: 'Bonus sur case bleue.' },
    noos: { name: 'Noosphère', g: 'res', t: 3, res: 11, bonus: 5, cost: 280, tech: 's4', desc: 'Bonus sur case bleue.' },
    serre: { name: 'Serre', g: 'pro', t: 1, pro: 2, bonus: 2, cost: 35, desc: 'Bonus sur case verte.' },
    biodome: { name: 'Biodôme', g: 'pro', t: 2, pro: 4, bonus: 3, cap: 1, cost: 90, tech: 'v3', desc: 'Bonus sur case verte.' },
    jardin: { name: 'Jardin-monde', g: 'pro', t: 3, pro: 8, bonus: 4, cap: 3, cost: 210, tech: 'v6', desc: 'Bonus sur case verte.' },
    habitat: { name: 'Habitat', g: 'cap', t: 1, cap: 4, pro: 1, cost: 50, tech: 'v1', desc: 'Loge davantage d’habitants.' },
    metro: { name: 'Métropole', g: 'cap', t: 2, cap: 9, pro: 2, cost: 150, tech: 'v4', desc: 'Loge davantage d’habitants.' },
    reseau: { name: 'Réseau logistique', uniq: 1, indp: .3, cost: 140, tech: 'i3', desc: 'Industrie de la planète +30 %.' },
    institut: { name: 'Institut', uniq: 1, resp: .3, cost: 150, tech: 's3', desc: 'Recherche de la planète +30 %.' },
    bunker: { name: 'Bunker', uniq: 1, troops: 5, cost: 70, tech: 'a2', desc: 'Garnison +5 contre les invasions.' },
    portail: { name: 'Portail de l’Ascension', uniq: 1, cost: 6500, tech: 's6', desc: 'Tenez-le 25 jours pour gagner la partie.' }
  };
  const O = {
    chantier: { name: 'Chantier naval', uniq: 1, cost: 50, fleet: 3, desc: 'Permet de construire des vaisseaux. Capacité de flotte +3.' },
    dock: { name: 'Dock orbital', cost: 80, fleet: 4, tech: 'i4', desc: 'Capacité de flotte +4.' },
    station: { name: 'Station habitée', cost: 110, cap: 4, pro: 2, tech: 'v5', desc: 'Loge 4 habitants, sans utiliser de case au sol.' },
    veille: { name: 'Poste de veille', uniq: 1, cost: 45, scan: 2, tech: 'p2', desc: 'Voit les systèmes à deux voies de distance.' },
    batterie: { name: 'Batterie orbitale', cost: 80, dmg: 14, hp: 50, tech: 'd2', desc: 'Tire sur les vaisseaux ennemis.' },
    dome: { name: 'Bouclier planétaire', cost: 130, hp: 160, tech: 'd3', desc: 'Absorbe les attaques avant toute invasion.' },
    citadelle: { name: 'Citadelle', cost: 320, dmg: 55, hp: 260, tech: 'd5', desc: 'La défense orbitale ultime.' }
  };
  const HULLS = {
    h1: { name: 'Éclaireur', slots: 5, hp: 20, cost: 18, size: 1 },
    h2: { name: 'Frégate', slots: 9, hp: 60, cost: 50, size: 2, tech: 'i1' },
    h3: { name: 'Croiseur', slots: 15, hp: 150, cost: 130, size: 3, tech: 'i4' },
    h4: { name: 'Titan', slots: 24, hp: 380, cost: 340, size: 5, tech: 'i6' }
  };
  const C = {
    gen1: { name: 'Pile à fission', k: 'gen', pow: 6, cost: 8, desc: '6 d’énergie' },
    gen2: { name: 'Réacteur à fusion', k: 'gen', pow: 13, cost: 18, tech: 'p3', desc: '13 d’énergie' },
    gen3: { name: 'Cœur d’antimatière', k: 'gen', pow: 28, cost: 38, tech: 'p5', desc: '28 d’énergie' },
    drv1: { name: 'Propulseur de voie', k: 'drv', spd: 9, use: 1, cost: 8, desc: 'Vitesse 9' },
    drv2: { name: 'Moteur ionique', k: 'drv', spd: 14, use: 1, cost: 14, tech: 'p1', desc: 'Vitesse 14' },
    drv3: { name: 'Moteur à fusion', k: 'drv', spd: 21, use: 2, cost: 26, tech: 'p3', desc: 'Vitesse 21' },
    drv4: { name: 'Plieur d’espace', k: 'drv', spd: 34, use: 3, cost: 50, tech: 'p5', desc: 'Vitesse 34' },
    w1: { name: 'Laser', k: 'wpn', dmg: 5, use: 2, cost: 12, col: '#ff6a4d', desc: '5 dégâts' },
    w2: { name: 'Canon à plasma', k: 'wpn', dmg: 9, use: 3, cost: 20, tech: 'a1', col: '#ffb35c', desc: '9 dégâts' },
    w3: { name: 'Missiles à fusion', k: 'wpn', dmg: 16, use: 4, cost: 34, tech: 'a3', col: '#f4f0d8', desc: '16 dégâts' },
    w4: { name: 'Désintégrateur', k: 'wpn', dmg: 28, use: 6, cost: 58, tech: 'a4', col: '#8df0c8', desc: '28 dégâts' },
    w5: { name: 'Lance à singularité', k: 'wpn', dmg: 50, use: 9, cost: 100, tech: 'a5', col: '#e59cff', desc: '50 dégâts' },
    ar1: { name: 'Blindage', k: 'arm', hp: 16, cost: 8, desc: '+16 de coque' },
    ar2: { name: 'Blindage réactif', k: 'arm', hp: 42, cost: 22, tech: 'd3', desc: '+42 de coque' },
    sh1: { name: 'Écran déflecteur', k: 'shd', sh: 14, use: 2, cost: 14, tech: 'd1', desc: '14 de bouclier, rechargé chaque jour' },
    sh2: { name: 'Bouclier de phase', k: 'shd', sh: 50, use: 5, cost: 48, tech: 'd5', desc: '50 de bouclier, rechargé chaque jour' },
    rep: { name: 'Nanoréparateurs', k: 'rep', rep: .15, use: 2, cost: 25, tech: 'd4', desc: 'Répare 15 % de coque par jour' },
    scan: { name: 'Capteurs profonds', k: 'scn', scan: 1, use: 1, cost: 12, tech: 'p2', desc: 'Voit les systèmes voisins' },
    col: { name: 'Module colonial', k: 'col', use: 1, cost: 40, desc: 'Une colonie par module. Le vaisseau se pose avec le dernier' },
    trp: { name: 'Barges d’assaut', k: 'trp', troops: 3, use: 1, cost: 22, tech: 'a2', desc: '3 troupes d’invasion' }
  };
  const TIERCOST = [0, 80, 260, 800, 2200, 5000, 15000];
  const BR = [['i', 'Industrie'], ['v', 'Vie'], ['s', 'Savoir'], ['p', 'Propulsion'], ['a', 'Armement'], ['d', 'Défense']];
  const T = {
    i1: ['Alliages denses', 1, [], 'Coque de frégate.'],
    i2: ['Automatisation', 2, ['i1'], 'Complexe industriel.'],
    i3: ['Logistique interstellaire', 3, ['i2'], 'Réseau logistique. Industrie +3 sur chaque colonie.'],
    i4: ['Grands chantiers', 3, ['i1', 'd1'], 'Coque de croiseur et dock orbital.'],
    i5: ['Forges stellaires', 5, ['i3'], 'Forge stellaire.'],
    i6: ['Architecture titanesque', 5, ['i4'], 'Coque de titan.'],
    v1: ['Écologie close', 1, [], 'Habitat.'],
    v2: ['Terraformation', 2, ['v1'], 'Rend les cases noires constructibles.'],
    v3: ['Biodômes', 2, ['v1'], 'Biodôme.'],
    v4: ['Cités verticales', 3, ['v3'], 'Métropole.'],
    v5: ['Stations habitées', 3, ['v2'], 'Station habitée en orbite.'],
    v6: ['Symbiose planétaire', 5, ['v4'], 'Jardin-monde. Prospérité +20 %.'],
    s1: ['Xénologie', 1, [], 'Recherche +10 %.'],
    s2: ['Calcul quantique', 2, ['s1'], 'Centre de recherche.'],
    s3: ['Cryptanalyse', 3, ['s2'], 'Institut.'],
    s4: ['Conscience réseau', 4, ['s3'], 'Noosphère.'],
    s5: ['Métaphysique appliquée', 5, ['s4'], 'Recherche +20 %.'],
    s6: ['Ascension', 6, ['s5', 'p5', 'i5'], 'Portail de l’Ascension, qui mène à la victoire.'],
    p1: ['Propulsion ionique', 1, [], 'Moteur ionique.'],
    p2: ['Capteurs profonds', 2, ['p1'], 'Capteurs et poste de veille.'],
    p3: ['Fusion embarquée', 3, ['p1'], 'Moteur et réacteur à fusion.'],
    p4: ['Maîtrise des voies rouges', 4, ['p3'], 'Les voies rouges se traversent comme les autres.'],
    p5: ['Plis d’espace', 5, ['p4'], 'Plieur d’espace et cœur d’antimatière.'],
    a1: ['Confinement plasma', 1, [], 'Canon à plasma.'],
    a2: ['Infanterie orbitale', 2, ['a1'], 'Barges d’assaut et bunker.'],
    a3: ['Ogives à fusion', 3, ['a1'], 'Missiles à fusion.'],
    a4: ['Désintégration', 4, ['a3'], 'Désintégrateur.'],
    a5: ['Singularités', 6, ['a4', 'p5'], 'Lance à singularité.'],
    d1: ['Écrans déflecteurs', 1, [], 'Écran déflecteur.'],
    d2: ['Défense orbitale', 2, ['d1'], 'Batterie orbitale.'],
    d3: ['Blindage réactif', 3, ['d2'], 'Blindage réactif et bouclier planétaire.'],
    d4: ['Nanoréparation', 4, ['d3'], 'Nanoréparateurs.'],
    d5: ['Phase', 5, ['d4'], 'Bouclier de phase et citadelle.']
  };
  const TECH = {};
  for (const k in T) TECH[k] = { id: k, name: T[k][0], tier: T[k][1], req: T[k][2], desc: T[k][3], cost: TIERCOST[T[k][1]], br: k[0] };
  // répartition des cases : blanc, rouge, bleu, vert, noir
  const PTYPES = {
    ocean: { name: 'Océanique', mix: [4, 1, 2, 4, 1], col: ['#1c5f78', '#5fc0c4', '#e4f2ea'] },
    terre: { name: 'Tempérée', mix: [5, 2, 2, 3, 1], col: ['#2f6b4f', '#8fbf6a', '#e6e2c0'] },
    desert: { name: 'Désertique', mix: [3, 4, 2, 1, 4], col: ['#9a5a30', '#dca35f', '#f4ddae'] },
    lave: { name: 'Volcanique', mix: [2, 5, 1, 0, 5], col: ['#3a1d1c', '#c8432c', '#ffb25a'] },
    glace: { name: 'Glaciaire', mix: [2, 1, 5, 1, 4], col: ['#7fa9c2', '#cfe4ea', '#ffffff'] },
    roche: { name: 'Rocheuse', mix: [3, 2, 1, 0, 6], col: ['#55504a', '#8d867a', '#c4bcab'] },
    luxe: { name: 'Luxuriante', mix: [3, 1, 2, 7, 1], col: ['#1f5a34', '#6fb74a', '#d8e87a'] },
    cristal: { name: 'Cristalline', mix: [2, 2, 6, 0, 3], col: ['#3d3f73', '#8d7fd0', '#e2d6ff'] }
  };
  const SIZES = [['Minuscule', 5, 1], ['Petite', 9, 2], ['Moyenne', 14, 3], ['Grande', 19, 4], ['Géante', 25, 6]];
  const NAMES = 'Aldara Bersenn Cyrrhe Dolmen Eskaril Fomalis Gahenne Hesper Ixion Jorvane Kelthas Lysande Mirach Nacre Orphée Pelagor Quillane Rasalas Sargasse Tharsis Ulmaré Vesperine Wezen Xanthe Ysolde Zubène Antarès Brume Cassiel Dravane Elnath Fauve Grimaud Hadar Iskandre Junon Kaldera Lorelei Moraine Navarin Oriflamme Procyon Quasar Rigellan Sombreval Talitha Umbriel Valkor Wyrne Xérès Yildun Zéphyrine Acrux Bélisaire Corvane Deneb Érèbe Fulgor Galaad Hyade Ilvane Jacinthe Kraz Lunaire Mélusine Nihal Ondine Pavane Rhéa Solstice Thuban Ursine Véga Zaniah'.split(' ');
  return { SPECIES, B, O, HULLS, C, TECH, BR, PTYPES, SIZES, NAMES };
})();
