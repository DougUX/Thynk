// @ts-nocheck
/*
  A soft generated soundtrack for a scent: no audio files, just Web Audio.

  · base  – a low, slow drone on the root note
  · heart – a warm filtered chord that breathes
  · top   – sparse glassy bell notes high above

  Each layer fades in and out with setLayer(name, 0..1), so the page can
  "play" the notes as you scroll to them. Nothing makes a sound until
  start() is called from a tap or click.
*/

export function createScentSound(root = 55, minor = false) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const now = () => ctx.currentTime;

  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);

  // Generated hall reverb.
  const verb = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 3.2);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  verb.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  verb.connect(wet).connect(master);

  const layer = () => {
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(master);
    g.connect(verb);
    return g;
  };
  const baseG = layer();
  const heartG = layer();
  const topG = layer();
  const levels = { base: 0, heart: 0, top: 0 };
  const nodes = [];

  // Base: two slightly detuned low tones under a dark filter.
  const baseLp = ctx.createBiquadFilter();
  baseLp.type = 'lowpass';
  baseLp.frequency.value = 260;
  baseLp.connect(baseG);
  [[root, 'sine', 0.5], [root * 1.004, 'triangle', 0.25], [root * 2, 'sine', 0.12]].forEach(([f, type, v]) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = v;
    o.connect(g).connect(baseLp);
    o.start();
    nodes.push(o);
  });

  // Heart: a chord that slowly opens and closes.
  const third = minor ? 6 / 5 : 5 / 4;
  const heartLp = ctx.createBiquadFilter();
  heartLp.type = 'lowpass';
  heartLp.frequency.value = 700;
  heartLp.Q.value = 0.7;
  heartLp.connect(heartG);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 380;
  lfo.connect(lfoDepth).connect(heartLp.frequency);
  lfo.start();
  nodes.push(lfo);
  [2, 2 * third, 3, 4].forEach((r, i) => {
    [-7, 7].forEach((cents) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = root * r;
      o.detune.value = cents + i;
      const g = ctx.createGain();
      g.gain.value = 0.045;
      o.connect(g).connect(heartLp);
      o.start();
      nodes.push(o);
    });
  });

  // Top: glassy bells on a pentatonic scale, a few seconds apart.
  const scale = minor ? [1, 6 / 5, 4 / 3, 3 / 2, 9 / 5] : [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
  const bell = () => {
    if (levels.top < 0.02 || ctx.state !== 'running') return;
    const f = root * (Math.random() < 0.6 ? 8 : 16) * scale[Math.floor(Math.random() * scale.length)];
    const t = now();
    [[1, 0.22], [2.76, 0.05], [5.4, 0.02]].forEach(([m, v]) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * m;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8 / m + 0.4);
      o.connect(g).connect(topG);
      o.start(t);
      o.stop(t + 3.4);
    });
  };
  let bellTimer = 0;
  const loop = () => {
    bell();
    bellTimer = window.setTimeout(loop, 900 + Math.random() * 1800);
  };

  const GAIN = { base: 0.9, heart: 0.55, top: 1 };
  return {
    get running() {
      return ctx.state === 'running' && master.gain.value > 0.001;
    },
    async start() {
      if (ctx.state !== 'running') await ctx.resume();
      master.gain.cancelScheduledValues(now());
      master.gain.setTargetAtTime(0.42, now(), 0.6);
      if (!bellTimer) loop();
    },
    stop() {
      master.gain.cancelScheduledValues(now());
      master.gain.setTargetAtTime(0, now(), 0.35);
      window.clearTimeout(bellTimer);
      bellTimer = 0;
    },
    setLayer(name, v) {
      const g = { base: baseG, heart: heartG, top: topG }[name];
      if (!g) return;
      levels[name] = v;
      g.gain.setTargetAtTime(v * GAIN[name], now(), 0.9);
    },
    dispose() {
      window.clearTimeout(bellTimer);
      try {
        nodes.forEach((n) => n.stop());
      } catch (e) {}
      ctx.close();
    },
  };
}
