// Parties gardées dans le navigateur, et liens qui contiennent une partie entière (rien n'est envoyé à un serveur).
globalThis.Saves = (() => {
  const KEY = 'voies-stellaires', N = 5, MAX = 6e6, slotKey = i => `${KEY}-p${i}`; // 0 : dernière partie remplacée ; 1 à 5 : emplacements du joueur
  // un emplacement = une ligne de résumé, puis la partie
  const about = g => { const e = g.emp.find(x => !x.ai); return { t: Date.now(), sp: e.sp, color: e.color, name: e.name, day: g.day, worlds: g.planets.filter(p => p.owner === e.id).length }; };
  const get = i => { try { return localStorage.getItem(slotKey(i)); } catch { return null; } };
  function info(i) { const t = get(i); if (!t) return null; try { return JSON.parse(t.slice(0, t.indexOf('\n'))); } catch { return null; } }
  const read = i => { const t = get(i); return t ? t.slice(t.indexOf('\n') + 1) : null; };
  function write(i, g) { try { localStorage.setItem(slotKey(i), JSON.stringify(about(g)) + '\n' + JSON.stringify(g)); navigator.storage?.persist?.().catch(() => { }); return true; } catch { return false; } }
  const drop = i => { try { localStorage.removeItem(slotKey(i)); } catch { } };
  // une partie venue d'ailleurs ne doit contenir aucun caractère qui puisse devenir du code dans la page
  function clean(v, d = 0) {
    if (typeof v === 'string') return v.replace(/[<>"`&]/g, ''); if (!v || typeof v !== 'object') return v; if (d > 30) throw Error();
    for (const k of Object.keys(v)) { if (/[<>"'`&]|^__proto__$/.test(k)) throw Error(); v[k] = clean(v[k], d + 1); } return v;
  }
  const can = () => 'CompressionStream' in globalThis && 'DecompressionStream' in globalThis;
  async function pipe(data, s) { // lecture par morceaux, pour s'arrêter si la partie dépasse toute taille raisonnable
    const r = new Blob([data]).stream().pipeThrough(s).getReader(), L = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX) { r.cancel(); throw Error(); } L.push(value); } return new Blob(L);
  }
  async function pack(g) {
    const u = new Uint8Array(await (await pipe(JSON.stringify(g), new CompressionStream('deflate'))).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  const here = () => location.origin + location.pathname, link = async g => `${here()}#partie=${await pack(g)}`;
  const inLink = t => (/#partie=([\w-]+)/.exec(t) || [])[1];
  async function open(code) { const s = atob(code.replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(s, c => c.charCodeAt(0)); return (await pipe(u, new DecompressionStream('deflate'))).text(); }
  return { N, info, read, write, drop, clean, can, pack, here, link, inLink, open };
})();
