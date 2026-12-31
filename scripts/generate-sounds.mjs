/* global process, Buffer, console */
import {mkdirSync, writeFileSync} from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), "public/sfx");

function writeMonoWav(filePath, samples, sampleRate = SAMPLE_RATE) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);

  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample

  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const int16 = Math.round(clamped * 32767);
    buffer.writeInt16LE(int16, 44 + i * 2);
  }

  writeFileSync(filePath, buffer);
}

function normalizePeak(samples, targetPeak = 0.72) {
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i]);
    if (v > max) max = v;
  }
  if (max === 0) return samples;
  const gain = targetPeak / max;
  return samples.map((s) => s * gain);
}

function generateTick() {
  const durationSec = 0.11;
  const length = Math.floor(SAMPLE_RATE * durationSec);
  const samples = new Float64Array(length);

  // Crisp woodblock-style countdown tick
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const envMain = Math.exp(-t * 58);
    const envClick = Math.exp(-t * 280);
    const tone1 = Math.sin(2 * Math.PI * 1050 * t) * envMain;
    const tone2 = 0.45 * Math.sin(2 * Math.PI * 1980 * t) * Math.exp(-t * 95);
    const click = 0.3 * Math.sin(2 * Math.PI * 3400 * t) * envClick;
    const attack = Math.min(1, t / 0.0015);
    samples[i] = (tone1 + tone2 + click) * attack;
  }

  return normalizePeak(samples, 0.52);
}

function generateDing() {
  const durationSec = 1.05;
  const length = Math.floor(SAMPLE_RATE * durationSec);
  const samples = new Float64Array(length);

  // Bright, warm quiz-correct bell chime (two-note sparkle C6 + G5/E6)
  const notes = [
    {freq: 783.99, start: 0.0, decay: 4.0, amp: 0.45}, // G5
    {freq: 1046.5, start: 0.06, decay: 3.1, amp: 0.85}, // C6
    {freq: 1318.51, start: 0.06, decay: 3.9, amp: 0.35}, // E6
    {freq: 1567.98, start: 0.06, decay: 4.8, amp: 0.2}, // G6 shimmer
    {freq: 2093.0, start: 0.06, decay: 6.5, amp: 0.14}, // C7 overtone
  ];

  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    let val = 0;
    for (const n of notes) {
      if (t >= n.start) {
        const dt = t - n.start;
        const attack = Math.min(1, dt / 0.005);
        val += n.amp * attack * Math.exp(-dt * n.decay) * Math.sin(2 * Math.PI * n.freq * dt);
      }
    }
    const fadeOut = Math.min(1, (durationSec - t) / 0.06);
    samples[i] = val * fadeOut;
  }

  return normalizePeak(samples, 0.65);
}

function generateWhoosh() {
  const durationSec = 0.34;
  const length = Math.floor(SAMPLE_RATE * durationSec);
  const samples = new Float64Array(length);

  // Deterministic PRNG for silky filtered swoosh
  let s = 987654321;
  const rand = () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };

  let lp = 0;
  let hp = 0;
  for (let i = 0; i < length; i++) {
    const p = i / Math.max(1, length - 1);
    // Smooth bell envelope peaking slightly early
    const env = Math.sin(Math.pow(p, 0.72) * Math.PI);
    const noise = rand();

    // Sweeping low-pass filter (280 Hz -> 1800 Hz -> 420 Hz)
    const cutoff = 280 + 1520 * Math.sin(p * Math.PI);
    const alpha = Math.min(0.65, (2 * Math.PI * cutoff) / SAMPLE_RATE);
    lp = lp + alpha * (noise - lp);
    hp = hp + 0.02 * (lp - hp);
    const band = lp - hp;

    // Gentle ascending pitch shimmer to feel crisp & modern
    const chime = Math.sin(2 * Math.PI * (340 + 380 * p) * (i / SAMPLE_RATE)) * 0.14;
    samples[i] = (band * 1.4 + chime) * env;
  }

  return normalizePeak(samples, 0.42);
}

mkdirSync(OUT_DIR, {recursive: true});

const tick = generateTick();
writeMonoWav(path.join(OUT_DIR, "tick.wav"), tick);

const ding = generateDing();
writeMonoWav(path.join(OUT_DIR, "ding.wav"), ding);

const whoosh = generateWhoosh();
writeMonoWav(path.join(OUT_DIR, "whoosh.wav"), whoosh);

console.log(`Generated sound effects in ${OUT_DIR}:`);
console.log(`  tick.wav (${tick.length} samples, ${(tick.length / SAMPLE_RATE).toFixed(3)}s)`);
console.log(`  ding.wav (${ding.length} samples, ${(ding.length / SAMPLE_RATE).toFixed(3)}s)`);
console.log(`  whoosh.wav (${whoosh.length} samples, ${(whoosh.length / SAMPLE_RATE).toFixed(3)}s)`);
