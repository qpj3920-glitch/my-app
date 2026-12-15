/**
 * Procedural audio. Everything is synthesised in the browser so the
 * experience ships without binary audio assets.
 */

const SAMPLE_RATE = 22050;

export function encodeWav(samples: Float32Array, sampleRate = SAMPLE_RATE): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return buffer;
}

function notesFor(root: number): number[] {
  return [root * 2, root * 2 * 1.1892, root * 2 * 1.4983, root * 4];
}

const SEQUENCE = [110, 87.31, 130.81, 98];

/** A 16-second lo-fi synth loop: pad, bass, arp, hats, vinyl. */
export function buildMusicLoop(): Float32Array {
  const bpm = 76;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const duration = bar * 4;
  const length = Math.floor(duration * SAMPLE_RATE);
  const out = new Float32Array(length);

  const add = (index: number, value: number) => {
    if (index < 0 || index >= length) return;
    out[index] += value;
  };

  const noise = (i: number) => {
    let s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    s -= Math.floor(s);
    return s * 2 - 1;
  };

  for (let barIndex = 0; barIndex < 4; barIndex++) {
    const root = SEQUENCE[barIndex];
    const start = barIndex * bar;
    const notes = notesFor(root);

    // Pad — three detuned voices per chord, slow attack
    for (let n = 0; n < notes.length; n++) {
      for (let i = 0; i < bar * SAMPLE_RATE; i++) {
        const t = i / SAMPLE_RATE;
        const attack = Math.min(1, t / 0.55);
        const release = Math.min(1, (bar - t) / 0.7);
        const env = Math.min(attack, release) * 0.055;
        const freq = notes[n];
        const vibrato = 1 + Math.sin(t * 0.7 + n) * 0.0016;
        const phase = 2 * Math.PI * freq * vibrato * t;
        const sample =
          Math.sin(phase) * 0.6 +
          Math.sin(phase * 2.002) * 0.18 +
          Math.sin(phase * 0.499) * 0.12;
        add(Math.floor(start * SAMPLE_RATE) + i, sample * env);
      }
    }

    // Bass — root note on every beat
    for (let b = 0; b < 4; b++) {
      const bassStart = Math.floor((start + b * beat) * SAMPLE_RATE);
      for (let i = 0; i < beat * SAMPLE_RATE * 0.9; i++) {
        const t = i / SAMPLE_RATE;
        const env = Math.exp(-t * 3.2) * 0.16;
        const phase = 2 * Math.PI * (root / 2) * t;
        add(bassStart + i, (Math.sin(phase) + Math.sin(phase * 2) * 0.2) * env);
      }
    }

    // Arp — eighth notes, triangle with a soft echo
    for (let step = 0; step < 8; step++) {
      const note = notes[[0, 1, 2, 1, 3, 2, 1, 2][step]];
      const arpStart = Math.floor((start + step * beat * 0.5) * SAMPLE_RATE);
      const decay = 0.17;
      for (let i = 0; i < decay * SAMPLE_RATE; i++) {
        const t = i / SAMPLE_RATE;
        const env = Math.exp(-t * 18) * 0.055;
        const phase = 2 * Math.PI * note * t;
        const tri = Math.asin(Math.sin(phase)) * (2 / Math.PI);
        add(arpStart + i, tri * env);
        add(arpStart + i + Math.floor(0.24 * SAMPLE_RATE), tri * env * 0.4);
      }
    }

    // Hats / shaker on offbeats
    for (let step = 0; step < 8; step++) {
      if (step % 2 === 1) continue;
      const hatStart = Math.floor((start + step * beat * 0.5) * SAMPLE_RATE);
      for (let i = 0; i < 0.05 * SAMPLE_RATE; i++) {
        const t = i / SAMPLE_RATE;
        const env = Math.exp(-t * 70) * 0.05;
        const filtered = noise(i + barIndex * 977) - noise(i - 1 + barIndex * 977);
        add(hatStart + i, filtered * env);
      }
    }

    // Kick, soft
    for (let b = 0; b < 4; b++) {
      const kickStart = Math.floor((start + b * beat) * SAMPLE_RATE);
      for (let i = 0; i < 0.18 * SAMPLE_RATE; i++) {
        const t = i / SAMPLE_RATE;
        const env = Math.exp(-t * 16);
        const freq = 95 * Math.exp(-t * 18) + 38;
        add(kickStart + i, Math.sin(2 * Math.PI * freq * t) * env * 0.16);
      }
    }
  }

  // Vinyl bed + gentle saturation
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const vinyl = noise(i) * 0.008 + (Math.sin(t * 0.13) > 0.9996 ? 0.05 : 0);
    out[i] = Math.tanh((out[i] + vinyl) * 1.5) * 0.9;
  }

  return out;
}

/** Rain against a window: filtered noise with a slow swell. */
export function buildRainLoop(): Float32Array {
  const duration = 6;
  const length = Math.floor(duration * SAMPLE_RATE);
  const out = new Float32Array(length);
  let lowA = 0;
  let lowB = 0;
  let prev = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    lowA += (white - lowA) * 0.12;
    lowB += (lowA - lowB) * 0.04;
    const hiss = white - prev;
    prev = white;
    const t = i / SAMPLE_RATE;
    const swell = 0.75 + Math.sin(t * 0.6) * 0.12 + Math.sin(t * 1.7) * 0.06;
    out[i] = (lowB * 2.2 + hiss * 0.12) * 0.34 * swell;
  }

  return out;
}

export async function decodeSamples(
  context: BaseAudioContext,
  samples: Float32Array,
  sampleRate = SAMPLE_RATE,
): Promise<AudioBuffer> {
  const wav = encodeWav(samples, sampleRate);
  return context.decodeAudioData(wav.slice(0));
}
