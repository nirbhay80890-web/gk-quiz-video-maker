import type {OptionLetter, QuizQuestionInput} from "../remotion/types";

const LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

/**
 * Returns a new list of questions with options shuffled (Fisher-Yates)
 * and the correct answer letter updated to match the new position.
 */
export function shuffleQuestionOptions(
  questions: QuizQuestionInput[],
): QuizQuestionInput[] {
  return questions.map((q) => {
    const correctIdx = LETTERS.indexOf(q.answer);
    const items = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === correctIdx,
    }));

    for (let i = items.length - 1; i > 0; i--) {
      const randBuf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(randBuf);
      const j = randBuf[0] % (i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }

    const newAnswerIdx = items.findIndex((item) => item.isCorrect);
    return {
      ...q,
      options: [
        items[0].text,
        items[1].text,
        items[2].text,
        items[3].text,
      ] as [string, string, string, string],
      answer: LETTERS[newAnswerIdx >= 0 ? newAnswerIdx : 0],
    };
  });
}
