// Illustrations : portraits d'espèces, vaisseaux, icônes (SVG) et planètes (canvas procédural).
globalThis.ART = (() => {
  const eye = (x, y, r, c = '#0b1a18', l = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${l}"/><circle cx="${x + r * .1}" cy="${y + r * .1}" r="${r * .55}" fill="${c}"/><circle cx="${x - r * .25}" cy="${y - r * .3}" r="${r * .2}" fill="#fff"/>`;
  const FACE = {
    velyn: `<path d="M50 112C20 112 16 84 24 64 6 60 4 42 12 32c10 2 16 8 20 16C30 26 38 12 50 6c12 6 20 20 18 42 4-8 10-14 20-16 8 10 6 28-12 32 8 20 4 48-26 48z" fill="#3f8a48"/><path d="M50 6c12 6 20 20 18 42 4-8 10-14 20-16 8 10 6 28-12 32 8 20 4 48-26 48z" fill="#2c6b3c"/><path d="M50 14v30M40 28l10 8 10-8" stroke="#b7e07c" stroke-width="2.5" fill="none"/>${eye(38, 64, 8, '#17351d', '#f0f3a0')}${eye(62, 64, 8, '#17351d', '#f0f3a0')}<path d="M42 86q8 6 16 0" stroke="#14331c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="24" r="5" fill="#f3a7b8"/><circle cx="80" cy="22" r="4" fill="#f3a7b8"/>`,
    korr: `<path d="M8 112l4-34 14-12-2-26L42 16l22 2 14 22-2 26 14 12 4 34z" fill="#a8643a"/><path d="M64 18l14 22-2 26 14 12 4 34H56l-4-50z" fill="#7a4228"/><path d="M42 16L52 62 24 40M52 62l24 4M52 62L30 84" stroke="#e8a468" stroke-width="2" fill="none"/><path d="M30 50l14 6-13 5zM72 50l-14 6 13 5z" fill="#ffd76b"/><path d="M36 82l8-4 8 4 8-4 8 4v7H36z" fill="#3b1c12"/><path d="M38 14l-5-12 13 11zM66 16l9-12-1 15z" fill="#f0b765"/>`,
    oss: `<path d="M26 112c4-12 6-18 4-28C14 72 12 30 50 10c38 20 36 62 20 74-2 10 0 16 4 28z" fill="#cfe3e6"/><path d="M50 10c38 20 36 62 20 74-2 10 0 16 4 28H54z" fill="#8fb4c4"/>${eye(50, 34, 9, '#123a5c', '#8fd3ff')}${eye(34, 56, 8, '#123a5c', '#fff')}${eye(66, 56, 8, '#123a5c', '#fff')}<path d="M44 80h12" stroke="#2f5364" stroke-width="3" stroke-linecap="round"/><path d="M40 92h20M42 100h16" stroke="#6d95a6" stroke-width="2"/>`,
    aethi: `<path d="M50 8c26 0 34 22 32 40-2 20 12 26 8 40-6-6-10-4-12 6-2 12-10 14-14 4-4-8-10-8-14 2-4 10-14 8-14-2 0-10-8-14-14-8-2-14 8-20 6-40C26 28 28 8 50 8z" fill="#e6c95a"/><path d="M50 8c26 0 34 22 32 40-2 20 12 26 8 40-6-6-10-4-12 6-2 12-10 14-14 4C58 60 74 40 50 8z" fill="#c08c34"/><ellipse cx="42" cy="46" rx="6" ry="11" fill="#33230a"/><ellipse cx="63" cy="46" rx="6" ry="11" fill="#33230a"/><circle cx="40" cy="41" r="2.5" fill="#fff"/><circle cx="61" cy="41" r="2.5" fill="#fff"/><path d="M46 68q6 5 12 0" stroke="#33230a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    drak: `<path d="M18 112c0-16 6-22 10-28C14 66 18 40 32 30L20 4l24 18h14L82 4 70 30c14 10 18 36 4 54 4 6 10 12 10 28z" fill="#b83a34"/><path d="M58 22L82 4 70 30c14 10 18 36 4 54 4 6 10 12 10 28H54z" fill="#7e2229"/><path d="M26 48l20 8-4 7-14-5zM76 48l-20 8 4 7 14-5z" fill="#ffcf5e"/><path d="M34 78l34 0-6 14H40z" fill="#3a0e12"/><path d="M38 78l4 7 4-7zM56 78l4 7 4-7z" fill="#f5ead4"/><path d="M44 26l7 16 7-16" fill="#e8665a"/>`,
    myr: `<path d="M32 20C24 10 18 8 10 10M68 20c8-10 14-12 22-10" stroke="#8f4a80" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="10" cy="10" r="5" fill="#ffd2ec"/><circle cx="90" cy="10" r="5" fill="#ffd2ec"/><path d="M50 14c24 0 36 18 32 40-3 16-14 22-16 34l6 24H28l6-24c-2-12-13-18-16-34C14 32 26 14 50 14z" fill="#b862a0"/><path d="M50 14c24 0 36 18 32 40-3 16-14 22-16 34l6 24H54z" fill="#84407a"/><ellipse cx="32" cy="48" rx="12" ry="17" fill="#26102a" transform="rotate(14 32 48)"/><ellipse cx="68" cy="48" rx="12" ry="17" fill="#26102a" transform="rotate(-14 68 48)"/><circle cx="28" cy="40" r="4" fill="#ff9ede"/><circle cx="64" cy="40" r="4" fill="#ff9ede"/><path d="M42 80l-6 12M58 80l6 12" stroke="#f3b9de" stroke-width="4" stroke-linecap="round"/>`,
    selen: `<path d="M50 6C22 6 12 30 14 50c2 22 18 26 20 44l-2 18h36l-2-18c2-18 18-22 20-44C88 30 78 6 50 6z" fill="#dfe8e6"/><path d="M50 6c28 0 38 24 36 44-2 22-18 26-20 44l2 18H54z" fill="#a9bfc0"/><path d="M50 14c-14 0-20 10-20 18M50 14c14 0 20 10 20 18" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M26 54q10-10 18 2-10 8-18-2zM74 54q-10-10-18 2 10 8 18-2z" fill="#20424c"/><circle cx="36" cy="54" r="2.5" fill="#9ff3e6"/><circle cx="64" cy="54" r="2.5" fill="#9ff3e6"/><path d="M45 78q5 4 10 0" stroke="#4e6e74" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="50" cy="32" r="4" fill="#ff8f77"/>`,
    umbr: `<path d="M10 112C10 60 14 8 50 8s40 52 40 104c-8-8-12-8-18 0-6-10-12-10-22 0-10-10-16-10-22 0-6-8-10-8-18 0z" fill="#3b2f6b"/><path d="M50 8c36 0 40 52 40 104-8-8-12-8-18 0-4-7-9-9-14-8 14-34 10-70-8-96z" fill="#241c49"/><path d="M50 30c16 0 22 14 20 28-2 12-10 20-20 20s-18-8-20-20c-2-14 4-28 20-28z" fill="#0d0a20"/><ellipse cx="50" cy="52" rx="13" ry="8" fill="#c9b6ff"/><ellipse cx="50" cy="52" rx="3" ry="8" fill="#0d0a20"/><circle cx="26" cy="40" r="3" fill="#a48cff"/><circle cx="76" cy="40" r="3" fill="#a48cff"/><circle cx="22" cy="66" r="2" fill="#a48cff"/><circle cx="80" cy="66" r="2" fill="#a48cff"/>`
  };
  const portrait = (id, color) => `<svg class="face" viewBox="0 0 100 112" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="100" height="112" fill="#0d2422"/><circle cx="50" cy="52" r="46" fill="${color}" opacity=".28"/>${FACE[id]}</svg>`;

  // vaisseaux vus de profil, proue à droite, 100 x 50
  const HULL = {
    h1: ['M10 25l14-9 40 2 28 7-28 7-40 2z', 'M24 34l-8 9h16l8-9z', 'M60 21l14 4-14 2z'],
    h2: ['M6 25l10-11 34-2 20 5 26 8-26 8-20 5-34-2z', 'M20 12L12 3h22l10 9zM20 38l-8 9h22l10-9z', 'M62 20l16 5-16 3z'],
    h3: ['M4 25l6-13 28-4 34 4 24 13-24 13-34 4-28-4z', 'M26 8l-8-6h32l8 8zM26 42l-8 6h32l8-8zM4 19H0v12h4z', 'M30 20h32l12 5-12 3H30z'],
    h4: ['M4 25L10 8l24-3 8 6 26 0 30 14-30 14-26 0-8 6-24-3z', 'M12 8L20 0h26l4 11H42l-8-6zM12 42l8 8h26l4-11h-8l-8 6zM4 17H0v16h4z', 'M22 19h20l6 3h22l12 3-12 3H48l-6 3H22z']
  };
  const ship = (h, color, cls = '') => `<svg class="ship ${cls}" viewBox="0 0 100 50" aria-hidden="true"><path d="${HULL[h][1]}" fill="${color}"/><path d="${HULL[h][0]}" fill="#d8d3c2"/><path d="${HULL[h][0]}" fill="#000" opacity=".28" clip-path="inset(50% 0 0 0)"/><path d="${HULL[h][2]}" fill="${color}"/><path d="M8 25H0" stroke="#7ff0dc" stroke-width="5"/></svg>`;

  const P = {
    ind: '<path d="M3 21V11l6 4v-4l6 4V5h4l2 16z"/>', res: '<path d="M9 3h6v2l-1 1v4l6 9q1 2-2 2H6q-3 0-2-2l6-9V6L9 5z"/>', pro: '<path d="M4 20C3 9 9 4 21 3c0 12-5 17-13 16l5-8-9 9z"/>',
    pop: '<circle cx="12" cy="7" r="4.5"/><path d="M3 21c0-6 4-8 9-8s9 2 9 8z"/>', cap: '<path d="M12 3L2 12h3v9h5v-6h4v6h5v-9h3z"/>', capital: '<path d="M12 2l2 5h-4zM4 21V12l4-3h8l4 3v9h-6v-5h-4v5z"/>', colony: '<path d="M3 19a9 10 0 0118 0zM11 4h2v6h-2z"/>',
    reseau: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM9 14h6v6H9zM6 10h2l3 4H9zM16 10h2l-3 4h-2z"/>', institut: '<path d="M12 2l10 6H2zM4 10h3v8H4zM10 10h4v8h-4zM17 10h3v8h-3zM2 19h20v2H2z"/>', bunker: '<path d="M2 20l4-11h12l4 11zM9 12h6v2H9z" fill-rule="evenodd"/>', portail: '<path fill-rule="evenodd" d="M12 1a11 11 0 100 22 11 11 0 000-22zm0 4a7 7 0 110 14 7 7 0 010-14zm0 4a3 3 0 100 6 3 3 0 000-6z"/>',
    chantier: '<path d="M2 5h20v3h-8l-1 6h4v5H7v-5h4L10 8H2z"/>', dock: '<path d="M2 10h20v4H2zM5 4h3v16H5zM16 4h3v16h-3z"/>', station: '<path fill-rule="evenodd" d="M12 3a9 9 0 100 18 9 9 0 000-18zm0 4a5 5 0 110 10 5 5 0 010-10zM11 1h2v22h-2z"/>', veille: '<path d="M4 4a13 13 0 0016 13L13 10l3-4-2-1-3 3zM10 16h4v6h-4z"/>',
    batterie: '<path d="M3 14h11v7H3zM8 10l12-7 2 3-11 7z"/>', dome: '<path d="M12 2l9 3v7c0 6-4 9-9 11-5-2-9-5-9-11V5z"/>', citadelle: '<path d="M3 21V6h4v3h3V3h4v6h3V6h4v15z"/>', evt: '<path d="M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/>', terra: '<path d="M12 3l3 5h-2v4h4V10l5 4-5 4v-2H7v2l-5-4 5-4v2h4V8H9z"/>',
    galaxy: '<circle cx="12" cy="12" r="3"/><path d="M12 5c6 0 9 4 9 8-1-4-5-5-9-5zM12 19c-6 0-9-4-9-8 1 4 5 5 9 5z"/><circle cx="19" cy="5" r="1.5"/><circle cx="5" cy="19" r="1.5"/>', planet: '<circle cx="12" cy="12" r="6.5"/><path d="M2 17C0 13 20 4 22 7c1 3-18 13-20 10z" opacity=".55"/>', ship: '<path d="M2 12l5-5 7 1 8 4-8 4-7 1z"/>', dip: '<path d="M3 4h12v9H9l-4 4v-4H3zM17 8h4v9h-2v4l-4-4H11l3-3h3z"/>', log: '<path d="M4 3h16v18H4zm3 4v2h10V7zm0 4v2h10v-2zm0 4v2h7v-2z" fill-rule="evenodd"/>', menu: '<path d="M3 5h18v3H3zM3 11h18v3H3zM3 17h18v3H3z"/>',
    exp: '<path fill-rule="evenodd" d="M10 2a8 8 0 105 14l5 6 2-2-6-5a8 8 0 00-6-13zm0 3a5 5 0 110 10 5 5 0 010-10z"/>', war: '<path d="M3 3l4 1 11 11 2-1 1 2-3 2 3 3-1 1-3-3-2 3-2-1 1-2L4 7zM21 3l-1 4-5 5-3-3 5-5zM9 13l3 3-3 3 1 2-2 1-2-3-3 3-1-1 3-3-3-2 1-2 2 1z"/>', x: '<path d="M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z"/>', up: '<path d="M12 5l8 10H4z"/>', next: '<path d="M5 3l14 9-14 9z"/>', skip: '<path d="M2 4l9 8-9 8zM11 4l9 8-9 8zM20 4h2v16h-2z"/>', power: '<path d="M13 1L4 14h7l-2 9 11-14h-8z"/>'
  };
  const alias = { usine: 'ind', complexe: 'ind', forge: 'ind', labo: 'res', centre: 'res', noos: 'res', serre: 'pro', biodome: 'pro', jardin: 'pro', habitat: 'cap', metro: 'cap', col: 'colony', bld: 'chantier', sci: 'res', idle: 'log', fleet: 'ship' };
  const icon = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[k] || P[alias[k]] || ''}</svg>`;

  // planètes : bruit de valeur sur sphère, lumière en haut à gauche
  const cache = {};
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function planet(type, seed, N = 160) {
    const key = type + seed + N; if (cache[key]) return cache[key];
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), col = globalThis.DATA.PTYPES[type].col.map(hx);
    const h = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed + 1, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
    const S = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
    const vn = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = S(x - X), v = S(y - Y), w = S(z - Z); return L(L(L(h(X, Y, Z), h(X + 1, Y, Z), u), L(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), L(L(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), L(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w); };
    const band = type === 'desert' || type === 'cristal' ? 2.2 : 1;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) / N * 2 - 1, y = (j + .5) / N * 2 - 1, r2 = x * x + y * y, R = .94, o = (j * N + i) * 4; if (r2 > 1) continue;
      const r = Math.sqrt(r2); if (r > R) { const a = (1 - r) / (1 - R), lit = Math.max(0, -(x + y) * .6 + .35); im.data.set([...col[1].map(v => v * .5 + 127), a * a * 170 * lit], o); continue; }
      const z = Math.sqrt(R * R - r2); let n = 0, f = 1.9, a = .5; for (let k = 0; k < 4; k++) { n += a * vn(x * f + 9, y * f * band + 5, z * f + 3); f *= 2.1; a *= .5; }
      n = Math.max(0, Math.min(1, (n - .22) * 1.9)); const lo = n < .55, t = lo ? S(n / .55) : S((n - .55) / .45), A = col[lo ? 0 : 1], B = col[lo ? 1 : 2];
      const l = Math.max(0, (-x * .55 - y * .5 + z * .67) / R), sh = .1 + 1.05 * Math.pow(l, .8), ed = Math.min(1, (R - r) * N / 2.5);
      for (let k = 0; k < 3; k++) im.data[o + k] = Math.min(255, L(A[k], B[k], t) * sh); im.data[o + 3] = 255 * Math.max(.55, ed);
    }
    g.putImageData(im, 0, 0); return cache[key] = c.toDataURL();
  }
  return { portrait, ship, icon, planet, HULL };
})();
