import {writeFile} from "node:fs/promises";
import {MsEdgeTTS, OUTPUT_FORMAT} from "msedge-tts";

export const DEFAULT_HINDI_VOICE = "hi-IN-SwaraNeural";
export const DEFAULT_SPEECH_RATE = "+15%";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function normalizeRate(rate?: string): string {
  const trimmed = (rate ?? DEFAULT_SPEECH_RATE).trim();
  if (/^[+-]\d+%$/.test(trimmed)) {
    return trimmed;
  }
  return DEFAULT_SPEECH_RATE;
}

async function synthesizeOnce({
  text,
  voice,
  rate,
  outputPath,
}: {
  text: string;
  voice: string;
  rate: string;
  outputPath: string;
}): Promise<void> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 12000,
    synthesisTimeoutMs: 25000,
  });

  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
      voiceLocale: "hi-IN",
    });

    const {audioStream} = tts.toStream(escapeXml(text), {
      rate,
    });

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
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

    if (chunks.length === 0) {
      throw new Error("TTS returned empty audio.");
    }

    if (totalBytes < 256) {
      throw new Error(`TTS returned unexpectedly small audio (${totalBytes} bytes).`);
    }

    const total = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      total.set(chunk, offset);
      offset += chunk.byteLength;
    }

    await writeFile(outputPath, total);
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
  rate = DEFAULT_SPEECH_RATE,
  outputPath,
  retries = 3,
}: {
  text: string;
  voice?: string;
  rate?: string;
  outputPath: string;
  retries?: number;
}): Promise<void> {
  const cleaned = text.trim();
  if (!cleaned) {
    throw new Error("Cannot synthesize empty text.");
  }

  const normalizedRate = normalizeRate(rate);
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await synthesizeOnce({
        text: cleaned,
        voice,
        rate: normalizedRate,
        outputPath,
      });
      return;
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
