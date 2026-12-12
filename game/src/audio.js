// Synthesized sound: every effect and the ambient pad are WebAudio oscillators
// and filtered noise, generated at runtime. No audio files, no network.

let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.25, slide = 0, delay = 0 } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise(dur, { vol = 0.2, freq = 900, q = 0.8, delay = 0 } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = q;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  click: () => tone(660, 0.07, { type: 'triangle', vol: 0.12 }),
  card: () => { noise(0.14, { vol: 0.16, freq: 2400, q: 0.6 }); tone(520, 0.09, { type: 'triangle', vol: 0.08, slide: 160 }); },
  draw: () => noise(0.1, { vol: 0.1, freq: 1800, q: 0.7 }),
  hit: () => { noise(0.16, { vol: 0.3, freq: 500, q: 0.5 }); tone(140, 0.18, { type: 'square', vol: 0.14, slide: -70 }); },
  heavyHit: () => { noise(0.28, { vol: 0.4, freq: 320, q: 0.5 }); tone(90, 0.32, { type: 'square', vol: 0.2, slide: -45 }); },
  block: () => { tone(320, 0.14, { type: 'triangle', vol: 0.18 }); tone(480, 0.16, { type: 'triangle', vol: 0.12, delay: 0.04 }); },
  poison: () => tone(300, 0.3, { type: 'sine', vol: 0.16, slide: -160 }),
  buff: () => { tone(440, 0.16, { type: 'triangle', vol: 0.14 }); tone(660, 0.2, { type: 'triangle', vol: 0.14, delay: 0.09 }); },
  debuff: () => tone(392, 0.28, { type: 'triangle', vol: 0.14, slide: -180 }),
  coin: () => { tone(1320, 0.09, { type: 'square', vol: 0.07 }); tone(1760, 0.16, { type: 'square', vol: 0.07, delay: 0.07 }); },
  heal: () => { tone(523, 0.22, { type: 'sine', vol: 0.16 }); tone(784, 0.3, { type: 'sine', vol: 0.14, delay: 0.11 }); },
  hurt: () => tone(196, 0.24, { type: 'sawtooth', vol: 0.14, slide: -80 }),
  death: () => { noise(0.4, { vol: 0.25, freq: 700 }); tone(220, 0.5, { type: 'triangle', vol: 0.16, slide: -150 }); },
  bell: () => { tone(587, 1.4, { type: 'sine', vol: 0.22 }); tone(880, 1.1, { type: 'sine', vol: 0.1 }); tone(1175, 0.8, { type: 'sine', vol: 0.06 }); },
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, { type: 'triangle', vol: 0.16, delay: i * 0.14 })),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.16, delay: i * 0.2 })),
  potion: () => { tone(740, 0.14, { type: 'sine', vol: 0.14, slide: 320 }); noise(0.18, { vol: 0.08, freq: 3000 }); },
  turn: () => tone(494, 0.12, { type: 'triangle', vol: 0.1 }),
};

// Slow two-oscillator pad with a wandering filter: the sound of water in the stairwell.
export function startAmbient() {
  if (!ensure() || ambientNodes) return;
  const gain = ctx.createGain(); gain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 180;
  lfo.connect(lfoGain).connect(filter.frequency);
  const oscs = [110, 164.8, 220].map((f) => {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(filter); o.start(); return o;
  });
  filter.connect(gain).connect(master);
  lfo.start();
  ambientNodes = { gain, oscs, lfo };
}
