/** sfx.js — procedural WebAudio: coin clinks, paper snaps, wax-seal thumps.
 *  No audio files, no network; the context opens on first user input. */
let ctx = null;
function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.08, delay = 0) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = buf; g.gain.value = gain;
  src.connect(g).connect(ac.destination); src.start(t0);
}
export const sfx = {
  card()  { noise(0.09, 0.10); tone(620, 0.08, "triangle", 0.05, 880); },
  hit()   { noise(0.14, 0.16); tone(150, 0.16, "square", 0.07, 70); },
  block() { tone(340, 0.14, "triangle", 0.10, 240); },
  coin()  { tone(1320, 0.09, "square", 0.045); tone(1760, 0.14, "square", 0.045, null, 0.07); },
  debt()  { tone(220, 0.28, "sawtooth", 0.06, 140); },
  settle(){ tone(880, 0.12, "sine", 0.09); tone(1174, 0.18, "sine", 0.09, null, 0.09); },
  hurt()  { tone(180, 0.2, "sawtooth", 0.09, 90); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, "triangle", 0.10, null, i * 0.13)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.10, null, i * 0.17)); },
  click() { tone(740, 0.05, "triangle", 0.05); },
};
