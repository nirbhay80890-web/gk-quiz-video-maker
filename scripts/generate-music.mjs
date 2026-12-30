/* global process, Buffer, console */
import {mkdirSync, writeFileSync} from "node:fs";
import path from "node:path";

/**
 * Generates a gentle, warm, seamless 16-second royalty-free ambient quiz music loop
 * (100% original procedural synthesis — safe for monetized YouTube, Instagram & Facebook).
 * Designed specifically as a soft, non-intrusive background bed under Hindi voiceover.
 */
const SAMPLE_RATE = 44100;
const BPM = 105; // calm, upbeat quiz pulse
const BEAT_SEC = 60 / BPM;
const BARS = 4; // 4 chords x 4 beats = 16 beats (~9.14s) -> use 8 chords / 32 beats (~18.28s)
const TOTAL_BEATS = BARS * 4 * 2; // 32 beats
const DURATION_SEC = TOTAL_BEATS * BEAT_SEC;
const NUM_SAMPLES = Math.round(SAMPLE_RATE * DURATION_SEC);
const OUT_DIR = path.resolve(process.cwd(), "public/music");

// Soft warm chord progression (frequencies in Hz): Cmaj7 -> Am7 -> Fmaj7 -> G6 (2 cycles)
const CHORDS = [
  [130.81, 196.0, 246.94, 329.63], // Cmaj7 (C3, G3, B3, E4)
  [110.0, 164.81, 196.0, 261.63], // Am7 (A2, E3, G3, C4)
  [174.61, 220.0, 261.63, 329.63], // Fmaj7 (F3, A3, C4, E4)
  [196.0, 246.94, 293.66, 329.63], // G6 (G3, B3, D4, E4)
];

// Gentle marimba-like melodic pulse notes (pentatonic, soft, non-distracting)
const MELODY_HZ = [
  329.63, 392.0, 493.88, 392.0, // E4 G4 B4 G4
  261.63, 329.63, 392.0, 329.63, // C4 E4 G4 E4
  261.63, 329.63, 440.0, 329.63, // C4 E4 A4 E4
  293.66, 392.0, 493.88, 392.0, // D4 G4 B4 G4
];

function writeMonoWav(filePath, samples, sampleRate = SAMPLE_RATE) {
  const n = samples.length;
  const dataSize = n * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);

  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);

  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < n; i++) {
    const c = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(c * 32767), 44 + i * 2);
  }
  writeFileSync(filePath, buf);
}

// Simple one-pole low-pass filter so music stays warm and never clashes with speech sibilance
function lowPass(samples, cutoffHz, sampleRate) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  const out = new Float64Array(samples.length);
  let prev = 0;
  for (let i = 0; i < samples.length; i++) {
    prev = prev + alpha * (samples[i] - prev);
    out[i] = prev;
  }
  return out;
}

const raw = new Float64Array(NUM_SAMPLES);

for (let i = 0; i < NUM_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const beatPos = t / BEAT_SEC;
  const chordIndex = Math.floor(beatPos / 4) % CHORDS.length;
  const chord = CHORDS[chordIndex];
  const localChordT = (beatPos % 4) * BEAT_SEC;
  const chordDur = 4 * BEAT_SEC;

  // 1. Warm smooth pad chord (gentle swell, seamless boundary envelope)
  const padEnv =
    Math.min(1, localChordT / 0.35) *
    Math.min(1, (chordDur - localChordT) / 0.35);
  let pad = 0;
  for (let c = 0; c < chord.length; c++) {
    const f = chord[c];
    // Subtle chorus shimmer
    pad +=
      0.16 *
      (Math.sin(2 * Math.PI * f * t) +
        0.22 * Math.sin(2 * Math.PI * (f * 2.002) * t));
  }
  pad *= 0.25 * padEnv;

  // 2. Soft low heartbeat/bass pulse on beats 0 and 2 of each bar
  const beatInBar = beatPos % 4;
  let bass = 0;
  if (beatInBar < 0.7 || (beatInBar >= 2 && beatInBar < 2.7)) {
    const bt = (beatInBar % 2) * BEAT_SEC;
    const bassFreq = chord[0] * 0.5;
    const env = Math.min(1, bt / 0.02) * Math.exp(-bt * 4.5);
    bass = 0.22 * env * Math.sin(2 * Math.PI * bassFreq * t);
  }

  // 3. Soft airy marimba/bell pluck on half-beat grid (skip busy highs!)
  const stepDur = BEAT_SEC; // 1 pluck per beat for calm clarity
  const stepIdx = Math.floor(beatPos) % MELODY_HZ.length;
  const stepT = (beatPos % 1) * stepDur;
  const melFreq = MELODY_HZ[stepIdx];
  const pluckEnv = Math.min(1, stepT / 0.008) * Math.exp(-stepT * 5.8);
  const pluck =
    0.16 *
    pluckEnv *
    (Math.sin(2 * Math.PI * melFreq * stepT) +
      0.18 * Math.sin(2 * Math.PI * melFreq * 2 * stepT));

  raw[i] = pad + bass + pluck;
}

// Warm low-pass at 1400 Hz keeps Hindi voice frequencies (1.5–6 kHz) completely clear!
const filtered = lowPass(raw, 1400, SAMPLE_RATE);

// Tiny crossfade at loop seam so looping is completely click-free
const seamSamples = Math.floor(SAMPLE_RATE * 0.08);
for (let i = 0; i < seamSamples; i++) {
  const w = i / seamSamples;
  const tailIdx = NUM_SAMPLES - seamSamples + i;
  const blended = filtered[i] * w + filtered[tailIdx] * (1 - w);
  filtered[i] = blended;
  filtered[tailIdx] = blended;
}

// Normalize gently to peak 0.45 so it never clips even before Remotion volume ducking
let peak = 0;
for (let i = 0; i < NUM_SAMPLES; i++) {
  const a = Math.abs(filtered[i]);
  if (a > peak) peak = a;
}
const gain = peak > 0 ? 0.45 / peak : 1;
for (let i = 0; i < NUM_SAMPLES; i++) {
  filtered[i] *= gain;
}

mkdirSync(OUT_DIR, {recursive: true});
const outFile = path.join(OUT_DIR, "quiz-bg.wav");
writeMonoWav(outFile, filtered);
console.log(`Generated royalty-free background loop: ${outFile} (${DURATION_SEC.toFixed(2)}s, ${NUM_SAMPLES} samples)`);
