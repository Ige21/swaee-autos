// Engine sounds.
// By default the engine is synthesised live with the Web Audio API (starter crank → ignition → V8 roar),
// so there are no audio files to license. To use real recordings instead, drop
//   public/sounds/engine-start.mp3   and   public/sounds/rev.mp3
// into the project and they'll be used automatically.

let ctx = null;
let master = null;
let enabled = true;
let lastRev = 0;
const subs = new Set();
const samples = {};

const emit = () => subs.forEach((fn) => fn());

function distortionCurve(k) {
  const n = 2048;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

let noiseBuf = null;
function noiseBuffer() {
  if (noiseBuf) return noiseBuf;
  const len = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

async function loadSample(name) {
  try {
    const res = await fetch(`/sounds/${name}.mp3`);
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('audio')) return;
    samples[name] = await ctx.decodeAudioData(await res.arrayBuffer());
  } catch {
    /* no sample — synth fallback */
  }
}

function playSample(name, gain = 1) {
  const buf = samples[name];
  if (!buf) return false;
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = buf;
  g.gain.value = gain;
  src.connect(g).connect(master);
  src.start();
  return true;
}

// A V8-ish engine voice: stacked oscillators → distortion → low-pass, with a lumpy-cam LFO.
function createEngine(t0) {
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, t0);

  const pre = ctx.createGain();
  pre.gain.value = 0.5;
  const shaper = ctx.createWaveShaper();
  shaper.curve = distortionCurve(60);
  shaper.oversample = '4x';
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 3;
  const am = ctx.createGain();
  am.gain.value = 0.75;

  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.25;
  lfo.connect(lfoDepth).connect(am.gain);

  const parts = [
    ['sawtooth', 1, 0.5],
    ['square', 0.5, 0.35],
    ['sawtooth', 2.02, 0.18],
    ['sine', 0.25, 0.6],
  ];
  const oscs = parts.map(([type, mult, gain]) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    g.gain.value = gain;
    o.connect(g).connect(pre);
    return { o, mult };
  });

  const nz = ctx.createBufferSource();
  nz.buffer = noiseBuffer();
  nz.loop = true;
  const nzf = ctx.createBiquadFilter();
  nzf.type = 'bandpass';
  nzf.frequency.value = 900;
  nzf.Q.value = 0.7;
  const nzg = ctx.createGain();
  nzg.gain.value = 0.06;
  nz.connect(nzf).connect(nzg).connect(pre);

  pre.connect(shaper).connect(lp).connect(am).connect(out).connect(master);
  [...oscs.map((x) => x.o), nz, lfo].forEach((n) => n.start(t0));

  return {
    rpm(rpm, t, set = false) {
      const fn = set ? 'setValueAtTime' : 'linearRampToValueAtTime';
      const f = (rpm / 60) * 4; // V8 firing frequency
      oscs.forEach(({ o, mult }) => o.frequency[fn](f * mult, t));
      lp.frequency[fn](180 + rpm * 0.28, t);
      lfo.frequency[fn](Math.max(2, rpm / 120), t);
      nzg.gain[fn](0.04 + rpm / 60000, t);
    },
    level(v, t, set = false) {
      out.gain[set ? 'setValueAtTime' : 'linearRampToValueAtTime'](v, t);
    },
    stop(t) {
      [...oscs.map((x) => x.o), nz, lfo].forEach((n) => n.stop(t));
      setTimeout(() => out.disconnect(), (t - ctx.currentTime) * 1000 + 300);
    },
  };
}

// Starter motor: "rrr-rrr-rrr"
function starter(t0, dur) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 600;
  bp.Q.value = 2;

  const whine = ctx.createOscillator();
  whine.type = 'sawtooth';
  whine.frequency.setValueAtTime(70, t0);
  whine.frequency.linearRampToValueAtTime(115, t0 + dur);
  const wg = ctx.createGain();
  wg.gain.value = 0.12;

  const chug = ctx.createGain();
  chug.gain.value = 0.5;
  const lfo = ctx.createOscillator();
  lfo.type = 'square';
  lfo.frequency.setValueAtTime(9, t0);
  lfo.frequency.linearRampToValueAtTime(13, t0 + dur);
  const ld = ctx.createGain();
  ld.gain.value = 0.5;
  lfo.connect(ld).connect(chug.gain);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(0.5, t0 + 0.05);
  env.gain.setValueAtTime(0.5, t0 + dur - 0.05);
  env.gain.linearRampToValueAtTime(0, t0 + dur);

  src.connect(bp).connect(chug);
  whine.connect(wg).connect(chug);
  chug.connect(env).connect(master);
  [src, whine, lfo].forEach((n) => {
    n.start(t0);
    n.stop(t0 + dur + 0.05);
  });
}

// Exhaust pops on deceleration
function crackle(t0, count) {
  for (let i = 0; i < count; i++) {
    const t = t0 + Math.random() * 0.6;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1200 + Math.random() * 1500;
    const g = ctx.createGain();
    const vol = 0.2 + Math.random() * 0.35;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03 + Math.random() * 0.03);
    src.connect(hp).connect(g).connect(master);
    src.start(t, Math.random());
    src.stop(t + 0.08);
  }
}

const ready = () => ctx && enabled;

export const sound = {
  get enabled() {
    return enabled;
  },
  subscribe(fn) {
    subs.add(fn);
    return () => subs.delete(fn);
  },
  // Must be called from a user gesture (click/tap) — browsers block audio before that.
  unlock() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = enabled ? 0.55 : 0;
      master.connect(comp).connect(ctx.destination);
      loadSample('engine-start');
      loadSample('rev');
    }
    if (ctx.state === 'suspended') ctx.resume();
  },
  setEnabled(on) {
    enabled = on;
    if (master) master.gain.setTargetAtTime(on ? 0.55 : 0, ctx.currentTime, 0.05);
    emit();
  },
  toggle() {
    this.setEnabled(!enabled);
  },

  startEngine() {
    if (!ready()) return;
    if (playSample('engine-start')) return;
    const t = ctx.currentTime + 0.05;
    starter(t, 0.85);

    const e = createEngine(t + 0.75);
    e.rpm(250, t + 0.75, true);
    e.level(0, t + 0.75, true);
    e.level(0.9, t + 0.85);
    e.rpm(1900, t + 1.05); // catches
    e.rpm(850, t + 1.7); // settles to idle
    e.rpm(850, t + 2.1);
    e.rpm(6400, t + 2.65); // ROAR
    e.level(1, t + 2.65);
    e.rpm(6200, t + 2.8);
    e.rpm(1100, t + 3.6);
    e.level(0.85, t + 3.6);
    crackle(t + 2.9, 7);
    e.rpm(900, t + 3.9);
    e.rpm(4800, t + 4.15); // blip
    e.rpm(950, t + 4.8);
    crackle(t + 4.3, 4);
    e.level(0.85, t + 5.2);
    e.level(0, t + 6.6);
    e.stop(t + 6.8);
  },

  // Short throttle blip. power 0–1.
  rev(power = 1) {
    if (!ready()) return;
    const now = ctx.currentTime;
    if (now - lastRev < 0.9) return;
    lastRev = now;
    if (playSample('rev', 0.8 * power)) return;
    const t = now + 0.02;
    const e = createEngine(t);
    e.rpm(900, t, true);
    e.level(0, t, true);
    e.level(0.55 * power, t + 0.06);
    e.rpm(1500 + 3800 * power, t + 0.3);
    e.rpm(900, t + 0.95);
    e.level(0.5 * power, t + 0.95);
    e.level(0, t + 1.4);
    crackle(t + 0.45, 3);
    e.stop(t + 1.5);
  },
};
