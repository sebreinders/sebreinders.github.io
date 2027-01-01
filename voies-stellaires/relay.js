// Passage d'un appareil à l'autre : la partie attend 7 jours dans la feuille Google du créateur, derrière un code de six signes.
globalThis.Relay = (() => {
  const SIGNS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', url = () => globalThis.Stats.url(), read = t => { const c = String(t).toUpperCase().replace(/[\s-]/g, ''); return c.length === 6 && [...c].every(x => SIGNS.includes(x)) ? c : null; };
  const call = async (u, o) => { const r = await fetch(u, { ...o, credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout?.(25000) }); return JSON.parse(await r.text()); };
  async function keep(pack) { const r = await call(url(), { method: 'POST', body: JSON.stringify({ action: 'garder', partie: pack }) }), c = r.ok && read(r.code); if (!c) throw Error(); return c; }
  // null : code inconnu ou périmé ; erreur : service injoignable
  async function take(code) { const r = await call(`${url()}?code=${code}`); return r.ok ? r.partie : null; }
  const inHash = h => read((/#code=([\w-]+)/.exec(h) || [])[1] || '');

  // QR code de taille fixe (version 4, correction L) : jusqu'à 78 caractères, largement assez pour un lien court
  function qr(text) {
    const N = 33, b = new TextEncoder().encode(text), bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); }; if (b.length > 78) return '';
    put(4, 4); put(b.length, 8); b.forEach(x => put(x, 8)); put(0, Math.min(4, 640 - bits.length)); while (bits.length % 8) bits.push(0);
    const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; D.length < 80; i++) D.push(i % 2 ? 17 : 236);
    const X = [], L = []; for (let i = 0, x = 1; i < 255; i++) { X[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285; } const mul = (a, c) => a && c ? X[(L[a] + L[c]) % 255] : 0;
    let g = [1]; for (let i = 0; i < 20; i++) { const n = [...g, 0]; g.forEach((v, j) => n[j + 1] ^= mul(v, X[i])); g = n; }
    const R = [...D, ...Array(20).fill(0)]; for (let i = 0; i < 80; i++) { const c = R[i]; if (c) g.forEach((v, j) => R[i + j] ^= mul(v, c)); } const all = [...D, ...R.slice(80)];
    const M = Array.from({ length: N }, () => Array(N).fill(null)), set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) M[r][c] = v ? 1 : 0; };
    for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const k = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(r + i, c + j, k !== 2 && k < 4); }
    for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(26 + i, 26 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const F = '111011111000100'; for (let i = 0; i < 15; i++) { const v = F[i] === '1', a = i < 6 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8]; set(...a, v); set(...(i < 7 ? [N - 1 - i, 8] : [8, N - 15 + i]), v); } set(N - 8, 8, 1);
    let k = 0, up = true; for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const q of [c, c - 1]) if (M[r][q] === null) { const v = k < 800 ? all[k >> 3] >> (7 - k % 8) & 1 : 0; k++; M[r][q] = v ^ ((r + q) % 2 === 0 ? 1 : 0); } } up = !up; }
    let d = ''; M.forEach((l, r) => l.forEach((v, c) => { if (v) d += `M${c + 4} ${r + 4}h1v1h-1z`; })); return `<svg class="qr" viewBox="0 0 ${N + 8} ${N + 8}" role="img" aria-label="QR code du lien court"><path fill="#fff" d="M0 0h${N + 8}v${N + 8}H0z"/><path fill="#08201d" d="${d}"/></svg>`;
  }
  return { on: () => !!url(), keep, take, read, inHash, qr, show: c => c.slice(0, 3) + '-' + c.slice(3) };
})();
