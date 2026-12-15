let context: AudioContext | null = null;
let muted = false;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

export function setSfxMuted(value: boolean) {
  muted = value;
}

function now() {
  return context ? context.currentTime : 0;
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gain: number,
  slideTo?: number,
) {
  const ctx = ensure();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now());
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now() + duration);
  amp.gain.setValueAtTime(0.0001, now());
  amp.gain.exponentialRampToValueAtTime(gain, now() + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, now() + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(now() + duration + 0.02);
}

export const sfx = {
  hover() {
    tone(880, 0.09, "sine", 0.012, 1180);
  },
  click() {
    tone(420, 0.08, "square", 0.018, 260);
  },
  select() {
    tone(520, 0.16, "triangle", 0.03, 780);
  },
  back() {
    tone(360, 0.14, "sine", 0.025, 220);
  },
  page() {
    const ctx = ensure();
    if (!ctx || muted) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3) * Math.sin(t * Math.PI);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 0.7;
    const amp = ctx.createGain();
    amp.gain.value = 0.09;
    source.connect(filter).connect(amp).connect(ctx.destination);
    source.start();
  },
  impact(strength = 1) {
    tone(120 * strength, 0.14, "sine", 0.035 * strength, 55);
  },
  success() {
    tone(523.25, 0.2, "sine", 0.03);
    window.setTimeout(() => tone(783.99, 0.32, "sine", 0.026), 110);
  },
  switch() {
    const ctx = ensure();
    if (!ctx || muted) return;
    tone(140, 0.7, "sawtooth", 0.02, 40);
    for (let i = 0; i < 5; i++) {
      window.setTimeout(() => tone(1200 - i * 160, 0.12, "square", 0.006), i * 55);
    }
  },
};

export function unlockAudio() {
  ensure();
}
