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
  const ascii = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return ascii || "gk-quiz";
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

export function buildBatchVideoTitle(
  baseTitle: string,
  batch: QuestionBatch,
  appendPartNumber: boolean,
): string {
  const clean = baseTitle.trim();
  if (!appendPartNumber || batch.totalParts <= 1) return clean;
  if (!clean) return `Part ${batch.partNumber}/${batch.totalParts}`;
  return `${clean} (Part ${batch.partNumber}/${batch.totalParts})`;
}

export function joinWindowsOrPosixPath(folder: string, fileName: string): string {
  const sep = folder.includes("\\") ? "\\" : "/";
  const trimmed = folder.replace(/[\\/]+$/, "");
  return `${trimmed}${sep}${fileName}`;
}
