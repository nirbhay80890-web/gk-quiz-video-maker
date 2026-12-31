/* global process, Buffer, console */
import {mkdirSync, writeFileSync} from "node:fs";
import path from "node:path";

/**
 * Generates 4 genuinely distinct, warm, seamless royalty-free background music loops
 * (100% original procedural synthesis — CC0 1.0 Public Domain Dedication, safe for
 * monetized YouTube, Instagram & Facebook videos with zero third-party samples).
 */
const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), "public/music");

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

function finalizeLoop(raw, cutoffHz, peakTarget = 0.45) {
  const filtered = lowPass(raw, cutoffHz, SAMPLE_RATE);
  const n = filtered.length;

  // Seamless crossfade at loop seam so looping is completely click-free
  const seamSamples = Math.floor(SAMPLE_RATE * 0.1);
  for (let i = 0; i < seamSamples; i++) {
    const w = i / seamSamples;
    const tailIdx = n - seamSamples + i;
    const blended = filtered[i] * w + filtered[tailIdx] * (1 - w);
    filtered[i] = blended;
    filtered[tailIdx] = blended;
  }

  let peak = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(filtered[i]);
    if (a > peak) peak = a;
  }
  const gain = peak > 0 ? peakTarget / peak : 1;
  for (let i = 0; i < n; i++) {
    filtered[i] *= gain;
  }
  return filtered;
}

/**
 * Deterministic PRNG for soft subtle vinyl/brush textures (zero Math.random drift).
 */
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

// Track 1: Calm Studio Quiz (105 BPM, Cmaj7 - Am7 - Fmaj7 - G6, marimba + warm pad)
function buildCalmStudioQuiz() {
  const bpm = 105;
  const beatSec = 60 / bpm;
  const durationSec = 32 * beatSec;
  const n = Math.round(SAMPLE_RATE * durationSec);
  const raw = new Float64Array(n);

  const chords = [
    [130.81, 196.0, 246.94, 329.63],
    [110.0, 164.81, 196.0, 261.63],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 329.63],
  ];
  const melody = [
    329.63, 392.0, 493.88, 392.0,
    261.63, 329.63, 392.0, 329.63,
    261.63, 329.63, 440.0, 329.63,
    293.66, 392.0, 493.88, 392.0,
  ];

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatPos = t / beatSec;
    const chord = chords[Math.floor(beatPos / 4) % chords.length];
    const localChordT = (beatPos % 4) * beatSec;
    const chordDur = 4 * beatSec;
    const padEnv = Math.min(1, localChordT / 0.35) * Math.min(1, (chordDur - localChordT) / 0.35);

    let pad = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c];
      pad += 0.16 * (Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(2 * Math.PI * (f * 2.002) * t));
    }
    pad *= 0.25 * padEnv;

    const beatInBar = beatPos % 4;
    let bass = 0;
    if (beatInBar < 0.7 || (beatInBar >= 2 && beatInBar < 2.7)) {
      const bt = (beatInBar % 2) * beatSec;
      bass = 0.22 * Math.min(1, bt / 0.02) * Math.exp(-bt * 4.5) * Math.sin(2 * Math.PI * chord[0] * 0.5 * t);
    }

    const stepIdx = Math.floor(beatPos) % melody.length;
    const stepT = (beatPos % 1) * beatSec;
    const melFreq = melody[stepIdx];
    const pluckEnv = Math.min(1, stepT / 0.008) * Math.exp(-stepT * 5.8);
    const pluck = 0.16 * pluckEnv * (Math.sin(2 * Math.PI * melFreq * stepT) + 0.18 * Math.sin(2 * Math.PI * melFreq * 2 * stepT));

    raw[i] = pad + bass + pluck;
  }

  return {file: "quiz-bg.wav", durationSec, samples: finalizeLoop(raw, 1400, 0.45)};
}

// Track 2: Focus Lo-Fi Breeze (84 BPM, Dmaj7 - Bm7 - Gmaj7 - A7sus4, warm Rhodes keys + soft brush)
function buildStudyLofi() {
  const bpm = 84;
  const beatSec = 60 / bpm;
  const durationSec = 16 * beatSec; // ~11.43s seamless loop (4 full bars)
  const n = Math.round(SAMPLE_RATE * durationSec);
  const raw = new Float64Array(n);
  const rng = makeRng(4242);

  const chords = [
    [146.83, 185.0, 220.0, 277.18], // Dmaj7
    [123.47, 146.83, 185.0, 220.0], // Bm7
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [110.0, 146.83, 196.0, 220.0], // A7sus4
  ];

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatPos = t / beatSec;
    const chordIdx = Math.floor(beatPos / 4) % chords.length;
    const chord = chords[chordIdx];
    const barT = (beatPos % 4) * beatSec;
    const barDur = 4 * beatSec;

    // Gentle Rhodes electric piano chord hit with soft tremolo
    const trem = 0.9 + 0.1 * Math.sin(2 * Math.PI * 3.4 * t);
    const keyEnv = Math.min(1, barT / 0.04) * Math.exp(-barT * 0.72) * Math.min(1, (barDur - barT) / 0.18);
    let keys = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c];
      keys += (0.22 - c * 0.02) * (Math.sin(2 * Math.PI * f * t) + 0.12 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-barT * 2.5));
    }
    keys *= 0.48 * keyEnv * trem;

    // Warm mellow sub-bass on beat 0 and beat 2.5
    const b = beatPos % 4;
    const bassT = b < 2.5 ? b * beatSec : (b - 2.5) * beatSec;
    const bassEnv = Math.min(1, bassT / 0.03) * Math.exp(-bassT * 2.8);
    const bass = 0.25 * bassEnv * Math.sin(2 * Math.PI * chord[0] * 0.5 * t);

    // Subtle soft snare/shaker brush on beats 1 and 3
    let brush = 0;
    if ((b >= 1 && b < 1.18) || (b >= 3 && b < 3.18)) {
      const bt = (b % 1) * beatSec;
      brush = (rng() * 2 - 1) * 0.055 * Math.exp(-bt * 24);
    }

    // Soft vinyl warmth crackle (ultra quiet)
    const dust = rng() > 0.9992 ? (rng() * 2 - 1) * 0.028 : 0;

    raw[i] = keys + bass + brush + dust;
  }

  return {file: "study-lofi.wav", durationSec, samples: finalizeLoop(raw, 1180, 0.45)};
}

// Track 3: Bright GK Discovery (116 BPM, F - C - Dm - Bb, playful kalimba arpeggio + airy pad)
function buildBrightDiscovery() {
  const bpm = 116;
  const beatSec = 60 / bpm;
  const durationSec = 32 * beatSec; // ~16.55s loop
  const n = Math.round(SAMPLE_RATE * durationSec);
  const raw = new Float64Array(n);

  const chords = [
    [174.61, 220.0, 261.63], // F
    [130.81, 196.0, 261.63], // C
    [146.83, 220.0, 293.66], // Dm
    [116.54, 174.61, 233.08], // Bb
  ];
  const arp = [
    349.23, 440.0, 523.25, 440.0, 349.23, 523.25, 440.0, 349.23,
    392.0, 523.25, 659.25, 523.25, 392.0, 659.25, 523.25, 392.0,
    440.0, 587.33, 659.25, 587.33, 440.0, 523.25, 440.0, 349.23,
    349.23, 466.16, 587.33, 466.16, 349.23, 523.25, 440.0, 349.23,
  ];

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatPos = t / beatSec;
    const chord = chords[Math.floor(beatPos / 4) % chords.length];
    const localT = (beatPos % 4) * beatSec;
    const padEnv = Math.min(1, localT / 0.28) * Math.min(1, (4 * beatSec - localT) / 0.28);

    let pad = 0;
    for (const f of chord) {
      pad += 0.14 * Math.sin(2 * Math.PI * f * t);
    }
    pad *= 0.34 * padEnv;

    // Gentle kalimba half-beat note
    const stepPos = beatPos * 2;
    const stepIdx = Math.floor(stepPos) % arp.length;
    const stepT = (stepPos % 1) * (beatSec / 2);
    const freq = arp[stepIdx];
    const kalEnv = Math.min(1, stepT / 0.006) * Math.exp(-stepT * 8.5);
    const kalimba = 0.18 * kalEnv * (Math.sin(2 * Math.PI * freq * stepT) + 0.16 * Math.sin(2 * Math.PI * freq * 2.0 * stepT));

    // Bouncy soft bass
    const b = beatPos % 2;
    const bt = b * beatSec;
    const bass = 0.2 * Math.min(1, bt / 0.015) * Math.exp(-bt * 5.2) * Math.sin(2 * Math.PI * chord[0] * 0.5 * t);

    raw[i] = pad + kalimba + bass;
  }

  return {file: "bright-discovery.wav", durationSec, samples: finalizeLoop(raw, 1550, 0.45)};
}

// Track 4: Soft Focus Tension (96 BPM, Em - C - G - D, gentle quiz pulse & warm low strings)
function buildEpicCountdown() {
  const bpm = 96;
  const beatSec = 60 / bpm;
  const durationSec = 32 * beatSec; // 20.0s loop
  const n = Math.round(SAMPLE_RATE * durationSec);
  const raw = new Float64Array(n);

  const chords = [
    [164.81, 196.0, 246.94], // Em
    [130.81, 164.81, 196.0], // C
    [196.0, 246.94, 293.66], // G
    [146.83, 185.0, 220.0], // D
  ];

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatPos = t / beatSec;
    const chord = chords[Math.floor(beatPos / 4) % chords.length];
    const barT = (beatPos % 4) * beatSec;
    const padEnv = Math.min(1, barT / 0.32) * Math.min(1, (4 * beatSec - barT) / 0.32);

    // Rich detuned string pad
    let strings = 0;
    for (const f of chord) {
      strings +=
        0.13 *
        (Math.sin(2 * Math.PI * f * t) +
          0.5 * Math.sin(2 * Math.PI * (f * 1.003) * t) +
          0.3 * Math.sin(2 * Math.PI * (f * 0.5) * t));
    }
    strings *= 0.34 * padEnv;

    // Gentle muted bass eighth-note heartbeat (iconic subtle quiz tension)
    const eighth = beatPos * 2;
    const et = (eighth % 1) * (beatSec / 2);
    const pulseAmp = Math.floor(eighth) % 2 === 0 ? 0.24 : 0.13;
    const bass =
      pulseAmp *
      Math.min(1, et / 0.012) *
      Math.exp(-et * 7.8) *
      Math.sin(2 * Math.PI * (chord[0] * 0.5) * t);

    // Subtle high shimmer ostinato on beats 0, 1, 2, 3
    const bt = (beatPos % 1) * beatSec;
    const highFreq = chord[Math.floor(beatPos) % chord.length] * 2;
    const ost = 0.095 * Math.min(1, bt / 0.008) * Math.exp(-bt * 6.5) * Math.sin(2 * Math.PI * highFreq * bt);

    raw[i] = strings + bass + ost;
  }

  return {file: "epic-countdown.wav", durationSec, samples: finalizeLoop(raw, 1320, 0.45)};
}

mkdirSync(OUT_DIR, {recursive: true});

const tracks = [
  buildCalmStudioQuiz(),
  buildStudyLofi(),
  buildBrightDiscovery(),
  buildEpicCountdown(),
];

for (const track of tracks) {
  const outFile = path.join(OUT_DIR, track.file);
  writeMonoWav(outFile, track.samples);
  console.log(
    `Generated CC0 track: ${outFile} (${track.durationSec.toFixed(2)}s, ${track.samples.length} samples)`,
  );
}
