import {createReadStream, existsSync, statSync} from "node:fs";
import {mkdir, mkdtemp, rm} from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import type {AddressInfo} from "node:net";
import type {
  AudioClipTiming,
  OptionLetter,
  PreparedQuestion,
  QuizQuestionInput,
  QuizVideoProps,
} from "../remotion/types";
import {
  createSilentWav,
  processSpeechClip,
  resolveFfmpegPath,
} from "./audio-processor";
import {
  DEFAULT_HINDI_VOICE,
  DEFAULT_SPEECH_RATE,
  synthesizeSpeechToFile,
} from "./tts-service";

const OPTION_LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const GAP_AFTER_QNUM_SEC = 0.1;
const GAP_AFTER_QUESTION_SEC = 0.14;
const GAP_BETWEEN_OPTIONS_SEC = 0.08;
const GAP_BEFORE_COUNTDOWN_SEC = 0.12;
const COUNTDOWN_SEC = 3;
const HOLD_AFTER_ANSWER_SEC = 0.45;
const GAP_BETWEEN_QUESTIONS_SEC = 0.12;

function toFrames(sec: number, fps = FPS): number {
  return Math.max(1, Math.ceil(sec * fps));
}

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".wav") return "audio/wav";
  if (ext === ".mp3") return "audio/mpeg";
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
  questions,
  isPackaged,
  projectRoot,
  showOptions = true,
  voice = DEFAULT_HINDI_VOICE,
  rate = DEFAULT_SPEECH_RATE,
  allowSilentFallback = false,
  onStatus,
  onProgress,
}: {
  questions: QuizQuestionInput[];
  isPackaged: boolean;
  projectRoot: string;
  showOptions?: boolean;
  voice?: string;
  rate?: string;
  allowSilentFallback?: boolean;
  onStatus?: (message: string) => void;
  onProgress?: (percent: number) => void;
}): Promise<{
  props: QuizVideoProps;
  usedSilentFallback: boolean;
  cleanup: () => Promise<void>;
}> {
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
    const clipsPerQuestion = showOptions ? 7 : 3;
    const totalClips = questions.length * clipsPerQuestion;
    let doneClips = 0;

    const makeClip = async (
      fileId: string,
      text: string,
      fallbackDurationSec: number,
    ): Promise<AudioClipTiming> => {
      doneClips += 1;
      onStatus?.(`आवाज़ तैयार हो रही है (${doneClips}/${totalClips})...`);
      onProgress?.(Math.round((doneClips / Math.max(1, totalClips)) * 100));

      const finalFileName = `${fileId}.wav`;
      const finalWavPath = path.join(serveDir, finalFileName);

      try {
        const mp3Path = path.join(workDir, `${fileId}.mp3`);
        const rawWavPath = path.join(workDir, `${fileId}-raw.wav`);
        const trimmedWavPath = path.join(workDir, `${fileId}-trimmed.wav`);

        await synthesizeSpeechToFile({
          text,
          voice,
          rate,
          outputPath: mp3Path,
        });

        const {durationSec} = await processSpeechClip({
          ffmpegPath,
          inputMp3Path: mp3Path,
          rawWavPath,
          trimmedWavPath,
          outputWavPath: finalWavPath,
        });

        return {
          src: `${server.baseUrl}/${finalFileName}`,
          durationSec,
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
        };
      }
    };

    const preparedQuestions: PreparedQuestion[] = [];
    let globalCursorFrames = 0;

    for (let qIdx = 0; qIdx < questions.length; qIdx++) {
      const q = questions[qIdx];
      const index = qIdx + 1;
      const answerIndex = OPTION_LETTERS.indexOf(q.answer);
      const correctOptionText = q.options[answerIndex];

      let relCursor = 0;

      // 1. "प्रश्न संख्या 1"
      const qNumAudio = await makeClip(
        `q${index}-num`,
        `प्रश्न संख्या ${index}`,
        1.1,
      );
      const qNumStartFrame = relCursor;
      const qNumDurationFrames = toFrames(qNumAudio.durationSec);
      relCursor += qNumDurationFrames + toFrames(GAP_AFTER_QNUM_SEC);

      // 2. Question text
      const questionAudio = await makeClip(
        `q${index}-question`,
        q.question,
        Math.min(5.0, Math.max(1.8, q.question.length / 40)),
      );
      const questionStartFrame = relCursor;
      const questionDurationFrames = toFrames(questionAudio.durationSec);
      relCursor += questionDurationFrames + toFrames(GAP_AFTER_QUESTION_SEC);

      // 3. Options A..D (separate clip per option for exact highlighting)
      const optionStartFrames: [number, number, number, number] = [0, 0, 0, 0];
      const optionDurationFrames: [number, number, number, number] = [1, 1, 1, 1];
      const optionAudios: [
        AudioClipTiming,
        AudioClipTiming,
        AudioClipTiming,
        AudioClipTiming,
      ] = [
        {src: "", durationSec: 0},
        {src: "", durationSec: 0},
        {src: "", durationSec: 0},
        {src: "", durationSec: 0},
      ];

      if (showOptions) {
        for (let i = 0; i < 4; i++) {
          const letter = OPTION_LETTERS[i];
          const optText = q.options[i];
          const clip = await makeClip(
            `q${index}-opt-${letter}`,
            `${letter}, ${optText}`,
            1.0,
          );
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

      // 4. 3-second countdown
      const countdownStartFrame = relCursor;
      const countdownDurationFrames = COUNTDOWN_SEC * FPS;
      relCursor += countdownDurationFrames;

      // 5. Answer reveal: "सही उत्तर है ..."
      const answerAudio = await makeClip(
        `q${index}-answer`,
        `सही उत्तर है ${q.answer}, ${correctOptionText}`,
        1.6,
      );
      const answerStartFrame = relCursor;
      const answerDurationFrames = toFrames(answerAudio.durationSec);
      relCursor += answerDurationFrames + toFrames(HOLD_AFTER_ANSWER_SEC);

      const totalStartFrame = globalCursorFrames;
      const totalDurationFrames = relCursor;

      preparedQuestions.push({
        index,
        question: q.question,
        options: q.options,
        answer: q.answer,
        answerIndex,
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
        answerStartFrame,
        answerDurationFrames,
        answerAudio,
      });

      globalCursorFrames +=
        totalDurationFrames +
        (qIdx < questions.length - 1 ? toFrames(GAP_BETWEEN_QUESTIONS_SEC) : 0);
    }

    const props: QuizVideoProps = {
      fps: FPS,
      width: WIDTH,
      height: HEIGHT,
      showOptions,
      totalDurationFrames: Math.max(1, globalCursorFrames),
      tickSoundFile: "sfx/tick.wav",
      dingSoundFile: "sfx/ding.wav",
      questions: preparedQuestions,
    };

    return {props, usedSilentFallback, cleanup};
  } catch (err) {
    await cleanup();
    throw err;
  }
}
