/**
 * Shared 9:16 (1080x1920) layout constants for v0.3.0 Shorts format:
 * - Persistent top brand bar (Safar e Success logo + name)
 * - Compact question box
 * - Big >= 52px options
 * - Bottom 20% (392px) and right side (104px) Shorts safe zone kept empty
 */
export const VERTICAL_LAYOUT = {
  width: 1080,
  height: 1920,
  paddingTop: 44,
  paddingLeft: 48,
  paddingRight: 104,
  paddingBottom: 392, // >= 20% (384px) empty safe zone
  brandBarHeight: 82,
  sectionGap: 18,
  optionGap: 16,
  questionCardPaddingX: 30,
  questionCardPaddingY: 22,
  optionPaddingX: 24,
  optionPaddingY: 16,
  optionBadgeSize: 68,
  optionBadgeGap: 20,
  baseOptionFontSize: 54,
  minOptionFontSize: 34,
} as const;

export const SAFE_CONTENT_WIDTH =
  VERTICAL_LAYOUT.width - VERTICAL_LAYOUT.paddingLeft - VERTICAL_LAYOUT.paddingRight; // 928

export const SAFE_CONTENT_HEIGHT =
  VERTICAL_LAYOUT.height - VERTICAL_LAYOUT.paddingTop - VERTICAL_LAYOUT.paddingBottom; // 1484

export const DEFAULT_BRAND_NAME = "Safar e Success";
export const DEFAULT_BRAND_LOGO_STATIC = "branding/safar-e-success-logo.svg";
export const DEFAULT_VIDEO_TITLE = "भारत की नदियाँ: 5 में से कितने?";

/**
 * Compact, auto-shrinking question font size so the question box stays tight
 * and long text never clips.
 */
export function getQuestionFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 42) return 54;
  if (len <= 72) return 46;
  if (len <= 115) return 40;
  if (len <= 165) return 36;
  if (len <= 230) return 32;
  if (len <= 315) return 28;
  if (len <= 420) return 25;
  return 22;
}

export function getQuestionLineHeight(fontSize: number): number {
  if (fontSize >= 44) return 1.3;
  if (fontSize >= 34) return 1.33;
  return 1.35;
}

/**
 * Big, bold options (>= 52px for normal Shorts options!), auto-shrinking only
 * when an option string itself is long so nothing ever clips.
 */
export function getOptionFontSize(options: string[]): number {
  const maxLen = Math.max(...options.map((o) => o.trim().length));
  if (maxLen <= 14) return 54;
  if (maxLen <= 22) return 52;
  if (maxLen <= 34) return 44;
  if (maxLen <= 52) return 38;
  return VERTICAL_LAYOUT.minOptionFontSize;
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
  const optionFontSize = getOptionFontSize(options);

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
      VERTICAL_LAYOUT.optionBadgeSize + VERTICAL_LAYOUT.optionPaddingY * 2,
      lines * optionFontSize * 1.24 + VERTICAL_LAYOUT.optionPaddingY * 2 + 8,
    );
    totalOptionHeight += rowHeight;
    if (i < 3) totalOptionHeight += VERTICAL_LAYOUT.optionGap;
  }

  // Reserve room for answer banner (96px) + brand bar (82px) + gaps
  const availableHeight =
    SAFE_CONTENT_HEIGHT - VERTICAL_LAYOUT.brandBarHeight - 96 - VERTICAL_LAYOUT.sectionGap * 3;
  const maxQuestionCardHeight = Math.max(220, availableHeight - totalOptionHeight - 16);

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
