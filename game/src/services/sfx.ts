// Little game sounds made on the fly with the Web Audio API, so no audio files are needed.
// Native builds have no AudioContext, so these quietly do nothing there until we add expo-audio clips.
// Browsers only allow sound after the first tap or click; until then calls are ignored without error.

let ctx: AudioContext | null = null;
let enabled = true;

export function setSfxEnabled(on: boolean) { enabled = on; }

function audio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = ctx ?? new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx.state === 'closed' ? null : ctx;
  } catch {
    return null;
  }
}

type ToneOpts = { type?: OscillatorType; gain?: number; glideTo?: number };

/** One soft note: quick fade in, exponential fade out. */
function tone(freq: number, at: number, dur: number, { type = 'sine', gain = 0.16, glideTo }: ToneOpts = {}) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Button press: a tiny fairy "bling" (three quick rising sparkles). */
export function bling() {
  tone(1318.5, 0, 0.28, { gain: 0.13 });
  tone(1760, 0.06, 0.3, { gain: 0.12 });
  tone(2637, 0.12, 0.4, { type: 'triangle', gain: 0.09 });
}

/** Two numbers sliding together: a rising whoosh with a sparkle on top. */
export function merge() {
  tone(300, 0, 0.55, { type: 'triangle', gain: 0.12, glideTo: 1100 });
  tone(900, 0.2, 0.4, { gain: 0.06, glideTo: 2200 });
}

/** The new number appears: a happy ta-da arpeggio (C major) with a twinkle. */
export function tada() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.45, { type: 'triangle', gain: 0.15 }));
  tone(2093, 0.4, 0.6, { gain: 0.08 });
  tone(2637, 0.46, 0.6, { gain: 0.06 });
}

// C major pentatonic, two octaves: any run of notes sounds pretty
const XYLO = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760];

/** Menu hover: one xylophone bar. Each button passes its own step, so each has its own note. */
export function xylo(step: number) {
  const f = XYLO[((step % XYLO.length) + XYLO.length) % XYLO.length];
  tone(f, 0, 0.5, { type: 'triangle', gain: 0.17 });
  tone(f * 3, 0, 0.12, { gain: 0.05 }); // the woody "tok" on top
}

/** Soft raindrop plink for the intro. */
export function plink(freq = 900) {
  tone(freq, 0, 0.12, { gain: 0.03 });
}

/** Cheerful rise when the intro reveals the rainbow. */
export function reveal() {
  [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, { type: 'triangle', gain: 0.12 }));
}
