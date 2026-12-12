/**
 * A short ticket-printer sound, synthesised with the Web Audio API (no audio files):
 * a motor hum, a run of print-head ticks, then a soft paper tear. The context is created
 * inside the Print click so browsers allow it to play once the agent answers.
 */
const SOUND_KEY = 'fixlane.sound';

let context: AudioContext | null = null;

export function soundEnabled(): boolean {
  return localStorage.getItem(SOUND_KEY) !== 'off';
}

export function setSoundEnabled(on: boolean): void {
  localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
}

/** Call from the click handler, before any await. */
export function primePrintSound(): void {
  if (!soundEnabled()) return;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  context ??= new Ctor();
  void context.resume();
}

function noise(ctx: AudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  return buffer;
}

function burst(
  ctx: AudioContext,
  at: number,
  seconds: number,
  filter: BiquadFilterType,
  frequency: number,
  level: number,
): void {
  const source = ctx.createBufferSource();
  source.buffer = noise(ctx, seconds);
  const band = ctx.createBiquadFilter();
  band.type = filter;
  band.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  source.connect(band).connect(gain).connect(ctx.destination);
  source.start(at);
}

/** Lasts about as long as the ticket's slide out of the slot (0.9s). */
export function playPrintSound(): void {
  if (!context || !soundEnabled()) return;
  const ctx = context;
  const start = ctx.currentTime + 0.02;

  const motor = ctx.createOscillator();
  motor.type = 'sawtooth';
  motor.frequency.setValueAtTime(92, start);
  motor.frequency.linearRampToValueAtTime(104, start + 0.8);
  const motorTone = ctx.createBiquadFilter();
  motorTone.type = 'lowpass';
  motorTone.frequency.value = 420;
  const motorGain = ctx.createGain();
  motorGain.gain.setValueAtTime(0.0001, start);
  motorGain.gain.exponentialRampToValueAtTime(0.05, start + 0.06);
  motorGain.gain.setValueAtTime(0.05, start + 0.74);
  motorGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.86);
  motor.connect(motorTone).connect(motorGain).connect(ctx.destination);
  motor.start(start);
  motor.stop(start + 0.9);

  for (let tick = 0; tick < 16; tick += 1) {
    burst(ctx, start + 0.05 + tick * 0.045, 0.018, 'bandpass', 2600, 0.22);
  }

  burst(ctx, start + 0.84, 0.14, 'highpass', 1800, 0.16);
}
