import {writeFile} from "node:fs/promises";
import {MsEdgeTTS, OUTPUT_FORMAT} from "msedge-tts";
import type {PartProsody, WordTiming} from "../remotion/types";

export const DEFAULT_HINDI_VOICE = "hi-IN-SwaraNeural";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function formatSignedPercent(value: number): string {
  const rounded = Math.round(value);
  return rounded >= 0 ? `+${rounded}%` : `${rounded}%`;
}

function formatSignedHz(value: number): string {
  const rounded = Math.round(value);
  return rounded >= 0 ? `+${rounded}Hz` : `${rounded}Hz`;
}

type RawEdgeMetadataItem = {
  Type?: string;
  Data?: {
    Offset?: number;
    Duration?: number;
    text?: {
      Text?: string;
    };
  };
};

function parseWordBoundaries(metaPayloads: string[]): WordTiming[] {
  const words: WordTiming[] = [];

  for (const payload of metaPayloads) {
    let parsed: {Metadata?: RawEdgeMetadataItem[]} | null = null;
    try {
      parsed = JSON.parse(payload) as {Metadata?: RawEdgeMetadataItem[]};
    } catch {
      continue;
    }

    const items = parsed?.Metadata ?? [];
    for (const item of items) {
      if (item.Type !== "WordBoundary" || !item.Data) continue;
      const text = (item.Data.text?.Text ?? "").trim();
      if (!text) continue;
      const offsetTicks = Number(item.Data.Offset ?? 0);
      const durationTicks = Number(item.Data.Duration ?? 0);
      if (!Number.isFinite(offsetTicks) || !Number.isFinite(durationTicks)) continue;
      const startSec = offsetTicks / 10_000_000;
      const endSec = startSec + Math.max(0.04, durationTicks / 10_000_000);
      words.push({text, startSec, endSec});
    }
  }

  return words;
}

/**
 * Align display tokens (preserving punctuation like ?, !, ।, ,) to Edge TTS WordBoundary timestamps.
 * Falls back smoothly to proportional timing when TTS merges or omits any token.
 */
export function alignDisplayWords({
  displayText,
  rawWords,
  durationSec,
  trimmedLeadSec = 0,
}: {
  displayText: string;
  rawWords: WordTiming[];
  durationSec: number;
  trimmedLeadSec?: number;
}): WordTiming[] {
  const tokens = displayText
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) return [];
  const safeDur = Math.max(0.2, durationSec);

  // Shift raw boundaries by trimmed leading silence
  const shifted = rawWords
    .map((w) => {
      const start = Math.max(0, w.startSec - trimmedLeadSec);
      const end = Math.max(start + 0.04, Math.min(safeDur, w.endSec - trimmedLeadSec));
      return {text: w.text, startSec: start, endSec: end};
    })
    .filter((w) => w.startSec < safeDur);

  // Fallback proportional timings if Edge TTS returned no usable boundaries
  if (shifted.length === 0) {
    const totalChars = Math.max(
      1,
      tokens.reduce((acc, t) => acc + t.length, 0),
    );
    let cursor = 0;
    return tokens.map((tok) => {
      const share = (tok.length / totalChars) * safeDur;
      const startSec = cursor;
      const endSec = Math.min(safeDur, cursor + Math.max(0.06, share));
      cursor = endSec;
      return {text: tok, startSec, endSec};
    });
  }

  // Exact match: 1-to-1 alignment
  if (shifted.length === tokens.length) {
    return tokens.map((tok, i) => ({
      text: tok,
      startSec: shifted[i].startSec,
      endSec: shifted[i].endSec,
    }));
  }

  // Partial/merged match: map sequentially across shifted timeline span
  const result: WordTiming[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const ratioStart = (i / tokens.length) * (shifted.length - 1);
    const idx = Math.min(shifted.length - 1, Math.floor(ratioStart));
    const nextIdx = Math.min(shifted.length - 1, idx + 1);
    const frac = ratioStart - idx;

    const baseStart =
      shifted[idx].startSec +
      (shifted[nextIdx].startSec - shifted[idx].startSec) * frac;
    const estEnd =
      i < tokens.length - 1
        ? shifted[Math.min(shifted.length - 1, Math.round(((i + 1) / tokens.length) * (shifted.length - 1)))].startSec
        : safeDur;

    result.push({
      text: tokens[i],
      startSec: Math.max(0, Math.min(safeDur - 0.04, baseStart)),
      endSec: Math.max(baseStart + 0.04, Math.min(safeDur, estEnd)),
    });
  }

  // Ensure monotonic startSec
  for (let i = 1; i < result.length; i++) {
    if (result[i].startSec < result[i - 1].startSec + 0.03) {
      result[i].startSec = Math.min(safeDur - 0.02, result[i - 1].startSec + 0.03);
    }
    if (result[i].endSec <= result[i].startSec) {
      result[i].endSec = Math.min(safeDur, result[i].startSec + 0.06);
    }
  }

  return result;
}

async function synthesizeOnce({
  text,
  voice,
  prosody,
  outputPath,
}: {
  text: string;
  voice: string;
  prosody: PartProsody;
  outputPath: string;
}): Promise<{rawWords: WordTiming[]}> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 12000,
    synthesisTimeoutMs: 25000,
  });

  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
      voiceLocale: "hi-IN",
      wordBoundaryEnabled: true,
      sentenceBoundaryEnabled: false,
    });

    const {audioStream, metadataStream} = tts.toStream(escapeXml(text), {
      rate: formatSignedPercent(prosody.rate),
      pitch: formatSignedHz(prosody.pitch),
      volume: formatSignedPercent(prosody.volume),
    });

    const chunks: Uint8Array[] = [];
    const metaPayloads: string[] = [];
    let totalBytes = 0;

    if (metadataStream) {
      metadataStream.on("data", (chunk: Buffer | Uint8Array | string) => {
        metaPayloads.push(typeof chunk === "string" ? chunk : chunk.toString("utf8"));
      });
    }

    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer | Uint8Array) => {
        const copy = new Uint8Array(chunk.byteLength);
        copy.set(chunk);
        chunks.push(copy);
        totalBytes += copy.byteLength;
      });
      audioStream.on("end", () => resolve());
      audioStream.on("error", (err) => reject(err));
    });

    // Give metadata stream a brief moment to deliver trailing events
    if (metadataStream) {
      await new Promise<void>((r) => setTimeout(r, 80));
    }

    if (chunks.length === 0 || totalBytes < 256) {
      throw new Error(`TTS returned empty/small audio (${totalBytes} bytes).`);
    }

    const total = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      total.set(chunk, offset);
      offset += chunk.byteLength;
    }

    await writeFile(outputPath, total);
    return {rawWords: parseWordBoundaries(metaPayloads)};
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

export async function synthesizeSpeechToFile({
  text,
  voice = DEFAULT_HINDI_VOICE,
  prosody = {rate: 22, pitch: 4, volume: 0},
  outputPath,
  retries = 3,
}: {
  text: string;
  voice?: string;
  prosody?: PartProsody;
  outputPath: string;
  retries?: number;
}): Promise<{rawWords: WordTiming[]}> {
  const cleaned = text.trim();
  if (!cleaned) {
    throw new Error("Cannot synthesize empty text.");
  }

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await synthesizeOnce({
        text: cleaned,
        voice,
        prosody,
        outputPath,
      });
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 450 * attempt));
      }
    }
  }

  const detail =
    lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`आवाज़ बनाने में दिक्कत आई (internet check करें): ${detail}`);
}
