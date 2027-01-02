import type {BgMusicTrackId} from "../remotion/music";
import type {
  AspectRatio,
  CountdownSeconds,
  QuizQuestionInput,
  TemplateId,
  VoiceId,
  VoicePresets,
} from "../remotion/types";

export const RENDER_VIDEO_CHANNEL = "remotion-electron:render-video";
export const RENDER_THUMBNAIL_CHANNEL = "remotion-electron:render-thumbnail";
export const RENDER_PROGRESS_CHANNEL = "remotion-electron:render-progress";
export const SELECT_RENDER_OUTPUT_CHANNEL = "remotion-electron:select-render-output";
export const SELECT_THUMBNAIL_OUTPUT_CHANNEL = "remotion-electron:select-thumbnail-output";
export const SELECT_THUMBNAIL_IMAGE_CHANNEL = "remotion-electron:select-thumbnail-image";
export const SELECT_OUTPUT_FOLDER_CHANNEL = "remotion-electron:select-output-folder";
export const CANCEL_RENDER_CHANNEL = "remotion-electron:cancel-render";
export const SELECT_CSV_FILE_CHANNEL = "remotion-electron:select-csv-file";
export const SAVE_SAMPLE_CSV_CHANNEL = "remotion-electron:save-sample-csv";
export const SELECT_LOGO_FILE_CHANNEL = "remotion-electron:select-logo-file";
export const SELECT_MUSIC_FILE_CHANNEL = "remotion-electron:select-music-file";
export const OPEN_PATH_CHANNEL = "remotion-electron:open-path";
export const RENDER_CANCELLED_MESSAGE = "वीडियो बनाना रोक दिया गया।";

export type RenderRequest = {
  outputPath: string;
  aspectRatio?: AspectRatio;
  templateId: TemplateId;
  titleText: string;
  brandName: string;
  brandLogoSrc: string;
  introText: string;
  outroText: string;
  questions: QuizQuestionInput[];
  readOptions: boolean;
  speakQuestionNumber: boolean;
  countdownSeconds?: CountdownSeconds;
  showExplanation?: boolean;
  autoRealPhotos?: boolean;
  visualMode?: "cartoon" | "photo" | "auto";
  enableVfx?: boolean;
  showTopicLabels?: boolean;
  enableAntiRepeat?: boolean;
  enableOverlayProps?: boolean;
  unsplashAccessKey?: string;
  voiceId?: VoiceId;
  customIntroAudioPath?: string | null;
  customOutroAudioPath?: string | null;
  bgMusicEnabled: boolean;
  bgMusicTrackId: BgMusicTrackId;
  customMusicPath: string | null;
  bgMusicVolume: number; // 0..100
  transitionSoundEnabled: boolean;
  voicePresets: VoicePresets;
  skipReveal?: boolean;
  avoidOverwrite?: boolean;
};

export type ThumbnailRequest = {
  outputPath: string;
  aspectRatio?: AspectRatio;
  templateId: TemplateId;
  titleText: string;
  brandName: string;
  brandLogoSrc: string;
  topicImageSrc?: string | null;
  partLabel?: string;
  questionCount?: number;
  skipReveal?: boolean;
  avoidOverwrite?: boolean;
};

export type ThumbnailResult = {
  outputPath: string;
};

export type RenderResult =
  | {
      cancelled: false;
      outputPath: string;
      usedSilentFallback?: boolean;
      finalLufs?: number | null;
      durationSec?: number;
      loudnessWarning?: string;
    }
  | {
      cancelled: true;
      outputPath: null;
    };

export type SaveDialogResult = {
  canceled: boolean;
  outputPath: string | null;
};

export type SelectFolderResult = {
  canceled: boolean;
  folderPath: string | null;
};

export type OpenCsvResult = {
  canceled: boolean;
  filePath: string | null;
  content: string | null;
  error?: string;
};

export type OpenLogoResult = {
  canceled: boolean;
  filePath: string | null;
  dataUrl: string | null;
  error?: string;
};

export type OpenMusicResult = {
  canceled: boolean;
  filePath: string | null;
  fileName: string | null;
  error?: string;
};

export type CancelRenderResult = {
  didCancel: boolean;
};

export type RenderUpdate =
  | {
      type: "status";
      message: string;
    }
  | {
      type: "progress";
      stage: "tts" | "browser-download" | "bundling" | "rendering" | "normalizing";
      progress: number;
    };

export type RemotionElectronApi = {
  selectRenderOutput: (aspectRatio?: AspectRatio) => Promise<SaveDialogResult>;
  selectThumbnailOutput: (defaultName?: string) => Promise<SaveDialogResult>;
  selectThumbnailImage: () => Promise<OpenLogoResult>;
  selectOutputFolder: () => Promise<SelectFolderResult>;
  selectCsvFile: () => Promise<OpenCsvResult>;
  saveSampleCsv: (content: string) => Promise<SaveDialogResult>;
  selectLogoFile: () => Promise<OpenLogoResult>;
  selectMusicFile: () => Promise<OpenMusicResult>;
  openFolder: (folderPath: string) => Promise<void>;
  renderVideo: (input: RenderRequest) => Promise<RenderResult>;
  renderThumbnail: (input: ThumbnailRequest) => Promise<ThumbnailResult>;
  cancelRender: () => Promise<CancelRenderResult>;
  onRenderUpdate: (listener: (update: RenderUpdate) => void) => () => void;
};

declare global {
  interface Window {
    remotionElectron: RemotionElectronApi;
  }
}
