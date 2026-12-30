import React, {useEffect, useMemo, useState} from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {QUIZ_FONT_FAMILY, ensureQuizFontsLoaded} from "./fonts";
import type {OptionLetter, PreparedQuestion, QuizVideoProps} from "./types";

const OPTION_LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

function getQuestionFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 45) return 60;
  if (len <= 80) return 52;
  if (len <= 125) return 45;
  if (len <= 175) return 39;
  if (len <= 235) return 34;
  if (len <= 310) return 30;
  if (len <= 390) return 27;
  return 24;
}

function getQuestionLineHeight(fontSize: number): number {
  if (fontSize >= 48) return 1.38;
  if (fontSize >= 36) return 1.42;
  return 1.44;
}

function getOptionFontSize(options: string[]): number {
  const maxLen = Math.max(...options.map((o) => o.trim().length));
  if (maxLen <= 18) return 40;
  if (maxLen <= 32) return 35;
  if (maxLen <= 50) return 31;
  if (maxLen <= 75) return 27;
  return 24;
}

const QuestionScene: React.FC<{
  question: PreparedQuestion;
  totalQuestions: number;
  showOptions: boolean;
  tickSoundFile: string;
  dingSoundFile: string;
}> = ({question, totalQuestions, showOptions, tickSoundFile, dingSoundFile}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const questionAppear = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 130, mass: 0.9},
  });

  const isInCountdown =
    frame >= question.countdownStartFrame &&
    frame < question.answerStartFrame;
  const isRevealed = frame >= question.answerStartFrame;

  const activeOptionIndex = useMemo(() => {
    if (!showOptions) return -1;
    for (let i = 0; i < 4; i++) {
      const start = question.optionStartFrames[i];
      const end = start + question.optionDurationFrames[i];
      if (frame >= start && frame < end) {
        return i;
      }
    }
    return -1;
  }, [frame, question, showOptions]);

  const countdownElapsed = Math.max(0, frame - question.countdownStartFrame);
  const countdownProgress = Math.min(
    1,
    countdownElapsed / Math.max(1, question.countdownDurationFrames),
  );
  const countdownSecondsLeft = Math.max(
    1,
    Math.ceil((question.countdownDurationFrames - countdownElapsed) / fps),
  );

  const revealSpring = spring({
    frame: Math.max(0, frame - question.answerStartFrame),
    fps,
    config: {damping: 14, stiffness: 180},
  });

  const qFontSize = getQuestionFontSize(question.question);
  const qLineHeight = getQuestionLineHeight(qFontSize);
  const optFontSize = getOptionFontSize(question.options);

  const questionCardTranslateY = interpolate(questionAppear, [0, 1], [28, 0]);
  const questionCardOpacity = interpolate(questionAppear, [0, 1], [0, 1]);

  // Countdown SVG ring math
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * countdownProgress;

  // Ambient pulse during countdown
  const countdownPulse = isInCountdown
    ? 1 + 0.06 * Math.sin(((countdownElapsed % fps) / fps) * Math.PI)
    : 1;

  // Determine how many ticks to schedule (3 seconds -> ticks at 0, 1*fps, 2*fps)
  const tickCount = Math.max(1, Math.round(question.countdownDurationFrames / fps));
  const tickOffsets = useMemo(
    () => Array.from({length: tickCount}, (_, i) => i * fps),
    [tickCount, fps],
  );

  const overallProgressPct =
    ((question.index - 1) +
      Math.min(1, frame / Math.max(1, question.totalDurationFrames))) /
    Math.max(1, totalQuestions);

  return (
    <AbsoluteFill
      style={{
        fontFamily: QUIZ_FONT_FAMILY,
        color: "#FFFFFF",
        // Safe area for 9:16 Reels / YouTube Shorts:
        // Bottom 20% empty (384px on 1920px height) + clear right side (112px)
        paddingTop: 68,
        paddingLeft: 56,
        paddingRight: 112,
        paddingBottom: 396,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Audio Tracks */}
      {question.qNumAudio.src ? (
        <Sequence
          from={question.qNumStartFrame}
          durationInFrames={question.qNumDurationFrames + 2}
          name={`Q${question.index}-num-audio`}
        >
          <Audio src={question.qNumAudio.src} />
        </Sequence>
      ) : null}

      {question.questionAudio.src ? (
        <Sequence
          from={question.questionStartFrame}
          durationInFrames={question.questionDurationFrames + 2}
          name={`Q${question.index}-question-audio`}
        >
          <Audio src={question.questionAudio.src} />
        </Sequence>
      ) : null}

      {showOptions
        ? question.optionAudios.map((clip, i) =>
            clip.src ? (
              <Sequence
                key={`opt-audio-${i}`}
                from={question.optionStartFrames[i]}
                durationInFrames={question.optionDurationFrames[i] + 2}
                name={`Q${question.index}-opt-${OPTION_LETTERS[i]}-audio`}
              >
                <Audio src={clip.src} />
              </Sequence>
            ) : null,
          )
        : null}

      {tickOffsets.map((offset, idx) => (
        <Sequence
          key={`tick-${idx}`}
          from={question.countdownStartFrame + offset}
          durationInFrames={Math.max(10, Math.round(fps * 0.4))}
          name={`Q${question.index}-tick-${idx + 1}`}
        >
          <Audio src={staticFile(tickSoundFile)} volume={0.65} />
        </Sequence>
      ))}

      <Sequence
        from={question.answerStartFrame}
        durationInFrames={Math.max(25, Math.round(fps * 1.2))}
        name={`Q${question.index}-ding`}
      >
        <Audio src={staticFile(dingSoundFile)} volume={0.78} />
      </Sequence>

      {question.answerAudio.src ? (
        <Sequence
          from={question.answerStartFrame}
          durationInFrames={question.answerDurationFrames + 2}
          name={`Q${question.index}-answer-audio`}
        >
          <Audio src={question.answerAudio.src} />
        </Sequence>
      ) : null}

      {/* Top Header Bar */}
      <div style={{display: "flex", flexDirection: "column", gap: 16}}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              background: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
              color: "#111827",
              padding: "14px 30px",
              borderRadius: 999,
              fontSize: 34,
              fontWeight: 800,
              boxShadow: "0 10px 30px rgba(245, 158, 11, 0.35)",
              letterSpacing: "0.01em",
            }}
          >
            <span>प्रश्न संख्या {question.index}</span>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.12)",
              border: "2px solid rgba(255, 255, 255, 0.22)",
              borderRadius: 999,
              padding: "10px 24px",
              fontSize: 30,
              fontWeight: 700,
              color: "#e2e8f0",
            }}
          >
            {question.index} / {totalQuestions}
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div
          style={{
            width: "100%",
            height: 10,
            borderRadius: 999,
            background: "rgba(255, 255, 255, 0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.round(overallProgressPct * 100)}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #fbbf24 0%, #34d399 100%)",
            }}
          />
        </div>
      </div>

      {/* Main Content Area: Question Card + Options */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 26,
          marginTop: 22,
          marginBottom: 22,
          opacity: questionCardOpacity,
          transform: `translateY(${questionCardTranslateY}px)`,
        }}
      >
        {/* Question Card */}
        <div
          style={{
            background: "linear-gradient(160deg, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.96) 100%)",
            color: "#0f172a",
            borderRadius: 34,
            padding: qFontSize <= 30 ? "30px 34px" : "40px 42px",
            boxShadow:
              "0 24px 60px rgba(0, 0, 0, 0.42), inset 0 2px 0 rgba(255,255,255,0.9)",
            border: "4px solid rgba(251, 191, 36, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: qFontSize <= 30 ? 340 : 250,
            maxHeight: 590,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontSize: qFontSize,
              lineHeight: qLineHeight,
              fontWeight: 700,
              textAlign: "left",
              width: "100%",
              wordBreak: "break-word",
              overflowWrap: "anywhere",
            }}
          >
            {question.question}
          </div>
        </div>

        {/* Options Stack */}
        {showOptions ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            {question.options.map((optText, idx) => {
              const letter = OPTION_LETTERS[idx];
              const isReadingNow = activeOptionIndex === idx;
              const isCorrect = idx === question.answerIndex;
              const showAsCorrect = isRevealed && isCorrect;
              const showAsDimmed = isRevealed && !isCorrect;

              const highlightScale = isReadingNow
                ? 1.028
                : showAsCorrect
                  ? interpolate(revealSpring, [0, 1], [1, 1.032])
                  : 1;

              const bg = showAsCorrect
                ? "linear-gradient(135deg, #059669 0%, #10b981 100%)"
                : isReadingNow
                  ? "linear-gradient(135deg, rgba(251, 191, 36, 0.28) 0%, rgba(245, 158, 11, 0.18) 100%)"
                  : "rgba(15, 23, 42, 0.72)";

              const borderColor = showAsCorrect
                ? "#6ee7b7"
                : isReadingNow
                  ? "#fbbf24"
                  : "rgba(148, 163, 184, 0.35)";

              const badgeBg = showAsCorrect
                ? "#ffffff"
                : isReadingNow
                  ? "#fbbf24"
                  : "rgba(255, 255, 255, 0.14)";

              const badgeColor = showAsCorrect
                ? "#047857"
                : isReadingNow
                  ? "#111827"
                  : "#f8fafc";

              const boxShadow = showAsCorrect
                ? "0 14px 36px rgba(16, 185, 129, 0.55)"
                : isReadingNow
                  ? "0 12px 32px rgba(251, 191, 36, 0.38)"
                  : "0 8px 20px rgba(0, 0, 0, 0.25)";

              return (
                <div
                  key={letter}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "20px 26px",
                    borderRadius: 24,
                    background: bg,
                    border: `4px solid ${borderColor}`,
                    boxShadow,
                    opacity: showAsDimmed ? 0.42 : 1,
                    transform: `scale(${highlightScale})`,
                    transformOrigin: "center center",
                  }}
                >
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      minWidth: 66,
                      borderRadius: "50%",
                      background: badgeBg,
                      color: badgeColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 34,
                      fontWeight: 800,
                    }}
                  >
                    {showAsCorrect ? "✓" : letter}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      fontSize: optFontSize,
                      lineHeight: 1.32,
                      fontWeight: showAsCorrect || isReadingNow ? 800 : 600,
                      color: "#FFFFFF",
                      wordBreak: "break-word",
                    }}
                  >
                    {optText}
                  </div>
                  {isReadingNow ? (
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "#fbbf24",
                        boxShadow: "0 0 18px #fbbf24",
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Bottom Safe-Zone Footer: Countdown Ring / Answer Banner */}
      <div
        style={{
          height: 130,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isRevealed ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              width: "100%",
              padding: "22px 32px",
              borderRadius: 28,
              background: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
              border: "3px solid #a7f3d0",
              boxShadow: "0 16px 40px rgba(16, 185, 129, 0.45)",
              transform: `scale(${interpolate(revealSpring, [0, 1], [0.9, 1])})`,
              opacity: interpolate(revealSpring, [0, 1], [0, 1], {
                easing: Easing.out(Easing.quad),
              }),
            }}
          >
            <span style={{fontSize: 38, fontWeight: 800}}>
              ✓ सही उत्तर: {question.answer}
            </span>
          </div>
        ) : isInCountdown ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              background: "rgba(15, 23, 42, 0.85)",
              border: "3px solid rgba(251, 191, 36, 0.7)",
              padding: "14px 40px",
              borderRadius: 999,
              boxShadow: "0 14px 36px rgba(0, 0, 0, 0.42)",
              transform: `scale(${countdownPulse})`,
            }}
          >
            <div style={{position: "relative", width: 108, height: 108}}>
              <svg
                width="108"
                height="108"
                viewBox="0 0 108 108"
                style={{transform: "rotate(-90deg)"}}
              >
                <circle
                  cx="54"
                  cy="54"
                  r={ringRadius}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="54"
                  cy="54"
                  r={ringRadius}
                  stroke="#fbbf24"
                  strokeWidth="10"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 52,
                  fontWeight: 800,
                  color: "#fbbf24",
                }}
              >
                {countdownSecondsLeft}
              </div>
            </div>
            <div style={{fontSize: 38, fontWeight: 700, color: "#fef3c7"}}>
              सही उत्तर सोचिए...
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              background: "rgba(255, 255, 255, 0.08)",
              border: "2px solid rgba(255, 255, 255, 0.16)",
              padding: "16px 34px",
              borderRadius: 999,
              fontSize: 30,
              fontWeight: 600,
              color: "#cbd5e1",
            }}
          >
            <span>ध्यान से सुनिए</span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const QuizVideo: React.FC<QuizVideoProps> = ({
  questions,
  showOptions,
  tickSoundFile,
  dingSoundFile,
}) => {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let active = true;
    void ensureQuizFontsLoaded().then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!fontsReady) {
    return (
      <AbsoluteFill
        style={{
          background: "linear-gradient(160deg, #0f172a 0%, #1e1b4b 55%, #0c4a6e 100%)",
        }}
      />
    );
  }

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 15%, rgba(56, 189, 248, 0.24) 0%, transparent 45%), radial-gradient(circle at 85% 40%, rgba(251, 191, 36, 0.16) 0%, transparent 48%), linear-gradient(165deg, #0b1120 0%, #1e1b4b 52%, #0f172a 100%)",
        overflow: "hidden",
      }}
    >
      {/* Subtle decorative rings kept strictly outside the dense text area */}
      <div
        style={{
          position: "absolute",
          top: -160,
          left: -140,
          width: 480,
          height: 480,
          borderRadius: "50%",
          border: "3px solid rgba(255,255,255,0.06)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -180,
          right: -120,
          width: 560,
          height: 560,
          borderRadius: "50%",
          border: "3px solid rgba(251,191,36,0.08)",
          pointerEvents: "none",
        }}
      />

      {questions.map((q) => (
        <Sequence
          key={`question-${q.index}`}
          from={q.totalStartFrame}
          durationInFrames={q.totalDurationFrames}
          name={`Question ${q.index}`}
        >
          <QuestionScene
            question={q}
            totalQuestions={questions.length}
            showOptions={showOptions}
            tickSoundFile={tickSoundFile}
            dingSoundFile={dingSoundFile}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
