// Musique originale composée et jouée en direct : un thème par peuple, des pièces de voyage, un mode combat et un mode tension.
globalThis.Music = (() => {
  const M = { dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], lyd: [0, 2, 4, 6, 7, 9, 11], aeo: [0, 2, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10], har: [0, 2, 3, 5, 7, 8, 11], dph: [0, 1, 4, 5, 7, 8, 10] };
  // m : motif principal, r : réponse ; [degré relatif à l'accord, durée en temps], null = silence
  const T = {
    velyn: { n: 'La Forêt qui pense', k: 50, s: M.dor, b: 66, c: [0, 3, 6, 4], lead: 'flute', arp: 'mallet', pad: 'strings', perc: 'wood', m: [[4, 1.5], [3, .5], [2, 1], [0, 1], [1, 2], [null, 2]], r: [[0, 1], [2, 1], [4, 1], [6, 1], [5, 3], [null, 1]] },
    korr: { n: 'Mémoire de pierre', k: 45, s: M.phr, b: 58, c: [0, 1, 0, 5], lead: 'brass', arp: 'pluck', pad: 'choir', perc: 'drum', m: [[0, 2], [1, 1], [0, 1], [4, 3], [null, 1]], r: [[4, 2], [3, 1], [1, 1], [0, 4]] },
    oss: { n: 'Les Archives aux trois yeux', k: 52, s: M.lyd, b: 70, c: [0, 1, 5, 4], lead: 'glass', arp: 'mallet', pad: 'strings', perc: 'soft', m: [[0, 1], [4, 1], [3, .5], [4, .5], [6, 1], [5, 2], [null, 2]], r: [[7, 1.5], [6, .5], [4, 1], [2, 1], [3, 3], [null, 1]] },
    aethi: { n: 'Danse dans les voies', k: 55, s: M.mix, b: 84, c: [0, 6, 3, 0], lead: 'flute', arp: 'pluck', pad: 'strings', perc: 'wood', m: [[0, .5], [2, .5], [4, 1], [5, .5], [4, .5], [2, 1], [4, 3], [null, 1]], r: [[6, .5], [5, .5], [4, 1], [2, .5], [1, .5], [2, 1], [0, 3], [null, 1]] },
    drak: { n: 'Serment des clans', k: 48, s: M.dph, b: 76, c: [0, 1, 0, 6], lead: 'brass', arp: 'pluck', pad: 'choir', perc: 'drum', m: [[0, 1], [0, .5], [1, .5], [2, 1.5], [1, .5], [0, 3], [null, 1]], r: [[4, 1.5], [5, .5], [4, 1], [2, 1], [1, 2], [0, 2]] },
    myr: { n: 'Une seule volonté', k: 47, s: M.har, b: 80, c: [0, 5, 3, 4], lead: 'glass', arp: 'mallet', pad: 'choir', perc: 'soft', m: [[2, .5], [1, .5], [2, .5], [0, .5], [2, 2], [4, 1], [3, 1], [null, 2]], r: [[4, .5], [3, .5], [4, .5], [2, .5], [1, 2], [0, 3], [null, 1]] },
    selen: { n: 'Voix de cloche', k: 53, s: M.lyd, b: 60, c: [0, 4, 1, 5], lead: 'bell', arp: 'glass', pad: 'choir', perc: '', m: [[4, 2], [6, 1], [7, 1], [4, 3], [null, 1]], r: [[2, 2], [4, 1], [3, 1], [1, 3], [null, 1]] },
    umbr: { n: 'Là où rien ne pousse', k: 44, s: M.har, b: 54, c: [0, 5, 1, 4], lead: 'flute', arp: 'bell', pad: 'choir', perc: 'heart', m: [[0, 3], [1, 1], [2, 2], [null, 2]], r: [[4, 2], [5, 1], [3, 1], [2, 1], [1, 3]] },
    title: { n: 'Voies stellaires', k: 50, s: M.aeo, b: 62, c: [0, 5, 2, 6], lead: 'flute', arp: 'glass', pad: 'strings', perc: 'soft', m: [[0, 1], [4, 2], [3, 1], [2, 1.5], [3, .5], [1, 2]], r: [[2, 1], [6, 2], [5, 1], [4, 3], [null, 1]] },
    derive: { n: 'Dérive', k: 46, s: M.lyd, b: 56, c: [0, 0, 1, 1], lead: 'bell', arp: 'glass', pad: 'strings', perc: '', m: [[6, 2], [4, 2], [null, 4]], r: [[3, 1], [4, 1], [2, 2], [null, 4]] },
    neb: { n: 'Nébuleuse', k: 49, s: M.dor, b: 68, c: [0, 2, 3, 6], lead: 'glass', arp: 'pluck', pad: 'choir', perc: 'soft', m: [[4, 1], [2, 1], [3, 1], [6, 1], [4, 2], [null, 2]], r: [[0, 1.5], [1, .5], [2, 2], [4, 1], [2, 1], [null, 2]] },
    loin: { n: 'Premier contact', k: 51, s: M.phr, b: 64, c: [0, 1, 6, 0], lead: 'flute', arp: 'mallet', pad: 'strings', perc: 'heart', m: [[0, 1.5], [1, .5], [4, 2], [3, 1], [1, 1], [null, 2]], r: [[5, 1], [4, 1], [3, 1], [1, 1], [0, 2], [null, 2]] }
  };
  const FORM = [{ bell: 1 }, { arp: 1, lead: 1 }, { arp: 1, lead: 1, perc: 1 }, { arp: 1, lead: 2, perc: 1, low: 1 }, { bell: 1, lead: 3 }], BARS = FORM.length * 8, hz = n => 440 * 2 ** ((n - 69) / 12);

  // --- Orchestre : chaque instrument écrit dans un bus { dry, wet } ---
  function room(cx, out) {
    const n = Math.floor(cx.sampleRate * 3.6), ir = cx.createBuffer(2, n, cx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const q = i / n, a = .75 * (1 - q) + .06; y += a * (Math.random() * 2 - 1 - y); d[i] = y * (1 - q) ** 2.6 * Math.min(1, i / (cx.sampleRate * .012)); } }
    const v = cx.createConvolver(); v.buffer = ir; const g = cx.createGain(); g.gain.value = 1; v.connect(g); g.connect(out);
    const e = cx.createDelay(2), f = cx.createGain(); e.delayTime.value = .53; f.gain.value = .38; e.connect(f); f.connect(e); e.connect(v); const hp = cx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 170; hp.connect(v); hp.connect(e); return hp;
  }
  function bus(cx, out, rv) { const dry = cx.createGain(), wet = cx.createGain(), all = cx.createGain(); dry.connect(all); all.connect(out); wet.connect(rv); return { cx, dry, wet, all }; }
  function noiseBuf(cx) { if (cx._nz) return cx._nz; const b = cx.createBuffer(1, cx.sampleRate, cx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return cx._nz = b; }
  // sortie d'une note : enveloppe, panoramique, part de réverbération
  function amp(B, t, len, g, a, r, pan, wet) {
    const { cx } = B, e = cx.createGain(), p = cx.createStereoPanner ? cx.createStereoPanner() : cx.createGain(), w = cx.createGain(); a = Math.min(a, len * .8);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); if (r < 0) e.gain.exponentialRampToValueAtTime(g * .001, t + len); else { e.gain.setValueAtTime(g, t + Math.max(a, len)); e.gain.linearRampToValueAtTime(0, t + Math.max(a, len) + r); }
    if (p.pan) p.pan.value = pan; w.gain.value = wet; e.connect(p); p.connect(B.dry); p.connect(w); w.connect(B.wet); return e;
  }
  function osc(cx, type, f, t, end, to, det = 0) { const o = cx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end + .05); return o; }
  function filt(cx, type, f, q, to) { const b = cx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
  function fm(B, f, t, len, g, ratio, idx, dec, pan, wet) { const { cx } = B, e = amp(B, t, len, g, .004, -1, pan, wet), c = osc(cx, 'sine', f, t, t + len, e), m = cx.createGain(); m.gain.setValueAtTime(f * idx, t); m.gain.exponentialRampToValueAtTime(f * .01, t + dec); m.connect(c.frequency); osc(cx, 'sine', f * ratio, t, t + len, m); }
  const I = {
    strings(B, f, t, len, g, pan = 0) { const { cx } = B, e = amp(B, t, len, g * .5, Math.min(2.2, len * .45), 1.8, pan, .7), l = filt(cx, 'lowpass', 500, .6, e); l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(1500, t + len * .55); l.frequency.linearRampToValueAtTime(500, t + len + 1.8); for (const d of [-9, 7]) osc(cx, 'sawtooth', f, t, t + len + 1.8, l, d); },
    choir(B, f, t, len, g, pan = 0) { const { cx } = B, e = amp(B, t, len, g * 1.5, Math.min(2.4, len * .45), 2, pan, .9); const S = cx.createGain(); for (const [q, a] of [[430, 1], [820, .55], [2500, .1]]) { const h = cx.createGain(); h.gain.value = a; h.connect(e); S.connect(filt(cx, 'bandpass', q, 3.2, h)); } const O = [-11, 8].map(d => osc(cx, 'sawtooth', f, t, t + len + 2, S, d)), v = cx.createGain(); v.gain.value = 6; O.forEach(o => v.connect(o.detune)); osc(cx, 'sine', 4.6, t, t + len + 2, v); },
    flute(B, f, t, len, g, pan = 0) { const { cx } = B, e = amp(B, t, len * .92, g * .85, .09, .35, pan, .8), v = cx.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(f * .007, t + Math.min(.6, len)); const h = cx.createGain(); h.gain.value = .16; h.connect(e); const a = osc(cx, 'sine', f, t, t + len + .4, e), b = osc(cx, 'triangle', f * 2, t, t + len + .4, h); v.connect(a.frequency); v.connect(b.frequency); osc(cx, 'sine', 5.1, t, t + len + .4, v); const n = cx.createBufferSource(), ng = cx.createGain(); n.buffer = noiseBuf(cx); n.loop = true; ng.gain.value = .07; n.connect(filt(cx, 'bandpass', f * 2, 5, ng)); ng.connect(e); n.start(t); n.stop(t + len + .4); },
    brass(B, f, t, len, g, pan = 0) { const { cx } = B, e = amp(B, t, len * .9, g * .5, .12, .5, pan, .6), l = filt(cx, 'lowpass', 300, 1.2, e); l.frequency.setValueAtTime(260, t); l.frequency.linearRampToValueAtTime(Math.min(2200, f * 5), t + .25); l.frequency.linearRampToValueAtTime(f * 2.4, t + len + .5); for (const d of [-6, 5]) osc(cx, 'sawtooth', f, t, t + len + .5, l, d); },
    bell(B, f, t, len, g, pan = 0) { fm(B, f, t, 4.5, g * .8, 3.5, 1.6, 1.6, pan, .9); }, glass(B, f, t, len, g, pan = 0) { fm(B, f, t, 2.6, g * .8, 2.01, .9, .5, pan, .8); fm(B, f * 2, t, 1.4, g * .18, 5.4, .8, .2, -pan, .8); },
    mallet(B, f, t, len, g, pan = 0) { fm(B, f, t, .9, g, 4, .7, .07, pan, .45); }, pluck(B, f, t, len, g, pan = 0) { const { cx } = B, e = amp(B, t, 1.1, g * .7, .004, -1, pan, .5), l = filt(cx, 'lowpass', 2600, 2, e); l.frequency.setValueAtTime(Math.min(5200, f * 9), t); l.frequency.exponentialRampToValueAtTime(f * 1.2, t + .45); osc(cx, 'sawtooth', f, t, t + 1.1, l); osc(cx, 'triangle', f, t, t + 1.1, l, 6); },
    bass(B, f, t, len, g) { const { cx } = B, e = amp(B, t, len, g, .06, .5, 0, .12); osc(cx, 'sine', f, t, t + len + .5, e); const h = cx.createGain(); h.gain.value = .75; h.connect(e); osc(cx, 'sawtooth', f, t, t + len + .5, filt(cx, 'lowpass', 420, .7, h)); },
    tom(B, f, t, g, pan = 0, d = .5) { const { cx } = B, e = amp(B, t, d, g, .003, -1, pan, .4), o = osc(cx, 'sine', f * 1.9, t, t + d, e); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .09); },
    hush(B, f, t, g, pan = 0, d = .09) { const { cx } = B, e = amp(B, t, d, g, .003, -1, pan, .3), n = cx.createBufferSource(); n.buffer = noiseBuf(cx); n.connect(filt(cx, 'bandpass', f, 1.4, e)); n.start(t, Math.random() * .8); n.stop(t + d + .05); }
  };

  // --- Composition : une mesure à la fois ---
  const tempo = (th, mood) => th.b * (mood === 'war' ? Math.max(1.35, 104 / th.b) : mood === 'tense' ? 1.12 : 1);
  function bar(B, th, i, t, mood) {
    const q = 60 / tempo(th, mood), war = mood === 'war', L = 4 * q, f = war ? { arp: 1, perc: 1, low: 1, lead: i % 8 >= 4 ? 2 : 0 } : FORM[Math.floor(i / 8) % FORM.length], two = Math.floor(i / 2), rot = Math.floor(i / 8) % 5 === 3 ? [th.c[0], th.c[2], th.c[1], th.c[3]] : th.c, d = rot[(war ? i : two) % 4], R = Math.random;
    const N = (g, o = 0) => { const x = d + g; return hz(th.k + 12 * o + 12 * Math.floor(x / 7) + th.s[((x % 7) + 7) % 7]); };
    // nappe : accord ouvert de deux mesures, basse
    if (war || !(i % 2)) { const n = (war ? 1 : 2) * L; [[0, 0, -.5], [4, 0, .45], [2, 1, -.2], [6, 0, .3]].slice(0, war ? 3 : 4).forEach(([g, o, p], k) => I[th.pad](B, N(g, o), t + (war ? 0 : k * .12), n * .96, .085, p)); if (!war) I.bass(B, N(0, d > 3 ? -2 : -1), t, n * .9, .085); }
    if (war) for (let k = 0; k < 8; k++) I.bass(B, N([0, 0, 4, 0, 0, 1, 0, 4][k], d > 3 ? -2 : -1), t + k * q / 2, q * .3, k % 4 ? .09 : .14);
    // arpège : dessin fixe qui respire
    if (f.arp) { const A = [0, 4, 7, 9, 7, 4, 11, 7], v = i % 8 < 2 && !war ? .6 : 1; for (let k = 0; k < 8; k++) if (war ? k % 2 === 0 || R() < .5 : R() < .82) I[th.arp](B, N(A[(k + (i % 2) * 2) % 8], 1 - (th.arp === 'pluck' ? 1 : 0)), t + k * q / 2 + R() * .012, q, .17 * v * (k % 4 ? .7 : 1), k % 2 ? .55 : -.55); }
    if (f.bell) for (let k = 0; k < 4; k++) if (R() < .38) I.bell(B, N([0, 2, 4, 6, 8][Math.floor(R() * 5)], 2), t + (k + (R() < .3 ? .5 : 0)) * q, q, .05, R() * 1.4 - .7);
    // mélodie : le motif revient toutes les quatre mesures, la réponse suit
    const at = i % 4, go = f.lead && (f.lead === 3 ? at === 0 && i % 8 === 0 : at === 0 || at === 2); if (go) {
      let x = t; const S = at === 0 ? th.m : th.r, loud = { flute: .16, brass: .25, glass: .27, bell: .2 }, up = f.lead === 2 && i % 8 >= 4 ? 1 : 0, voice = f.lead === 3 ? 'bell' : th.lead, low = voice === 'brass' ? 0 : 1;
      for (const [g, n] of S) { if (g != null) { const s = n * q; I[voice](B, N(g, low + up), x + R() * .015, s, loud[voice] * (up ? .8 : 1), .12); if (f.low && !war) I[th.pad === 'choir' ? 'strings' : 'choir'](B, N(g + 2, low), x, s, .035, -.4); if (n >= 2 && !war && R() < .35) I[voice](B, N(g + 1, low + up), x + s - q * .5, q * .5, loud[voice] * .45, .12); } x += n * q; }
    }
    // percussions
    const p = war ? 'drum' : mood === 'tense' && !f.perc ? 'heart' : f.perc ? th.perc : ''; 
    if (p === 'heart') for (const k of [0, .42, 2, 2.42]) I.tom(B, 52, t + k * q, k % 1 ? .2 : .32, 0, .45);
    if (p === 'drum') for (let k = 0; k < 8; k++) { const h = 'X.xX..Xx'[k]; if (h !== '.') I.tom(B, [62, 82, 110][k % 3], t + k * q / 2, (h === 'X' ? .36 : .18) * (war ? 1 : .7), [0, -.4, .4][k % 3], .55); if (war || k % 2) I.hush(B, 5200, t + k * q / 2, .11, .3); }
    if (p === 'drum' && i % 8 === 7) for (let k = 0; k < 4; k++) I.tom(B, 130 - k * 18, t + (3 + k / 4) * q, .2 + k * .04, .6 - k * .4, .4);
    if (p === 'wood') for (let k = 0; k < 8; k++) { if ('x..x..x.'[k] === 'x') I.mallet(B, [330, 247, 294][k % 3], t + k * q / 2, q, .05, .5); if (k % 2) I.hush(B, 3800, t + k * q / 2, .09, -.4); if (!k) I.tom(B, 70, t, .22); }
    if (p === 'soft') { I.tom(B, 58, t, .24); I.tom(B, 58, t + 2.5 * q, .13); for (const k of [1, 3]) I.hush(B, 2400, t + k * q, .11, k > 1 ? .35 : -.35, .22); }
    return L;
  }

  // --- Chef d'orchestre : enchaîne les pièces, fond d'une ambiance à l'autre ---
  const ROAD = ['derive', 'neb', 'loin', 'title'];
  function start(cx, out) {
    const rv = room(cx, out); let own = 'title', mood = 'calm', cur = 'title', turn = 0, i = 0, next = 0, B = null, timer = 0, on = false;
    function begin(fade = 1.5) { const now = cx.currentTime; if (B) { const o = B; for (const g of [o.all, o.wet]) { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + fade); } setTimeout(() => { o.all.disconnect(); o.wet.disconnect(); }, fade * 1000 + 500); } B = bus(cx, out, rv); i = 0; next = now + .12; }
    function tick() { if (!on || cx.state !== 'running') return; if (next < cx.currentTime) next = cx.currentTime + .1; if (next - cx.currentTime < 1.2) { next += bar(B, T[cur], i++, next, mood); if (i >= BARS && mood !== 'war') { turn++; cur = own === 'title' ? ROAD[(turn + 3) % 4] : turn % 2 ? ROAD[(turn >> 1) % 3] : own; i = 0; next += 1.5; } } }
    return {
      get title() { return T[cur].n; }, run(v) { if (v === on) return; on = v; clearInterval(timer); if (v) { begin(); timer = setInterval(tick, 200); tick(); } else if (B) begin(.6); },
      mood(m) { if (m === mood) return; const w = mood === 'war' || m === 'war'; mood = m; if (w) { if (m === 'war') cur = own; if (on) begin(m === 'war' ? .8 : 2.5); } }, theme(k) { k = T[k] ? k : 'title'; if (k === own) return; own = cur = k; turn = 0; if (on) begin(2.5); },
      skip() { turn++; const L = [own, ...ROAD.filter(x => x !== own)]; cur = L[(L.indexOf(cur) + 1) % L.length]; if (on) begin(1); return T[cur].n; }
    };
  }
  // rendu hors ligne, pour vérifier les niveaux ou exporter un extrait
  async function render(k, mood, secs, from = 0) { const cx = new OfflineAudioContext(2, secs * 44100, 44100), g = cx.createGain(); g.gain.value = GAIN; const l = limiter(cx); g.connect(l); l.connect(cx.destination); const B = bus(cx, g, room(cx, g)); let t = .1, i = from; while (t < secs) t += bar(B, T[k], i++, t, mood); return cx.startRendering(); }
  function limiter(cx) { const l = cx.createDynamicsCompressor(); l.threshold.value = -12; l.knee.value = 10; l.ratio.value = 4; l.attack.value = .01; l.release.value = .3; return l; }
  const GAIN = 1.15;
  return { start, render, limiter, T, I, GAIN };
})();
