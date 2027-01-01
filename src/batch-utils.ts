import type {QuizQuestionInput} from "../remotion/types";

export type QuestionBatch = {
  partNumber: number; // 1-based
  totalParts: number;
  startQuestionIndex: number; // 1-based
  endQuestionIndex: number; // 1-based inclusive
  questions: QuizQuestionInput[];
};

export function splitQuestionsIntoBatches(
  questions: QuizQuestionInput[],
  questionsPerVideo: number,
): QuestionBatch[] {
  if (questions.length === 0) return [];
  const safePerVideo =
    !Number.isFinite(questionsPerVideo) || questionsPerVideo <= 0
      ? questions.length
      : Math.max(1, Math.floor(questionsPerVideo));

  const chunks: QuizQuestionInput[][] = [];
  for (let i = 0; i < questions.length; i += safePerVideo) {
    chunks.push(questions.slice(i, i + safePerVideo));
  }

  let runningIndex = 1;
  return chunks.map((chunk, idx) => {
    const startQuestionIndex = runningIndex;
    const endQuestionIndex = runningIndex + chunk.length - 1;
    runningIndex = endQuestionIndex + 1;
    return {
      partNumber: idx + 1,
      totalParts: chunks.length,
      startQuestionIndex,
      endQuestionIndex,
      questions: chunk,
    };
  });
}

function toSafeSlug(input: string): string {
  const safe = input
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return safe || "gk-quiz";
}

export function buildBatchOutputFileName(
  titleText: string,
  batch: QuestionBatch,
): string {
  const slug = toSafeSlug(titleText);
  const padWidth = Math.max(2, String(batch.totalParts).length);
  const partStr = String(batch.partNumber).padStart(padWidth, "0");
  return `${slug}-part-${partStr}-q${batch.startQuestionIndex}-${batch.endQuestionIndex}.mp4`;
}

const BATCH_PLACEHOLDER_RE = /\{(part|total|from|to)\}/i;

export function applyBatchPlaceholders(text: string, batch: QuestionBatch): string {
  return text
    .replace(/\{part\}/gi, String(batch.partNumber))
    .replace(/\{total\}/gi, String(batch.totalParts))
    .replace(/\{from\}/gi, String(batch.startQuestionIndex))
    .replace(/\{to\}/gi, String(batch.endQuestionIndex));
}

export function resolveBatchText(
  commonText: string,
  perVideoLines: string,
  batch: QuestionBatch,
): {text: string; isCustom: boolean} {
  const lines = perVideoLines.split(/\r?\n/);
  const customLine = (lines[batch.partNumber - 1] ?? "").trim();
  if (customLine) {
    return {
      text: applyBatchPlaceholders(customLine, batch),
      isCustom: true,
    };
  }
  return {
    text: applyBatchPlaceholders(commonText.trim(), batch),
    isCustom: false,
  };
}

export function buildBatchVideoTitle(
  baseTitle: string,
  batch: QuestionBatch,
  appendPartNumber: boolean,
): string {
  const clean = baseTitle.trim();
  const hasPlaceholder = BATCH_PLACEHOLDER_RE.test(clean);
  const resolved = applyBatchPlaceholders(clean, batch);
  if (!appendPartNumber || batch.totalParts <= 1 || hasPlaceholder) return resolved;
  if (!resolved) return `Part ${batch.partNumber}/${batch.totalParts}`;
  return `${resolved} (Part ${batch.partNumber}/${batch.totalParts})`;
}

export function joinWindowsOrPosixPath(folder: string, fileName: string): string {
  const sep = folder.includes("\\") ? "\\" : "/";
  const trimmed = folder.replace(/[\\/]+$/, "");
  return `${trimmed}${sep}${fileName}`;
}
