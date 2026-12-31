// Все звуки синтезируются на месте.
(() => {
  const CA = (globalThis.CA ??= {});
  let ctx, master, noise, loop;
  const vol = () => CA.store.settings.volume;
  function ready() {
    if (!ctx) {
      // До первого жеста браузер звук не даст, так что не тревожим его зря.
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
      ctx = new AudioContext();
      master = ctx.createGain(); master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.value = vol() * .6;
    return vol() > 0;
  }
  function tone(f0, f1, dur, type = 'square', g = .2, at = 0) {
    if (!ready()) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(a).connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function hiss(dur, freq, g = .4, at = 0, type = 'lowpass') {
    if (!ready()) return;
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t);
    if (type === 'lowpass') f.frequency.exponentialRampToValueAtTime(60, t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(a).connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  const SCORE = [0, 0, 3, 0, 5, 0, 3, -2];
  function startLoop() {
    if (loop || !CA.store.settings.music) return;
    let n = 0;
    loop = setInterval(() => {
      const s = n++ % 16;
      if (s === 0 || s === 10) tone(130, 38, .2, 'sine', .7);
      if (s === 4 || s === 12) hiss(.14, 3500, .3);
      if (s % 2 === 0) hiss(.03, 7000, .12, 0, 'highpass');
      if (s % 2 === 0) { const f = 55 * 2 ** (SCORE[s / 2] / 12); tone(f, f, .16, 'sawtooth', .17); }
    }, 88);
  }
  CA.audio = {
    laser: () => tone(1500, 160, .32, 'sawtooth', .18),
    zap: () => tone(1900, 420, .13, 'sawtooth', .08),
    boom: (k = 1) => { hiss(.6 * k, 1400, .6 * k); tone(110, 30, .4 * k, 'sine', .5); },
    crack: () => { hiss(.07, 5000, .35); hiss(.05, 3000, .25, .08); },
    tick: () => tone(1700, 1200, .03, 'square', .1),
    beep: () => tone(1180, 1180, .09, 'square', .14),
    meow: () => { tone(520, 860, .13, 'triangle', .28); tone(860, 390, .28, 'triangle', .28, .13); },
    bonk: () => tone(240, 80, .12, 'triangle', .35),
    win: () => [0, 4, 7, 12].forEach((s, i) => tone(330 * 2 ** (s / 12), 330 * 2 ** (s / 12), .32, 'square', .13, i * .12)),
    lose: () => [0, -2, -4, -9].forEach((s, i) => tone(260 * 2 ** (s / 12), 250 * 2 ** (s / 12), .4, 'sawtooth', .12, i * .2)),
    note: midi => { const f = 440 * 2 ** ((midi - 69) / 12); tone(f, f, 1.3, 'triangle', .36); tone(f * 2, f * 2, .6, 'sine', .1); },
    // Щелчок хода: короткий и сухой, как дерево о дерево.
    move: () => { hiss(.025, 2400, .22, 0, 'bandpass'); tone(180, 90, .05, 'triangle', .16); },
    // Старт партии: три ноты, как вступление перед выходом на арену.
    start: () => [0, 7, 12].forEach((s, i) => tone(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), .18, 'triangle', .18, i * .1)),
    // Свист клинка: пролетающий шорох, тон вверх.
    swish: (v = 1) => { hiss(.16, 900 + 1800 * v, .18 * v, 0, 'bandpass'); tone(260, 760, .12, 'sine', .07 * v); },
    // Кисть по холсту: мягкий шелест.
    brush: () => hiss(.05, 2600, .09, 0, 'bandpass'),
    // Мурлыканье: низкие пульсы, как у сытого кота.
    purr: () => { for (let i = 0; i < 6; i++) tone(34, 30, .09, 'sine', .22, i * .11); },
    startLoop, stopLoop() { clearInterval(loop); loop = null; }
  };
})();
