import {createReadStream, existsSync, statSync} from "node:fs";
import {copyFile, mkdir, mkdtemp, rm} from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import type {AddressInfo} from "node:net";
import {resolveQuestionTopic} from "../remotion/backgrounds/detect-topic";
import {fetchAutoRealPhotoForQuestion} from "./auto-image-fetcher";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  DEFAULT_BRAND_NAME,
  DEFAULT_VIDEO_TITLE,
} from "../remotion/layout";
import {
  DEFAULT_BG_MUSIC_VOLUME,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_TRANSITION_SFX_STATIC,
  getBuiltinMusicTrack,
  type BgMusicTrackId,
} from "../remotion/music";
import {
  DEFAULT_ASPECT_RATIO,
  DEFAULT_COUNTDOWN_SECONDS,
  DEFAULT_TEMPLATE_ID,
  DEFAULT_VOICE_PRESETS,
  getDimensionsForAspectRatio,
  type AspectRatio,
  type AudioClipTiming,
  type CountdownSeconds,
  type OptionLetter,
  type PartProsody,
  type PreparedCardSection,
  type PreparedQuestion,
  type QuizQuestionInput,
  type QuizVideoProps,
  type TemplateId,
  type VoicePresets,
} from "../remotion/types";
import {
  createSilentWav,
  processSpeechClip,
  resolveFfmpegPath,
} from "./audio-processor";
import {
  DEFAULT_HINDI_VOICE,
  alignDisplayWords,
  synthesizeSpeechToFile,
} from "./tts-service";

const OPTION_LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

const FPS = 30;

// Tight Shorts pacing — every gap strictly <= 0.30 sec so 5 questions stay ~<= 70s!
const TITLE_ONLY_SEC = 2.4;
const GAP_AFTER_INTRO_SEC = 0.14;
const GAP_AFTER_QNUM_SEC = 0.06;
const GAP_AFTER_QUESTION_SEC = 0.08;
const GAP_BETWEEN_OPTIONS_SEC = 0.05;
const GAP_BEFORE_COUNTDOWN_SEC = 0.08;
const DING_LEAD_IN_SEC = 0.2; // ding plays slightly BEFORE "सही जवाब है..."
const HOLD_AFTER_NORMAL_ANSWER_SEC = 0.26;
const HOLD_AFTER_LAST_ANSWER_SEC = 1.1; // brisk hold before outro / end
const GAP_BETWEEN_QUESTIONS_SEC = 0.06;
const HOLD_AFTER_OUTRO_SEC = 0.35;

function toFrames(sec: number, fps = FPS): number {
  return Math.max(1, Math.ceil(sec * fps));
}

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".wav") return "audio/wav";
  if (ext === ".mp3") return "audio/mpeg";
  if (ext === ".m4a" || ext === ".mp4") return "audio/mp4";
  if (ext === ".ogg") return "audio/ogg";
  if (ext === ".flac") return "audio/flac";
  return "application/octet-stream";
}

function startStaticAudioServer(dirPath: string): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const resolvedRoot = path.resolve(dirPath);

  const server = http.createServer((req, res) => {
    try {
      const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1");
      const safeName = path.basename(decodeURIComponent(reqUrl.pathname));
      const fullPath = path.resolve(resolvedRoot, safeName);

      if (!fullPath.startsWith(resolvedRoot + path.sep) || !existsSync(fullPath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const stat = statSync(fullPath);
      const total = stat.size;
      const contentType = getContentType(fullPath);
      const range = req.headers.range;

      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Content-Type", contentType);

      if (range) {
        const match = /bytes=(\d+)-(\d*)/.exec(range);
        if (match) {
          const start = Number(match[1]);
          const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
          if (start >= 0 && end >= start && start < total) {
            res.writeHead(206, {
              "Content-Range": `bytes ${start}-${end}/${total}`,
              "Content-Length": end - start + 1,
            });
            createReadStream(fullPath, {start, end}).pipe(res);
            return;
          }
        }
      }

      res.writeHead(200, {"Content-Length": total});
      createReadStream(fullPath).pipe(res);
    } catch {
      res.writeHead(500);
      res.end("Server error");
    }
  });

  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address() as AddressInfo;
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () =>
          new Promise<void>((resClose) => {
            server.close(() => resClose());
          }),
      });
    });
  });
}

export async function prepareQuizVideoJob({
  aspectRatio = DEFAULT_ASPECT_RATIO,
  templateId = DEFAULT_TEMPLATE_ID,
  titleText = DEFAULT_VIDEO_TITLE,
  brandName = DEFAULT_BRAND_NAME,
  brandLogoSrc = DEFAULT_BRAND_LOGO_STATIC,
  introText = "",
  outroText = "",
  questions,
  isPackaged,
  projectRoot,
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
  customIntroAudioPath = null,
  customOutroAudioPath = null,
  bgMusicEnabled = true,
  bgMusicTrackId = DEFAULT_MUSIC_TRACK_ID,
  customMusicPath = null,
  bgMusicVolume = DEFAULT_BG_MUSIC_VOLUME,
  transitionSoundEnabled = true,
  voice = DEFAULT_HINDI_VOICE,
  voicePresets = DEFAULT_VOICE_PRESETS,
  allowSilentFallback = false,
  onStatus,
  onProgress,
}: {
  aspectRatio?: AspectRatio;
  templateId?: TemplateId;
  titleText?: string;
  brandName?: string;
  brandLogoSrc?: string;
  introText?: string;
  outroText?: string;
  questions: QuizQuestionInput[];
  isPackaged: boolean;
  projectRoot: string;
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
  customIntroAudioPath?: string | null;
  customOutroAudioPath?: string | null;
  bgMusicEnabled?: boolean;
  bgMusicTrackId?: BgMusicTrackId;
  customMusicPath?: string | null;
  bgMusicVolume?: number;
  transitionSoundEnabled?: boolean;
  voice?: string;
  voicePresets?: VoicePresets;
  allowSilentFallback?: boolean;
  onStatus?: (message: string) => void;
  onProgress?: (percent: number) => void;
}): Promise<{
  props: QuizVideoProps;
  ffmpegPath: string;
  usedSilentFallback: boolean;
  cleanup: () => Promise<void>;
}> {
  const {width: targetWidth, height: targetHeight} =
    getDimensionsForAspectRatio(aspectRatio);
  const usedPhotoUrls = new Set<string>();
  let photoFallbackCount = 0;
  let lastPhotoFailureReason = "";
  const safeCountdownSec: CountdownSeconds =
    countdownSeconds === 5 || countdownSeconds === 10
      ? countdownSeconds
      : DEFAULT_COUNTDOWN_SECONDS;
  const workDir = await mkdtemp(path.join(os.tmpdir(), "gk-quiz-job-"));
  const serveDir = path.join(workDir, "audio");
  await mkdir(serveDir, {recursive: true});

  const ffmpegPath = resolveFfmpegPath({isPackaged, projectRoot});
  const server = await startStaticAudioServer(serveDir);
  let usedSilentFallback = false;

  const cleanup = async () => {
    await server.close().catch(() => undefined);
    await rm(workDir, {recursive: true, force: true}).catch(() => undefined);
  };

  try {
    const cleanIntro = introText.trim();
    const cleanOutro = outroText.trim();
    const hasCustomIntro = Boolean(customIntroAudioPath);
    const hasCustomOutro = Boolean(customOutroAudioPath);
    const expClipCount = showExplanation
      ? questions.filter((q) => Boolean(q.explanation?.trim())).length
      : 0;
    const clipsPerQuestion = (speakQuestionNumber ? 1 : 0) + (readOptions ? 4 : 0) + 2;
    const totalClips =
      (cleanIntro || hasCustomIntro ? 1 : 0) +
      questions.length * clipsPerQuestion +
      expClipCount +
      (cleanOutro || hasCustomOutro ? 1 : 0);
    let doneClips = 0;

    const makeCustomAudioClip = async (
      fileId: string,
      inputAudioPath: string,
      displayText: string,
    ): Promise<AudioClipTiming> => {
      if (!existsSync(inputAudioPath)) {
        throw new Error(`Recorded audio file नहीं मिली: ${inputAudioPath}`);
      }
      doneClips += 1;
      onStatus?.(`Recorded audio प्रोसेस हो रही है (${doneClips}/${totalClips})...`);
      onProgress?.(Math.round((doneClips / Math.max(1, totalClips)) * 100));

      const finalFileName = `${fileId}.wav`;
      const finalWavPath = path.join(serveDir, finalFileName);
      const rawWavPath = path.join(workDir, `${fileId}-raw.wav`);
      const trimmedWavPath = path.join(workDir, `${fileId}-trimmed.wav`);

      const {durationSec, trimmedLeadSec} = await processSpeechClip({
        ffmpegPath,
        inputMp3Path: inputAudioPath,
        rawWavPath,
        trimmedWavPath,
        outputWavPath: finalWavPath,
      });

      return {
        src: `${server.baseUrl}/${finalFileName}`,
        durationSec,
        words: displayText.trim()
          ? alignDisplayWords({
              displayText,
              rawWords: [],
              durationSec,
              trimmedLeadSec,
            })
          : [],
      };
    };

    const makeClip = async ({
      fileId,
      spokenText,
      displayText,
      prosody,
      fallbackDurationSec,
    }: {
      fileId: string;
      spokenText: string;
      displayText?: string;
      prosody: PartProsody;
      fallbackDurationSec: number;
    }): Promise<AudioClipTiming> => {
      doneClips += 1;
      onStatus?.(`आवाज़ तैयार हो रही है (${doneClips}/${totalClips})...`);
      onProgress?.(Math.round((doneClips / Math.max(1, totalClips)) * 100));

      const finalFileName = `${fileId}.wav`;
      const finalWavPath = path.join(serveDir, finalFileName);
      const alignSource = displayText ?? spokenText;

      try {
        const mp3Path = path.join(workDir, `${fileId}.mp3`);
        const rawWavPath = path.join(workDir, `${fileId}-raw.wav`);
        const trimmedWavPath = path.join(workDir, `${fileId}-trimmed.wav`);

        const {rawWords} = await synthesizeSpeechToFile({
          text: spokenText,
          voice,
          prosody,
          outputPath: mp3Path,
        });

        const {durationSec, trimmedLeadSec} = await processSpeechClip({
          ffmpegPath,
          inputMp3Path: mp3Path,
          rawWavPath,
          trimmedWavPath,
          outputWavPath: finalWavPath,
        });

        const words = alignDisplayWords({
          displayText: alignSource,
          rawWords,
          durationSec,
          trimmedLeadSec,
        });

        return {
          src: `${server.baseUrl}/${finalFileName}`,
          durationSec,
          words,
        };
      } catch (err) {
        if (!allowSilentFallback) {
          throw err;
        }
        usedSilentFallback = true;
        console.warn(
          `[quiz-pipeline] TTS unavailable for "${fileId}", using silent fallback:`,
          err instanceof Error ? err.message : String(err),
        );
        const {durationSec} = await createSilentWav(
          finalWavPath,
          fallbackDurationSec,
        );
        return {
          src: `${server.baseUrl}/${finalFileName}`,
          durationSec,
          words: alignDisplayWords({
            displayText: alignSource,
            rawWords: [],
            durationSec,
            trimmedLeadSec: 0,
          }),
        };
      }
    };

    let globalCursorFrames = 0;

    // Intro (custom recorded audio OR Edge TTS, with BIG title hook displayed together!) OR standalone 2.4s title card
    let intro: PreparedCardSection | null = null;
    let titleOnlyDurationFrames = 0;
    if (cleanIntro || hasCustomIntro) {
      const introAudio =
        hasCustomIntro && customIntroAudioPath
          ? await makeCustomAudioClip("intro", customIntroAudioPath, cleanIntro)
          : await makeClip({
              fileId: "intro",
              spokenText: cleanIntro,
              displayText: cleanIntro,
              prosody: voicePresets.intro,
              fallbackDurationSec: Math.min(3.5, Math.max(1.8, cleanIntro.length / 26)),
            });
      const introDurFrames = toFrames(introAudio.durationSec) + toFrames(0.12);
      intro = {
        text: cleanIntro,
        startFrame: globalCursorFrames,
        durationFrames: introDurFrames,
        audio: introAudio,
      };
      globalCursorFrames += introDurFrames + toFrames(GAP_AFTER_INTRO_SEC);
    } else if (titleText.trim()) {
      titleOnlyDurationFrames = toFrames(TITLE_ONLY_SEC);
      globalCursorFrames += titleOnlyDurationFrames;
    }

    const preparedQuestions: PreparedQuestion[] = [];

    for (let qIdx = 0; qIdx < questions.length; qIdx++) {
      const q = questions[qIdx];
      const index = qIdx + 1;
      const isLastQuestion = qIdx === questions.length - 1;
      const answerIndex = OPTION_LETTERS.indexOf(q.answer);
      const correctOptionText = q.options[answerIndex];

      let relCursor = 0;
      const emptyClip: AudioClipTiming = {src: "", durationSec: 0, words: []};

      // 1. Optional "प्रश्न 1" (OFF by default so question speaks immediately!)
      let qNumAudio: AudioClipTiming = emptyClip;
      const qNumStartFrame = relCursor;
      let qNumDurationFrames = 0;
      if (speakQuestionNumber) {
        qNumAudio = await makeClip({
          fileId: `q${index}-num`,
          spokenText: `प्रश्न ${index}`,
          prosody: voicePresets.options,
          fallbackDurationSec: 0.65,
        });
        qNumDurationFrames = toFrames(qNumAudio.durationSec);
        relCursor += qNumDurationFrames + toFrames(GAP_AFTER_QNUM_SEC);
      }

      // 2. Question text (with word boundaries!)
      const questionAudio = await makeClip({
        fileId: `q${index}-question`,
        spokenText: q.question,
        displayText: q.question,
        prosody: voicePresets.question,
        fallbackDurationSec: Math.min(4.0, Math.max(1.8, q.question.length / 22)),
      });
      const questionStartFrame = relCursor;
      const questionDurationFrames = toFrames(questionAudio.durationSec);
      relCursor += questionDurationFrames + toFrames(GAP_AFTER_QUESTION_SEC);

      // 3. Options A..D (separate crisp clips, each slides in when spoken!)
      const optionStartFrames: [number, number, number, number] = [0, 0, 0, 0];
      const optionDurationFrames: [number, number, number, number] = [1, 1, 1, 1];
      const optionAudios: [
        AudioClipTiming,
        AudioClipTiming,
        AudioClipTiming,
        AudioClipTiming,
      ] = [emptyClip, emptyClip, emptyClip, emptyClip];

      if (readOptions) {
        for (let i = 0; i < 4; i++) {
          const letter = OPTION_LETTERS[i];
          const optText = q.options[i];
          const clip = await makeClip({
            fileId: `q${index}-opt-${letter}`,
            spokenText: `${letter}, ${optText}`,
            displayText: optText,
            prosody: voicePresets.options,
            fallbackDurationSec: 0.85,
          });
          optionStartFrames[i] = relCursor;
          const durFrames = toFrames(clip.durationSec);
          optionDurationFrames[i] = durFrames;
          optionAudios[i] = clip;
          relCursor +=
            durFrames +
            toFrames(i < 3 ? GAP_BETWEEN_OPTIONS_SEC : GAP_BEFORE_COUNTDOWN_SEC);
        }
      } else {
        relCursor += toFrames(GAP_BEFORE_COUNTDOWN_SEC);
      }

      // 4. Configurable big circular countdown (3, 5, or 10 sec)
      const countdownStartFrame = relCursor;
      const countdownDurationFrames = safeCountdownSec * FPS;
      relCursor += countdownDurationFrames;

      // 5. Ding FIRST, then excited "सही जवाब है... [जवाब]!"
      const dingStartFrame = relCursor;
      const answerStartFrame = relCursor + toFrames(DING_LEAD_IN_SEC);
      const answerAudio = await makeClip({
        fileId: `q${index}-answer`,
        spokenText: `सही जवाब है... ${correctOptionText}!`,
        prosody: voicePresets.answer,
        fallbackDurationSec: 1.35,
      });
      const answerDurationFrames = toFrames(answerAudio.durationSec);
      relCursor = answerStartFrame + answerDurationFrames;

      // 6. Optional Explanation (default OFF)
      const cleanExplanation = (q.explanation ?? "").trim();
      let explanationStartFrame: number | undefined;
      let explanationDurationFrames: number | undefined;
      let explanationAudio: AudioClipTiming | undefined;
      if (showExplanation && cleanExplanation) {
        const expGapFrames = toFrames(0.14);
        explanationAudio = await makeClip({
          fileId: `q${index}-explanation`,
          spokenText: cleanExplanation,
          displayText: cleanExplanation,
          prosody: voicePresets.outro,
          fallbackDurationSec: Math.min(4.0, Math.max(1.5, cleanExplanation.length / 22)),
        });
        explanationStartFrame = relCursor + expGapFrames;
        explanationDurationFrames = toFrames(explanationAudio.durationSec);
        relCursor = explanationStartFrame + explanationDurationFrames;
      }

      const holdAfterAnswerFrames = toFrames(
        isLastQuestion ? HOLD_AFTER_LAST_ANSWER_SEC : HOLD_AFTER_NORMAL_ANSWER_SEC,
      );
      relCursor += holdAfterAnswerFrames;

      const totalStartFrame = globalCursorFrames;
      const totalDurationFrames = relCursor;

      // Priority order for 9:16 visual frame (16:9 untouched):
      // 1) Explicit CSV `image` -> keep as-is
      // 2) autoRealPhotos ON -> fetch unique Wikimedia Commons real photo (data URI)
      // 3) Offline / API failure / OFF -> undefined (SquareSceneFrame uses 22-topic SVG / "general")
      let resolvedImage = q.image;
      const shouldFetchOnlinePhotos = visualMode !== "cartoon" && autoRealPhotos;
      if (aspectRatio === "9:16" && !resolvedImage && shouldFetchOnlinePhotos) {
        onStatus?.(`सवाल ${index}/${questions.length} के लिए real photo ढूँढी जा रही है...`);
        const fetched = await fetchAutoRealPhotoForQuestion({
          question: q.question,
          scene: q.scene,
          answerText: q.options[answerIndex],
          unsplashAccessKey,
          usedUrls: usedPhotoUrls,
          cacheDir: imageCacheDir,
        });
        if (fetched.dataUri) {
          resolvedImage = fetched.dataUri;
        } else {
          photoFallbackCount += 1;
          if (fetched.reason) {
            lastPhotoFailureReason = fetched.reason;
          }
        }
      }

      preparedQuestions.push({
        index,
        question: q.question,
        options: q.options,
        answer: q.answer,
        answerIndex,
        explanation: cleanExplanation || undefined,
        topic: resolveQuestionTopic(q.question, q.topic),
        scene: q.scene,
        image: resolvedImage,
        totalStartFrame,
        totalDurationFrames,
        qNumStartFrame,
        qNumDurationFrames,
        qNumAudio,
        questionStartFrame,
        questionDurationFrames,
        questionAudio,
        optionStartFrames,
        optionDurationFrames,
        optionAudios,
        countdownStartFrame,
        countdownDurationFrames,
        dingStartFrame,
        answerStartFrame,
        answerDurationFrames,
        answerAudio,
        explanationStartFrame,
        explanationDurationFrames,
        explanationAudio,
        holdAfterAnswerFrames,
      });

      globalCursorFrames +=
        totalDurationFrames +
        (isLastQuestion ? 0 : toFrames(GAP_BETWEEN_QUESTIONS_SEC));
    }

    if (photoFallbackCount > 0) {
      const reasonSuffix = lastPhotoFailureReason ? ` (${lastPhotoFailureReason})` : "";
      onStatus?.(
        `सूचना: ${photoFallbackCount} सवाल के लिए online photo नहीं मिली${reasonSuffix} — animated SVG scene fallback use हुआ।`,
      );
    }

    // Optional Outro (custom recorded audio OR Edge TTS)
    let outro: PreparedCardSection | null = null;
    if (cleanOutro || hasCustomOutro) {
      const outroAudio =
        hasCustomOutro && customOutroAudioPath
          ? await makeCustomAudioClip("outro", customOutroAudioPath, cleanOutro)
          : await makeClip({
              fileId: "outro",
              spokenText: cleanOutro,
              displayText: cleanOutro,
              prosody: voicePresets.outro,
              fallbackDurationSec: Math.min(3.5, Math.max(1.8, cleanOutro.length / 26)),
            });
      const outroDurFrames =
        toFrames(outroAudio.durationSec) + toFrames(HOLD_AFTER_OUTRO_SEC);
      outro = {
        text: cleanOutro,
        startFrame: globalCursorFrames,
        durationFrames: outroDurFrames,
        audio: outroAudio,
      };
      globalCursorFrames += outroDurFrames;
    }

    // Resolve background music (either built-in CC0 track or user's local audio served via local HTTP)
    let resolvedBgMusicFile = getBuiltinMusicTrack(bgMusicTrackId).file;
    let bgMusicIsExternalUrl = false;

    if (bgMusicEnabled && bgMusicTrackId === "custom" && customMusicPath) {
      if (!existsSync(customMusicPath)) {
        throw new Error(`चुनी गई music file नहीं मिली: ${customMusicPath}`);
      }
      const ext = path.extname(customMusicPath).toLowerCase() || ".mp3";
      const safeMusicName = `custom-bg-music${ext}`;
      await copyFile(customMusicPath, path.join(serveDir, safeMusicName));
      resolvedBgMusicFile = `${server.baseUrl}/${safeMusicName}`;
      bgMusicIsExternalUrl = true;
    }

    const props: QuizVideoProps = {
      fps: FPS,
      width: targetWidth,
      height: targetHeight,
      templateId,
      readOptions,
      speakQuestionNumber,
      showExplanation,
      visualMode,
      enableVfx,
      showTopicLabels,
      enableAntiRepeat,
      enableOverlayProps,
      bgMusicEnabled,
      bgMusicFile: resolvedBgMusicFile,
      bgMusicIsExternalUrl,
      bgMusicVolume,
      transitionSoundEnabled,
      transitionSoundFile: DEFAULT_TRANSITION_SFX_STATIC,
      totalDurationFrames: Math.max(1, globalCursorFrames),
      tickSoundFile: "sfx/tick.wav",
      dingSoundFile: "sfx/ding.wav",
      titleText: titleText.trim(),
      brandName: brandName.trim() || DEFAULT_BRAND_NAME,
      brandLogoSrc: brandLogoSrc || DEFAULT_BRAND_LOGO_STATIC,
      titleOnlyDurationFrames,
      intro,
      outro,
      questions: preparedQuestions,
      isPreview: false,
    };

    return {props, ffmpegPath, usedSilentFallback, cleanup};
  } catch (err) {
    await cleanup();
    throw err;
  }
}
