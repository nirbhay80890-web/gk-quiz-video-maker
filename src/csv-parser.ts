import {resolveQuestionTopic} from "../remotion/backgrounds/detect-topic";
import {normalizeGkImagePath} from "../remotion/scenes/gk-images";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  DEFAULT_BRAND_NAME,
  DEFAULT_VIDEO_TITLE,
  checkQuestionFitOnHorizontal,
  checkQuestionFitOnVertical,
} from "../remotion/layout";
import {
  DEFAULT_ASPECT_RATIO,
  DEFAULT_BG_MUSIC_STATIC,
  DEFAULT_COUNTDOWN_SECONDS,
  DEFAULT_TEMPLATE_ID,
  getDimensionsForAspectRatio,
  type AspectRatio,
  type CountdownSeconds,
  type OptionLetter,
  type QuizQuestionInput,
  type SceneType,
  type QuizVideoProps,
  type TemplateId,
  type VoicePresets,
  type WordTiming,
} from "../remotion/types";

export const DEFAULT_INTRO_TEXT =
  "नदियों के 5 सवाल, कितने बता पाओगे?";

export const DEFAULT_OUTRO_TEXT =
  "कितने सही हुए? Comment करें और Safar e Success को follow करें!";

export const DEFAULT_RIVERS_CSV = `Question,A,B,C,D,Answer,Explanation
गंगा की सबसे लंबी सहायक नदी कौन सी है?,सोन,यमुना,घाघरा,गंडक,B,यमुना की लंबाई लगभग 1,376 किमी है और यह प्रयागराज में गंगा से मिलती है।
किस नदी को दक्षिण गंगा कहा जाता है?,कृष्णा,तुंगभद्रा,गोदावरी,महानदी,C,गोदावरी प्रायद्वीपीय भारत की सबसे लंबी नदी (लगभग 1,465 किमी) है।
इनमें से कौन सी नदी अरब सागर में गिरती है?,नर्मदा,गोदावरी,कृष्णा,कावेरी,A,नर्मदा पूर्व से पश्चिम की ओर बहकर अरब सागर में मिलती है।
हीराकुंड बाँध किस नदी पर बना है?,दामोदर,सतलुज,नर्मदा,महानदी,D,ओडिशा में स्थित हीराकुंड दुनिया के सबसे लंबे मिट्टी के बाँधों में से एक है।
तिब्बत में ब्रह्मपुत्र नदी को किस नाम से जाना जाता है?,पद्मा,सांगपो,मेघना,जमुना,B,तिब्बत में इसे यारलुंग सांगपो कहा जाता है, जिसका अर्थ शोधक होता है।`;

export const DEFAULT_STAGE2_CSV = DEFAULT_RIVERS_CSV;

export type QuestionWarning = {
  questionIndex: number; // 1-based
  lineNumber: number;
  message: string;
};

export type ParseQuizResult = {
  questions: QuizQuestionInput[];
  errors: string[];
  warnings: QuestionWarning[];
  detectedDelimiter: "comma" | "tab";
};

const VALID_ANSWERS = new Set<OptionLetter>(["A", "B", "C", "D"]);
const VALID_SCENES = new Set<SceneType>([
  "river",
  "dam",
  "sea",
  "mountain",
  "space",
  "tech",
  "history",
  "general",
  "polity",
  "map",
  "physics",
  "chemistry",
  "biology",
  "economy",
  "culture",
  "sports",
  "awards",
  "defence",
  "environment",
  "transport",
  "agriculture",
  "current",
]);

const SCENE_ALIASES: Record<string, SceneType> = {
  ocean: "sea",
  rail: "transport",
  railway: "transport",
  railways: "transport",
  science: "physics",
  bio: "biology",
  chem: "chemistry",
  constitution: "polity",
  geo: "map",
  geography: "map",
  econ: "economy",
  economics: "economy",
  sport: "sports",
  award: "awards",
  defense: "defence",
  env: "environment",
  agri: "agriculture",
  ca: "current",
  "current-affairs": "current",
  "current affairs": "current",
  gk: "general",
};

function parseSceneValue(raw: string | undefined): SceneType | undefined {
  const clean = (raw ?? "").trim().toLowerCase();
  if (!clean) return undefined;
  if (clean in SCENE_ALIASES) return SCENE_ALIASES[clean];
  if (VALID_SCENES.has(clean as SceneType)) {
    return clean as SceneType;
  }
  return undefined;
}

function stripBom(raw: string): string {
  return raw.startsWith("\uFEFF") ? raw.slice(1) : raw;
}

function parseDelimitedRows(
  text: string,
  delimiter: "," | "\t",
): {rows: {fields: string[]; lineNumber: number}[]; error: string | null} {
  const rows: {fields: string[]; lineNumber: number}[] = [];
  let fields: string[] = [];
  let current = "";
  let inQuotes = false;
  let lineNumber = 1;
  let rowStartLine = 1;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === "\n") lineNumber += 1;
        current += ch;
      }
      continue;
    }

    if (ch === '"' && current.trim() === "") {
      inQuotes = true;
      current = "";
    } else if (ch === delimiter) {
      fields.push(current.trim());
      current = "";
    } else if (ch === "\r" && text[i + 1] === "\n") {
      fields.push(current.trim());
      rows.push({fields, lineNumber: rowStartLine});
      fields = [];
      current = "";
      i += 1;
      lineNumber += 1;
      rowStartLine = lineNumber;
    } else if (ch === "\n" || ch === "\r") {
      fields.push(current.trim());
      rows.push({fields, lineNumber: rowStartLine});
      fields = [];
      current = "";
      lineNumber += 1;
      rowStartLine = lineNumber;
    } else {
      current += ch;
    }
  }

  if (inQuotes) {
    return {
      rows,
      error: `पंक्ति ${rowStartLine}: बंद होने वाला quote (") छूट गया है।`,
    };
  }

  if (current.length > 0 || fields.length > 0) {
    fields.push(current.trim());
    rows.push({fields, lineNumber: rowStartLine});
  }

  return {rows, error: null};
}

function detectDelimiter(text: string): "," | "\t" {
  const firstNonEmpty = text
    .split(/\r?\n/)
    .find((line) => line.trim().length > 0) ?? "";

  if (firstNonEmpty.includes("\t")) {
    return "\t";
  }
  return ",";
}

function isHeaderRow(fields: string[]): boolean {
  if (fields.length < 6) return false;
  const f0 = fields[0].toLowerCase();
  const f1 = fields[1].toLowerCase();
  const f5 = fields[5].toLowerCase();
  const qHeader = f0 === "question" || f0 === "q" || f0 === "सवाल" || f0 === "प्रश्न";
  const aHeader = f1 === "a" || f1 === "option a" || f1 === "opt a" || f1 === "विकल्प a";
  const ansHeader =
    f5 === "answer" || f5 === "ans" || f5 === "correct" || f5 === "उत्तर" || f5 === "सही उत्तर";
  return qHeader && (aHeader || ansHeader);
}

export function parseQuizInput(
  rawInput: string,
  aspectRatio: AspectRatio = DEFAULT_ASPECT_RATIO,
): ParseQuizResult {
  const cleaned = stripBom(rawInput ?? "");
  if (!cleaned.trim()) {
    return {
      questions: [],
      errors: ["कृपया कम से कम 1 सवाल paste करें या CSV file चुनें।"],
      warnings: [],
      detectedDelimiter: "comma",
    };
  }

  const delimiter = detectDelimiter(cleaned);
  const {rows, error: parseError} = parseDelimitedRows(cleaned, delimiter);
  const errors: string[] = [];
  const warnings: QuestionWarning[] = [];
  const questions: QuizQuestionInput[] = [];

  if (parseError) {
    errors.push(parseError);
  }

  const nonEmptyRows = rows.filter((r) => r.fields.some((f) => f.trim().length > 0));
  if (nonEmptyRows.length === 0) {
    return {
      questions: [],
      errors: errors.length > 0 ? errors : ["कृपया कम से कम 1 सवाल paste करें या CSV file चुनें।"],
      warnings: [],
      detectedDelimiter: delimiter === "\t" ? "tab" : "comma",
    };
  }

  let startIdx = 0;
  let sceneColIdx = -1;
  let imageColIdx = -1;
  if (isHeaderRow(nonEmptyRows[0].fields)) {
    startIdx = 1;
    sceneColIdx = nonEmptyRows[0].fields.findIndex(
      (h) => h.trim().toLowerCase() === "scene",
    );
    imageColIdx = nonEmptyRows[0].fields.findIndex(
      (h) => h.trim().toLowerCase() === "image",
    );
  }

  if (startIdx >= nonEmptyRows.length) {
    return {
      questions: [],
      errors: ["सिर्फ़ header पंक्ति मिली है। कृपया इसके नीचे कम से कम 1 सवाल जोड़ें।"],
      warnings: [],
      detectedDelimiter: delimiter === "\t" ? "tab" : "comma",
    };
  }

  const optLabels = ["A", "B", "C", "D"] as const;

  for (let i = startIdx; i < nonEmptyRows.length; i++) {
    const row = nonEmptyRows[i];
    const lineNo = row.lineNumber;
    const f = row.fields;

    if (f.length < 6) {
      errors.push(
        `पंक्ति ${lineNo}: कम से कम 6 columns चाहिए (Question, A, B, C, D, Answer[, Explanation, scene, image]), लेकिन ${f.length} मिले।`,
      );
      continue;
    }

    const questionText = f[0].trim();
    const options: [string, string, string, string] = [
      f[1].trim(),
      f[2].trim(),
      f[3].trim(),
      f[4].trim(),
    ];
    const rawAns = f[5].trim().toUpperCase();
    const rawScene = sceneColIdx >= 0 ? f[sceneColIdx] : f.length >= 8 ? f[7] : undefined;
    const scene = parseSceneValue(rawScene);
    const rawImage = imageColIdx >= 0 ? f[imageColIdx] : f.length >= 9 ? f[8] : undefined;
    const image = normalizeGkImagePath(rawImage);
    const firstOptionalMetaIdx = [sceneColIdx, imageColIdx]
      .filter((idx) => idx >= 6)
      .reduce((min, idx) => Math.min(min, idx), Number.POSITIVE_INFINITY);
    const explanation =
      firstOptionalMetaIdx === 6
        ? ""
        : Number.isFinite(firstOptionalMetaIdx)
          ? f.slice(6, firstOptionalMetaIdx).join(", ").trim()
          : f.length >= 8
            ? f[6].trim()
            : f.length >= 7
              ? f.slice(6).join(", ").trim()
              : "";

    let rowHasError = false;
    if (!questionText) {
      errors.push(`पंक्ति ${lineNo}: सवाल खाली है।`);
      rowHasError = true;
    }

    for (let oIdx = 0; oIdx < 4; oIdx++) {
      if (!options[oIdx]) {
        errors.push(`पंक्ति ${lineNo}: Option ${optLabels[oIdx]} खाली है।`);
        rowHasError = true;
      }
    }

    if (!rawAns) {
      errors.push(`पंक्ति ${lineNo}: सही उत्तर (Answer) खाली है — A, B, C या D लिखें।`);
      rowHasError = true;
    } else if (!VALID_ANSWERS.has(rawAns as OptionLetter)) {
      errors.push(
        `पंक्ति ${lineNo}: सही उत्तर "${f[5].trim()}" गलत है — सिर्फ़ A, B, C या D लिखें।`,
      );
      rowHasError = true;
    }

    if (rowHasError) {
      continue;
    }

    const qIndex = questions.length + 1;
    questions.push({
      id: `q-${qIndex}-${lineNo}`,
      question: questionText,
      options,
      answer: rawAns as OptionLetter,
      explanation: explanation || undefined,
      scene,
      image,
    });

    const fit =
      aspectRatio === "16:9"
        ? checkQuestionFitOnHorizontal(questionText, options)
        : checkQuestionFitOnVertical(questionText, options);
    if (fit.questionMightOverflow) {
      warnings.push({
        questionIndex: qIndex,
        lineNumber: lineNo,
        message:
          aspectRatio === "16:9"
            ? `16:9 — सवाल ${qIndex} (पंक्ति ${lineNo}) बहुत लंबा है (${questionText.length} अक्षर)। अक्षर ${fit.questionFontSize}px तक छोटे होंगे — थोड़ा छोटा करने पर बेहतर दिखेगा।`
            : `सवाल ${qIndex} (पंक्ति ${lineNo}) बहुत लंबा है (${questionText.length} अक्षर)। अक्षर ${fit.questionFontSize}px तक छोटे किए जाएँगे — फिर भी थोड़ा छोटा करने पर बेहतर दिखेगा।`,
      });
    } else if (fit.shrunkOptions) {
      warnings.push({
        questionIndex: qIndex,
        lineNumber: lineNo,
        message:
          aspectRatio === "16:9"
            ? `16:9 — सवाल ${qIndex} (पंक्ति ${lineNo}): कोई option लंबा होने से text ${fit.optionFontSize}px तक छोटा होगा (2×2 layout)।`
            : `सवाल ${qIndex} (पंक्ति ${lineNo}): कोई option लंबा होने से text ${fit.optionFontSize}px तक छोटा होगा (छोटे options 52–54px पर दिखेंगे)।`,
      });
    }
  }

  return {
    questions,
    errors,
    warnings,
    detectedDelimiter: delimiter === "\t" ? "tab" : "comma",
  };
}

function estimateWords(text: string, durationSec: number): WordTiming[] {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const totalChars = Math.max(
    1,
    tokens.reduce((sum, t) => sum + t.length, 0),
  );
  let cursor = 0;
  return tokens.map((tok) => {
    const share = (tok.length / totalChars) * durationSec;
    const startSec = cursor;
    const endSec = Math.min(durationSec, cursor + Math.max(0.06, share));
    cursor = endSec;
    return {text: tok, startSec, endSec};
  });
}

export function buildPreviewVideoProps({
  aspectRatio = DEFAULT_ASPECT_RATIO,
  templateId = DEFAULT_TEMPLATE_ID,
  titleText = DEFAULT_VIDEO_TITLE,
  brandName = DEFAULT_BRAND_NAME,
  brandLogoSrc = DEFAULT_BRAND_LOGO_STATIC,
  introText,
  outroText,
  questions,
  readOptions,
  speakQuestionNumber = false,
  countdownSeconds = DEFAULT_COUNTDOWN_SECONDS,
  showExplanation = false,
  bgMusicEnabled = true,
  voicePresets,
}: {
  aspectRatio?: AspectRatio;
  templateId?: TemplateId;
  titleText?: string;
  brandName?: string;
  brandLogoSrc?: string;
  introText: string;
  outroText: string;
  questions: QuizQuestionInput[];
  readOptions: boolean;
  speakQuestionNumber?: boolean;
  countdownSeconds?: CountdownSeconds;
  showExplanation?: boolean;
  bgMusicEnabled?: boolean;
  voicePresets: VoicePresets;
}): QuizVideoProps {
  const FPS = 30;
  const {width: WIDTH, height: HEIGHT} = getDimensionsForAspectRatio(aspectRatio);
  const safeCountdownSec: CountdownSeconds =
    countdownSeconds === 5 || countdownSeconds === 10
      ? countdownSeconds
      : DEFAULT_COUNTDOWN_SECONDS;

  const estimateSec = (text: string, ratePct: number, minSec = 0.6) => {
    const rateFactor = Math.max(0.6, 1 + ratePct / 100);
    return Math.max(minSec, text.trim().length / (14.5 * rateFactor));
  };
  const toFrames = (sec: number) => Math.max(1, Math.ceil(sec * FPS));

  let cursor = 0;
  let intro = null;
  let titleOnlyDurationFrames = 0;
  const cleanIntro = introText.trim();

  if (cleanIntro) {
    const durSec = estimateSec(cleanIntro, voicePresets.intro.rate, 1.8);
    const durFrames = toFrames(durSec) + toFrames(0.12);
    intro = {
      text: cleanIntro,
      startFrame: cursor,
      durationFrames: durFrames,
      audio: {src: "", durationSec: durSec, words: estimateWords(cleanIntro, durSec)},
    };
    cursor += durFrames + toFrames(0.14);
  } else if (titleText.trim()) {
    titleOnlyDurationFrames = toFrames(2.4);
    cursor += titleOnlyDurationFrames;
  }

  const preparedQuestions = questions.map((q, idx) => {
    const answerIndex = (["A", "B", "C", "D"] as const).indexOf(q.answer);
    const correctText = q.options[answerIndex];
    let rel = 0;

    let qNumSec = 0;
    let qNumDur = 0;
    const qNumStart = rel;
    if (speakQuestionNumber) {
      qNumSec = estimateSec(`प्रश्न ${idx + 1}`, voicePresets.options.rate, 0.55);
      qNumDur = toFrames(qNumSec);
      rel += qNumDur + toFrames(0.06);
    }

    const qSec = estimateSec(q.question, voicePresets.question.rate, 1.4);
    const qDur = toFrames(qSec);
    const qStart = rel;
    rel += qDur + toFrames(0.08);

    const optionStartFrames: [number, number, number, number] = [0, 0, 0, 0];
    const optionDurationFrames: [number, number, number, number] = [1, 1, 1, 1];
    const emptyClip = {src: "", durationSec: 0, words: [] as WordTiming[]};
    const optionAudios: [
      typeof emptyClip,
      typeof emptyClip,
      typeof emptyClip,
      typeof emptyClip,
    ] = [emptyClip, emptyClip, emptyClip, emptyClip];

    if (readOptions) {
      for (let i = 0; i < 4; i++) {
        const optSec = estimateSec(
          `${["A", "B", "C", "D"][i]}, ${q.options[i]}`,
          voicePresets.options.rate,
          0.65,
        );
        optionStartFrames[i] = rel;
        const dur = toFrames(optSec);
        optionDurationFrames[i] = dur;
        optionAudios[i] = {
          src: "",
          durationSec: optSec,
          words: estimateWords(q.options[i], optSec),
        };
        rel += dur + toFrames(i < 3 ? 0.05 : 0.08);
      }
    } else {
      rel += toFrames(0.08);
    }

    const countdownStart = rel;
    const countdownDur = safeCountdownSec * FPS;
    rel += countdownDur;

    const dingStartFrame = rel;
    const answerStart = rel + toFrames(0.2);
    const ansSec = estimateSec(
      `सही जवाब है... ${correctText}!`,
      voicePresets.answer.rate,
      1.2,
    );
    const answerDur = toFrames(ansSec);
    rel = answerStart + answerDur;

    const cleanExplanation = (q.explanation ?? "").trim();
    let explanationStartFrame: number | undefined;
    let explanationDurationFrames: number | undefined;
    let explanationAudio = undefined;
    if (showExplanation && cleanExplanation) {
      const expGap = toFrames(0.14);
      const expSec = estimateSec(cleanExplanation, voicePresets.outro.rate, 1.5);
      explanationStartFrame = rel + expGap;
      explanationDurationFrames = toFrames(expSec);
      explanationAudio = {
        src: "",
        durationSec: expSec,
        words: estimateWords(cleanExplanation, expSec),
      };
      rel = explanationStartFrame + explanationDurationFrames;
    }

    const isLast = idx === questions.length - 1;
    const holdAfterAnswerFrames = toFrames(isLast ? 1.1 : 0.26);
    rel += holdAfterAnswerFrames;

    const totalStartFrame = cursor;
    const totalDurationFrames = rel;
    cursor += totalDurationFrames + (isLast ? 0 : toFrames(0.06));

    return {
      index: idx + 1,
      question: q.question,
      options: q.options,
      answer: q.answer,
      answerIndex,
      explanation: cleanExplanation || undefined,
      topic: resolveQuestionTopic(q.question, q.topic),
      scene: q.scene,
      image: q.image,
      totalStartFrame,
      totalDurationFrames,
      qNumStartFrame: qNumStart,
      qNumDurationFrames: qNumDur,
      qNumAudio: {src: "", durationSec: qNumSec, words: []},
      questionStartFrame: qStart,
      questionDurationFrames: qDur,
      questionAudio: {
        src: "",
        durationSec: qSec,
        words: estimateWords(q.question, qSec),
      },
      optionStartFrames,
      optionDurationFrames,
      optionAudios,
      countdownStartFrame: countdownStart,
      countdownDurationFrames: countdownDur,
      dingStartFrame,
      answerStartFrame: answerStart,
      answerDurationFrames: answerDur,
      answerAudio: {src: "", durationSec: ansSec, words: []},
      explanationStartFrame,
      explanationDurationFrames,
      explanationAudio,
      holdAfterAnswerFrames,
    };
  });

  let outro = null;
  const cleanOutro = outroText.trim();
  if (cleanOutro) {
    const outroSec = estimateSec(cleanOutro, voicePresets.outro.rate, 1.8);
    const durFrames = toFrames(outroSec) + toFrames(0.35);
    outro = {
      text: cleanOutro,
      startFrame: cursor,
      durationFrames: durFrames,
      audio: {src: "", durationSec: outroSec, words: estimateWords(cleanOutro, outroSec)},
    };
    cursor += durFrames;
  }

  return {
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    templateId,
    readOptions,
    speakQuestionNumber,
    showExplanation,
    bgMusicEnabled,
    bgMusicFile: DEFAULT_BG_MUSIC_STATIC,
    totalDurationFrames: Math.max(1, cursor),
    tickSoundFile: "sfx/tick.wav",
    dingSoundFile: "sfx/ding.wav",
    titleText: titleText.trim(),
    brandName: brandName.trim() || DEFAULT_BRAND_NAME,
    brandLogoSrc: brandLogoSrc || DEFAULT_BRAND_LOGO_STATIC,
    titleOnlyDurationFrames,
    intro,
    outro,
    questions: preparedQuestions,
    isPreview: true,
  };
}
