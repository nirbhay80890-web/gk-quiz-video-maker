import type {QuestionTopic} from "./types";

// Hindi river / water-body terms matched as whole words only (never answer/options).
const RIVER_HINDI_TERMS = [
  "सहायक नदी",
  "नदियों",
  "नदियाँ",
  "नदिया",
  "नदी",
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
  "सोन",
  "व्यास",
  "रावी",
  "घाट",
  "कृष्णा",
];

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Whole-word match so substrings like गंगाधर or पद्मासन never trigger the river background.
const RIVER_HINDI_WORD_RE = new RegExp(
  `(?:^|[\\s,।?!()\\[\\]"'“”‘’:/;.\\-–—])(${RIVER_HINDI_TERMS.map(escapeRegex).join("|")})(?=$|[\\s,।?!()\\[\\]"'“”‘’:/;.\\-–—])`,
  "u",
);

// Non-river phrases containing river words that should remain default unless another river word appears.
const RIVER_FALSE_POSITIVE_RE =
  /(पी\.?\s*वी\.?\s*सिंधु|सिंधु\s+घाटी(?:\s+सभ्यता)?|संगम\s+साहित्य|p\.?\s*v\.?\s*sindhu|indus\s+valley(?:\s+civilization)?|sangam\s+literature)/giu;

// English / Hinglish terms with ASCII word boundaries.
const RIVER_ENGLISH_RE =
  /\b(river|rivers|ganga|ganges|yamuna|brahmaputra|godavari|krishna|kaveri|cauvery|narmada|tapi|tapti|mahanadi|indus|satluj|sutlej|beas|chenab|jhelum|dam|delta|tributary|tributaries|waterfall|lake|confluence|estuary|ghat|nadi)\b/i;

/**
 * Offline topic detection strictly from the question text (never from options or answer).
 */
export function detectQuestionTopic(questionText: string): QuestionTopic {
  const clean = questionText.trim();
  if (!clean) return "default";

  const sanitized = clean.replace(RIVER_FALSE_POSITIVE_RE, " ").trim();
  if (!sanitized) return "default";

  if (RIVER_HINDI_WORD_RE.test(sanitized) || RIVER_ENGLISH_RE.test(sanitized)) {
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
