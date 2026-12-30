import {app} from "electron";
import {appendFileSync, writeFileSync} from "node:fs";
import path from "node:path";
import {renderVideo} from "./render-video";
import {STAGE1_SAMPLE_QUESTIONS} from "./sample-questions";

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
    logLine(`[integration-render] starting output=${outputPath}`);
    const result = await renderVideo({
      isPackaged: app.isPackaged,
      outputPath,
      projectRoot: app.getAppPath(),
      questions: STAGE1_SAMPLE_QUESTIONS,
      // Attempt live msedge-tts first; allow silent fallback only in automated CI render test
      // so we clearly log whether real Hindi TTS succeeded.
      allowSilentFallback: true,
      onUpdate: (update) => {
        if (update.type === "status") {
          logLine("[integration-render] " + update.message);
          return;
        }

        const pct = Math.round(update.progress);
        if (pct % 20 === 0 || pct === 100) {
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
    logLine("[integration-render] complete: " + result.outputPath);
    app.exit(0);
  } catch (error) {
    const message =
      error instanceof Error ? error.stack ?? error.message : String(error);
    logLine(`[integration-render] failed: ${message}`);
    app.exit(1);
  }
}
