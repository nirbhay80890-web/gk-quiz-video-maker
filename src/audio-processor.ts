import {execFile, spawn} from "node:child_process";
import {existsSync} from "node:fs";
import {readFile, rename, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {promisify} from "node:util";
import {getCompositorPackage} from "./compositor-package";

const execFileAsync = promisify(execFile);

const TARGET_SAMPLE_RATE = 24000;

export function resolveFfmpegPath({
  isPackaged,
  projectRoot,
}: {
  isPackaged: boolean;
  projectRoot: string;
}): string {
  const exeName = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
  const compositorPackage = getCompositorPackage({
    arch: process.arch,
    platform: process.platform,
  });

  if (isPackaged) {
    const packagedPath = path.join(
      path.dirname(projectRoot),
      "app.asar.unpacked",
      "node_modules",
      compositorPackage,
      exeName,
    );
    if (existsSync(packagedPath)) {
      return packagedPath;
    }
    throw new Error(`Bundled ffmpeg not found at ${packagedPath}`);
  }

  const devPkgJson = require.resolve(`${compositorPackage}/package.json`, {
    paths: [projectRoot, process.cwd()],
  });
  const devPath = path.join(path.dirname(devPkgJson), exeName);
  if (existsSync(devPath)) {
    return devPath;
  }
  throw new Error(`Dev ffmpeg not found at ${devPath}`);
}

type ParsedWav = {
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
  samples: Int16Array;
};

function parsePcm16Wav(buf: Buffer): ParsedWav {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("Invalid WAV header.");
  }

  let offset = 12;
  let sampleRate = TARGET_SAMPLE_RATE;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const chunkBody = offset + 8;

    if (chunkId === "fmt ") {
      numChannels = buf.readUInt16LE(chunkBody + 2);
      sampleRate = buf.readUInt32LE(chunkBody + 4);
      bitsPerSample = buf.readUInt16LE(chunkBody + 14);
    } else if (chunkId === "data") {
      dataStart = chunkBody;
      dataSize = Math.min(chunkSize, buf.length - chunkBody);
      break;
    }

    offset = chunkBody + chunkSize + (chunkSize % 2);
  }

  if (dataStart === -1 || bitsPerSample !== 16 || numChannels !== 1) {
    throw new Error(
      `Unsupported WAV format (channels=${numChannels}, bits=${bitsPerSample}).`,
    );
  }

  const sampleCount = Math.floor(dataSize / 2);
  const samples = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = buf.readInt16LE(dataStart + i * 2);
  }

  return {sampleRate, numChannels, bitsPerSample, samples};
}

function encodeMonoPcm16Wav(samples: Int16Array, sampleRate: number): Uint8Array {
  const dataSize = samples.length * 2;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);
  const bytes = new Uint8Array(ab);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      bytes[offset + i] = text.charCodeAt(i);
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, "WAVE");

  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);

  writeAscii(36, "data");
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < samples.length; i++) {
    view.setInt16(44 + i * 2, samples[i], true);
  }

  return bytes;
}

/**
 * Trim leading and trailing silence purely in TypeScript using windowed RMS,
 * keeping small natural breath padding and short linear fades so speech never clicks.
 */
function trimSilence(
  samples: Int16Array,
  sampleRate: number,
  thresholdDb = -40,
  headPadMs = 22,
  tailPadMs = 40,
): Int16Array {
  if (samples.length === 0) return samples;

  const thresholdAmp = Math.pow(10, thresholdDb / 20) * 32767;
  const windowSize = Math.max(1, Math.floor(sampleRate * 0.01)); // 10ms window

  const isWindowActive = (startIdx: number): boolean => {
    const endIdx = Math.min(samples.length, startIdx + windowSize);
    let sumSq = 0;
    let peak = 0;
    const count = endIdx - startIdx;
    for (let i = startIdx; i < endIdx; i++) {
      const v = Math.abs(samples[i]);
      if (v > peak) peak = v;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, count));
    return rms >= thresholdAmp || peak >= thresholdAmp * 2.2;
  };

  let firstActive = 0;
  let foundStart = false;
  for (let i = 0; i < samples.length; i += windowSize) {
    if (isWindowActive(i)) {
      firstActive = i;
      foundStart = true;
      break;
    }
  }

  if (!foundStart) {
    return samples.slice(0, Math.min(samples.length, Math.floor(sampleRate * 0.15)));
  }

  let lastActive = samples.length;
  for (let i = samples.length - windowSize; i >= 0; i -= windowSize) {
    if (isWindowActive(Math.max(0, i))) {
      lastActive = Math.min(samples.length, i + windowSize);
      break;
    }
  }

  const headPad = Math.floor((headPadMs / 1000) * sampleRate);
  const tailPad = Math.floor((tailPadMs / 1000) * sampleRate);

  const start = Math.max(0, firstActive - headPad);
  const end = Math.min(samples.length, lastActive + tailPad);
  const sliced = Int16Array.from(samples.slice(start, end));

  const fadeSamples = Math.min(
    Math.floor(sliced.length / 4),
    Math.floor(sampleRate * 0.01),
  );
  for (let i = 0; i < fadeSamples; i++) {
    const gain = i / Math.max(1, fadeSamples);
    sliced[i] = Math.round(sliced[i] * gain);
    sliced[sliced.length - 1 - i] = Math.round(sliced[sliced.length - 1 - i] * gain);
  }

  return sliced;
}

export async function getWavDurationSec(wavPath: string): Promise<number> {
  const buf = await readFile(wavPath);
  const parsed = parsePcm16Wav(buf);
  return parsed.samples.length / parsed.sampleRate;
}

export async function processSpeechClip({
  ffmpegPath,
  inputMp3Path,
  rawWavPath,
  trimmedWavPath,
  outputWavPath,
}: {
  ffmpegPath: string;
  inputMp3Path: string;
  rawWavPath: string;
  trimmedWavPath: string;
  outputWavPath: string;
}): Promise<{durationSec: number}> {
  await execFileAsync(ffmpegPath, [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    inputMp3Path,
    "-ac",
    "1",
    "-ar",
    String(TARGET_SAMPLE_RATE),
    "-c:a",
    "pcm_s16le",
    rawWavPath,
  ]);

  const rawBuf = await readFile(rawWavPath);
  const parsed = parsePcm16Wav(rawBuf);
  const trimmedSamples = trimSilence(parsed.samples, parsed.sampleRate);
  await writeFile(trimmedWavPath, encodeMonoPcm16Wav(trimmedSamples, parsed.sampleRate));

  // Pre-normalize each individual speech clip slightly above -14 so lines stay crisp & balanced
  await execFileAsync(ffmpegPath, [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    trimmedWavPath,
    "-af",
    "loudnorm=I=-13.8:TP=-1.2:LRA=10",
    "-ac",
    "1",
    "-ar",
    String(TARGET_SAMPLE_RATE),
    "-c:a",
    "pcm_s16le",
    outputWavPath,
  ]);

  const durationSec = await getWavDurationSec(outputWavPath);
  return {durationSec};
}

export async function createSilentWav(
  outputPath: string,
  durationSec: number,
  sampleRate = TARGET_SAMPLE_RATE,
): Promise<{durationSec: number}> {
  const numSamples = Math.max(1, Math.round(durationSec * sampleRate));
  const samples = new Int16Array(numSamples);
  await writeFile(outputPath, encodeMonoPcm16Wav(samples, sampleRate));
  return {durationSec: numSamples / sampleRate};
}

type LoudnormStats = {
  input_i: string;
  input_tp: string;
  input_lra: string;
  input_thresh: string;
  target_offset: string;
};

function runFfmpegCaptureStderr(ffmpegPath: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, args, {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let stderr = "";
    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code === 0) {
        resolve(stderr);
      } else {
        reject(new Error(`ffmpeg exited with code ${code}: ${stderr.slice(-500)}`));
      }
    });
  });
}

function parseLoudnormJson(stderr: string): LoudnormStats | null {
  const matches = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) return null;
  try {
    return JSON.parse(matches[matches.length - 1]) as LoudnormStats;
  } catch {
    return null;
  }
}

export async function measureLoudnessLufs(
  ffmpegPath: string,
  mediaPath: string,
): Promise<number | null> {
  const stderr = await runFfmpegCaptureStderr(ffmpegPath, [
    "-hide_banner",
    "-i",
    mediaPath,
    "-vn",
    "-af",
    "loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json",
    "-f",
    "null",
    "-",
  ]);
  const stats = parseLoudnormJson(stderr);
  if (!stats) return null;
  const val = Number(stats.input_i);
  return Number.isFinite(val) ? val : null;
}

/**
 * Two-pass loudness normalization on the final rendered MP4 audio track
 * using `-c:v copy` (no video re-encoding!) so overall video hits ~ -14.0 LUFS.
 */
export async function normalizeVideoLoudnessToTarget({
  ffmpegPath,
  videoPath,
  targetI = -14.0,
  targetTp = -1.2,
  targetLra = 11,
}: {
  ffmpegPath: string;
  videoPath: string;
  targetI?: number;
  targetTp?: number;
  targetLra?: number;
}): Promise<{beforeLufs: number | null; afterLufs: number | null}> {
  const pass1Stderr = await runFfmpegCaptureStderr(ffmpegPath, [
    "-hide_banner",
    "-i",
    videoPath,
    "-vn",
    "-af",
    `loudnorm=I=${targetI}:TP=${targetTp}:LRA=${targetLra}:print_format=json`,
    "-f",
    "null",
    "-",
  ]);

  const stats = parseLoudnormJson(pass1Stderr);
  const beforeLufs = stats ? Number(stats.input_i) : null;

  // Skip normalization only if the track is completely silent (e.g. -inf)
  if (!stats || !Number.isFinite(beforeLufs) || (beforeLufs ?? -99) < -65) {
    return {beforeLufs: null, afterLufs: beforeLufs};
  }

  const parsedPath = path.parse(videoPath);
  const tempOut = path.join(parsedPath.dir, `${parsedPath.name}.norm-${Date.now()}.mp4`);

  const filter =
    `loudnorm=I=${targetI}:TP=${targetTp}:LRA=${targetLra}` +
    `:measured_I=${stats.input_i}` +
    `:measured_TP=${stats.input_tp}` +
    `:measured_LRA=${stats.input_lra}` +
    `:measured_thresh=${stats.input_thresh}` +
    `:offset=${stats.target_offset}` +
    `:linear=true`;

  try {
    await execFileAsync(ffmpegPath, [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      videoPath,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0",
      "-c:v",
      "copy",
      "-af",
      filter,
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-movflags",
      "+faststart",
      tempOut,
    ]);

    await rename(tempOut, videoPath);
    const afterLufs = await measureLoudnessLufs(ffmpegPath, videoPath);
    return {beforeLufs, afterLufs};
  } catch (err) {
    await rm(tempOut, {force: true}).catch(() => undefined);
    throw err;
  }
}
