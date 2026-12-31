import {app} from "electron";
import {appendFileSync, writeFileSync} from "node:fs";
import path from "node:path";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  DEFAULT_BRAND_NAME,
  DEFAULT_VIDEO_TITLE,
} from "../remotion/layout";
import {
  DEFAULT_BG_MUSIC_VOLUME,
  DEFAULT_MUSIC_TRACK_ID,
} from "../remotion/music";
import {DEFAULT_TEMPLATE_ID, DEFAULT_VOICE_PRESETS} from "../remotion/types";
import {DEFAULT_INTRO_TEXT, DEFAULT_OUTRO_TEXT} from "./csv-parser";
import {renderVideo} from "./render-video";
import {SAMPLE_5Q_RIVERS} from "./sample-questions";

export function getIntegrationRenderOutputPath(): string | null {
  const flagIndex = process.argv.indexOf("--integration-render-test");

  if (flagIndex === -1) {
    return null;
  }

  return process.argv[flagIndex + 1] ?? null;
}

export async function runIntegrationRenderTest(
  outputPath: string,
): Promise<void> {
  if (!path.isAbsolute(outputPath)) {
    throw new Error("Integration render output path must be absolute.");
  }

  const logPath = `${outputPath}.log`;
  const logLine = (line: string) => {
    console.log(line);
    try {
      appendFileSync(logPath, `${line}\n`, "utf8");
    } catch {
      // ignore log file write errors
    }
  };

  try {
    writeFileSync(logPath, "", "utf8");
  } catch {
    // ignore
  }

  try {
    logLine(`[integration-render] starting v0.6.0 5-question Rivers test (Madhur male + Explanation ON) output=${outputPath}`);
    const result = await renderVideo({
      isPackaged: app.isPackaged,
      outputPath,
      projectRoot: app.getAppPath(),
      templateId: DEFAULT_TEMPLATE_ID,
      titleText: DEFAULT_VIDEO_TITLE,
      brandName: DEFAULT_BRAND_NAME,
      brandLogoSrc: DEFAULT_BRAND_LOGO_STATIC,
      introText: DEFAULT_INTRO_TEXT,
      outroText: DEFAULT_OUTRO_TEXT,
      questions: SAMPLE_5Q_RIVERS,
      readOptions: true,
      speakQuestionNumber: false,
      showExplanation: true,
      voiceId: "hi-IN-MadhurNeural",
      bgMusicEnabled: true,
      bgMusicTrackId: DEFAULT_MUSIC_TRACK_ID,
      bgMusicVolume: DEFAULT_BG_MUSIC_VOLUME,
      transitionSoundEnabled: true,
      voicePresets: DEFAULT_VOICE_PRESETS,
      allowSilentFallback: true,
      onUpdate: (update) => {
        if (update.type === "status") {
          logLine("[integration-render] " + update.message);
          return;
        }

        const pct = Math.round(update.progress);
        if (pct % 25 === 0 || pct === 100) {
          logLine(`[integration-render] ${update.stage}: ${pct}%`);
        }
      },
    });

    if (result.cancelled) {
      logLine("[integration-render] failed: render was cancelled");
      app.exit(1);
      return;
    }

    logLine(
      `[integration-render] tts-mode: ${result.usedSilentFallback ? "SILENT_FALLBACK" : "LIVE_MSEDGE_TTS"}`,
    );
    logLine(
      `[integration-render] duration-sec: ${typeof result.durationSec === "number" ? result.durationSec.toFixed(2) : "N/A"}`,
    );
    logLine(
      `[integration-render] final-lufs: ${typeof result.finalLufs === "number" ? result.finalLufs.toFixed(2) : "N/A"}`,
    );
    logLine("[integration-render] complete: " + result.outputPath);
    app.exit(0);
  } catch (error) {
    const message =
      error instanceof Error ? error.stack ?? error.message : String(error);
    logLine(`[integration-render] failed: ${message}`);
    app.exit(1);
  }
}
