import type {QuizQuestionInput} from "../remotion/types";

export const RENDER_VIDEO_CHANNEL = "remotion-electron:render-video";
export const RENDER_PROGRESS_CHANNEL = "remotion-electron:render-progress";
export const SELECT_RENDER_OUTPUT_CHANNEL = "remotion-electron:select-render-output";
export const CANCEL_RENDER_CHANNEL = "remotion-electron:cancel-render";
export const SELECT_CSV_FILE_CHANNEL = "remotion-electron:select-csv-file";
export const SAVE_SAMPLE_CSV_CHANNEL = "remotion-electron:save-sample-csv";
export const RENDER_CANCELLED_MESSAGE = "वीडियो बनाना रोक दिया गया।";

export type RenderRequest = {
  outputPath: string;
  introText: string;
  outroText: string;
  questions: QuizQuestionInput[];
  readOptions: boolean;
  speechRate: string;
};

export type RenderResult =
  | {
      cancelled: false;
      outputPath: string;
      usedSilentFallback?: boolean;
      finalLufs?: number | null;
    }
  | {
      cancelled: true;
      outputPath: null;
    };

export type SaveDialogResult = {
  canceled: boolean;
  outputPath: string | null;
};

export type OpenCsvResult = {
  canceled: boolean;
  filePath: string | null;
  content: string | null;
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
  selectRenderOutput: () => Promise<SaveDialogResult>;
  selectCsvFile: () => Promise<OpenCsvResult>;
  saveSampleCsv: (content: string) => Promise<SaveDialogResult>;
  renderVideo: (input: RenderRequest) => Promise<RenderResult>;
  cancelRender: () => Promise<CancelRenderResult>;
  onRenderUpdate: (listener: (update: RenderUpdate) => void) => () => void;
};

declare global {
  interface Window {
    remotionElectron: RemotionElectronApi;
  }
}
