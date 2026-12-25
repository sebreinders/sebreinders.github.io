// Son entièrement synthétisé : musique (music.js) et effets. Démarre au premier geste du joueur.
globalThis.Sound = (() => {
  let cx = null, mus, sfx, band = null, mood = 'calm', theme = 'title', noise; const KEY = 'voies-stellaires-son', S = { music: 1, fx: 1, vol: .7 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { }
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  function wake() {
    if (cx) { if (cx.state === 'suspended' && !document.hidden) cx.resume().catch(() => { }); return; } const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
    try {
      cx = new AC(); const out = cx.createDynamicsCompressor(); out.connect(cx.destination); mus = cx.createGain(); sfx = cx.createGain(); sfx.connect(out);
      const lim = globalThis.Music.limiter(cx); mus.connect(lim); lim.connect(cx.destination); band = globalThis.Music.start(cx, mus); band.theme(theme); band.mood(mood);
      noise = cx.createBuffer(1, cx.sampleRate, cx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; mus.gain.value = 0; levels(); cx.resume?.().catch(() => { });
    } catch { cx = null; }
  }
  function levels() { if (!cx) return; mus.gain.setTargetAtTime(S.music * S.vol ** 1.6 * globalThis.Music.GAIN, cx.currentTime, .3); band.run(!!S.music); sfx.gain.setTargetAtTime(S.fx * .3, cx.currentTime, .05); }
  function tone(f, t, len, g, type = 'sine', to = sfx, f2 = 0, att = .01) { const o = cx.createOscillator(), a = cx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + att); a.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(a); a.connect(to); o.start(t); o.stop(t + len + .05); }
  function hiss(t, len, g, f, f2, type = 'lowpass') { const b = cx.createBufferSource(), a = cx.createGain(), q = cx.createBiquadFilter(); b.buffer = noise; b.loop = true; q.type = type; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + len); b.connect(q); q.connect(a); a.connect(sfx); b.start(t); b.stop(t + len); }
  const FX = {
    click: t => tone(720, t, .06, .16, 'triangle'), turn: t => { tone(220, t, .3, .35, 'triangle', sfx, 330); tone(440, t + .07, .35, .14); }, build: t => { tone(330, t, .1, .28, 'triangle'); tone(495, t + .08, .16, .25, 'triangle'); },
    sci: t => [72, 76, 79, 84].forEach((n, i) => tone(hz(n), t + i * .08, .6, .2)), col: t => [60, 67, 72].forEach((n, i) => tone(hz(n), t + i * .11, .8, .26, 'triangle')), dip: t => { tone(hz(65), t, .7, .25); tone(hz(70), t + .16, .9, .25); }, evt: t => { tone(hz(62), t, 1.4, .3); tone(hz(69), t + .02, 1.4, .16); tone(hz(75), t + .3, 1.6, .14); },
    war: t => { tone(98, t, .9, .4, 'sawtooth', sfx, 92, .06); tone(147, t + .02, .9, .22, 'sawtooth', sfx, 139, .06); }, move: t => hiss(t, .4, .22, 300, 900), w1: t => tone(1400, t, .16, .2, 'sawtooth', sfx, 300), w2: t => { tone(420, t, .22, .3, 'square', sfx, 110); }, w3: t => hiss(t, .4, .4, 700, 2600, 'bandpass'), w4: t => tone(2200, t, .3, .14, 'sawtooth', sfx, 1600), w5: t => { tone(70, t, .55, .6, 'sine', sfx, 340); tone(900, t + .1, .35, .1, 'sine', sfx, 90); },
    hit: t => hiss(t, .16, .4, 1600, 250), shield: t => tone(950, t, .2, .14, 'sine', sfx, 1500), boom: t => { hiss(t, .9, 1, 1800, 60); tone(110, t, .7, .7, 'sine', sfx, 32); }, win: t => [60, 64, 67, 72, 76].forEach((n, i) => tone(hz(n), t + i * .14, 1.5, .28, 'triangle')), loss: t => [57, 53, 50, 45].forEach((n, i) => tone(hz(n), t + i * .25, 1.4, .3, 'triangle'))
  };
  function play(k) { if (cx && S.fx && cx.state === 'running' && !document.hidden && FX[k]) FX[k](cx.currentTime + .005); }
  function set(k, v) { S[k] = v; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } wake(); levels(); }
  document.addEventListener('visibilitychange', () => { if (!cx) return; document.hidden ? cx.suspend().catch(() => { }) : cx.resume().catch(() => { }); });
  return { S, wake, play, set, mood(m) { mood = m; band?.mood(m); }, theme(k) { theme = k; band?.theme(k); }, skip() { return band?.skip(); }, get title() { return band?.title || ''; } };
})();
