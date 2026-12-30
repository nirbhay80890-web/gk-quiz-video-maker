import React, {useEffect, useMemo, useState} from "react";
import type {RenderUpdate} from "./electron-api";
import {STAGE1_SAMPLE_QUESTIONS} from "./sample-questions";

type StageLabelMap = Record<
  "tts" | "browser-download" | "bundling" | "rendering",
  string
>;

const STAGE_LABELS: StageLabelMap = {
  tts: "आवाज़ (Hindi TTS)",
  "browser-download": "Browser setup",
  bundling: "Project bundle",
  rendering: "Video render",
};

export const App: React.FC = () => {
  const [isRendering, setIsRendering] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "तैयार है! नीचे दिए बटन से 2 सवालों की 9:16 video बनाएँ।",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputPath, setOutputPath] = useState<string | null>(null);
  const [progressStage, setProgressStage] = useState<
    "tts" | "browser-download" | "bundling" | "rendering" | null
  >(null);
  const [progressPercent, setProgressPercent] = useState<number>(0);

  const questions = useMemo(() => STAGE1_SAMPLE_QUESTIONS, []);

  useEffect(() => {
    const unsubscribe = window.remotionElectron.onRenderUpdate(
      (update: RenderUpdate) => {
        if (update.type === "status") {
          setStatusMessage(update.message);
          return;
        }
        setProgressStage(update.stage);
        setProgressPercent(Math.max(0, Math.min(100, Math.round(update.progress))));
      },
    );
    return unsubscribe;
  }, []);

  const handleRenderClick = async () => {
    setErrorMessage(null);
    setOutputPath(null);

    const dialogResult = await window.remotionElectron.selectRenderOutput();
    if (dialogResult.canceled || !dialogResult.outputPath) {
      return;
    }

    setIsRendering(true);
    setIsCancelling(false);
    setProgressStage("tts");
    setProgressPercent(0);
    setStatusMessage("शुरू हो रहा है...");

    try {
      const result = await window.remotionElectron.renderVideo({
        outputPath: dialogResult.outputPath,
        questions,
      });

      if (!result.cancelled) {
        setOutputPath(result.outputPath);
        setProgressPercent(100);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "वीडियो बनाते समय कोई दिक्कत आ गई।";
      setErrorMessage(message);
    } finally {
      setIsRendering(false);
      setIsCancelling(false);
    }
  };

  const handleCancelClick = async () => {
    setIsCancelling(true);
    setStatusMessage("रोका जा रहा है...");
    await window.remotionElectron.cancelRender();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 px-7 py-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              GK Quiz Video Maker
            </h1>
            <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-0.5 text-xs font-bold text-amber-300">
              Stage 1
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Hindi GK Shorts/Reels (9:16) — आवाज़, highlight, 3s countdown और सही उत्तर
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 font-semibold">
            1080 × 1920 (9:16)
          </span>
          <span className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 font-semibold">
            Swara Hindi (+15%)
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-7 py-6 flex flex-col gap-5">
        {/* Built-in Stage 1 Test Info */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <h2 className="text-base font-bold text-amber-300 mb-3">
            इस Stage 1 test video में शामिल 2 सवाल
          </h2>
          <div className="flex flex-col gap-3">
            {questions.map((q, i) => (
              <div
                key={q.id}
                className="rounded-xl bg-slate-950/70 border border-slate-800 p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-sky-300">
                    प्रश्न संख्या {i + 1}
                    {i === 1 ? " (बहुत लंबा सवाल — Auto-fit test)" : " (सामान्य सवाल)"}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">
                    सही उत्तर: {q.answer}
                  </span>
                </div>
                <p className="text-sm text-white leading-relaxed font-medium">
                  {q.question}
                </p>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {(["A", "B", "C", "D"] as const).map((letter, optIdx) => {
                    const isAns = letter === q.answer;
                    return (
                      <div
                        key={letter}
                        className={`text-xs rounded-lg px-3 py-1.5 border ${
                          isAns
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200 font-semibold"
                            : "bg-slate-900 border-slate-800 text-slate-300"
                        }`}
                      >
                        <span className="font-bold mr-1.5">{letter}.</span>
                        {q.options[optIdx]}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sequence Summary */}
        <section className="rounded-2xl bg-slate-900/70 border border-slate-800 px-5 py-3.5 text-xs text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="font-bold text-white mr-1">Video क्रम:</span>
          <span className="rounded bg-slate-800 px-2 py-0.5">&quot;प्रश्न संख्या 1&quot;</span>
          <span className="text-slate-500">→</span>
          <span className="rounded bg-slate-800 px-2 py-0.5">सवाल</span>
          <span className="text-slate-500">→</span>
          <span className="rounded bg-slate-800 px-2 py-0.5">4 Options (highlight)</span>
          <span className="text-slate-500">→</span>
          <span className="rounded bg-slate-800 px-2 py-0.5">3s Countdown (tick)</span>
          <span className="text-slate-500">→</span>
          <span className="rounded bg-emerald-900/60 border border-emerald-600/40 text-emerald-200 px-2 py-0.5">
            &quot;सही उत्तर है...&quot; + हरा (ding)
          </span>
        </section>

        {/* Controls & Progress */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isRendering}
              onClick={handleRenderClick}
              className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-extrabold text-base py-3.5 px-6 transition cursor-pointer disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
            >
              {isRendering ? "Video बन रही है..." : "9:16 Video बनाएँ (Save MP4)"}
            </button>
            {isRendering ? (
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCancelClick}
                className="rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 text-white font-bold text-sm py-3.5 px-5 transition cursor-pointer"
              >
                {isCancelling ? "रोक रहे हैं..." : "रोकें"}
              </button>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">{statusMessage}</span>
              {progressStage ? (
                <span className="text-amber-300 font-bold">
                  {STAGE_LABELS[progressStage]}: {progressPercent}%
                </span>
              ) : null}
            </div>
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-200"
                style={{width: `${progressPercent}%`}}
              />
            </div>
          </div>

          {errorMessage ? (
            <div className="rounded-xl bg-rose-950/70 border border-rose-500/50 px-4 py-3 text-sm text-rose-200">
              <span className="font-bold mr-1">Error:</span>
              {errorMessage}
            </div>
          ) : null}

          {outputPath ? (
            <div className="rounded-xl bg-emerald-950/70 border border-emerald-500/50 px-4 py-3 text-sm text-emerald-200">
              <span className="font-bold mr-1">✓ Video तैयार है!</span>
              <div className="text-xs text-emerald-300/90 mt-1 break-all">
                {outputPath}
              </div>
            </div>
          ) : null}
        </section>

        <p className="text-xs text-slate-500 text-center">
          Stage 1 notes: आवाज़ के लिए internet चाहिए (Microsoft Edge TTS)। Font, tick/ding
          sound और video render browser सब इसी app के अंदर पैक हैं।
        </p>
      </main>
    </div>
  );
};
