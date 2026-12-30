/**
 * Shared 9:16 (1080x1920) layout constants and overflow estimation
 * used by both Remotion QuizVideo rendering and the desktop form warnings.
 */
export const VERTICAL_LAYOUT = {
  width: 1080,
  height: 1920,
  paddingTop: 48,
  paddingLeft: 48,
  paddingRight: 104, // keep right side clear for Shorts/Reels action icons
  paddingBottom: 392, // >= 20% (384px) bottom safe zone kept completely empty
  headerHeight: 82,
  footerHeight: 112,
  sectionGap: 18,
  optionGap: 14,
  questionCardPaddingX: 34,
  questionCardPaddingY: 28,
  optionPaddingX: 22,
  optionPaddingY: 14,
  optionBadgeSize: 60,
  optionBadgeGap: 18,
  minQuestionFontSize: 40,
  optionFontSize: 44,
} as const;

export const SAFE_CONTENT_WIDTH =
  VERTICAL_LAYOUT.width - VERTICAL_LAYOUT.paddingLeft - VERTICAL_LAYOUT.paddingRight; // 928

export const SAFE_CONTENT_HEIGHT =
  VERTICAL_LAYOUT.height - VERTICAL_LAYOUT.paddingTop - VERTICAL_LAYOUT.paddingBottom; // 1480

/**
 * Compute question font size for 1080x1920, strictly >= 40px.
 */
export function getQuestionFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 38) return 68;
  if (len <= 68) return 58;
  if (len <= 110) return 52;
  if (len <= 165) return 46;
  if (len <= 230) return 42;
  return VERTICAL_LAYOUT.minQuestionFontSize; // 40px hard floor
}

export function getQuestionLineHeight(fontSize: number): number {
  if (fontSize >= 50) return 1.32;
  if (fontSize >= 44) return 1.33;
  return 1.34;
}

/**
 * Estimate visual advance width in `em` for Devanagari + Latin text
 * (combining matras and halant contribute minimal extra horizontal width).
 */
function estimateCharWidthEm(ch: string): number {
  const code = ch.charCodeAt(0);
  if (ch === " ") return 0.28;
  if (ch === "।" || ch === "," || ch === "." || ch === ";" || ch === ":") return 0.26;
  if (ch === "(" || ch === ")" || ch === "-") return 0.34;
  // Zero-width / combining Devanagari signs (chandrabindu, anusvara, matras, virama, nukta)
  if (
    (code >= 0x0900 && code <= 0x0902) ||
    code === 0x093c ||
    (code >= 0x0941 && code <= 0x0948) ||
    code === 0x094d ||
    (code >= 0x0951 && code <= 0x0957) ||
    code === 0x0962 ||
    code === 0x0963
  ) {
    return 0.06;
  }
  // Half-width vertical vowel signs (aa, i, ii, o, au) add partial advance
  if (code === 0x093e || code === 0x093f || code === 0x0940 || code === 0x094b || code === 0x094c || code === 0x0903) {
    return 0.28;
  }
  // Devanagari base consonants & vowels
  if (code >= 0x0904 && code <= 0x0939) {
    return 0.56;
  }
  // ASCII digits
  if (code >= 0x30 && code <= 0x39) {
    return 0.55;
  }
  // ASCII uppercase
  if (code >= 0x41 && code <= 0x5a) {
    return 0.6;
  }
  // ASCII lowercase & others
  return 0.5;
}

export function estimateWrappedLineCount(
  text: string,
  fontSizePx: number,
  containerWidthPx: number,
): number {
  const cleaned = text.trim();
  if (!cleaned) return 1;

  const paragraphs = cleaned.split(/\r?\n/);
  let totalLines = 0;

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      totalLines += 1;
      continue;
    }

    let lines = 1;
    let currentLinePx = 0;
    const spacePx = fontSizePx * 0.28;

    for (const word of words) {
      let wordPx = 0;
      for (const ch of word) {
        wordPx += estimateCharWidthEm(ch) * fontSizePx;
      }

      if (currentLinePx === 0) {
        if (wordPx > containerWidthPx) {
          lines += Math.floor(wordPx / Math.max(1, containerWidthPx));
          currentLinePx = wordPx % Math.max(1, containerWidthPx);
        } else {
          currentLinePx = wordPx;
        }
      } else if (currentLinePx + spacePx + wordPx <= containerWidthPx) {
        currentLinePx += spacePx + wordPx;
      } else {
        lines += 1;
        if (wordPx > containerWidthPx) {
          lines += Math.floor(wordPx / Math.max(1, containerWidthPx));
          currentLinePx = wordPx % Math.max(1, containerWidthPx);
        } else {
          currentLinePx = wordPx;
        }
      }
    }

    totalLines += lines;
  }

  return Math.max(1, totalLines);
}

export type QuestionFitCheck = {
  questionFontSize: number;
  questionLines: number;
  questionCardHeightPx: number;
  maxQuestionCardHeightPx: number;
  questionMightOverflow: boolean;
  longOptionLetters: string[];
  estimatedTotalOptionHeightPx: number;
};

export function checkQuestionFitOnVertical(
  question: string,
  options: [string, string, string, string],
): QuestionFitCheck {
  const questionFontSize = getQuestionFontSize(question);
  const questionLineHeight = getQuestionLineHeight(questionFontSize);
  const optionFontSize = VERTICAL_LAYOUT.optionFontSize;
  const optionLineHeight = 1.24;

  const optionTextWidth =
    SAFE_CONTENT_WIDTH -
    VERTICAL_LAYOUT.optionPaddingX * 2 -
    VERTICAL_LAYOUT.optionBadgeSize -
    VERTICAL_LAYOUT.optionBadgeGap -
    24; // small buffer for highlight border/dot

  const optionLetters = ["A", "B", "C", "D"];
  const longOptionLetters: string[] = [];
  let totalOptionHeight = 0;

  for (let i = 0; i < 4; i++) {
    const lines = estimateWrappedLineCount(options[i], optionFontSize, optionTextWidth);
    if (lines > 2) {
      longOptionLetters.push(optionLetters[i]);
    }
    const textHeight = lines * optionFontSize * optionLineHeight;
    const rowHeight = Math.max(
      VERTICAL_LAYOUT.optionBadgeSize + VERTICAL_LAYOUT.optionPaddingY * 2,
      textHeight + VERTICAL_LAYOUT.optionPaddingY * 2 + 8, // border
    );
    totalOptionHeight += rowHeight;
    if (i < 3) totalOptionHeight += VERTICAL_LAYOUT.optionGap;
  }

  // Space available in safe area for Question Card + Options Stack
  const availableMainHeight =
    SAFE_CONTENT_HEIGHT -
    VERTICAL_LAYOUT.headerHeight -
    VERTICAL_LAYOUT.footerHeight -
    VERTICAL_LAYOUT.sectionGap * 2; // ~1250px

  const maxQuestionCardHeightPx = Math.max(
    260,
    availableMainHeight - totalOptionHeight - 20, // gap between question card & options
  );

  const questionTextWidth =
    SAFE_CONTENT_WIDTH - VERTICAL_LAYOUT.questionCardPaddingX * 2 - 8; // border
  const questionLines = estimateWrappedLineCount(
    question,
    questionFontSize,
    questionTextWidth,
  );
  const questionCardHeightPx =
    questionLines * questionFontSize * questionLineHeight +
    VERTICAL_LAYOUT.questionCardPaddingY * 2 +
    8;

  const questionMightOverflow = questionCardHeightPx > maxQuestionCardHeightPx;

  return {
    questionFontSize,
    questionLines,
    questionCardHeightPx: Math.round(questionCardHeightPx),
    maxQuestionCardHeightPx: Math.round(maxQuestionCardHeightPx),
    questionMightOverflow,
    longOptionLetters,
    estimatedTotalOptionHeightPx: Math.round(totalOptionHeight),
  };
}
