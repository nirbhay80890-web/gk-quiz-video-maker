import type {QuizQuestionInput} from "../remotion/types";

const HISTORY_STORAGE_KEY = "gkquiz.questionHistory.v1";
const MAX_HISTORY_ITEMS = 5000;

export function normalizeQuestionText(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

export function loadQuestionHistory(): string[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function recordQuestionsInHistory(
  questions: QuizQuestionInput[],
  existing?: string[],
): string[] {
  const base = existing ?? loadQuestionHistory();
  const seen = new Set(base);
  const next = [...base];

  for (const q of questions) {
    const norm = normalizeQuestionText(q.question);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    next.push(norm);
  }

  const trimmed =
    next.length > MAX_HISTORY_ITEMS
      ? next.slice(next.length - MAX_HISTORY_ITEMS)
      : next;

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }

  return trimmed;
}

export function findDuplicateQuestions(
  questions: QuizQuestionInput[],
  history: string[],
): string[] {
  if (history.length === 0 || questions.length === 0) return [];
  const historySet = new Set(history);
  const dupSeen = new Set<string>();
  const duplicates: string[] = [];

  for (const q of questions) {
    const norm = normalizeQuestionText(q.question);
    if (!norm || !historySet.has(norm) || dupSeen.has(norm)) continue;
    dupSeen.add(norm);
    duplicates.push(q.question.trim());
  }

  return duplicates;
}

export function clearQuestionHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
