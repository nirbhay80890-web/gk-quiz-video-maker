import type {QuestionTopic} from "./backgrounds/types";

export type OptionLetter = "A" | "B" | "C" | "D";

export type VoiceId = "hi-IN-SwaraNeural" | "hi-IN-MadhurNeural";
export const DEFAULT_VOICE_ID: VoiceId = "hi-IN-SwaraNeural";

export type AspectRatio = "9:16" | "16:9";
export const DEFAULT_ASPECT_RATIO: AspectRatio = "9:16";
export const ASPECT_RATIO_OPTIONS: ReadonlyArray<{
  value: AspectRatio;
  label: string;
  width: number;
  height: number;
}> = [
  {value: "9:16", label: "9:16 Shorts", width: 1080, height: 1920},
  {value: "16:9", label: "16:9 Long", width: 1920, height: 1080},
];

export function getDimensionsForAspectRatio(ratio: AspectRatio = DEFAULT_ASPECT_RATIO): {
  width: number;
  height: number;
} {
  return ratio === "16:9"
    ? {width: 1920, height: 1080}
    : {width: 1080, height: 1920};
}

export type CountdownSeconds = 3 | 5 | 10;
export const COUNTDOWN_OPTIONS: CountdownSeconds[] = [3, 5, 10];
export const DEFAULT_COUNTDOWN_SECONDS: CountdownSeconds = 3;

export type TemplateId =
  | "tv-quiz-show"
  | "neon"
  | "chalkboard"
  | "exam-paper"
  | "minimal-white"
  | "tiranga"
  | "space"
  | "sports-scoreboard";

export const DEFAULT_TEMPLATE_ID: TemplateId = "tv-quiz-show";

export type SceneType =
  | "river"
  | "dam"
  | "sea"
  | "mountain"
  | "space"
  | "tech"
  | "history"
  | "general"
  | "polity"
  | "map"
  | "physics"
  | "chemistry"
  | "biology"
  | "economy"
  | "culture"
  | "sports"
  | "awards"
  | "defence"
  | "environment"
  | "transport"
  | "agriculture"
  | "current";

export type QuizQuestionInput = {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: OptionLetter;
  explanation?: string;
  topic?: QuestionTopic;
  scene?: SceneType;
  image?: string;
};

export type WordTiming = {
  text: string;
  startSec: number; // relative to clip audio start (after silence trim)
  endSec: number;
};

export type AudioClipTiming = {
  src: string;
  durationSec: number;
  words: WordTiming[];
};

export type PartProsody = {
  rate: number; // percentage, e.g. 24 => "+24%"
  pitch: number; // Hz, e.g. 4 => "+4Hz"
  volume: number; // percentage, e.g. 10 => "+10%"
};

export type VoicePresets = {
  intro: PartProsody;
  question: PartProsody;
  options: PartProsody;
  answer: PartProsody;
  outro: PartProsody;
};

export const VOICE_PRESETS_SCHEMA_VERSION = "0.4.0";

// Lowered by 10% from v0.3.2 per user request
export const DEFAULT_VOICE_PRESETS: VoicePresets = {
  intro: {rate: 28, pitch: 8, volume: 0},
  question: {rate: 24, pitch: 4, volume: 0},
  options: {rate: 26, pitch: 0, volume: 0},
  answer: {rate: 22, pitch: 10, volume: 10},
  outro: {rate: 20, pitch: 4, volume: 0},
};

export const DEFAULT_BG_MUSIC_STATIC = "music/quiz-bg.wav";

export type PreparedCardSection = {
  text: string;
  startFrame: number;
  durationFrames: number;
  audio: AudioClipTiming;
};

export type PreparedQuestion = {
  index: number; // 1-based
  question: string;
  options: [string, string, string, string];
  answer: OptionLetter;
  answerIndex: number; // 0..3
  explanation?: string;
  topic?: QuestionTopic;
  scene?: SceneType;
  image?: string;

  totalStartFrame: number;
  totalDurationFrames: number;

  qNumStartFrame: number;
  qNumDurationFrames: number;
  qNumAudio: AudioClipTiming;

  questionStartFrame: number;
  questionDurationFrames: number;
  questionAudio: AudioClipTiming;

  optionStartFrames: [number, number, number, number];
  optionDurationFrames: [number, number, number, number];
  optionAudios: [AudioClipTiming, AudioClipTiming, AudioClipTiming, AudioClipTiming];

  countdownStartFrame: number;
  countdownDurationFrames: number;

  dingStartFrame: number;
  answerStartFrame: number;
  answerDurationFrames: number;
  answerAudio: AudioClipTiming;

  explanationStartFrame?: number;
  explanationDurationFrames?: number;
  explanationAudio?: AudioClipTiming;

  holdAfterAnswerFrames: number;
};

export type VisualMode = "cartoon" | "photo" | "auto";

export type QuizVideoProps = {
  fps: number;
  width: number;
  height: number;
  templateId?: TemplateId;
  readOptions: boolean;
  speakQuestionNumber?: boolean;
  showExplanation?: boolean;
  visualMode?: VisualMode;
  enableVfx?: boolean;
  showTopicLabels?: boolean;
  enableAntiRepeat?: boolean;
  enableOverlayProps?: boolean;
  bgMusicEnabled?: boolean;
  bgMusicFile?: string;
  bgMusicIsExternalUrl?: boolean;
  bgMusicVolume?: number; // 0..100 (default 50)
  transitionSoundEnabled?: boolean;
  transitionSoundFile?: string;
  totalDurationFrames: number;
  tickSoundFile: string;
  dingSoundFile: string;
  titleText: string;
  brandName: string;
  brandLogoSrc: string;
  titleOnlyDurationFrames: number;
  intro: PreparedCardSection | null;
  outro: PreparedCardSection | null;
  questions: PreparedQuestion[];
  isPreview?: boolean;
};
