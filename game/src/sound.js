// Tiny WebAudio sound effects, synthesized — no audio files, nothing to load.
// A muted-until-first-interaction AudioContext, as browsers require.

let ctx = null;
let muted = false;

export function initSound() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function blip(freqFrom, freqTo, seconds, type = "square", gain = 0.05) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds);
}

export function playEvent(name) {
  if (!ctx || muted) return;
  if (ctx.state === "suspended") ctx.resume();
  switch (name) {
    case "jump": blip(320, 640, 0.12, "square", 0.04); break;
    case "land": blip(180, 90, 0.07, "triangle", 0.05); break;
    case "corn": blip(880, 1320, 0.09, "sine", 0.06); break;
    case "near": blip(1200, 900, 0.06, "sine", 0.03); break;
    case "hit": blip(220, 55, 0.28, "sawtooth", 0.07); break;
    case "caught": blip(392, 392, 0.16, "square", 0.05); setTimeout(() => blip(311, 311, 0.16, "square", 0.05), 170); setTimeout(() => blip(262, 196, 0.34, "square", 0.05), 340); break;
    case "escaped": blip(523, 523, 0.11, "square", 0.05); setTimeout(() => blip(659, 659, 0.11, "square", 0.05), 120); setTimeout(() => blip(784, 1046, 0.2, "square", 0.05), 240); break;
  }
}
