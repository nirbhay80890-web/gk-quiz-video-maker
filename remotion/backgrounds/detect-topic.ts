import type {QuestionTopic} from "./types";

// Hindi river / water-body terms matched directly on question text only (never answer/options).
const RIVER_HINDI_TERMS = [
  "नदी",
  "नदियों",
  "नदियाँ",
  "नदिया",
  "सहायक नदी",
  "गंगा",
  "यमुना",
  "ब्रह्मपुत्र",
  "गोदावरी",
  "कावेरी",
  "नर्मदा",
  "ताप्ती",
  "तापी",
  "महानदी",
  "सिंधु",
  "सतलुज",
  "सतलज",
  "चिनाब",
  "झेलम",
  "घाघरा",
  "गंडक",
  "कोसी",
  "चंबल",
  "बेतवा",
  "तुंगभद्रा",
  "दामोदर",
  "हुगली",
  "साबरमती",
  "लूनी",
  "पेरियार",
  "वैगई",
  "पद्मा",
  "मेघना",
  "सांगपो",
  "बाँध",
  "बांध",
  "संगम",
  "उद्गम",
  "डेल्टा",
  "ज्वारनदमुख",
  "जलप्रपात",
  "झरना",
  "झील",
  "सरोवर",
  "तालाब",
];

// Standalone Hindi words that could otherwise match inside unrelated words (e.g., सोना).
const RIVER_HINDI_EXACT_RE = /(?:^|[\s,।?!()\-–—])(सोन|व्यास|रावी|घाट|कृष्णा)(?=$|[\s,।?!()\-–—])/u;

// English / Hinglish terms with ASCII word boundaries.
const RIVER_ENGLISH_RE =
  /\b(river|rivers|ganga|ganges|yamuna|brahmaputra|godavari|krishna|kaveri|cauvery|narmada|tapi|tapti|mahanadi|indus|satluj|sutlej|beas|chenab|jhelum|dam|delta|tributary|tributaries|waterfall|lake|confluence|estuary|ghat|nadi)\b/i;

/**
 * Offline topic detection strictly from the question text (never from options or answer).
 */
export function detectQuestionTopic(questionText: string): QuestionTopic {
  const clean = questionText.trim();
  if (!clean) return "default";

  for (const term of RIVER_HINDI_TERMS) {
    if (clean.includes(term)) {
      return "river";
    }
  }

  if (RIVER_HINDI_EXACT_RE.test(clean) || RIVER_ENGLISH_RE.test(clean)) {
    return "river";
  }

  return "default";
}

export function resolveQuestionTopic(
  questionText: string,
  override?: QuestionTopic,
): QuestionTopic {
  if (override === "river" || override === "default") {
    return override;
  }
  return detectQuestionTopic(questionText);
}
