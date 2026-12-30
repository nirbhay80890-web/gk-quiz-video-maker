import React, {useEffect, useMemo, useRef, useState} from "react";
import {Player, type PlayerRef} from "@remotion/player";
import {QuizVideo} from "../remotion/QuizVideo";
import type {QuizVideoProps} from "../remotion/types";
import {
  DEFAULT_INTRO_TEXT,
  DEFAULT_OUTRO_TEXT,
  DEFAULT_STAGE2_CSV,
  buildPreviewVideoProps,
  parseQuizInput,
} from "./csv-parser";
import type {RenderUpdate} from "./electron-api";

type ProgressStage =
  | "tts"
  | "browser-download"
  | "bundling"
  | "rendering"
  | "normalizing";

const STAGE_LABELS: Record<ProgressStage, string> = {
  tts: "आवाज़ (Hindi TTS)",
  "browser-download": "Browser setup",
  bundling: "Project bundle",
  rendering: "Video render",
  normalizing: "आवाज़ -14 LUFS",
};

const SPEED_OPTIONS = [
  {value: "-10%", label: "-10% (धीमी)"},
  {value: "0%", label: "0% (सामान्य)"},
  {value: "+10%", label: "+10%"},
  {value: "+15%", label: "+15% (Recommended)"},
  {value: "+20%", label: "+20%"},
  {value: "+25%", label: "+25% (तेज़)"},
  {value: "+30%", label: "+30%"},
];

export const App: React.FC = () => {
  const [introText, setIntroText] = useState(DEFAULT_INTRO_TEXT);
  const [csvText, setCsvText] = useState(DEFAULT_STAGE2_CSV);
  const [outroText, setOutroText] = useState(DEFAULT_OUTRO_TEXT);
  const [speechRate, setSpeechRate] = useState("+15%");
  const [readOptions, setReadOptions] = useState(true);
  const [fileNotice, setFileNotice] = useState<string | null>(null);

  const [isRendering, setIsRendering] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "तैयार है! बाएँ तरफ़ सवाल बदलें, दाएँ preview देखें और Video बनाएँ।",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputPath, setOutputPath] = useState<string | null>(null);
  const [finalLufs, setFinalLufs] = useState<number | null>(null);
  const [progressStage, setProgressStage] = useState<ProgressStage | null>(null);
  const [progressPercent, setProgressPercent] = useState<number>(0);

  const playerRef = useRef<PlayerRef>(null);

  const parsed = useMemo(() => parseQuizInput(csvText), [csvText]);

  const previewProps = useMemo<QuizVideoProps>(() => {
    const safeQuestions =
      parsed.questions.length > 0
        ? parsed.questions
        : [
            {
              id: "placeholder",
              question: "यहाँ आपका सवाल दिखेगा। कृपया बाएँ तरफ़ सही सवाल डालें।",
              options: ["विकल्प A", "विकल्प B", "विकल्प C", "विकल्प D"] as [
                string,
                string,
                string,
                string,
              ],
              answer: "A" as const,
            },
          ];

    return {
      ...buildPreviewVideoProps({
        introText,
        outroText,
        questions: safeQuestions,
        readOptions,
        speechRate,
      }),
      isPreview: true,
    };
  }, [introText, outroText, parsed.questions, readOptions, speechRate]);

  const estDurationSec = Math.round(previewProps.totalDurationFrames / previewProps.fps);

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

  const seekPreviewToFrame = (frame: number) => {
    try {
      playerRef.current?.seekTo(Math.max(0, Math.min(previewProps.totalDurationFrames - 1, frame)));
    } catch {
      // ignore if player not mounted yet
    }
  };

  const handleOpenCsv = async () => {
    setFileNotice(null);
    setErrorMessage(null);
    const result = await window.remotionElectron.selectCsvFile();
    if (result.canceled) return;
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    if (result.content !== null) {
      setCsvText(result.content);
      setFileNotice(`File load हुई: ${result.filePath}`);
    }
  };

  const handleSaveSampleCsv = async () => {
    setFileNotice(null);
    const result = await window.remotionElectron.saveSampleCsv(DEFAULT_STAGE2_CSV);
    if (!result.canceled && result.outputPath) {
      setFileNotice(`Sample CSV save हुई: ${result.outputPath}`);
    }
  };

  const handleRenderClick = async () => {
    setErrorMessage(null);
    setOutputPath(null);
    setFinalLufs(null);

    if (parsed.errors.length > 0 || parsed.questions.length === 0) {
      setErrorMessage("पहले सवाल वाले box की errors ठीक करें।");
      return;
    }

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
        introText,
        outroText,
        questions: parsed.questions,
        readOptions,
        speechRate,
      });

      if (!result.cancelled) {
        setOutputPath(result.outputPath);
        setFinalLufs(result.finalLufs ?? null);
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

  const canRender =
    !isRendering && parsed.errors.length === 0 && parsed.questions.length > 0;

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="shrink-0 border-b border-slate-800 bg-slate-900/95 px-6 py-3.5 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              GK Quiz Video Maker
            </h1>
            <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              Stage 2 · v0.2.0
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Intro, CSV / Google Sheets सवाल, Outro, लाइव 9:16 Preview और -14 LUFS Hindi आवाज़
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 font-semibold">
            1080 × 1920
          </span>
          <span className="rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 font-semibold">
            सवाल: {parsed.questions.length}
          </span>
          <span className="rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 font-semibold">
            ~{estDurationSec}s
          </span>
        </div>
      </header>

      {/* Two-column Workspace */}
      <main className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Column: Form */}
        <div className="flex-1 min-w-0 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          {/* Intro */}
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-bold text-amber-300">
                1. Intro (वैकल्पिक — खाली छोड़ें तो skip होगा)
              </label>
              {introText.trim() ? (
                <button
                  type="button"
                  onClick={() => setIntroText("")}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  साफ़ करें
                </button>
              ) : null}
            </div>
            <textarea
              rows={2}
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              placeholder="जैसे: नमस्कार दोस्तों! आज के GK क्विज़ में आपका स्वागत है।"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 resize-y"
            />
          </section>

          {/* Questions Input */}
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-bold text-amber-300">
                2. सवाल (CSV paste, Google Sheets copy-paste या file चुनें)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenCsv}
                  className="rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 py-1.5 cursor-pointer"
                >
                  CSV File खोलें
                </button>
                <button
                  type="button"
                  onClick={handleSaveSampleCsv}
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold px-3 py-1.5 cursor-pointer"
                >
                  Sample CSV save करें
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCsvText(DEFAULT_STAGE2_CSV);
                    setFileNotice("Sample सवाल वापस भर दिए गए।");
                  }}
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold px-3 py-1.5 cursor-pointer"
                >
                  Sample भरें
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-400 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2">
              Format: <code className="text-amber-300">Question, A, B, C, D, Answer</code>{" "}
              (Answer में सिर्फ़ <b>A / B / C / D</b>)। Comma वाले सवाल{" "}
              <code className="text-slate-200">&quot;...&quot;</code> के अंदर लिखें या
              Google Sheets से सीधा copy-paste करें। UTF-8 BOM supported है।
            </div>

            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              spellCheck={false}
              placeholder="Question,A,B,C,D,Answer&#10;भारत की राजधानी क्या है?,मुंबई,नई दिल्ली,कोलकाता,चेन्नई,B"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-slate-500 resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={
                  parsed.errors.length === 0 && parsed.questions.length > 0
                    ? "text-emerald-400 font-semibold"
                    : "text-rose-300 font-semibold"
                }
              >
                {parsed.errors.length === 0 && parsed.questions.length > 0
                  ? `✓ ${parsed.questions.length} सवाल तैयार (${
                      parsed.detectedDelimiter === "tab"
                        ? "Google Sheets / Tab"
                        : "CSV / Comma"
                    })`
                  : `${parsed.errors.length} error मिली — कृपया ठीक करें`}
              </span>
              {fileNotice ? (
                <span className="text-sky-300 truncate max-w-sm">{fileNotice}</span>
              ) : null}
            </div>

            {/* Hindi Validation Errors */}
            {parsed.errors.length > 0 ? (
              <div className="rounded-xl bg-rose-950/70 border border-rose-500/50 px-4 py-3 text-xs text-rose-200 flex flex-col gap-1">
                <div className="font-bold text-rose-300 mb-0.5">
                  गलत या खाली data मिला:
                </div>
                {parsed.errors.slice(0, 8).map((err, i) => (
                  <div key={i}>• {err}</div>
                ))}
                {parsed.errors.length > 8 ? (
                  <div className="text-rose-300/80">
                    ...और {parsed.errors.length - 8} अन्य errors।
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Hindi Overflow Warnings (40px Question / 44px Options) */}
            {parsed.warnings.length > 0 ? (
              <div className="rounded-xl bg-amber-950/60 border border-amber-500/50 px-4 py-3 text-xs text-amber-200 flex flex-col gap-1">
                <div className="font-bold text-amber-300 mb-0.5">
                  चेतावनी (1080×1920 पर 40px सवाल / 44px options):
                </div>
                {parsed.warnings.map((w, i) => (
                  <div key={i}>⚠ {w.message}</div>
                ))}
              </div>
            ) : null}

            {/* Quick question chips to jump preview */}
            {parsed.questions.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {parsed.questions.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() =>
                      seekPreviewToFrame(
                        previewProps.questions[idx]?.totalStartFrame ?? 0,
                      )
                    }
                    className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-xs text-slate-200 cursor-pointer"
                    title={q.question}
                  >
                    Q{idx + 1}: {q.question.slice(0, 26)}
                    {q.question.length > 26 ? "..." : ""} ({q.answer})
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          {/* Outro */}
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-bold text-amber-300">
                3. Outro (वैकल्पिक — आख़िरी जवाब के 1.5s रुकने के बाद चलेगा)
              </label>
              {outroText.trim() ? (
                <button
                  type="button"
                  onClick={() => setOutroText("")}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  साफ़ करें
                </button>
              ) : null}
            </div>
            <textarea
              rows={2}
              value={outroText}
              onChange={(e) => setOutroText(e.target.value)}
              placeholder="जैसे: वीडियो पसंद आया हो तो लाइक और सब्सक्राइब करें!"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 resize-y"
            />
          </section>

          {/* Voice & Options Settings */}
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                आवाज़ की speed (Swara Hindi)
              </label>
              <select
                value={speechRate}
                onChange={(e) => setSpeechRate(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-sm text-white"
              >
                {SPEED_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5">
              <div>
                <div className="text-xs font-bold text-white">
                  Options पढ़ना (A, B, C, D)
                </div>
                <div className="text-[11px] text-slate-400">
                  {readOptions
                    ? "ON: हर option highlight के साथ बोला जाएगा"
                    : "OFF: options दिखेंगे, पर सीधे countdown होगा"}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={readOptions}
                onClick={() => setReadOptions((v) => !v)}
                className={`relative w-12 h-6 rounded-full cursor-pointer ${
                  readOptions ? "bg-emerald-500" : "bg-slate-700"
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white absolute top-1 ${
                    readOptions ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Export / Progress / Cancel */}
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!canRender}
                onClick={handleRenderClick}
                className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-extrabold text-base py-3 px-5 cursor-pointer disabled:cursor-not-allowed shadow-lg shadow-amber-500/15"
              >
                {isRendering ? "Video बन रही है..." : "9:16 Video बनाएँ (Save MP4)"}
              </button>
              {isRendering ? (
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCancelClick}
                  className="rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 text-white font-bold text-sm py-3 px-5 cursor-pointer"
                >
                  {isCancelling ? "रोक रहे हैं..." : "Cancel"}
                </button>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="text-slate-300 font-medium truncate">
                  {statusMessage}
                </span>
                {progressStage ? (
                  <span className="text-amber-300 font-bold shrink-0">
                    {STAGE_LABELS[progressStage]}: {progressPercent}%
                  </span>
                ) : null}
              </div>
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                  style={{width: `${progressPercent}%`}}
                />
              </div>
            </div>

            {errorMessage ? (
              <div className="rounded-xl bg-rose-950/70 border border-rose-500/50 px-4 py-2.5 text-xs text-rose-200">
                <span className="font-bold mr-1">Error:</span>
                {errorMessage}
              </div>
            ) : null}

            {outputPath ? (
              <div className="rounded-xl bg-emerald-950/70 border border-emerald-500/50 px-4 py-2.5 text-xs text-emerald-200">
                <div className="font-bold">
                  ✓ Video तैयार है!
                  {typeof finalLufs === "number"
                    ? ` (पूरी video की आवाज़: ${finalLufs.toFixed(1)} LUFS)`
                    : ""}
                </div>
                <div className="text-emerald-300/90 mt-0.5 break-all">
                  {outputPath}
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Column: Live In-App 9:16 Video Preview */}
        <aside className="w-[370px] shrink-0 border-l border-slate-800 bg-slate-900/60 px-5 py-4 flex flex-col items-center gap-3 overflow-y-auto">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">App के अंदर Live Preview</h2>
            <span className="text-[11px] text-amber-300 font-semibold">9:16</span>
          </div>

          <div className="w-[300px] rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-black">
            <Player
              ref={playerRef}
              component={QuizVideo}
              inputProps={previewProps}
              durationInFrames={previewProps.totalDurationFrames}
              fps={previewProps.fps}
              compositionWidth={1080}
              compositionHeight={1920}
              style={{
                width: 300,
                height: 533,
              }}
              controls
              loop
              clickToPlay
              acknowledgeRemotionLicense
            />
          </div>

          {/* Quick Jump Controls */}
          <div className="w-full flex flex-wrap gap-1.5 justify-center">
            {previewProps.intro ? (
              <button
                type="button"
                onClick={() => seekPreviewToFrame(previewProps.intro?.startFrame ?? 0)}
                className="rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 px-2.5 py-1 text-[11px] font-bold text-amber-200 cursor-pointer"
              >
                Intro
              </button>
            ) : null}
            {previewProps.questions.map((q) => (
              <React.Fragment key={`jump-${q.index}`}>
                <button
                  type="button"
                  onClick={() => seekPreviewToFrame(q.totalStartFrame + q.questionStartFrame)}
                  className="rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer"
                >
                  Q{q.index}
                </button>
                <button
                  type="button"
                  onClick={() => seekPreviewToFrame(q.totalStartFrame + q.answerStartFrame + 5)}
                  className="rounded-md bg-emerald-900/50 hover:bg-emerald-800/60 border border-emerald-600/40 px-2 py-1 text-[11px] font-semibold text-emerald-200 cursor-pointer"
                >
                  उत्तर {q.index}
                </button>
              </React.Fragment>
            ))}
            {previewProps.outro ? (
              <button
                type="button"
                onClick={() => seekPreviewToFrame(previewProps.outro?.startFrame ?? 0)}
                className="rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-200 cursor-pointer"
              >
                Outro
              </button>
            ) : null}
          </div>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            यहाँ layout, बड़ा font, option highlight और सही उत्तर तुरंत देखें।
            Hindi आवाज़, tick/ding और <b>-14 LUFS</b> final MP4 video में जुड़ते हैं।
          </p>
        </aside>
      </main>
    </div>
  );
};
