import React, {useEffect, useMemo, useRef, useState} from "react";
import {Player, type PlayerRef} from "@remotion/player";
import {QuizVideo} from "../remotion/QuizVideo";
import {detectQuestionTopic} from "../remotion/backgrounds/detect-topic";
import {
  TOPIC_OPTIONS,
  type QuestionTopic,
} from "../remotion/backgrounds/types";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  DEFAULT_BRAND_NAME,
  DEFAULT_VIDEO_TITLE,
} from "../remotion/layout";
import {
  BUILTIN_MUSIC_TRACKS,
  DEFAULT_BG_MUSIC_VOLUME,
  DEFAULT_MUSIC_TRACK_ID,
  REPO_MUSIC_LICENSE_URL,
  type BgMusicTrackId,
} from "../remotion/music";
import {QUIZ_TEMPLATES} from "../remotion/templates";
import {
  ASPECT_RATIO_OPTIONS,
  COUNTDOWN_OPTIONS,
  DEFAULT_ASPECT_RATIO,
  DEFAULT_COUNTDOWN_SECONDS,
  DEFAULT_TEMPLATE_ID,
  DEFAULT_VOICE_ID,
  DEFAULT_VOICE_PRESETS,
  VOICE_PRESETS_SCHEMA_VERSION,
  getDimensionsForAspectRatio,
  type AspectRatio,
  type CountdownSeconds,
  type PartProsody,
  type QuizVideoProps,
  type TemplateId,
  type VoiceId,
  type VoicePresets,
} from "../remotion/types";
import {
  applyBatchPlaceholders,
  buildBatchOutputFileName,
  buildBatchVideoTitle,
  joinWindowsOrPosixPath,
  resolveBatchText,
  splitQuestionsIntoBatches,
} from "./batch-utils";
import {
  DEFAULT_INTRO_TEXT,
  DEFAULT_OUTRO_TEXT,
  DEFAULT_RIVERS_CSV,
  buildPreviewVideoProps,
  parseQuizInput,
} from "./csv-parser";
import type {RenderUpdate} from "./electron-api";
import {
  deleteProfile,
  loadProfiles,
  upsertProfile,
  type ChannelProfile,
} from "./profiles";
import {
  clearQuestionHistory,
  findDuplicateQuestions,
  loadQuestionHistory,
  recordQuestionsInHistory,
} from "./question-history";
import {shuffleQuestionOptions} from "./shuffle";

type ProgressStage =
  | "tts"
  | "browser-download"
  | "bundling"
  | "rendering"
  | "normalizing";

const STAGE_LABELS: Record<ProgressStage, string> = {
  tts: "आवाज़ (Hindi TTS)",
  "browser-download": "Browser setup",
  bundling: "Project bundle",
  rendering: "Video render",
  normalizing: "आवाज़ -14 LUFS",
};

type PartMeta = {
  key: keyof VoicePresets;
  label: string;
  hint: string;
};

const VOICE_PARTS: PartMeta[] = [
  {key: "intro", label: "Intro (जोश)", hint: "+28% / +8Hz"},
  {key: "question", label: "सवाल (जिज्ञासा)", hint: "+24% / +4Hz"},
  {key: "options", label: "Options (साफ़ व तेज़)", hint: "+26% / 0Hz"},
  {key: "answer", label: "सही जवाब (Excitement)", hint: "+22% / +10Hz / +10%"},
  {key: "outro", label: "Outro (Friendly)", hint: "+20% / +4Hz"},
];

const VOICE_PRESETS_STORAGE_KEY = "gkquiz.voicePresets";
const VOICE_PRESETS_VERSION_KEY = "gkquiz.voicePresetsVersion";
const TEMPLATE_STORAGE_KEY = "gkquiz.templateId";
const DRAFT_STORAGE_KEY = "gkquiz.draft.v1";
const UNSPLASH_KEY_STORAGE_KEY = "gkquiz.unsplash.key.v1";
const VISUAL_PREFS_STORAGE_KEY = "gkquiz.visualPrefs.v1";

type SavedDraft = {
  csvText: string;
  titleText: string;
  introText: string;
  outroText: string;
};

function loadSavedDraft(): SavedDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedDraft>;
      return {
        csvText: typeof parsed.csvText === "string" ? parsed.csvText : DEFAULT_RIVERS_CSV,
        titleText: typeof parsed.titleText === "string" ? parsed.titleText : DEFAULT_VIDEO_TITLE,
        introText: typeof parsed.introText === "string" ? parsed.introText : DEFAULT_INTRO_TEXT,
        outroText: typeof parsed.outroText === "string" ? parsed.outroText : DEFAULT_OUTRO_TEXT,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    csvText: DEFAULT_RIVERS_CSV,
    titleText: DEFAULT_VIDEO_TITLE,
    introText: DEFAULT_INTRO_TEXT,
    outroText: DEFAULT_OUTRO_TEXT,
  };
}

function loadSavedTemplateId(): TemplateId {
  try {
    const saved = window.localStorage.getItem(TEMPLATE_STORAGE_KEY);
    if (saved && QUIZ_TEMPLATES.some((t) => t.id === saved)) {
      return saved as TemplateId;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TEMPLATE_ID;
}

function cloneDefaultPresets(): VoicePresets {
  return {
    intro: {...DEFAULT_VOICE_PRESETS.intro},
    question: {...DEFAULT_VOICE_PRESETS.question},
    options: {...DEFAULT_VOICE_PRESETS.options},
    answer: {...DEFAULT_VOICE_PRESETS.answer},
    outro: {...DEFAULT_VOICE_PRESETS.outro},
  };
}

function loadVoicePresetsWithMigration(): VoicePresets {
  try {
    const savedVersion = window.localStorage.getItem(VOICE_PRESETS_VERSION_KEY);
    if (savedVersion !== VOICE_PRESETS_SCHEMA_VERSION) {
      // Ensure updated v0.4.0 default speeds (-10%) override any older saved speeds
      window.localStorage.removeItem(VOICE_PRESETS_STORAGE_KEY);
      window.localStorage.setItem(VOICE_PRESETS_VERSION_KEY, VOICE_PRESETS_SCHEMA_VERSION);
      return cloneDefaultPresets();
    }
    const raw = window.localStorage.getItem(VOICE_PRESETS_STORAGE_KEY);
    if (!raw) return cloneDefaultPresets();
    const parsed = JSON.parse(raw) as Partial<VoicePresets>;
    return {
      intro: {...DEFAULT_VOICE_PRESETS.intro, ...parsed.intro},
      question: {...DEFAULT_VOICE_PRESETS.question, ...parsed.question},
      options: {...DEFAULT_VOICE_PRESETS.options, ...parsed.options},
      answer: {...DEFAULT_VOICE_PRESETS.answer, ...parsed.answer},
      outro: {...DEFAULT_VOICE_PRESETS.outro, ...parsed.outro},
    };
  } catch {
    return cloneDefaultPresets();
  }
}

export const App: React.FC = () => {
  const [initialDraft] = useState<SavedDraft>(loadSavedDraft);
  const [templateId, setTemplateId] = useState<TemplateId>(loadSavedTemplateId);
  const [titleText, setTitleText] = useState(initialDraft.titleText);
  const [brandName, setBrandName] = useState(DEFAULT_BRAND_NAME);
  const [brandLogoSrc, setBrandLogoSrc] = useState(DEFAULT_BRAND_LOGO_STATIC);
  const [logoNotice, setLogoNotice] = useState<string | null>(null);

  const [introText, setIntroText] = useState(initialDraft.introText);
  const [customIntroAudioPath, setCustomIntroAudioPath] = useState<string | null>(null);
  const [customIntroAudioName, setCustomIntroAudioName] = useState<string | null>(null);
  const [csvText, setCsvText] = useState(initialDraft.csvText);
  const [outroText, setOutroText] = useState(initialDraft.outroText);
  const [customOutroAudioPath, setCustomOutroAudioPath] = useState<string | null>(null);
  const [customOutroAudioName, setCustomOutroAudioName] = useState<string | null>(null);

  const [voiceId, setVoiceId] = useState<VoiceId>(DEFAULT_VOICE_ID);
  const [voicePresets, setVoicePresets] = useState<VoicePresets>(
    loadVoicePresetsWithMigration,
  );
  const [showVoiceSliders, setShowVoiceSliders] = useState(true);
  const [readOptions, setReadOptions] = useState(true);
  const [speakQuestionNumber, setSpeakQuestionNumber] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState<CountdownSeconds>(
    DEFAULT_COUNTDOWN_SECONDS,
  );
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(DEFAULT_ASPECT_RATIO);
  const [topicImageSrc, setTopicImageSrc] = useState<string | null>(null);
  const [topicImageName, setTopicImageName] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [visualMode, setVisualMode] = useState<"cartoon" | "photo" | "auto">(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISUAL_PREFS_STORAGE_KEY) ?? "{}") as {
        visualMode?: string;
      };
      if (raw.visualMode === "cartoon" || raw.visualMode === "photo" || raw.visualMode === "auto") {
        return raw.visualMode;
      }
    } catch {
      // ignore
    }
    return "auto";
  });
  const [enableVfx, setEnableVfx] = useState<boolean>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISUAL_PREFS_STORAGE_KEY) ?? "{}") as {
        enableVfx?: boolean;
      };
      return typeof raw.enableVfx === "boolean" ? raw.enableVfx : true;
    } catch {
      return true;
    }
  });
  const [showTopicLabels, setShowTopicLabels] = useState<boolean>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISUAL_PREFS_STORAGE_KEY) ?? "{}") as {
        showTopicLabels?: boolean;
      };
      return typeof raw.showTopicLabels === "boolean" ? raw.showTopicLabels : true;
    } catch {
      return true;
    }
  });
  const [enableAntiRepeat, setEnableAntiRepeat] = useState<boolean>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISUAL_PREFS_STORAGE_KEY) ?? "{}") as {
        enableAntiRepeat?: boolean;
      };
      return typeof raw.enableAntiRepeat === "boolean" ? raw.enableAntiRepeat : true;
    } catch {
      return true;
    }
  });
  const [enableOverlayProps, setEnableOverlayProps] = useState<boolean>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISUAL_PREFS_STORAGE_KEY) ?? "{}") as {
        enableOverlayProps?: boolean;
      };
      return typeof raw.enableOverlayProps === "boolean" ? raw.enableOverlayProps : true;
    } catch {
      return true;
    }
  });
  const autoRealPhotos = visualMode !== "cartoon";
  const setAutoRealPhotos = (updater: (prev: boolean) => boolean) => {
    setVisualMode((prevMode) => {
      const next = updater(prevMode !== "cartoon");
      return next ? (prevMode === "photo" ? "photo" : "auto") : "cartoon";
    });
  };
  useEffect(() => {
    try {
      localStorage.setItem(
        VISUAL_PREFS_STORAGE_KEY,
        JSON.stringify({
          visualMode,
          enableVfx,
          showTopicLabels,
          enableAntiRepeat,
          enableOverlayProps,
        }),
      );
    } catch {
      // ignore storage errors
    }
  }, [visualMode, enableVfx, showTopicLabels, enableAntiRepeat, enableOverlayProps]);
  const [unsplashAccessKey, setUnsplashAccessKey] = useState<string>(() => {
    try {
      return localStorage.getItem(UNSPLASH_KEY_STORAGE_KEY) ?? "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    try {
      const trimmed = unsplashAccessKey.trim();
      if (trimmed) {
        localStorage.setItem(UNSPLASH_KEY_STORAGE_KEY, trimmed);
      } else {
        localStorage.removeItem(UNSPLASH_KEY_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [unsplashAccessKey]);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [profiles, setProfiles] = useState<ChannelProfile[]>(loadProfiles);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [questionHistory, setQuestionHistory] = useState<string[]>(loadQuestionHistory);
  const [isRenderingThumbnail, setIsRenderingThumbnail] = useState(false);

  // v0.5.0: Music & Transition Sound
  const [bgMusicEnabled, setBgMusicEnabled] = useState(true);
  const [bgMusicTrackId, setBgMusicTrackId] =
    useState<BgMusicTrackId>(DEFAULT_MUSIC_TRACK_ID);
  const [customMusicPath, setCustomMusicPath] = useState<string | null>(null);
  const [customMusicName, setCustomMusicName] = useState<string | null>(null);
  const [bgMusicVolume, setBgMusicVolume] = useState<number>(DEFAULT_BG_MUSIC_VOLUME);
  const [transitionSoundEnabled, setTransitionSoundEnabled] = useState(true);

  // v0.5.0: Batch Split + v0.7.1: per-video intro/outro
  const [batchSplitEnabled, setBatchSplitEnabled] = useState(false);
  const [questionsPerVideo, setQuestionsPerVideo] = useState<number>(5);
  const [appendPartToTitle, setAppendPartToTitle] = useState(true);
  const [batchIntroLines, setBatchIntroLines] = useState("");
  const [batchOutroLines, setBatchOutroLines] = useState("");
  const [batchCurrentIndex, setBatchCurrentIndex] = useState<number>(0);
  const [batchTotalCount, setBatchTotalCount] = useState<number>(0);
  const [batchOutputFolder, setBatchOutputFolder] = useState<string | null>(null);
  const [batchCompletedFiles, setBatchCompletedFiles] = useState<string[]>([]);
  const batchCancelledRef = useRef(false);

  const [fileNotice, setFileNotice] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "तैयार है! बाएँ तरफ़ template व form भरें, दाएँ live preview देखें और Video बनाएँ।",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [renderWarnings, setRenderWarnings] = useState<string[]>([]);
  const [outputPath, setOutputPath] = useState<string | null>(null);
  const [finalLufs, setFinalLufs] = useState<number | null>(null);
  const [lastDurationSec, setLastDurationSec] = useState<number | null>(null);
  const [progressStage, setProgressStage] = useState<ProgressStage | null>(null);
  const [progressPercent, setProgressPercent] = useState<number>(0);

  useEffect(() => {
    try {
      const draft: SavedDraft = {csvText, titleText, introText, outroText};
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [csvText, titleText, introText, outroText]);

  const playerRef = useRef<PlayerRef>(null);

  const handleSelectTemplate = (id: TemplateId) => {
    setTemplateId(id);
    try {
      window.localStorage.setItem(TEMPLATE_STORAGE_KEY, id);
    } catch {
      // ignore storage errors
    }
  };

  const parsed = useMemo(
    () => parseQuizInput(csvText, aspectRatio),
    [csvText, aspectRatio],
  );
  const [topicOverrides, setTopicOverrides] = useState<Record<string, QuestionTopic>>({});

  const questionsWithTopics = useMemo(
    () =>
      parsed.questions.map((q) => {
        const key = `${q.id}:${q.question.trim()}`;
        const detected = detectQuestionTopic(q.question);
        return {
          ...q,
          topic: topicOverrides[key] ?? detected,
        };
      }),
    [parsed.questions, topicOverrides],
  );

  const batches = useMemo(() => {
    if (!batchSplitEnabled || questionsWithTopics.length === 0) {
      return splitQuestionsIntoBatches(
        questionsWithTopics,
        questionsWithTopics.length || 1,
      );
    }
    return splitQuestionsIntoBatches(questionsWithTopics, questionsPerVideo);
  }, [batchSplitEnabled, questionsWithTopics, questionsPerVideo]);

  const isMultiBatch = batchSplitEnabled && batches.length > 1;

  const duplicateQuestions = useMemo(
    () => findDuplicateQuestions(parsed.questions, questionHistory),
    [parsed.questions, questionHistory],
  );

  const batchPreviewPlan = useMemo(
    () =>
      batches.map((batch) => ({
        batch,
        title: buildBatchVideoTitle(titleText, batch, appendPartToTitle),
        intro: resolveBatchText(introText, batchIntroLines, batch),
        outro: resolveBatchText(outroText, batchOutroLines, batch),
      })),
    [batches, titleText, appendPartToTitle, introText, batchIntroLines, outroText, batchOutroLines],
  );

  const previewProps = useMemo<QuizVideoProps>(() => {
    const safeQuestions =
      batches.length > 0 && batches[0].questions.length > 0
        ? batches[0].questions
        : parsed.questions.length > 0
          ? parsed.questions
          : [
              {
                id: "placeholder",
                question: "यहाँ आपका सवाल दिखेगा। कृपया सही सवाल डालें।",
                options: ["विकल्प A", "विकल्प B", "विकल्प C", "विकल्प D"] as [
                  string,
                  string,
                  string,
                  string,
                ],
                answer: "A" as const,
              },
            ];

    const firstBatch = batches[0] ?? {
      partNumber: 1,
      totalParts: 1,
      startQuestionIndex: 1,
      endQuestionIndex: safeQuestions.length,
      questions: safeQuestions,
    };
    const previewTitle = buildBatchVideoTitle(titleText, firstBatch, appendPartToTitle);
    const previewIntro = batchSplitEnabled
      ? resolveBatchText(introText, batchIntroLines, firstBatch).text
      : applyBatchPlaceholders(introText, firstBatch);
    const previewOutro = batchSplitEnabled
      ? resolveBatchText(outroText, batchOutroLines, firstBatch).text
      : applyBatchPlaceholders(outroText, firstBatch);

    return {
      ...buildPreviewVideoProps({
        aspectRatio,
        templateId,
        titleText: previewTitle,
        brandName,
        brandLogoSrc,
        introText: previewIntro,
        outroText: previewOutro,
        questions: safeQuestions,
        readOptions,
        speakQuestionNumber,
        countdownSeconds,
        showExplanation,
        bgMusicEnabled,
        voicePresets,
      }),
      visualMode,
      enableVfx,
      showTopicLabels,
      enableAntiRepeat,
      enableOverlayProps,
    };
  }, [
    aspectRatio,
    templateId,
    titleText,
    brandName,
    brandLogoSrc,
    introText,
    outroText,
    batches,
    batchSplitEnabled,
    batchIntroLines,
    batchOutroLines,
    appendPartToTitle,
    parsed.questions,
    readOptions,
    speakQuestionNumber,
    countdownSeconds,
    showExplanation,
    bgMusicEnabled,
    voicePresets,
    visualMode,
    enableVfx,
    showTopicLabels,
    enableAntiRepeat,
    enableOverlayProps,
  ]);

  const estDurationSec = Math.round(previewProps.totalDurationFrames / previewProps.fps);

  useEffect(() => {
    const unsubscribe = window.remotionElectron.onRenderUpdate(
      (update: RenderUpdate) => {
        if (update.type === "status") {
          setStatusMessage(update.message);
          return;
        }
        setProgressStage(update.stage);
        setProgressPercent(Math.max(0, Math.min(100, Math.round(update.progress))));
      },
    );
    return unsubscribe;
  }, []);

  const updatePartProsody = (
    part: keyof VoicePresets,
    field: keyof PartProsody,
    value: number,
  ) => {
    setVoicePresets((prev) => {
      const next = {
        ...prev,
        [part]: {
          ...prev[part],
          [field]: value,
        },
      };
      try {
        window.localStorage.setItem(VOICE_PRESETS_VERSION_KEY, VOICE_PRESETS_SCHEMA_VERSION);
        window.localStorage.setItem(VOICE_PRESETS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const seekPreviewToFrame = (frame: number) => {
    try {
      playerRef.current?.seekTo(
        Math.max(0, Math.min(previewProps.totalDurationFrames - 1, frame)),
      );
    } catch {
      // ignore if player not ready
    }
  };

  const handleOpenCsv = async () => {
    setFileNotice(null);
    setErrorMessage(null);
    const result = await window.remotionElectron.selectCsvFile();
    if (result.canceled) return;
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    if (result.content !== null) {
      setCsvText(result.content);
      setFileNotice(`File load हुई: ${result.filePath}`);
    }
  };

  const handleSaveSampleCsv = async () => {
    setFileNotice(null);
    const result = await window.remotionElectron.saveSampleCsv(DEFAULT_RIVERS_CSV);
    if (!result.canceled && result.outputPath) {
      setFileNotice(`Sample CSV save हुई: ${result.outputPath}`);
    }
  };

  const handleUploadLogo = async () => {
    setLogoNotice(null);
    setErrorMessage(null);
    const result = await window.remotionElectron.selectLogoFile();
    if (result.canceled) return;
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    if (result.dataUrl) {
      setBrandLogoSrc(result.dataUrl);
      setLogoNotice(`Custom logo लगा: ${result.filePath}`);
    }
  };

  const handleSelectMusicFile = async () => {
    setErrorMessage(null);
    const result = await window.remotionElectron.selectMusicFile();
    if (result.canceled) return;
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    if (result.filePath && result.fileName) {
      setCustomMusicPath(result.filePath);
      setCustomMusicName(result.fileName);
      setBgMusicTrackId("custom");
      setBgMusicEnabled(true);
    }
  };

  const handleSelectCustomIntroAudio = async () => {
    setErrorMessage(null);
    const result = await window.remotionElectron.selectMusicFile();
    if (result.canceled) return;
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    if (result.filePath && result.fileName) {
      setCustomIntroAudioPath(result.filePath);
      setCustomIntroAudioName(result.fileName);
    }
  };

  const handleSelectCustomOutroAudio = async () => {
    setErrorMessage(null);
    const result = await window.remotionElectron.selectMusicFile();
    if (result.canceled) return;
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    if (result.filePath && result.fileName) {
      setCustomOutroAudioPath(result.filePath);
      setCustomOutroAudioName(result.fileName);
    }
  };

  const handleSelectProfile = (id: string) => {
    setSelectedProfileId(id);
    const p = profiles.find((item) => item.id === id);
    if (!p) return;
    handleSelectTemplate(p.templateId);
    setVoiceId(p.voiceId);
    setVoicePresets({
      intro: {...p.voicePresets.intro},
      question: {...p.voicePresets.question},
      options: {...p.voicePresets.options},
      answer: {...p.voicePresets.answer},
      outro: {...p.voicePresets.outro},
    });
    setCountdownSeconds(
      p.countdownSeconds === 5 || p.countdownSeconds === 10
        ? p.countdownSeconds
        : DEFAULT_COUNTDOWN_SECONDS,
    );
    setAspectRatio(p.aspectRatio === "16:9" ? "16:9" : DEFAULT_ASPECT_RATIO);
    setBrandLogoSrc(p.brandLogoSrc);
    setBrandName(p.brandName);
    setIntroText(p.introText);
    setOutroText(p.outroText);
    setCustomIntroAudioPath(p.customIntroAudioPath);
    setCustomIntroAudioName(p.customIntroAudioName);
    setCustomOutroAudioPath(p.customOutroAudioPath);
    setCustomOutroAudioName(p.customOutroAudioName);
    setBgMusicEnabled(p.bgMusicEnabled);
    setBgMusicTrackId(p.bgMusicTrackId);
    setCustomMusicPath(p.customMusicPath);
    setCustomMusicName(p.customMusicName);
    setBgMusicVolume(p.bgMusicVolume);
    setTransitionSoundEnabled(p.transitionSoundEnabled);
  };

  const handleSaveProfile = () => {
    const existingName =
      profiles.find((p) => p.id === selectedProfileId)?.name ?? brandName.trim() ?? "My Channel";
    const name = existingName || "My Channel";
    const {profiles: next, saved} = upsertProfile(profiles, {
      id: selectedProfileId || undefined,
      name,
      templateId,
      voiceId,
      voicePresets: {
        intro: {...voicePresets.intro},
        question: {...voicePresets.question},
        options: {...voicePresets.options},
        answer: {...voicePresets.answer},
        outro: {...voicePresets.outro},
      },
      countdownSeconds,
      aspectRatio,
      brandLogoSrc,
      brandName,
      introText,
      outroText,
      customIntroAudioPath,
      customIntroAudioName,
      customOutroAudioPath,
      customOutroAudioName,
      bgMusicEnabled,
      bgMusicTrackId,
      customMusicPath,
      customMusicName,
      bgMusicVolume,
      transitionSoundEnabled,
    });
    setProfiles(next);
    setSelectedProfileId(saved.id);
    setStatusMessage(`Profile save हुई: ${saved.name}`);
  };

  const handleDeleteProfile = () => {
    if (!selectedProfileId) return;
    const next = deleteProfile(profiles, selectedProfileId);
    setProfiles(next);
    setSelectedProfileId("");
    setStatusMessage("Profile delete हो गई।");
  };

  const handleSelectTopicImage = async () => {
    setErrorMessage(null);
    const result = await window.remotionElectron.selectThumbnailImage();
    if (result.canceled) return;
    if (result.error || !result.dataUrl) {
      setErrorMessage(result.error ?? "Topic image नहीं खुली।");
      return;
    }
    setTopicImageSrc(result.dataUrl);
    const base = result.filePath
      ? result.filePath.split(/[\\/]/).pop() ?? "topic-image"
      : "topic-image";
    setTopicImageName(base);
    setStatusMessage(`✓ Thumbnail topic image चुनी गई: ${base}`);
  };

  const handleThumbnailClick = async () => {
    setErrorMessage(null);
    const firstBatch = batches[0] ?? {
      partNumber: 1,
      totalParts: 1,
      startQuestionIndex: 1,
      endQuestionIndex: parsed.questions.length,
      questions: parsed.questions,
    };
    const resolvedTitle = buildBatchVideoTitle(titleText, firstBatch, appendPartToTitle);
    const defaultFileName = isMultiBatch
      ? `gk-quiz-part-${String(firstBatch.partNumber).padStart(2, "0")}.png`
      : `gk-quiz-thumbnail-${Date.now()}.png`;
    const dialogResult = await window.remotionElectron.selectThumbnailOutput(defaultFileName);
    if (dialogResult.canceled || !dialogResult.outputPath) {
      return;
    }

    const dims = getDimensionsForAspectRatio(aspectRatio);
    setIsRenderingThumbnail(true);
    setStatusMessage(`${dims.width}×${dims.height} Thumbnail PNG बन रहा है...`);
    try {
      const result = await window.remotionElectron.renderThumbnail({
        outputPath: dialogResult.outputPath,
        aspectRatio,
        templateId,
        titleText: resolvedTitle,
        brandName,
        brandLogoSrc,
        topicImageSrc,
        partLabel: isMultiBatch
          ? `PART ${firstBatch.partNumber} / ${firstBatch.totalParts}`
          : undefined,
        questionCount: firstBatch.questions.length || parsed.questions.length || undefined,
      });
      setStatusMessage(`✓ Thumbnail save हुआ: ${result.outputPath}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Thumbnail बनाने में दिक्कत आ गई।";
      setErrorMessage(message);
    } finally {
      setIsRenderingThumbnail(false);
    }
  };

  const handleRenderClick = async () => {
    setErrorMessage(null);
    setRenderWarnings([]);
    setOutputPath(null);
    setFinalLufs(null);
    setLastDurationSec(null);
    setBatchCompletedFiles([]);
    setBatchOutputFolder(null);
    setBatchCurrentIndex(0);
    setBatchTotalCount(0);
    batchCancelledRef.current = false;

    if (parsed.errors.length > 0 || parsed.questions.length === 0) {
      setErrorMessage("पहले सवाल वाले box की errors ठीक करें।");
      return;
    }

    if (bgMusicEnabled && bgMusicTrackId === "custom" && !customMusicPath) {
      setErrorMessage("कृपया अपनी music file चुनें या ऊपर दिए गए 4 tracks में से कोई एक चुनें।");
      return;
    }

    if (isMultiBatch) {
      const folderResult = await window.remotionElectron.selectOutputFolder();
      if (folderResult.canceled || !folderResult.folderPath) {
        return;
      }

      const targetFolder = folderResult.folderPath;
      setBatchOutputFolder(targetFolder);
      setBatchTotalCount(batches.length);
      setIsRendering(true);
      setIsCancelling(false);

      const savedFiles: string[] = [];
      const batchWarnings: string[] = [];
      let lastLufsVal: number | null = null;
      let totalSecs = 0;

      try {
        for (let i = 0; i < batches.length; i++) {
          if (batchCancelledRef.current) {
            break;
          }
          const batch = batches[i];
          setBatchCurrentIndex(i + 1);
          setProgressStage("tts");
          setProgressPercent(0);
          setStatusMessage(
            `Video ${i + 1}/${batches.length} (सवाल ${batch.startQuestionIndex}–${batch.endQuestionIndex}) शुरू हो रही है...`,
          );

          const fileName = buildBatchOutputFileName(titleText, batch);
          const targetPath = joinWindowsOrPosixPath(targetFolder, fileName);
          const batchTitle = buildBatchVideoTitle(titleText, batch, appendPartToTitle);
          const batchIntro = resolveBatchText(introText, batchIntroLines, batch).text;
          const batchOutro = resolveBatchText(outroText, batchOutroLines, batch).text;
          const batchQuestions = shuffleOptions
            ? shuffleQuestionOptions(batch.questions)
            : batch.questions;

          const result = await window.remotionElectron.renderVideo({
            outputPath: targetPath,
            aspectRatio,
            templateId,
            titleText: batchTitle,
            brandName,
            brandLogoSrc,
            introText: batchIntro,
            outroText: batchOutro,
            questions: batchQuestions,
            readOptions,
            speakQuestionNumber,
            countdownSeconds,
            showExplanation,
            autoRealPhotos,
            visualMode,
            enableVfx,
            showTopicLabels,
            enableAntiRepeat,
            enableOverlayProps,
            unsplashAccessKey: unsplashAccessKey.trim() || undefined,
            voiceId,
            customIntroAudioPath,
            customOutroAudioPath,
            bgMusicEnabled,
            bgMusicTrackId,
            customMusicPath,
            bgMusicVolume,
            transitionSoundEnabled,
            voicePresets,
            skipReveal: true,
            avoidOverwrite: true,
          });

          if (result.cancelled || batchCancelledRef.current) {
            setStatusMessage(
              `Batch रोक दिया गया (${savedFiles.length}/${batches.length} videos बनीं)।`,
            );
            break;
          }

          savedFiles.push(result.outputPath);
          setBatchCompletedFiles([...savedFiles]);
          setQuestionHistory((prev) => recordQuestionsInHistory(batch.questions, prev));
          if (typeof result.finalLufs === "number") lastLufsVal = result.finalLufs;
          if (typeof result.durationSec === "number") totalSecs += result.durationSec;
          if (result.loudnessWarning) {
            batchWarnings.push(`Video ${i + 1}: ${result.loudnessWarning}`);
          }

          try {
            const thumbPath = result.outputPath.replace(/\.mp4$/i, "") + ".png";
            await window.remotionElectron.renderThumbnail({
              outputPath: thumbPath,
              aspectRatio,
              templateId,
              titleText: batchTitle,
              brandName,
              brandLogoSrc,
              topicImageSrc,
              partLabel: `PART ${batch.partNumber} / ${batch.totalParts}`,
              questionCount: batch.questions.length,
              skipReveal: true,
              avoidOverwrite: true,
            });
          } catch (thumbErr) {
            const thumbMsg = `Video ${i + 1} thumbnail में दिक्कत: ${
              thumbErr instanceof Error ? thumbErr.message : String(thumbErr)
            }`;
            batchWarnings.push(thumbMsg);
          }
        }

        if (batchWarnings.length > 0) {
          setRenderWarnings(batchWarnings);
        }

        if (!batchCancelledRef.current && savedFiles.length === batches.length) {
          setOutputPath(targetFolder);
          setFinalLufs(lastLufsVal);
          setLastDurationSec(totalSecs || null);
          setProgressPercent(100);
          setStatusMessage(
            batchWarnings.length > 0
              ? `पूरा हुआ! ${savedFiles.length} videos save हो गईं (${batchWarnings.length} चेतावनी नीचे देखें)।`
              : `पूरा हुआ! सभी ${savedFiles.length} videos और thumbnails folder में save हो गए।`,
          );
          await window.remotionElectron.openFolder(targetFolder);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Batch video बनाते समय दिक्कत आ गई।";
        setErrorMessage(message);
      } finally {
        setIsRendering(false);
        setIsCancelling(false);
        setBatchCurrentIndex(0);
      }
      return;
    }

    // Single video export
    const dialogResult = await window.remotionElectron.selectRenderOutput(aspectRatio);
    if (dialogResult.canceled || !dialogResult.outputPath) {
      return;
    }

    setIsRendering(true);
    setIsCancelling(false);
    setProgressStage("tts");
    setProgressPercent(0);
    setStatusMessage("शुरू हो रहा है...");

    try {
      const renderQuestions = shuffleOptions
        ? shuffleQuestionOptions(questionsWithTopics)
        : questionsWithTopics;
      const singleBatch = {
        partNumber: 1,
        totalParts: 1,
        startQuestionIndex: 1,
        endQuestionIndex: renderQuestions.length,
        questions: renderQuestions,
      };
      const resolvedTitle = buildBatchVideoTitle(titleText, singleBatch, appendPartToTitle);
      const resolvedIntro = batchSplitEnabled
        ? resolveBatchText(introText, batchIntroLines, singleBatch).text
        : applyBatchPlaceholders(introText, singleBatch);
      const resolvedOutro = batchSplitEnabled
        ? resolveBatchText(outroText, batchOutroLines, singleBatch).text
        : applyBatchPlaceholders(outroText, singleBatch);

      const result = await window.remotionElectron.renderVideo({
        outputPath: dialogResult.outputPath,
        aspectRatio,
        templateId,
        titleText: resolvedTitle,
        brandName,
        brandLogoSrc,
        introText: resolvedIntro,
        outroText: resolvedOutro,
        questions: renderQuestions,
        readOptions,
        speakQuestionNumber,
        countdownSeconds,
        showExplanation,
        autoRealPhotos,
        visualMode,
        enableVfx,
        showTopicLabels,
        enableAntiRepeat,
        enableOverlayProps,
        unsplashAccessKey: unsplashAccessKey.trim() || undefined,
        voiceId,
        customIntroAudioPath,
        customOutroAudioPath,
        bgMusicEnabled,
        bgMusicTrackId,
        customMusicPath,
        bgMusicVolume,
        transitionSoundEnabled,
        voicePresets,
      });

      if (!result.cancelled) {
        setOutputPath(result.outputPath);
        setFinalLufs(result.finalLufs ?? null);
        setLastDurationSec(result.durationSec ?? null);
        setProgressPercent(100);
        setQuestionHistory((prev) => recordQuestionsInHistory(parsed.questions, prev));
        if (result.loudnessWarning) {
          setRenderWarnings([result.loudnessWarning]);
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "वीडियो बनाते समय कोई दिक्कत आ गई।";
      setErrorMessage(message);
    } finally {
      setIsRendering(false);
      setIsCancelling(false);
    }
  };

  const handleCancelClick = async () => {
    batchCancelledRef.current = true;
    setIsCancelling(true);
    setStatusMessage("रोका जा रहा है...");
    await window.remotionElectron.cancelRender();
  };

  const canRender =
    !isRendering && parsed.errors.length === 0 && parsed.questions.length > 0;

  return (
    <div className="h-screen overflow-hidden glass-app-bg text-slate-100 flex flex-col">
      {/* Subtle calm blurred ambient orbs */}
      <div className="glass-orb-emerald" aria-hidden="true" />
      <div className="glass-orb-cyan" aria-hidden="true" />

      {/* Header */}
      <header className="relative z-10 shrink-0 glass-header px-6 py-3 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-100">
              GK Quiz Video Maker
            </h1>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              Glass UI
            </span>
            <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
              {isRendering
                ? "Rendering…"
                : parsed.errors.length > 0
                  ? "Fix Errors"
                  : parsed.questions.length > 0
                    ? "Draft Saved · Ready"
                    : "Draft Ready"}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Swara / Madhur आवाज़, Auto Real Photos, Batch split और 8 templates — clean 3-step workflow
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300">
          <div className="flex items-center rounded-xl glass-pill p-0.5">
            {ASPECT_RATIO_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAspectRatio(opt.value)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                  aspectRatio === opt.value
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="glass-pill px-2.5 py-1 font-semibold text-slate-200">
            {aspectRatio === "16:9" ? "1920 × 1080" : "1080 × 1920"}
          </span>
          <span className="glass-pill px-2.5 py-1 font-semibold text-slate-200">
            सवाल: {parsed.questions.length}
          </span>
          {isMultiBatch ? (
            <span className="rounded-xl bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-1 font-semibold text-cyan-200">
              {batches.length} Videos
            </span>
          ) : null}
          <span
            className={`rounded-xl border px-2.5 py-1 font-semibold ${
              estDurationSec <= 78
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                : "bg-amber-500/15 border-amber-400/35 text-amber-300"
            }`}
          >
            ~{estDurationSec}s
          </span>
        </div>
      </header>

      {/* Main Split View */}
      <main className="relative z-10 flex-1 min-h-0 flex overflow-hidden">
        {/* Left Form */}
        <div className="flex-1 min-w-0 overflow-y-auto px-6 py-4 flex flex-col gap-3.5">
          {/* Channel Profile (dropdown + Save + Delete) */}
          <section className="glass-card px-4 py-2.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-amber-300 shrink-0">Profile:</span>
            <select
              value={selectedProfileId}
              onChange={(e) => handleSelectProfile(e.target.value)}
              className="flex-1 min-w-[160px] rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="">— नया / बिना Profile —</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              disabled={!selectedProfileId}
              onClick={handleDeleteProfile}
              className="rounded-lg bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold px-3 py-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              Delete
            </button>
          </section>

          {/* 8 Template Selector */}
          <section className="glass-card p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300">
                0. Template चुनें (8 अलग design, layout, font और timer)
              </span>
              <span className="text-[11px] text-slate-400">
                चुना गया: {QUIZ_TEMPLATES.find((t) => t.id === templateId)?.name}
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {QUIZ_TEMPLATES.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`group rounded-xl p-2 text-left border-2 cursor-pointer ${
                      selected
                        ? "border-amber-400 bg-slate-800 ring-2 ring-amber-400/35"
                        : "border-slate-700 bg-slate-950/70 hover:border-slate-500"
                    }`}
                  >
                    <div
                      className="w-full h-14 rounded-lg mb-1.5 relative overflow-hidden flex flex-col justify-between p-1.5 border border-black/15"
                      style={{background: tpl.swatchBg}}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold leading-none"
                          style={{
                            background: tpl.swatchAccent,
                            color: tpl.isLightTheme ? "#ffffff" : "#0f172a",
                          }}
                        >
                          {tpl.optionLayout === "grid-2x2" ? "2×2" : "LIST"}
                        </span>
                        {selected ? (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 leading-none">
                            ✓
                          </span>
                        ) : null}
                      </div>
                      <div className="flex gap-1">
                        <div
                          className="h-1.5 flex-1 rounded-full opacity-90"
                          style={{background: tpl.swatchText}}
                        />
                        <div
                          className="h-1.5 w-4 rounded-full"
                          style={{background: tpl.swatchAccent}}
                        />
                      </div>
                    </div>
                    <div className="text-xs font-extrabold text-white truncate">
                      {tpl.name}
                    </div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {tpl.hindiTag}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Title & Branding */}
          <section className="glass-card p-4 flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Video Title (शुरू के 2–3 sec बड़ा दिखेगा)
                </label>
                <input
                  type="text"
                  value={titleText}
                  onChange={(e) => setTitleText(e.target.value)}
                  placeholder="भारत की नदियाँ: 5 में से कितने?"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Channel नाम (ऊपर हर समय दिखेगा)
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Safar e Success"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-white">Logo:</span>{" "}
                {brandLogoSrc === DEFAULT_BRAND_LOGO_STATIC
                  ? "Default Safar e Success Emblem"
                  : logoNotice ?? "Custom Logo लगाया गया"}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUploadLogo}
                  className="rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 py-1.5 cursor-pointer"
                >
                  Logo Upload करें
                </button>
                {brandLogoSrc !== DEFAULT_BRAND_LOGO_STATIC ? (
                  <button
                    type="button"
                    onClick={() => {
                      setBrandLogoSrc(DEFAULT_BRAND_LOGO_STATIC);
                      setLogoNotice(null);
                    }}
                    className="rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 cursor-pointer"
                  >
                    Default Logo
                  </button>
                ) : null}
              </div>
            </div>
          </section>

          {/* Intro */}
          <section className="glass-card p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-300">
                1. Intro (वैकल्पिक — आवाज़ के साथ शब्द-दर-शब्द highlight)
              </label>
              {introText.trim() ? (
                <button
                  type="button"
                  onClick={() => setIntroText("")}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  साफ़ करें
                </button>
              ) : null}
            </div>
            <textarea
              rows={2}
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-sm text-white resize-y"
            />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleSelectCustomIntroAudio}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-semibold px-2.5 py-1 cursor-pointer"
              >
                अपनी Intro Audio चुनें
              </button>
              {customIntroAudioName ? (
                <span className="text-emerald-300 flex items-center gap-1.5">
                  ♪ {customIntroAudioName}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIntroAudioPath(null);
                      setCustomIntroAudioName(null);
                    }}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </span>
              ) : null}
            </div>
          </section>

          {/* Step 1 — Questions CSV / TSV */}
          <section className="glass-card p-4 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <span className="glass-step-badge">1</span>
                <span>Step 1 — सवाल / CSV (paste, Google Sheets या file चुनें)</span>
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleOpenCsv}
                  className="rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 py-1.5 cursor-pointer"
                >
                  CSV File खोलें
                </button>
                <button
                  type="button"
                  onClick={handleSaveSampleCsv}
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold px-2.5 py-1.5 cursor-pointer"
                >
                  Sample CSV save करें
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCsvText(DEFAULT_RIVERS_CSV);
                    setFileNotice("5 सवालों वाला 'भारत की नदियाँ' sample भर दिया गया।");
                  }}
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold px-2.5 py-1.5 cursor-pointer"
                >
                  5Q Sample
                </button>
              </div>
            </div>

            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-xs leading-relaxed text-white resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={
                  parsed.errors.length === 0 && parsed.questions.length > 0
                    ? "text-emerald-400 font-semibold"
                    : "text-rose-300 font-semibold"
                }
              >
                {parsed.errors.length === 0 && parsed.questions.length > 0
                  ? `✓ ${parsed.questions.length} सवाल तैयार (${
                      parsed.detectedDelimiter === "tab" ? "Google Sheets" : "CSV"
                    })`
                  : `${parsed.errors.length} error मिली`}
              </span>
              {fileNotice ? (
                <span className="text-sky-300 truncate max-w-sm">{fileNotice}</span>
              ) : null}
            </div>

            {parsed.errors.length > 0 ? (
              <div className="rounded-xl bg-rose-950/70 border border-rose-500/50 px-3.5 py-2.5 text-xs text-rose-200 flex flex-col gap-1">
                {parsed.errors.slice(0, 6).map((err, i) => (
                  <div key={i}>• {err}</div>
                ))}
              </div>
            ) : null}

            {parsed.warnings.length > 0 ? (
              <div className="rounded-xl bg-amber-950/60 border border-amber-500/50 px-3.5 py-2.5 text-xs text-amber-200 flex flex-col gap-1">
                {parsed.warnings.map((w, i) => (
                  <div key={i}>⚠ {w.message}</div>
                ))}
              </div>
            ) : null}

            {/* v0.9.0: Per-question animated SVG background topic selector */}
            {questionsWithTopics.length > 0 ? (
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teal-300">
                    सवाल का Background Topic (सवाल text से auto-detect, dropdown से बदलें)
                  </span>
                  {Object.keys(topicOverrides).length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setTopicOverrides({})}
                      className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                    >
                      सब Auto करें
                    </button>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {questionsWithTopics.map((q, idx) => {
                    const key = `${q.id}:${q.question.trim()}`;
                    const detected = detectQuestionTopic(q.question);
                    const isOverridden = Object.prototype.hasOwnProperty.call(
                      topicOverrides,
                      key,
                    );
                    const currentTopic: QuestionTopic = q.topic ?? detected;
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-2 rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="font-bold text-amber-300 shrink-0">
                          Q{idx + 1}
                        </span>
                        <span className="text-slate-200 truncate flex-1">
                          {q.question}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {isOverridden ? "manual" : "auto"}
                        </span>
                        <select
                          value={currentTopic}
                          onChange={(e) => {
                            const nextTopic = e.target.value as QuestionTopic;
                            setTopicOverrides((prev) => {
                              const copy = {...prev};
                              if (nextTopic === detected) {
                                delete copy[key];
                              } else {
                                copy[key] = nextTopic;
                              }
                              return copy;
                            });
                          }}
                          className="rounded-md bg-slate-950 border border-slate-700 focus:border-teal-400 focus:outline-none px-2 py-1 text-[11px] font-semibold text-white shrink-0"
                        >
                          {TOPIC_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* v0.5.0: Batch Split Controls + v0.7.0 Options Shuffle */}
            <div className="mt-1 rounded-xl bg-slate-950/70 border border-slate-800 p-3 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-sky-300">
                      Batch Split (कई videos एक साथ)
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={batchSplitEnabled}
                      onClick={() => setBatchSplitEnabled((v) => !v)}
                      className={`relative w-10 h-5 rounded-full cursor-pointer ${
                        batchSplitEnabled ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                          batchSplitEnabled ? "left-[22px]" : "left-[3px]"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-300">
                      Options shuffle करो
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={shuffleOptions}
                      onClick={() => setShuffleOptions((v) => !v)}
                      className={`relative w-10 h-5 rounded-full cursor-pointer ${
                        shuffleOptions ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                          shuffleOptions ? "left-[22px]" : "left-[3px]"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {batchSplitEnabled && parsed.questions.length > 0 ? (
                  <span className="text-[11px] font-bold text-emerald-300">
                    {parsed.questions.length} सवाल → {batches.length}{" "}
                    {batches.length === 1 ? "video" : "videos"} (
                    {batches.map((b) => b.questions.length).join(", ")})
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    जैसे 50 सवाल ÷ 10 = 5 videos एक folder में
                  </span>
                )}
              </div>

              {batchSplitEnabled ? (
                <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs text-slate-200">
                      <span>हर video में सवाल:</span>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={questionsPerVideo}
                        onChange={(e) => {
                          const val = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                          setQuestionsPerVideo(val);
                        }}
                        className="w-16 rounded-lg bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none px-2 py-1 text-center text-xs font-bold text-white"
                      />
                    </label>
                    <div className="flex items-center gap-1">
                      {[2, 5, 10, 15, 20].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setQuestionsPerVideo(n)}
                          className={`rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            questionsPerVideo === n
                              ? "bg-amber-500 text-slate-950"
                              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer ml-auto">
                      <input
                        type="checkbox"
                        checked={appendPartToTitle}
                        onChange={(e) => setAppendPartToTitle(e.target.checked)}
                        className="accent-amber-400"
                      />
                      <span>Title में Part नंबर जोड़ें</span>
                    </label>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Placeholders:{" "}
                    <code className="text-sky-300">{`{part}`}</code>,{" "}
                    <code className="text-sky-300">{`{total}`}</code>,{" "}
                    <code className="text-sky-300">{`{from}`}</code>,{" "}
                    <code className="text-sky-300">{`{to}`}</code> — Intro, Outro और Title में लिख सकते हैं
                    (जैसे <span className="text-slate-200">&quot;Part {`{part}`} of {`{total}`}&quot;</span>)।
                    Channel profile में placeholders वाला common text ही save रहता है।
                  </p>

                  {customIntroAudioPath || customOutroAudioPath ? (
                    <div className="rounded-lg bg-amber-950/50 border border-amber-500/40 px-2.5 py-2 text-[11px] text-amber-200 flex flex-col gap-0.5">
                      {customIntroAudioPath ? (
                        <span>
                          ⚠ Recorded Intro audio ({customIntroAudioName || "चुनी हुई file"}) सभी videos में यही लगेगी और Intro text की आवाज़ नहीं बनेगी।
                        </span>
                      ) : null}
                      {customOutroAudioPath ? (
                        <span>
                          ⚠ Recorded Outro audio ({customOutroAudioName || "चुनी हुई file"}) सभी videos में यही लगेगी और Outro text की आवाज़ नहीं बनेगी।
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-amber-300">
                        हर video का intro (optional — एक line = एक video)
                      </span>
                      <textarea
                        rows={3}
                        value={batchIntroLines}
                        onChange={(e) => setBatchIntroLines(e.target.value)}
                        placeholder={"Part 1 के लिए अलग intro\nPart 2 के लिए अलग intro\n(खाली line या कम line होने पर common intro लगेगा)"}
                        className="w-full rounded-lg bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none px-2.5 py-1.5 text-xs text-white resize-y"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-amber-300">
                        हर video का outro (optional — एक line = एक video)
                      </span>
                      <textarea
                        rows={3}
                        value={batchOutroLines}
                        onChange={(e) => setBatchOutroLines(e.target.value)}
                        placeholder={"Part 1 के लिए अलग outro\nPart 2 के लिए अलग outro\n(खाली line या कम line होने पर common outro लगेगा)"}
                        className="w-full rounded-lg bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none px-2.5 py-1.5 text-xs text-white resize-y"
                      />
                    </label>
                  </div>

                  {batchPreviewPlan.length > 0 ? (
                    <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-2 flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                      <div className="text-[11px] font-bold text-emerald-300">
                        हर video को मिलने वाला Intro / Outro ({batchPreviewPlan.length} Parts):
                      </div>
                      {batchPreviewPlan.map(({batch, title, intro, outro}) => (
                        <div
                          key={batch.partNumber}
                          className="rounded-md bg-slate-950/80 border border-slate-800/90 px-2 py-1.5 text-[11px] flex flex-col gap-0.5"
                        >
                          <div className="font-bold text-sky-300">
                            Part {batch.partNumber}/{batch.totalParts} (Q{batch.startQuestionIndex}–{batch.endQuestionIndex})
                            {title ? <span className="text-slate-300 font-normal"> · {title}</span> : null}
                          </div>
                          <div className="text-slate-200 break-words">
                            <span className="font-semibold text-amber-300">Intro:</span>{" "}
                            {customIntroAudioPath ? (
                              <span className="text-amber-200">
                                Recorded audio ({customIntroAudioName || "file"}) — text की आवाज़ नहीं बनेगी
                              </span>
                            ) : (
                              <>
                                <span className="text-[10px] text-slate-400 mr-1">
                                  [{intro.isCustom ? "अपना" : "common"}]
                                </span>
                                {intro.text || "— (खाली)"}
                              </>
                            )}
                          </div>
                          <div className="text-slate-200 break-words">
                            <span className="font-semibold text-amber-300">Outro:</span>{" "}
                            {customOutroAudioPath ? (
                              <span className="text-amber-200">
                                Recorded audio ({customOutroAudioName || "file"}) — text की आवाज़ नहीं बनेगी
                              </span>
                            ) : (
                              <>
                                <span className="text-[10px] text-slate-400 mr-1">
                                  [{outro.isCustom ? "अपना" : "common"}]
                                </span>
                                {outro.text || "— (खाली)"}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>

          {/* Outro */}
          <section className="glass-card p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-300">
                3. Outro (वैकल्पिक — आवाज़ के साथ शब्द-दर-शब्द highlight)
              </label>
              {outroText.trim() ? (
                <button
                  type="button"
                  onClick={() => setOutroText("")}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  साफ़ करें
                </button>
              ) : null}
            </div>
            <textarea
              rows={2}
              value={outroText}
              onChange={(e) => setOutroText(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-sm text-white resize-y"
            />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleSelectCustomOutroAudio}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-semibold px-2.5 py-1 cursor-pointer"
              >
                अपनी Outro Audio चुनें
              </button>
              {customOutroAudioName ? (
                <span className="text-emerald-300 flex items-center gap-1.5">
                  ♪ {customOutroAudioName}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomOutroAudioPath(null);
                      setCustomOutroAudioName(null);
                    }}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </span>
              ) : null}
            </div>
          </section>

          {/* Expressive Voice Sliders (Swara / Madhur) + Options & Explanation Toggle */}
          <section className="glass-card p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-amber-300">
                  4. आवाज़ settings (Hindi TTS)
                </span>
                <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setVoiceId("hi-IN-SwaraNeural")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      voiceId === "hi-IN-SwaraNeural"
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Swara (Female)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceId("hi-IN-MadhurNeural")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      voiceId === "hi-IN-MadhurNeural"
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Madhur (Male)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVoiceSliders((v) => !v)}
                  className="text-[11px] text-sky-300 hover:text-sky-200 underline cursor-pointer"
                >
                  {showVoiceSliders ? "छुपाएँ" : "Sliders खोलें"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const fresh = cloneDefaultPresets();
                    setVoicePresets(fresh);
                    try {
                      window.localStorage.setItem(
                        VOICE_PRESETS_VERSION_KEY,
                        VOICE_PRESETS_SCHEMA_VERSION,
                      );
                      window.localStorage.removeItem(VOICE_PRESETS_STORAGE_KEY);
                    } catch {
                      // ignore
                    }
                  }}
                  className="text-[11px] rounded-md bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-slate-300 cursor-pointer"
                >
                  Default वापस करें
                </button>
                <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    Explanation
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showExplanation}
                    onClick={() => setShowExplanation((v) => !v)}
                    className={`relative w-10 h-5 rounded-full cursor-pointer ${
                      showExplanation ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                        showExplanation ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    Auto Real Photos (Wikimedia)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoRealPhotos}
                    onClick={() => setAutoRealPhotos((v) => !v)}
                    className={`relative w-10 h-5 rounded-full cursor-pointer ${
                      autoRealPhotos ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                        autoRealPhotos ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    &quot;प्रश्न 1&quot; बोलें
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={speakQuestionNumber}
                    onClick={() => setSpeakQuestionNumber((v) => !v)}
                    className={`relative w-10 h-5 rounded-full cursor-pointer ${
                      speakQuestionNumber ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                        speakQuestionNumber ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    Options पढ़ना
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={readOptions}
                    onClick={() => setReadOptions((v) => !v)}
                    className={`relative w-10 h-5 rounded-full cursor-pointer ${
                      readOptions ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                        readOptions ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    Countdown:
                  </span>
                  {COUNTDOWN_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setCountdownSeconds(sec)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                        countdownSeconds === sec
                          ? "bg-amber-500 text-slate-950"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {showVoiceSliders ? (
              <div className="flex flex-col gap-2">
                {VOICE_PARTS.map((part) => {
                  const p = voicePresets[part.key];
                  return (
                    <div
                      key={part.key}
                      className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2 grid grid-cols-1 lg:grid-cols-12 gap-2 items-center"
                    >
                      <div className="lg:col-span-3">
                        <div className="text-xs font-bold text-white">{part.label}</div>
                        <div className="text-[10px] text-slate-400">
                          Default: {part.hint}
                        </div>
                      </div>

                      <label className="lg:col-span-3 flex flex-col text-[10px] text-slate-300">
                        <span className="flex justify-between">
                          <span>Rate</span>
                          <b className="text-amber-300">
                            {p.rate >= 0 ? `+${p.rate}%` : `${p.rate}%`}
                          </b>
                        </span>
                        <input
                          type="range"
                          min={-15}
                          max={60}
                          step={1}
                          value={p.rate}
                          onChange={(e) =>
                            updatePartProsody(part.key, "rate", Number(e.target.value))
                          }
                          className="accent-amber-400"
                        />
                      </label>

                      <label className="lg:col-span-3 flex flex-col text-[10px] text-slate-300">
                        <span className="flex justify-between">
                          <span>Pitch</span>
                          <b className="text-sky-300">
                            {p.pitch >= 0 ? `+${p.pitch}Hz` : `${p.pitch}Hz`}
                          </b>
                        </span>
                        <input
                          type="range"
                          min={-10}
                          max={20}
                          step={1}
                          value={p.pitch}
                          onChange={(e) =>
                            updatePartProsody(part.key, "pitch", Number(e.target.value))
                          }
                          className="accent-sky-400"
                        />
                      </label>

                      <label className="lg:col-span-3 flex flex-col text-[10px] text-slate-300">
                        <span className="flex justify-between">
                          <span>Volume</span>
                          <b className="text-emerald-300">
                            {p.volume >= 0 ? `+${p.volume}%` : `${p.volume}%`}
                          </b>
                        </span>
                        <input
                          type="range"
                          min={-15}
                          max={25}
                          step={1}
                          value={p.volume}
                          onChange={(e) =>
                            updatePartProsody(part.key, "volume", Number(e.target.value))
                          }
                          className="accent-emerald-400"
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </section>

          {/* 5. Music (4 Monetize-Safe CC0 Tracks + License + Volume + Custom File) & Transition SFX */}
          <section className="glass-card p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300">
                5. Background Music (4 Monetize-Safe Tracks) और Transition Sound
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    Transition Sound (Whoosh)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={transitionSoundEnabled}
                    onClick={() => setTransitionSoundEnabled((v) => !v)}
                    className={`relative w-10 h-5 rounded-full cursor-pointer ${
                      transitionSoundEnabled ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                        transitionSoundEnabled ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1">
                  <span className="text-[11px] font-bold text-slate-200">
                    Background Music
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={bgMusicEnabled}
                    onClick={() => setBgMusicEnabled((v) => !v)}
                    className={`relative w-10 h-5 rounded-full cursor-pointer ${
                      bgMusicEnabled ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] ${
                        bgMusicEnabled ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {bgMusicEnabled ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {BUILTIN_MUSIC_TRACKS.map((track) => {
                    const selected = bgMusicTrackId === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`rounded-xl p-2.5 border-2 flex flex-col gap-1 ${
                          selected
                            ? "border-emerald-400 bg-emerald-950/35"
                            : "border-slate-700 bg-slate-950/70 hover:border-slate-500"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setBgMusicTrackId(track.id)}
                          className="w-full text-left cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-white truncate">
                              {selected ? "● " : ""}
                              {track.name}
                            </span>
                            <span className="text-[10px] font-bold text-amber-300 shrink-0">
                              {track.bpm} BPM
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 mt-0.5">
                            {track.hindiTag}
                          </div>
                        </button>
                        <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-800/80">
                          <span className="text-emerald-300 font-semibold">
                            YouTube · Insta · FB OK
                          </span>
                          <a
                            href={track.licenseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-300 hover:text-sky-200 underline"
                          >
                            CC0 License ↗
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Custom music file picker + Volume Slider */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={handleSelectMusicFile}
                      className="rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 py-1.5 cursor-pointer"
                    >
                      अपनी Music File चुनें
                    </button>
                    {bgMusicTrackId === "custom" && customMusicName ? (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-300 max-w-[200px]">
                        <span className="truncate font-semibold">♪ {customMusicName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setBgMusicTrackId(DEFAULT_MUSIC_TRACK_ID);
                            setCustomMusicPath(null);
                            setCustomMusicName(null);
                          }}
                          className="text-slate-400 hover:text-white cursor-pointer"
                          title="हटाएँ"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <a
                        href={REPO_MUSIC_LICENSE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-sky-300 hover:text-sky-200 underline"
                      >
                        सभी Licenses देखें ↗
                      </a>
                    )}
                  </div>

                  <label className="flex flex-col text-[10px] text-slate-300 min-w-[190px] flex-1 max-w-[260px]">
                    <span className="flex justify-between">
                      <span>Music Volume (बोलते समय auto-धीमा)</span>
                      <b className="text-emerald-300">{bgMusicVolume}%</b>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={bgMusicVolume}
                      onChange={(e) => setBgMusicVolume(Number(e.target.value))}
                      className="accent-emerald-400"
                    />
                  </label>
                </div>
              </>
            ) : (
              <div className="text-[11px] text-slate-400">
                Background music बंद है। चालू करने पर 4 CC0 monetize-safe tracks या अपनी file चुन सकते हैं।
              </div>
            )}
          </section>

          {/* Step 2 — Quick Settings: Visual Mode & Effect Switches */}
          <section className="glass-card px-4 py-3.5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <span className="glass-step-badge">2</span>
                <span>Step 2 — Visual Mode &amp; Quick Settings</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-xl glass-pill p-0.5">
                  {ASPECT_RATIO_OPTIONS.map((opt) => (
                    <button
                      key={`quick-${opt.value}`}
                      type="button"
                      onClick={() => setAspectRatio(opt.value)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                        aspectRatio === opt.value
                          ? "bg-emerald-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {opt.value}
                    </button>
                  ))}
                </div>
                <span className="glass-pill px-3 py-1 text-[11px] font-bold text-slate-200">
                  {isMultiBatch ? `Batch (${batches.length} Videos)` : "Single Video"}
                </span>
              </div>
            </div>

            {/* 3-option Visual Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                {id: "cartoon", label: "2D Cartoon Animation", sub: "Offline 22 rich SVG scenes"},
                {id: "photo", label: "Online Real Photos", sub: "Unsplash / Wikimedia JPEG"},
                {id: "auto", label: "Auto (Photo + 2D)", sub: "Photo try, 2D fallback"},
              ] as const).map((mode) => {
                const active = visualMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setVisualMode(mode.id)}
                    className={`rounded-xl border px-3 py-2 text-left cursor-pointer transition-colors ${
                      active
                        ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100 shadow-sm"
                        : "glass-pill text-slate-300 hover:text-white hover:border-white/20"
                    }`}
                  >
                    <div className="text-xs font-extrabold">{mode.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{mode.sub}</div>
                  </button>
                );
              })}
            </div>

            {/* Optional Unsplash Access Key (shown in photo & auto modes) */}
            {visualMode === "photo" || visualMode === "auto" ? (
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-black/20 border border-white/10 px-3 py-2">
                <label className="text-[11px] font-bold text-slate-200 shrink-0">
                  Unsplash Access Key (optional — clean HD photos)
                </label>
                <input
                  type="password"
                  value={unsplashAccessKey}
                  onChange={(e) => setUnsplashAccessKey(e.target.value)}
                  placeholder="Client-ID paste करें (local auto-save)"
                  autoComplete="off"
                  className="flex-1 min-w-[180px] rounded-lg bg-slate-950/70 border border-white/10 focus:border-emerald-400 focus:outline-none px-2.5 py-1 text-xs text-slate-100 placeholder:text-slate-500"
                />
                {unsplashAccessKey.trim() ? (
                  <button
                    type="button"
                    onClick={() => setUnsplashAccessKey("")}
                    className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1 text-[11px] text-slate-300 cursor-pointer"
                  >
                    Clear
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    Key nahi hai to Wikimedia JPEG-only fallback chalega.
                  </span>
                )}
              </div>
            ) : null}

            {/* 4 Effect Toggle Switches (2x2 compact Glass grid, auto-saved to localStorage) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                {
                  label: "Moving VFX (Waves / Mist / Stars)",
                  checked: enableVfx,
                  toggle: () => setEnableVfx((v) => !v),
                },
                {
                  label: "Topic Chip & Signboard (📍 भारत / बिहार)",
                  checked: showTopicLabels,
                  toggle: () => setShowTopicLabels((v) => !v),
                },
                {
                  label: "Anti-Repeat (Mood / Camera / Landmark)",
                  checked: enableAntiRepeat,
                  toggle: () => setEnableAntiRepeat((v) => !v),
                },
                {
                  label: "Question Overlay Props (Arrow / Pin / Timeline / Medal)",
                  checked: enableOverlayProps,
                  toggle: () => setEnableOverlayProps((v) => !v),
                },
              ].map((sw) => (
                <div
                  key={sw.label}
                  className="flex items-center justify-between gap-2 glass-pill px-3 py-2"
                >
                  <span className="text-[11px] font-bold text-slate-200 leading-tight">
                    {sw.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={sw.checked}
                    onClick={sw.toggle}
                    className={`relative shrink-0 w-10 h-5 rounded-full cursor-pointer transition-colors ${
                      sw.checked ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all ${
                        sw.checked ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Step 3 — Generate / Export Bar */}
          <section className="glass-card p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <span className="glass-step-badge">3</span>
                <span>Step 3 — Generate Video</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {canRender ? "सब तैयार है — MP4 बनाएँ" : "सवाल check करें"}
              </span>
            </div>
            {duplicateQuestions.length > 0 ? (
              <div className="rounded-xl bg-amber-950/50 border border-amber-400/35 px-3.5 py-2 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  ⚠ <b>चेतावनी:</b> {duplicateQuestions.length} सवाल पहले भी बन चुके हैं (जैसे: &quot;
                  {duplicateQuestions[0].slice(0, 60)}
                  {duplicateQuestions[0].length > 60 ? "…" : ""}&quot;)। Video फिर भी बनाई जा सकती है।
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearQuestionHistory();
                    setQuestionHistory([]);
                    setStatusMessage("सवाल history साफ़ कर दी गई।");
                  }}
                  className="rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 px-2.5 py-1 text-[11px] font-bold text-amber-100 cursor-pointer shrink-0"
                >
                  History साफ़ करें
                </button>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!canRender || isRenderingThumbnail}
                onClick={handleRenderClick}
                className="flex-1 rounded-xl glass-cta font-extrabold text-base py-3 px-5 cursor-pointer disabled:cursor-not-allowed"
              >
                {isRendering
                  ? batchTotalCount > 1
                    ? `Video ${batchCurrentIndex}/${batchTotalCount} बन रही है...`
                    : "Video बन रही है..."
                  : isMultiBatch
                    ? `${batches.length} Videos बनाएँ (Folder चुनें)`
                    : aspectRatio === "16:9"
                      ? "16:9 Long Video बनाएँ (Save MP4)"
                      : "9:16 Shorts Video बनाएँ (Save MP4)"}
              </button>
              <button
                type="button"
                disabled={isRendering || isRenderingThumbnail}
                onClick={handleThumbnailClick}
                className="rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 disabled:opacity-40 text-cyan-100 font-bold text-sm py-3 px-4 cursor-pointer disabled:cursor-not-allowed shrink-0 transition-colors"
              >
                {isRenderingThumbnail ? "Thumbnail बन रहा..." : "Thumbnail बनाएँ"}
              </button>
              {isRendering ? (
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCancelClick}
                  className="rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 text-white font-bold text-sm py-3 px-5 cursor-pointer"
                >
                  {isCancelling ? "रोक रहे हैं..." : "Cancel"}
                </button>
              ) : null}
            </div>

            {/* Thumbnail Topic Image (PNG/JPG/WebP) */}
            <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2 text-xs">
              <button
                type="button"
                onClick={handleSelectTopicImage}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-semibold px-3 py-1.5 cursor-pointer shrink-0"
              >
                {topicImageSrc ? "Topic Image बदलें" : "Thumbnail Topic Image चुनें"}
              </button>
              {topicImageSrc ? (
                <>
                  {/* eslint-disable-next-line @remotion/warn-native-media-tag */}
                  <img
                    src={topicImageSrc}
                    alt="Topic preview"
                    className="w-12 h-12 rounded-lg object-cover border border-amber-400/50 shrink-0"
                  />
                  <span className="text-emerald-300 truncate max-w-[200px]">
                    {topicImageName || "Topic image चुनी गई"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTopicImageSrc(null);
                      setTopicImageName(null);
                    }}
                    className="rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-semibold px-2.5 py-1 text-[11px] cursor-pointer ml-auto"
                  >
                    हटाएँ
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-slate-400">
                  PNG/JPG/WebP (वैकल्पिक — {aspectRatio === "16:9" ? "दाईं तरफ़" : "title के ऊपर"} दिखेगी; न चुनें तो पहले जैसा thumbnail)
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-300 font-medium truncate">{statusMessage}</span>
              {progressStage ? (
                <span className="text-amber-300 font-bold shrink-0">
                  {batchTotalCount > 1 && isRendering
                    ? `Video ${batchCurrentIndex}/${batchTotalCount} · `
                    : ""}
                  {STAGE_LABELS[progressStage]}: {progressPercent}%
                </span>
              ) : null}
            </div>
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                style={{width: `${progressPercent}%`}}
              />
            </div>

            {errorMessage ? (
              <div className="rounded-xl bg-rose-950/70 border border-rose-500/50 px-3.5 py-2 text-xs text-rose-200">
                <b>Error:</b> {errorMessage}
              </div>
            ) : null}

            {renderWarnings.length > 0 ? (
              <div className="rounded-xl bg-amber-950/70 border border-amber-500/50 px-3.5 py-2 text-xs text-amber-200 flex flex-col gap-1">
                <b>चेतावनी ({renderWarnings.length}):</b>
                {renderWarnings.map((w, i) => (
                  <div key={i}>• {w}</div>
                ))}
              </div>
            ) : null}

            {outputPath ? (
              <div className="rounded-xl bg-emerald-950/70 border border-emerald-500/50 px-3.5 py-2.5 text-xs text-emerald-200 flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold">
                    {batchCompletedFiles.length > 1
                      ? `✓ सभी ${batchCompletedFiles.length} Videos तैयार हैं!`
                      : "✓ Video तैयार है!"}
                    {typeof lastDurationSec === "number"
                      ? ` (${lastDurationSec.toFixed(1)}s)`
                      : ""}
                    {typeof finalLufs === "number"
                      ? ` · आवाज़: ${finalLufs.toFixed(1)} LUFS`
                      : ""}
                  </div>
                  {batchOutputFolder ? (
                    <button
                      type="button"
                      onClick={() => void window.remotionElectron.openFolder(batchOutputFolder)}
                      className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 cursor-pointer"
                    >
                      Folder खोलें
                    </button>
                  ) : null}
                </div>
                <div className="text-emerald-300/90 break-all">{outputPath}</div>
                {batchCompletedFiles.length > 1 ? (
                  <div className="text-[11px] text-emerald-200/85 mt-1 max-h-24 overflow-y-auto">
                    {batchCompletedFiles.map((f, i) => (
                      <div key={f} className="truncate">
                        {i + 1}. {f}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Live Preview */}
        <aside className="w-[368px] shrink-0 border-l border-white/10 bg-[#081116]/55 backdrop-blur-xl px-5 py-4 flex flex-col items-center gap-3 overflow-y-auto">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Live Animated Preview</h2>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[11px] text-emerald-300 font-semibold">
              {aspectRatio === "16:9" ? "16:9 Long" : "9:16 Shorts"}
            </span>
          </div>

          <div
            className={`${
              aspectRatio === "16:9" ? "w-[330px]" : "w-[300px]"
            } rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-black/50 bg-black`}
          >
            <Player
              key={aspectRatio}
              ref={playerRef}
              component={QuizVideo}
              inputProps={previewProps}
              durationInFrames={previewProps.totalDurationFrames}
              fps={previewProps.fps}
              compositionWidth={aspectRatio === "16:9" ? 1920 : 1080}
              compositionHeight={aspectRatio === "16:9" ? 1080 : 1920}
              style={
                aspectRatio === "16:9"
                  ? {width: 330, height: 186}
                  : {width: 300, height: 533}
              }
              controls
              loop
              clickToPlay
              acknowledgeRemotionLicense
            />
          </div>

          <div className="w-full flex flex-wrap gap-1.5 justify-center">
            <button
              type="button"
              onClick={() => seekPreviewToFrame(10)}
              className="rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 px-2 py-1 text-[11px] font-bold text-amber-200 cursor-pointer"
            >
              Title/Intro
            </button>
            {previewProps.questions.slice(0, 5).map((q) => (
              <React.Fragment key={`jump-${q.index}`}>
                <button
                  type="button"
                  onClick={() =>
                    seekPreviewToFrame(q.totalStartFrame + q.questionStartFrame + 12)
                  }
                  className="rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 px-1.5 py-1 text-[10px] font-semibold text-slate-200 cursor-pointer"
                >
                  Q{q.index}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    seekPreviewToFrame(q.totalStartFrame + q.countdownStartFrame + 15)
                  }
                  className="rounded-md bg-yellow-900/40 hover:bg-yellow-800/60 border border-yellow-500/40 px-1.5 py-1 text-[10px] font-semibold text-yellow-200 cursor-pointer"
                >
                  T{q.index}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    seekPreviewToFrame(q.totalStartFrame + q.dingStartFrame + 12)
                  }
                  className="rounded-md bg-emerald-900/50 hover:bg-emerald-800/60 border border-emerald-600/40 px-1.5 py-1 text-[10px] font-semibold text-emerald-200 cursor-pointer"
                >
                  ✓{q.index}
                </button>
              </React.Fragment>
            ))}
            {previewProps.outro ? (
              <button
                type="button"
                onClick={() => seekPreviewToFrame(previewProps.outro?.startFrame ?? 0)}
                className="rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 px-2 py-1 text-[11px] font-bold text-emerald-200 cursor-pointer"
              >
                Outro
              </button>
            ) : null}
          </div>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            यहाँ Title, Safar e Success logo, word highlight, sliding options, बड़ा timer
            और confetti तुरंत देखें। असली Swara आवाज़ व <b>-14 LUFS</b> final MP4 में जुड़ते हैं।
          </p>
        </aside>
      </main>
    </div>
  );
};
