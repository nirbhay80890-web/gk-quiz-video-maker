export type OptionLetter = "A" | "B" | "C" | "D";

export type QuizQuestionInput = {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: OptionLetter;
};

export type AudioClipTiming = {
  src: string;
  durationSec: number;
};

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
  totalDurationFrames: number;
  tickSoundFile: string;
  dingSoundFile: string;
  intro: PreparedCardSection | null;
  outro: PreparedCardSection | null;
  questions: PreparedQuestion[];
  isPreview?: boolean;
};
