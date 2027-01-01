/**
 * Shared 9:16 (1080x1920) layout constants for v0.4.0:
 * - Spread slightly lower while keeping bottom 20% (384px) Shorts safe zone intact
 * - Intro & Outro logo 1.5x larger (306px)
 */
export const VERTICAL_LAYOUT = {
  width: 1080,
  height: 1920,
  paddingTop: 38,
  paddingLeft: 46,
  paddingRight: 102,
  paddingBottom: 386, // strictly >= 20% (384px) empty Shorts safe zone
  brandBarHeight: 80,
  sectionGap: 18,
  optionGap: 18,
  optionMinHeight: 138,
  questionCardPaddingX: 34,
  questionCardPaddingY: 30,
  optionPaddingX: 26,
  optionPaddingY: 20,
  optionBadgeSize: 78,
  optionBadgeGap: 20,
  timerSlotHeight: 238,
  introLogoSize: 306, // 1.5x bigger than 204px!
  baseOptionFontSize: 56,
  minOptionFontSize: 34,
} as const;

export const SAFE_CONTENT_WIDTH =
  VERTICAL_LAYOUT.width - VERTICAL_LAYOUT.paddingLeft - VERTICAL_LAYOUT.paddingRight; // 932

export const SAFE_CONTENT_HEIGHT =
  VERTICAL_LAYOUT.height - VERTICAL_LAYOUT.paddingTop - VERTICAL_LAYOUT.paddingBottom; // 1496

export const DEFAULT_BRAND_NAME = "Safar e Success";
export const DEFAULT_BRAND_LOGO_STATIC = "branding/safar-e-success-logo.svg";
export const DEFAULT_VIDEO_TITLE = "भारत की नदियाँ: 5 में से कितने?";

export function getQuestionFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 42) return 68;
  if (len <= 68) return 62;
  if (len <= 100) return 54;
  if (len <= 145) return 48;
  if (len <= 200) return 44;
  if (len <= 280) return 38;
  if (len <= 380) return 32;
  return 27;
}

export function getQuestionLineHeight(fontSize: number): number {
  if (fontSize >= 58) return 1.28;
  if (fontSize >= 42) return 1.32;
  return 1.35;
}

export function getOptionFontSize(options: string[], isTwoCol = false): number {
  const maxLen = Math.max(...options.map((o) => o.trim().length));
  if (isTwoCol) {
    if (maxLen <= 9) return 54;
    if (maxLen <= 14) return 46;
    if (maxLen <= 22) return 40;
    return 34;
  }
  if (maxLen <= 12) return 62;
  if (maxLen <= 20) return 58;
  if (maxLen <= 32) return 48;
  if (maxLen <= 48) return 42;
  return 38;
}

function estimateCharWidthEm(ch: string): number {
  const code = ch.charCodeAt(0);
  if (ch === " ") return 0.28;
  if (ch === "।" || ch === "," || ch === "." || ch === ";" || ch === ":") return 0.26;
  if (ch === "(" || ch === ")" || ch === "-") return 0.34;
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
  if (
    code === 0x093e ||
    code === 0x093f ||
    code === 0x0940 ||
    code === 0x094b ||
    code === 0x094c ||
    code === 0x0903
  ) {
    return 0.28;
  }
  if (code >= 0x0904 && code <= 0x0939) return 0.56;
  if (code >= 0x30 && code <= 0x39) return 0.55;
  if (code >= 0x41 && code <= 0x5a) return 0.6;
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
  optionFontSize: number;
  questionMightOverflow: boolean;
  shrunkOptions: boolean;
};

export function checkQuestionFitOnVertical(
  question: string,
  options: [string, string, string, string],
): QuestionFitCheck {
  const questionFontSize = getQuestionFontSize(question);
  const questionLineHeight = getQuestionLineHeight(questionFontSize);
  const optionFontSize = getOptionFontSize(options, false);

  const optionTextWidth =
    SAFE_CONTENT_WIDTH -
    VERTICAL_LAYOUT.optionPaddingX * 2 -
    VERTICAL_LAYOUT.optionBadgeSize -
    VERTICAL_LAYOUT.optionBadgeGap -
    26;

  let totalOptionHeight = 0;
  for (let i = 0; i < 4; i++) {
    const lines = estimateWrappedLineCount(options[i], optionFontSize, optionTextWidth);
    const rowHeight = Math.max(
      VERTICAL_LAYOUT.optionMinHeight,
      lines * optionFontSize * 1.24 + VERTICAL_LAYOUT.optionPaddingY * 2 + 8,
    );
    totalOptionHeight += rowHeight;
    if (i < 3) totalOptionHeight += VERTICAL_LAYOUT.optionGap;
  }

  const availableHeight =
    SAFE_CONTENT_HEIGHT -
    VERTICAL_LAYOUT.brandBarHeight -
    VERTICAL_LAYOUT.timerSlotHeight -
    VERTICAL_LAYOUT.sectionGap * 3;
  const maxQuestionCardHeight = Math.max(280, availableHeight - totalOptionHeight - 20);

  const questionTextWidth = SAFE_CONTENT_WIDTH - VERTICAL_LAYOUT.questionCardPaddingX * 2 - 8;
  const questionLines = estimateWrappedLineCount(question, questionFontSize, questionTextWidth);
  const questionCardHeight =
    questionLines * questionFontSize * questionLineHeight +
    VERTICAL_LAYOUT.questionCardPaddingY * 2 +
    8;

  return {
    questionFontSize,
    questionLines,
    optionFontSize,
    questionMightOverflow: questionCardHeight > maxQuestionCardHeight,
    shrunkOptions: optionFontSize < 52,
  };
}

/**
 * Dedicated 16:9 (1920x1080) layout constants for long-form YouTube quiz videos.
 * Separate from VERTICAL_LAYOUT so 9:16 Shorts output never changes.
 */
export const HORIZONTAL_LAYOUT = {
  width: 1920,
  height: 1080,
  paddingTop: 34,
  paddingLeft: 64,
  paddingRight: 64,
  paddingBottom: 34,
  brandBarHeight: 74,
  sectionGap: 18,
  optionGapX: 24,
  optionGapY: 16,
  optionMinHeight: 112,
  questionCardPaddingX: 40,
  questionCardPaddingY: 22,
  optionPaddingX: 26,
  optionPaddingY: 16,
  optionBadgeSize: 58,
  optionBadgeGap: 18,
  timerSlotHeight: 192,
  introLogoSize: 280,
} as const;

export const HORIZONTAL_SAFE_WIDTH =
  HORIZONTAL_LAYOUT.width -
  HORIZONTAL_LAYOUT.paddingLeft -
  HORIZONTAL_LAYOUT.paddingRight; // 1792

export const HORIZONTAL_SAFE_HEIGHT =
  HORIZONTAL_LAYOUT.height -
  HORIZONTAL_LAYOUT.paddingTop -
  HORIZONTAL_LAYOUT.paddingBottom; // 1012

export function getHorizontalQuestionFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 55) return 58;
  if (len <= 95) return 50;
  if (len <= 140) return 44;
  if (len <= 195) return 38;
  if (len <= 265) return 33;
  if (len <= 340) return 28;
  return 24;
}

export function getHorizontalOptionFontSize(options: string[]): number {
  const maxLen = Math.max(...options.map((o) => o.trim().length));
  if (maxLen <= 14) return 46;
  if (maxLen <= 24) return 40;
  if (maxLen <= 38) return 34;
  if (maxLen <= 56) return 29;
  if (maxLen <= 80) return 25;
  return 22;
}

export function checkQuestionFitOnHorizontal(
  question: string,
  options: [string, string, string, string],
): QuestionFitCheck {
  const questionFontSize = getHorizontalQuestionFontSize(question);
  const questionLineHeight = getQuestionLineHeight(questionFontSize);
  const optionFontSize = getHorizontalOptionFontSize(options);

  const singleColWidth = (HORIZONTAL_SAFE_WIDTH - HORIZONTAL_LAYOUT.optionGapX) / 2;
  const optionTextWidth =
    singleColWidth -
    HORIZONTAL_LAYOUT.optionPaddingX * 2 -
    HORIZONTAL_LAYOUT.optionBadgeSize -
    HORIZONTAL_LAYOUT.optionBadgeGap -
    18;

  const row1Lines = Math.max(
    estimateWrappedLineCount(options[0], optionFontSize, optionTextWidth),
    estimateWrappedLineCount(options[1], optionFontSize, optionTextWidth),
  );
  const row2Lines = Math.max(
    estimateWrappedLineCount(options[2], optionFontSize, optionTextWidth),
    estimateWrappedLineCount(options[3], optionFontSize, optionTextWidth),
  );

  const row1H = Math.max(
    HORIZONTAL_LAYOUT.optionMinHeight,
    row1Lines * optionFontSize * 1.24 + HORIZONTAL_LAYOUT.optionPaddingY * 2 + 8,
  );
  const row2H = Math.max(
    HORIZONTAL_LAYOUT.optionMinHeight,
    row2Lines * optionFontSize * 1.24 + HORIZONTAL_LAYOUT.optionPaddingY * 2 + 8,
  );
  const totalOptionHeight = row1H + HORIZONTAL_LAYOUT.optionGapY + row2H;

  const availableHeight =
    HORIZONTAL_SAFE_HEIGHT -
    HORIZONTAL_LAYOUT.brandBarHeight -
    HORIZONTAL_LAYOUT.timerSlotHeight -
    HORIZONTAL_LAYOUT.sectionGap * 3;
  const maxQuestionCardHeight = Math.max(170, availableHeight - totalOptionHeight - 16);

  const questionTextWidth =
    HORIZONTAL_SAFE_WIDTH - HORIZONTAL_LAYOUT.questionCardPaddingX * 2 - 12;
  const questionLines = estimateWrappedLineCount(
    question,
    questionFontSize,
    questionTextWidth,
  );
  const questionCardHeight =
    questionLines * questionFontSize * questionLineHeight +
    HORIZONTAL_LAYOUT.questionCardPaddingY * 2 +
    8;

  return {
    questionFontSize,
    questionLines,
    optionFontSize,
    questionMightOverflow:
      questionCardHeight > maxQuestionCardHeight || row1Lines > 3 || row2Lines > 3,
    shrunkOptions: optionFontSize < 34,
  };
}
