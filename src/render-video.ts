import {
  type CancelSignal,
  type DownloadBrowserProgressFn,
  type RenderMediaProgress,
  ensureBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import {rm} from "node:fs/promises";
import path from "node:path";
import {
  RENDER_CANCELLED_MESSAGE,
  type RenderResult,
  type RenderUpdate,
  type ThumbnailResult,
} from "./electron-api";
import {normalizeVideoLoudnessToTarget} from "./audio-processor";
import {getCompositorPackage} from "./compositor-package";
import {prepareQuizVideoJob} from "./quiz-pipeline";
import {
  bundleRemotionProject,
  getPrebuiltRemotionBundlePath,
  hasPrebuiltRemotionBundle,
} from "./remotion-bundle";
import {getPackagedBrowserPaths} from "./packaged-browser";
import {
  DEFAULT_BG_MUSIC_VOLUME,
  DEFAULT_MUSIC_TRACK_ID,
  type BgMusicTrackId,
} from "../remotion/music";
import {
  DEFAULT_ASPECT_RATIO,
  DEFAULT_COUNTDOWN_SECONDS,
  DEFAULT_TEMPLATE_ID,
  DEFAULT_VOICE_ID,
  DEFAULT_VOICE_PRESETS,
  type AspectRatio,
  type CountdownSeconds,
  type QuizQuestionInput,
  type TemplateId,
  type VoiceId,
  type VoicePresets,
} from "../remotion/types";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  DEFAULT_BRAND_NAME,
  DEFAULT_VIDEO_TITLE,
} from "../remotion/layout";

const compositionId = "QuizVideo";
const thumbnailCompositionId = "QuizThumbnail";

function isRenderCancelledError(error: unknown): boolean {
  return error instanceof Error && error.message === RENDER_CANCELLED_MESSAGE;
}

function getBinariesDirectory({
  isPackaged,
  projectRoot,
}: {
  isPackaged: boolean;
  projectRoot: string;
}): string | null {
  if (!isPackaged) {
    return null;
  }

  const compositorPackage = getCompositorPackage({
    arch: process.arch,
    platform: process.platform,
  });

  return path.join(
    path.dirname(projectRoot),
    "app.asar.unpacked",
    "node_modules",
    compositorPackage,
  );
}

async function getServeUrl({
  isPackaged,
  projectRoot,
  onUpdate,
}: {
  isPackaged: boolean;
  projectRoot: string;
  onUpdate?: (update: RenderUpdate) => void;
}): Promise<string> {
  if (isPackaged) {
    if (!hasPrebuiltRemotionBundle(projectRoot)) {
      throw new Error(
        "The packaged app is missing its prebuilt Remotion bundle. Rebuild the Electron app.",
      );
    }

    onUpdate?.({
      type: "status",
      message: "App का prebuilt video engine तैयार हो रहा है...",
    });

    return getPrebuiltRemotionBundlePath(projectRoot);
  }

  onUpdate?.({
    type: "status",
    message: "Video project bundle हो रहा है...",
  });

  return bundleRemotionProject({
    projectRoot,
    onUpdate,
  });
}

export const renderVideo = async ({
  isPackaged,
  outputPath,
  projectRoot,
  aspectRatio = DEFAULT_ASPECT_RATIO,
  templateId = DEFAULT_TEMPLATE_ID,
  titleText = DEFAULT_VIDEO_TITLE,
  brandName = DEFAULT_BRAND_NAME,
  brandLogoSrc = DEFAULT_BRAND_LOGO_STATIC,
  introText = "",
  outroText = "",
  questions,
  readOptions = true,
  speakQuestionNumber = false,
  countdownSeconds = DEFAULT_COUNTDOWN_SECONDS,
  showExplanation = false,
  autoRealPhotos = true,
  visualMode = "auto",
  enableVfx = true,
  showTopicLabels = true,
  enableAntiRepeat = true,
  enableOverlayProps = true,
  unsplashAccessKey,
  imageCacheDir = null,
  voiceId = DEFAULT_VOICE_ID,
  customIntroAudioPath = null,
  customOutroAudioPath = null,
  bgMusicEnabled = true,
  bgMusicTrackId = DEFAULT_MUSIC_TRACK_ID,
  customMusicPath = null,
  bgMusicVolume = DEFAULT_BG_MUSIC_VOLUME,
  transitionSoundEnabled = true,
  voicePresets = DEFAULT_VOICE_PRESETS,
  allowSilentFallback = false,
  onUpdate,
  cancelSignal,
}: {
  isPackaged: boolean;
  outputPath: string;
  projectRoot: string;
  aspectRatio?: AspectRatio;
  templateId?: TemplateId;
  titleText?: string;
  brandName?: string;
  brandLogoSrc?: string;
  introText?: string;
  outroText?: string;
  questions: QuizQuestionInput[];
  readOptions?: boolean;
  speakQuestionNumber?: boolean;
  countdownSeconds?: CountdownSeconds;
  showExplanation?: boolean;
  autoRealPhotos?: boolean;
  visualMode?: "cartoon" | "photo" | "auto";
  enableVfx?: boolean;
  showTopicLabels?: boolean;
  enableAntiRepeat?: boolean;
  enableOverlayProps?: boolean;
  unsplashAccessKey?: string;
  imageCacheDir?: string | null;
  voiceId?: VoiceId;
  customIntroAudioPath?: string | null;
  customOutroAudioPath?: string | null;
  bgMusicEnabled?: boolean;
  bgMusicTrackId?: BgMusicTrackId;
  customMusicPath?: string | null;
  bgMusicVolume?: number;
  transitionSoundEnabled?: boolean;
  voicePresets?: VoicePresets;
  allowSilentFallback?: boolean;
  onUpdate?: (update: RenderUpdate) => void;
  cancelSignal?: CancelSignal;
}): Promise<RenderResult> => {
  let wasCancelled = false;
  let cleanupJob: (() => Promise<void>) | null = null;

  const browserExecutable = isPackaged
    ? getPackagedBrowserPaths({
        arch: process.arch,
        platform: process.platform,
        projectRoot,
      })?.packagedBrowserExecutablePath ?? null
    : null;

  async function finishCancelledRender(): Promise<RenderResult> {
    await rm(outputPath, {force: true});
    return {
      cancelled: true as const,
      outputPath: null,
    };
  }

  cancelSignal?.(() => {
    wasCancelled = true;
  });

  try {
    onUpdate?.({
      type: "status",
      message: "आवाज़ (Hindi TTS + word timing) तैयार हो रही है...",
    });

    const job = await prepareQuizVideoJob({
      aspectRatio,
      templateId,
      titleText,
      brandName,
      brandLogoSrc,
      introText,
      outroText,
      questions,
      isPackaged,
      projectRoot,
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
      unsplashAccessKey,
      imageCacheDir,
      voice: voiceId,
      customIntroAudioPath,
      customOutroAudioPath,
      bgMusicEnabled,
      bgMusicTrackId,
      customMusicPath,
      bgMusicVolume,
      transitionSoundEnabled,
      voicePresets,
      allowSilentFallback,
      onStatus: (message) => onUpdate?.({type: "status", message}),
      onProgress: (progress) =>
        onUpdate?.({type: "progress", stage: "tts", progress}),
    });
    cleanupJob = job.cleanup;

    if (wasCancelled) {
      return finishCancelledRender();
    }

    onUpdate?.({
      type: "status",
      message: "Render browser की जाँच हो रही है...",
    });

    await ensureBrowser({
      browserExecutable,
      onBrowserDownload: ({chromeMode}) => {
        const browserName =
          chromeMode === "chrome-for-testing" ? "Chrome" : "Chrome Headless Shell";
        let started = false;
        const onProgress: DownloadBrowserProgressFn = (progress) => {
          if (!started) {
            started = true;
            onUpdate?.({
              type: "status",
              message: `${browserName} download हो रहा है...`,
            });
          }

          onUpdate?.({
            type: "progress",
            stage: "browser-download",
            progress: progress.percent,
          });
        };

        return {
          version: null,
          onProgress,
        };
      },
    });

    if (wasCancelled) {
      return finishCancelledRender();
    }

    const serveUrl = await getServeUrl({
      isPackaged,
      projectRoot,
      onUpdate,
    });

    if (wasCancelled) {
      return finishCancelledRender();
    }

    const binariesDirectory = getBinariesDirectory({
      isPackaged,
      projectRoot,
    });

    const composition = await selectComposition({
      serveUrl,
      id: compositionId,
      inputProps: job.props,
      binariesDirectory,
      browserExecutable,
    });

    if (wasCancelled) {
      return finishCancelledRender();
    }

    onUpdate?.({
      type: "status",
      message: `${aspectRatio} animated video render हो रहा है...`,
    });

    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation: outputPath,
      inputProps: job.props,
      binariesDirectory,
      browserExecutable,
      cancelSignal,
      onProgress(progress: RenderMediaProgress) {
        onUpdate?.({
          type: "progress",
          stage: "rendering",
          progress: progress.progress * 100,
        });
      },
    });

    if (wasCancelled) {
      return finishCancelledRender();
    }

    onUpdate?.({
      type: "status",
      message: "पूरी video की आवाज़ -14 LUFS पर सेट हो रही है...",
    });
    onUpdate?.({
      type: "progress",
      stage: "normalizing",
      progress: 50,
    });

    let finalLufs: number | null = null;
    let loudnessWarning: string | undefined;
    try {
      const normResult = await normalizeVideoLoudnessToTarget({
        ffmpegPath: job.ffmpegPath,
        videoPath: outputPath,
        targetI: -14.0,
        targetTp: -1.2,
        targetLra: 11,
      });
      finalLufs = normResult.afterLufs;
      onUpdate?.({
        type: "progress",
        stage: "normalizing",
        progress: 100,
      });
    } catch (normErr) {
      const detail = normErr instanceof Error ? normErr.message : String(normErr);
      console.warn("[render-video] Final loudness pass skipped:", detail);
      loudnessWarning = `आवाज़ -14 LUFS पर सेट नहीं हो सकी (video save हो गई है): ${detail}`;
    }

    return {
      cancelled: false,
      outputPath,
      usedSilentFallback: job.usedSilentFallback,
      finalLufs,
      durationSec: job.props.totalDurationFrames / job.props.fps,
      ...(loudnessWarning ? {loudnessWarning} : {}),
    };
  } catch (error) {
    if (wasCancelled || isRenderCancelledError(error)) {
      return finishCancelledRender();
    }

    throw error;
  } finally {
    if (cleanupJob) {
      await cleanupJob();
    }
  }
};

export const renderThumbnail = async ({
  isPackaged,
  outputPath,
  projectRoot,
  aspectRatio = DEFAULT_ASPECT_RATIO,
  templateId = DEFAULT_TEMPLATE_ID,
  titleText = DEFAULT_VIDEO_TITLE,
  brandName = DEFAULT_BRAND_NAME,
  brandLogoSrc = DEFAULT_BRAND_LOGO_STATIC,
  topicImageSrc = null,
  partLabel,
  questionCount,
  onUpdate,
}: {
  isPackaged: boolean;
  outputPath: string;
  projectRoot: string;
  aspectRatio?: AspectRatio;
  templateId?: TemplateId;
  titleText?: string;
  brandName?: string;
  brandLogoSrc?: string;
  topicImageSrc?: string | null;
  partLabel?: string;
  questionCount?: number;
  onUpdate?: (update: RenderUpdate) => void;
}): Promise<ThumbnailResult> => {
  const browserExecutable = isPackaged
    ? getPackagedBrowserPaths({
        arch: process.arch,
        platform: process.platform,
        projectRoot,
      })?.packagedBrowserExecutablePath ?? null
    : null;

  await ensureBrowser({
    browserExecutable,
    onBrowserDownload: ({chromeMode}) => {
      const browserName =
        chromeMode === "chrome-for-testing" ? "Chrome" : "Chrome Headless Shell";
      return {
        version: null,
        onProgress: (progress) => {
          onUpdate?.({
            type: "status",
            message: `${browserName} download हो रहा है... ${Math.round(progress.percent)}%`,
          });
        },
      };
    },
  });

  const serveUrl = await getServeUrl({
    isPackaged,
    projectRoot,
    onUpdate,
  });

  const binariesDirectory = getBinariesDirectory({
    isPackaged,
    projectRoot,
  });

  const inputProps = {
    aspectRatio,
    templateId,
    titleText,
    brandName,
    brandLogoSrc,
    topicImageSrc: topicImageSrc || undefined,
    partLabel,
    questionCount,
  };

  const composition = await selectComposition({
    serveUrl,
    id: thumbnailCompositionId,
    inputProps,
    binariesDirectory,
    browserExecutable,
  });

  const dims = aspectRatio === "16:9" ? "1920×1080" : "1080×1920";
  onUpdate?.({
    type: "status",
    message: `${dims} Thumbnail PNG बन रहा है...`,
  });

  await renderStill({
    composition,
    serveUrl,
    output: outputPath,
    imageFormat: "png",
    frame: 0,
    inputProps,
    binariesDirectory,
    browserExecutable,
  });

  return {outputPath};
};
