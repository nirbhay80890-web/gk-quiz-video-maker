export type OptionLetter = "A" | "B" | "C" | "D";

export type QuizQuestionInput = {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: OptionLetter;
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
  rate: number; // percentage, e.g. 34 => "+34%"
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

export const VOICE_PRESETS_SCHEMA_VERSION = "0.3.2";

export const DEFAULT_VOICE_PRESETS: VoicePresets = {
  intro: {rate: 38, pitch: 8, volume: 0},
  question: {rate: 34, pitch: 4, volume: 0},
  options: {rate: 36, pitch: 0, volume: 0},
  answer: {rate: 32, pitch: 10, volume: 10},
  outro: {rate: 30, pitch: 4, volume: 0},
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

  totalStartFrame: number;
  totalDurationFrames: number;

  qNumStartFrame: number; // relative to question start
  qNumDurationFrames: number;
  qNumAudio: AudioClipTiming;

  questionStartFrame: number; // relative to question start
  questionDurationFrames: number;
  questionAudio: AudioClipTiming;

  optionStartFrames: [number, number, number, number]; // relative to question start
  optionDurationFrames: [number, number, number, number];
  optionAudios: [AudioClipTiming, AudioClipTiming, AudioClipTiming, AudioClipTiming];

  countdownStartFrame: number; // relative to question start
  countdownDurationFrames: number;

  dingStartFrame: number; // relative to question start (before answer speech!)
  answerStartFrame: number; // relative to question start
  answerDurationFrames: number;
  answerAudio: AudioClipTiming;

  holdAfterAnswerFrames: number;
};

export type QuizVideoProps = {
  fps: number;
  width: number;
  height: number;
  readOptions: boolean;
  speakQuestionNumber?: boolean;
  bgMusicEnabled?: boolean;
  bgMusicFile?: string;
  totalDurationFrames: number;
  tickSoundFile: string;
  dingSoundFile: string;
  titleText: string;
  brandName: string;
  brandLogoSrc: string; // staticFile path or data: URL
  titleOnlyDurationFrames: number; // used when intro text is empty
  intro: PreparedCardSection | null;
  outro: PreparedCardSection | null;
  questions: PreparedQuestion[];
  isPreview?: boolean;
};
