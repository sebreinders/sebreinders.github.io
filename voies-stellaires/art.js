// Illustrations : portraits d'espèces, vaisseaux, icônes (SVG) et planètes (canvas procédural).
globalThis.ART = (() => {
  const eye = (x, y, r, c = '#0b1a18', l = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${l === '#fff' ? '#f4f8f7' : l}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#@e)"/><circle cx="${x + r * .1}" cy="${y + r * .1}" r="${r * .55}" fill="${c}"/><circle cx="${x - r * .25}" cy="${y - r * .3}" r="${r * .2}" fill="#fff"/>`;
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
  // --- Lumière : les tracés restent les mêmes, des dégradés leur donnent du volume (lumière en haut à gauche) ---
  let uid = 0; const mix = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.length < 7 ? h[(i + 1) / 2] + h[(i + 1) / 2] : h.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('');
  const st = (o, c, a = 1) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`;
  // matière propre à chaque peuple et creux des yeux [x, y, rayon]
  const SKIN = {
    velyn: { sk: [[38, 64, 14], [62, 64, 14]], t: '<path d="M22 70q3 22 14 40M31 78q2 18 11 32M78 70q-3 22-14 40M69 78q-2 18-11 32M50 92v20" stroke="#173f22" stroke-width="1.3" opacity=".55"/><path d="M14 36q10 6 14 24M86 36q-10 6-14 24M50 44v10" stroke="#b7e07c" stroke-width="1" opacity=".45"/>' },
    korr: { sk: [[37, 54, 12], [66, 54, 12]], t: '<path d="M24 40l28 22L42 16z" fill="#fff" opacity=".1"/><path d="M52 62l24-20 2-4-14-20z" fill="#000" opacity=".1"/><path d="M30 84l22-22 4 50H8l4-34z" fill="#000" opacity=".12"/><path d="M14 92l10 4 4 16M88 88l-10 6-2 18M60 26l6 8" stroke="#2f140a" stroke-width="1" opacity=".6"/>' },
    oss: { sk: [[50, 34, 15], [34, 56, 13], [66, 56, 13]], t: '<path d="M50 11v12M22 70q8 8 9 20M78 70q-8 8-9 20" stroke="#5d8494" stroke-width="1.2" opacity=".5"/><ellipse cx="38" cy="24" rx="7" ry="11" transform="rotate(28 38 24)" fill="#fff" opacity=".28"/>' },
    aethi: { sk: [[42, 46, 13], [63, 46, 13]], t: '<path d="M28 58q6 14-2 28M40 74q4 12 0 24M62 74q-2 12 2 24M76 60q-2 16 6 26" stroke="#fff3b8" stroke-width="2" opacity=".4"/><circle cx="50" cy="30" r="22" fill="url(#@g)" opacity=".5"/>' },
    drak: { sk: [[36, 53, 13], [66, 53, 13]], t: '<path d="M22 66l8 4-6 5M24 78l8 2-5 6M78 66l-8 4 6 5M76 78l-8 2 5 6M30 98l10 4 10-4 10 4 10-4M26 106l12 4 12-4 12 4 12-4" stroke="#43090f" stroke-width="1.3" opacity=".6"/><path d="M36 24l6 18M64 24l-6 18" stroke="#ffb09a" stroke-width="1" opacity=".45"/>' },
    myr: { sk: [[32, 48, 18], [68, 48, 18]], t: '<path d="M32 98q18 6 36 0M30 105q20 6 40 0M36 91q14 5 28 0" stroke="#4d1c4a" stroke-width="1.4" opacity=".6"/><ellipse cx="50" cy="24" rx="13" ry="6" fill="#fff" opacity=".2"/>' },
    selen: { sk: [[35, 54, 14], [65, 54, 14]], t: '<path d="M22 44q-2 16 8 28M78 44q2 16-8 28M44 96q6 4 12 0M42 104q8 4 16 0" stroke="#7d9ca0" stroke-width="1.1" opacity=".55"/><circle cx="50" cy="32" r="13" fill="url(#@o)" opacity=".7"/>' },
    umbr: { sk: [], t: '<path d="M18 100q0-40 14-66M82 100q0-40-14-66M32 104q-2-16 6-24M66 104q2-14-4-22" stroke="#8d78d8" stroke-width="1.1" opacity=".35"/><circle cx="50" cy="52" r="26" fill="url(#@v)" opacity=".55"/>' }
  };
  const LIT = Object.fromEntries(Object.entries(FACE).map(([id, src]) => {
    const m = /<path d="([^"]+)" fill="(#\w+)"\/><path d="([^"]+)" fill="(#\w+)"\/>/.exec(src), [, d, a, d2, b] = m, K = SKIN[id], seen = new Set(), at = m.index;
    const lit = t => t.replace(/fill="(#\w{6})"/g, (_, c) => { seen.add(c); return `fill="url(#@${c.slice(1)})"`; });
    const pre = lit(src.slice(0, at)), post = lit(src.slice(at + m[0].length)), body = `<path d="${d}" fill="url(#@a)"/><path d="${d2}" fill="url(#@b)"/><g clip-path="url(#@c)" fill="none">${K.t.replace(/fill="none"/g, '')}${K.sk.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="url(#@s)"/>`).join('')}<rect width="100" height="112" fill="url(#@h)"/><rect width="100" height="112" fill="url(#@d)"/><path d="${d}" stroke="url(#@r)" stroke-width="5"/></g>`;
    const U = 'gradientUnits="userSpaceOnUse"', defs = `<clipPath id="@c"><path d="${d}"/></clipPath><radialGradient id="@a" ${U} cx="36" cy="28" r="88">${st(0, mix(a, .24))}${st(.4, a)}${st(1, mix(a, -.32))}</radialGradient><linearGradient id="@b" ${U} x1="46" y1="40" x2="84" y2="62">${st(0, b, .45)}${st(.45, b, .95)}${st(1, mix(b, -.3))}</linearGradient><radialGradient id="@s">${st(0, mix(b, -.65), .75)}${st(.55, mix(b, -.55), .5)}${st(1, b, 0)}</radialGradient><radialGradient id="@h" ${U} cx="34" cy="24" r="40">${st(0, '#fff', .26)}${st(1, '#fff', 0)}</radialGradient><linearGradient id="@d" x1="0" y1=".58" x2="0" y2="1">${st(0, '#04100f', 0)}${st(1, '#04100f', .4)}</linearGradient><linearGradient id="@r" x1=".45" y1=".3" x2="1" y2=".5">${st(0, '~', 0)}${st(1, '~', .75)}</linearGradient><radialGradient id="@e" cx=".45" cy=".6" r=".6">${st(.55, '#000', 0)}${st(1, '#000', .5)}</radialGradient>${id === 'aethi' ? `<radialGradient id="@g">${st(0, '#fffbe0', .8)}${st(1, '#fffbe0', 0)}</radialGradient>` : id === 'selen' ? `<radialGradient id="@o">${st(0, '#ff8f77', .7)}${st(1, '#ff8f77', 0)}</radialGradient>` : id === 'umbr' ? `<radialGradient id="@v">${st(0, '#b8a2ff', .7)}${st(1, '#6a50c8', 0)}</radialGradient>` : ''}${[...seen].map(c => `<linearGradient id="@${c.slice(1)}" x1=".25" y1="0" x2=".6" y2="1">${st(0, mix(c, .28))}${st(.45, c)}${st(1, mix(c, -.32))}</linearGradient>`).join('')}`;
    return [id, { defs, art: pre + body + post }];
  }));
  function portrait(id, color) {
    const u = 'pt' + uid++, put = t => t.replace(/@/g, u).replace(/~/g, mix(color, .25));
    return `<svg class="face" viewBox="0 0 100 112" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="100" height="112" fill="#0d2422"/><defs>${put(LIT[id].defs)}<radialGradient id="${u}bg" cx=".5" cy=".45" r=".5">${st(0, color, .55)}${st(.7, color, .28)}${st(1, color, .12)}</radialGradient></defs><circle cx="50" cy="52" r="46" fill="url(#${u}bg)"/>${put(LIT[id].art)}</svg>`;
  }

  // vaisseaux vus de profil, proue à droite, 100 x 50
  const HULL = {
    h1: ['M10 25l14-9 40 2 28 7-28 7-40 2z', 'M24 34l-8 9h16l8-9z', 'M60 21l14 4-14 2z'],
    h2: ['M6 25l10-11 34-2 20 5 26 8-26 8-20 5-34-2z', 'M20 12L12 3h22l10 9zM20 38l-8 9h22l10-9z', 'M62 20l16 5-16 3z'],
    h3: ['M4 25l6-13 28-4 34 4 24 13-24 13-34 4-28-4z', 'M26 8l-8-6h32l8 8zM26 42l-8 6h32l8-8zM4 19H0v12h4z', 'M30 20h32l12 5-12 3H30z'],
    h4: ['M4 25L10 8l24-3 8 6 26 0 30 14-30 14-26 0-8 6-24-3z', 'M12 8L20 0h26l4 11H42l-8-6zM12 42l8 8h26l4-11h-8l-8 6zM4 17H0v16h4z', 'M22 19h20l6 3h22l12 3-12 3H48l-6 3H22z']
  };
  const TOP = { h1: 16, h2: 12, h3: 8, h4: 5 }, METAL = [[0, '#8f8d84'], [.16, '#e4dfd0'], [.36, '#fbf7ea'], [.56, '#c4beae'], [.8, '#8a867b'], [1, '#4f4e49']];
  // tôle arrondie, ailes et insignes éclairés par le haut, ombre vers la poupe
  const shipDefs = (u, h, color) => { const y = TOP[h], v = (id, L, a = y, b = 50 - y) => `<linearGradient id="${u}${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}">${L}</linearGradient>`; return v('m', METAL.map(([o, c]) => st(o, c)).join('')) + v('w', st(0, mix(color, .3)) + st(.5, color) + st(1, mix(color, -.5)), 0, 50) + v('k', st(0, mix(color, .45)) + st(.5, color) + st(1, mix(color, -.35)), 18, 32) + `<linearGradient id="${u}l">${st(0, '#07110f', .55)}${st(.35, '#07110f', 0)}${st(.8, '#fff', 0)}${st(1, '#fff', .4)}</linearGradient><linearGradient id="${u}f">${st(0, '#7ff0dc', 0)}${st(1, '#d9fffa')}</linearGradient>`; };
  const ship = (h, color, cls = '') => { const u = 'sh' + uid++; return `<svg class="ship ${cls}" viewBox="0 0 100 50" aria-hidden="true"><defs>${shipDefs(u, h, color)}</defs><path d="M0 22.5h11v5H0z" fill="url(#${u}f)"/><path d="${HULL[h][1]}" fill="url(#${u}w)"/><path d="${HULL[h][0]}" fill="url(#${u}m)" stroke="#1d2624" stroke-width=".7"/><path d="${HULL[h][0]}" fill="url(#${u}l)"/><path d="${HULL[h][2]}" fill="url(#${u}k)"/></svg>`; };
  // le même vaisseau pour les canvas (batailles, image de fin), dessiné une fois puis réutilisé ; repère 100 x 50
  const sprites = {};
  function paint(g, h, color) {
    let c = sprites[h + color]; if (!c) {
      const k = 4, y = TOP[h]; c = sprites[h + color] = document.createElement('canvas'); c.width = 104 * k; c.height = 54 * k; const x = c.getContext('2d'); x.scale(k, k); x.translate(2, 2); const P = HULL[h].map(d => new Path2D(d)), lin = (a, b, e, f, L) => { const q = x.createLinearGradient(a, b, e, f); L.forEach(([o, s]) => q.addColorStop(o, s)); return q; };
      x.fillStyle = lin(0, 0, 0, 50, [[0, mix(color, .3)], [.5, color], [1, mix(color, -.5)]]); x.fill(P[1]); x.fillStyle = lin(0, y, 0, 50 - y, METAL); x.fill(P[0]); x.fillStyle = lin(0, 0, 100, 0, [[0, '#07110f8c'], [.35, '#07110f00'], [.8, '#ffffff00'], [1, '#ffffff66']]); x.fill(P[0]);
      x.save(); x.clip(P[0]); x.strokeStyle = '#2e373566'; x.lineWidth = .5; x.beginPath(); for (const i of [16, 28, 40, 54, 68, 82]) { x.moveTo(i, 0); x.lineTo(i, 50); } x.stroke(); x.restore(); x.strokeStyle = '#1d2624'; x.lineWidth = .7; x.stroke(P[0]); x.fillStyle = lin(0, 18, 0, 32, [[0, mix(color, .45)], [.5, color], [1, mix(color, -.35)]]); x.fill(P[2]);
    }
    g.drawImage(c, -2, -2, 104, 54);
  }

  // --- Roches et explosions (canvas) ---
  const rad = (g, x, y, r, L, fx = x, fy = y) => { const q = g.createRadialGradient(fx, fy, 0, x, y, r); L.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const rand = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // une case d'astéroïdes : quatre rochers éclairés en haut à gauche, dessinés une fois par taille
  function rocks(S, x, y) {
    const c = document.createElement('canvas'), N = c.width = c.height = Math.ceil(S * 4.4), g = c.getContext('2d'); g.scale(2, 2); g.translate(N / 4, N / 4);
    for (let i = 0; i < 4; i++) {
      const id = x * 31 + y * 57 + i * 13, t = i * 1.7 + x, q = S * (.2 + ((x * 7 + y * 3 + i * 5) % 5) * .06), n = 11, p = Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2, r = q * (.86 + rand(id + j) * .4); return [Math.cos(a) * r, Math.sin(a) * r]; }), path = () => { g.beginPath(); p.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); };
      g.save(); g.translate(Math.cos(t) * S * .38, Math.sin(t) * S * .38); path(); g.shadowColor = '#000a'; g.shadowBlur = S * .16; g.shadowOffsetX = g.shadowOffsetY = S * .05; g.fillStyle = rad(g, 0, 0, q * 1.35, [[0, '#cdc2ac'], [.4, '#8c8272'], [.78, '#4d473e'], [1, '#262320']], -q * .45, -q * .5); g.fill(); g.shadowColor = 'transparent'; path(); g.clip();
      for (let j = 0; j < n; j += 2) { g.beginPath(); g.moveTo(q * .1 * (rand(id + j) - .5), q * .1); g.lineTo(...p[j]); g.lineTo(...p[(j + 1) % n]); g.fillStyle = j < n * .45 ? '#0002' : '#ffffff12'; g.fill(); }
      for (let j = 0; j < 4; j++) { const a = rand(id + j * 3) * 6.3, d = q * .62 * rand(id + j * 5), r = q * (.1 + rand(id + j * 7) * .16), X = Math.cos(a) * d, Y = Math.sin(a) * d; g.fillStyle = '#ffffff30'; g.beginPath(); g.arc(X + r * .2, Y + r * .22, r, 0, 7); g.fill(); g.fillStyle = rad(g, X, Y, r, [[0, '#6b6255'], [.6, '#3d372f'], [1, '#2a2621']], X + r * .4, Y + r * .4); g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }
      g.restore();
    }
    return c;
  }
  // explosion : éclair, boule de feu, onde de choc, éclats ; q va de 0 à 1
  function boom(g, x, y, R, q, id = 1) {
    const e = 1 - (1 - q) ** 3, fade = 1 - q; g.save(); g.globalCompositeOperation = 'lighter';
    if (q < .35) { const k = 1 - q / .35; g.globalAlpha = k; g.fillStyle = rad(g, x, y, R * 1.3, [[0, '#ffffff'], [.25, '#ffeec4'], [1, '#ff9a4400']]); g.beginPath(); g.arc(x, y, R * 1.3, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const a = rand(id + i) * 6.3, d = R * .5 * e * rand(id + i * 3), r = R * (.3 + .5 * e) * (.6 + rand(id + i * 7) * .5), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.globalAlpha = fade * fade * .6; g.fillStyle = rad(g, X, Y, r, [[0, '#ffe2a0'], [.35, '#ff8a3c'], [.75, '#a4301c66'], [1, '#40100800']]); g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }
    g.globalAlpha = fade * .7; g.strokeStyle = '#ffc98a'; g.lineWidth = Math.max(.6, R * .07 * fade); g.beginPath(); g.arc(x, y, R * (.35 + 1.05 * e), 0, 7); g.stroke();
    g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = rand(id + i * 11) * 6.3, d = R * (.3 + 1.5 * rand(id + i * 13)) * e, l = R * .16 * fade; g.globalAlpha = fade; g.strokeStyle = i % 3 ? '#ffd08a' : '#ffffff'; g.lineWidth = Math.max(.7, R * .035); g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * (d + l), y + Math.sin(a) * (d + l)); g.stroke(); }
    g.restore();
  }
  function shield(g, x, y, R, q) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; g.fillStyle = rad(g, x, y, R, [[0, '#7cc4f200'], [.6, '#7cc4f21a'], [.92, '#a6dcffaa'], [1, '#e6f6ff00']]); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.restore(); }

  // Vue d'atelier : la coque détaillée avec ce que le vaisseau porte vraiment (moteurs, armes, bouclier, troupes).
  function blueprint(d, color) {
    const K = globalThis.DATA.C, id = 'bp' + uid++, n = k => d.comps.filter(c => K[c].k === k), W = n('wpn'), E = n('drv'), T = n('trp').length + n('col').length, ar = n('arm').length, h = { h1: 4, h2: 8, h3: 12, h4: 11 }[d.hull], x0 = { h1: 30, h2: 24, h3: 20, h4: 20 }[d.hull], x1 = { h1: 72, h2: 74, h3: 74, h4: 74 }[d.hull];
    const guns = W.slice(0, 14).map((c, i) => { const m = Math.ceil(Math.min(14, W.length) / 2), k = Math.floor(i / 2), x = m > 1 ? x0 + (x1 - x0) * k / (m - 1) : (x0 + x1) / 2, y = 25 + (i % 2 ? 1 : -1) * h * .85; return `<path d="M${x - 2} ${y - 1.4}h4v.7h4.5v1.4H${x + 2}v.7h-4z" fill="#26312f" stroke="${K[c].col}" stroke-width=".5"/><circle cx="${x + 6.5}" cy="${y}" r=".9" fill="${K[c].col}"/>`; }).join('');
    const bx = { h1: 9, h2: 6, h3: 0, h4: 0 }[d.hull], eng = [25, 21, 29, 17, 33].slice(0, Math.max(1, E.length)), len = E.length ? 5 + Math.max(...E.map(c => K[c].spd)) * .22 : 0;
    return `<svg class="blue" viewBox="-14 -7 128 64" role="img" aria-label="Plan du vaisseau"><defs>${shipDefs(id, d.hull, color)}<radialGradient id="${id}s">${st(.6, '#7cc4f2', 0)}${st(1, '#7cc4f2', .2)}</radialGradient><linearGradient id="${id}b" x1="1" x2="0"><stop offset="0" stop-color="#d9fffa"/><stop offset=".4" stop-color="#7ff0dc" stop-opacity=".8"/><stop offset="1" stop-color="#7ff0dc" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><path d="${HULL[d.hull][0]}"/></clipPath></defs>
      <path d="M-14 9H114M-14 25H114M-14 41H114M18-7V57M50-7V57M82-7V57" stroke="#58b9ab" stroke-width=".25" opacity=".35"/>
      ${eng.map(y => len ? `<path d="M${bx + 4} ${y - 1.7}L${bx - len} ${y}L${bx + 4} ${y + 1.7}z" fill="url(#${id}b)"/>` : '').join('')}
      <path d="${HULL[d.hull][1]}" fill="url(#${id}w)" stroke="#0f1a18" stroke-width=".4"/><path d="${HULL[d.hull][0]}" fill="url(#${id}m)" stroke="${ar ? '#8f9a93' : '#4b4f4a'}" stroke-width="${Math.min(2, .4 + ar * .3)}" stroke-linejoin="round"/>
      <g clip-path="url(#${id}c)"><rect width="100" height="50" fill="url(#${id}l)"/><path d="${HULL[d.hull][2]}" transform="translate(-.8 1.6)" fill="#07110f" opacity=".45"/><path d="M16 0V50M28 0V50M40 0V50M54 0V50M68 0V50M82 0V50" stroke="#3e4541" stroke-width=".35" opacity=".6"/><path d="M0 ${25 - h * .45}H100M0 ${25 + h * .45}H100" stroke="#3e4541" stroke-width=".3" opacity=".5"/><path d="M22 ${25 + h * .2}H64" stroke="#ffe7b8" stroke-width=".9" stroke-dasharray="1.2 1.8"/></g>
      <path d="${HULL[d.hull][2]}" fill="url(#${id}k)"/>${Array.from({ length: Math.min(8, T) }, (_, i) => `<rect x="${x0 + i * 5}" y="${25 - 1.6}" width="3.6" height="3.2" rx=".6" fill="#9ad66f" stroke="#1d3315" stroke-width=".4"/>`).join('')}${guns}
      ${n('shd').length ? `<ellipse cx="50" cy="25" rx="58" ry="29" fill="url(#${id}s)" stroke="#7cc4f2" stroke-width=".7" stroke-dasharray="5 2" opacity=".85"/>` : ''}</svg>`;
  }

  const P = {
    feu: '<path d="M12 1c1 5 7 7 7 14a7 7 0 01-14 1c0-3 2-5 3-7 1 2 2 3 3 3 1-4-1-7 1-11z"/>', ogive: '<path d="M14 3c4-2 7-1 7-1s1 3-1 7l-8 8-5-5zM6 13l5 5-2 4-2-3-3-2-2-2z"/>', trou: '<path fill-rule="evenodd" d="M12 6a6 6 0 100 12 6 6 0 000-12zm0 3a3 3 0 110 6 3 3 0 010-6z"/><path d="M12 1c6 0 11 4 11 10-2-5-6-7-11-7zM12 23C6 23 1 19 1 13c2 5 6 7 11 7z"/>', pli: '<path d="M2 4c9 0 9 16 20 16v-3C14 17 13 4 2 4zM22 4C13 4 13 9 12 11l2 2c1-3 3-6 8-6zM2 20c5 0 7-2 8-5l-2-2c-1 3-3 4-6 4z"/>',
    drv: '<path d="M14 5h8v14h-8zM12 7v10l-4-1V8zM7 9v6l-6-3z"/>', gen: '<path d="M13 1L4 14h7l-2 9 11-14h-8z"/>', wpn: '<path fill-rule="evenodd" d="M11 0h2v4a8 8 0 017 7h4v2h-4a8 8 0 01-7 7v4h-2v-4a8 8 0 01-7-7H0v-2h4a8 8 0 017-7zm1 6a6 6 0 100 12 6 6 0 000-12zm0 4a2 2 0 110 4 2 2 0 010-4z"/>', shd: '<path d="M12 2l9 3v7c0 6-4 9-9 11-5-2-9-5-9-11V5z"/>', arm: '<path d="M2 4h9v5H2zM13 4h9v5h-9zM2 11h5v5H2zM9 11h7v5H9zM18 11h4v5h-4zM2 18h9v4H2zM13 18h9v4h-9z"/>', rep: '<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>', scn: '<path d="M4 4a13 13 0 0016 13L13 10l3-4-2-1-3 3zM10 16h4v6h-4z"/>', trp: '<path d="M12 1a5 5 0 015 5v2H7V6a5 5 0 015-5zM4 22v-7q0-5 5-5h6q5 0 5 5v7h-5v-5h-1v5h-4v-5H9v5z"/>', info: '<path fill-rule="evenodd" d="M12 1a11 11 0 100 22 11 11 0 000-22zm-1.5 4h3v3h-3zm0 5h3v9h-3z"/>', minus: '<path d="M4 10h16v4H4z"/>', plus: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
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
  return { portrait, ship, blueprint, icon, planet, paint, rocks, boom, shield, HULL };
})();
