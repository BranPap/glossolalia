// Soft chimes made from sine tones, ported from Sounds.swift: no audio files.

export type Cue = "right" | "miss" | "sparkle";

interface Note {
  start: number;
  frequency: number;
  /** Glides to this pitch over the note. */
  endFrequency?: number;
  duration: number;
  gain: number;
}

const cues: Record<Cue, { level: number; notes: Note[] }> = {
  // A rising fifth, G5 to D6.
  right: {
    level: 0.5,
    notes: [
      { start: 0, frequency: 783.99, duration: 0.32, gain: 0.8 },
      { start: 0.09, frequency: 1174.66, duration: 0.45, gain: 0.7 },
    ],
  },
  // One low note easing down, G4 to E4.
  miss: {
    level: 0.36,
    notes: [{ start: 0, frequency: 392, endFrequency: 329.63, duration: 0.42, gain: 0.75 }],
  },
  // G5 B5 D6 G6, for coins.
  sparkle: {
    level: 0.42,
    notes: [783.99, 987.77, 1174.66, 1567.98].map((frequency, i) => ({
      start: i * 0.06,
      frequency,
      duration: 0.35,
      gain: 0.45,
    })),
  },
};

/** The sound itself: each note has two quiet overtones, a quick attack and a fading tail. */
export function samplesFor(cue: Cue, sampleRate: number): Float32Array<ArrayBuffer> {
  const { level, notes } = cues[cue];
  const length = Math.max(...notes.map((note) => note.start + note.duration));
  const samples = new Float32Array(Math.ceil(length * sampleRate) + 1);
  const attack = 0.006;
  const fade = 0.02;
  for (const { start, frequency, endFrequency = frequency, duration, gain } of notes) {
    const first = Math.floor(start * sampleRate);
    let phase = 0;
    for (let n = 0; n < Math.floor(duration * sampleRate); n++) {
      const t = n / sampleRate;
      const pitch = frequency * (endFrequency / frequency) ** (t / duration);
      phase += (2 * Math.PI * pitch) / sampleRate;
      const envelope =
        Math.exp((-t * 7) / duration) *
        Math.min(1, t / attack) *
        Math.min(1, (duration - t) / fade);
      const tone = Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.07 * Math.sin(3 * phase);
      samples[first + n]! += gain * envelope * tone;
    }
  }
  const peak = samples.reduce((highest, sample) => Math.max(highest, Math.abs(sample)), 0);
  return samples.map((sample) => (sample * level) / peak);
}

const volume = 0.7;
let context: AudioContext | undefined;
const buffers = new Map<Cue, AudioBuffer>();

/** Call from a tap or key press: browsers keep sound off until then. */
export function playChime(cue: Cue, delay = 0): void {
  context ??= new AudioContext();
  void context.resume();
  let buffer = buffers.get(cue);
  if (!buffer) {
    const samples = samplesFor(cue, context.sampleRate);
    buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.copyToChannel(samples, 0);
    buffers.set(cue, buffer);
  }
  const source = new AudioBufferSourceNode(context, { buffer });
  source.connect(new GainNode(context, { gain: volume })).connect(context.destination);
  source.start(context.currentTime + delay);
}
