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
import {
  VERTICAL_LAYOUT,
  getQuestionFontSize,
  getQuestionLineHeight,
} from "./layout";
import type {
  OptionLetter,
  PreparedCardSection,
  PreparedQuestion,
  QuizVideoProps,
} from "./types";

const OPTION_LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

function getBannerFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 22) return 40;
  if (len <= 34) return 35;
  if (len <= 48) return 31;
  return 27;
}

function getCardFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 60) return 58;
  if (len <= 110) return 50;
  if (len <= 170) return 44;
  return 40;
}

const TextCardScene: React.FC<{
  section: PreparedCardSection;
  badgeText: string;
  accentGradient: string;
  accentBorder: string;
  isPreview: boolean;
}> = ({section, badgeText, accentGradient, accentBorder, isPreview}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const appear = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 120},
  });

  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const translateY = interpolate(appear, [0, 1], [34, 0]);
  const fontSize = getCardFontSize(section.text);

  return (
    <AbsoluteFill
      style={{
        fontFamily: QUIZ_FONT_FAMILY,
        color: "#FFFFFF",
        paddingTop: VERTICAL_LAYOUT.paddingTop,
        paddingLeft: VERTICAL_LAYOUT.paddingLeft,
        paddingRight: VERTICAL_LAYOUT.paddingRight,
        paddingBottom: VERTICAL_LAYOUT.paddingBottom,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
      }}
    >
      {!isPreview && section.audio.src ? (
        <Audio src={section.audio.src} />
      ) : null}

      <div
        style={{
          background: accentGradient,
          color: "#111827",
          padding: "16px 40px",
          borderRadius: 999,
          fontSize: 38,
          fontWeight: 800,
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.35)",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {badgeText}
      </div>

      <div
        style={{
          width: "100%",
          background:
            "linear-gradient(160deg, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.95) 100%)",
          color: "#0f172a",
          borderRadius: 36,
          padding: "56px 44px",
          border: `5px solid ${accentBorder}`,
          boxShadow: "0 26px 64px rgba(0, 0, 0, 0.48)",
          textAlign: "center",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            fontSize,
            lineHeight: 1.4,
            fontWeight: 800,
            wordBreak: "break-word",
          }}
        >
          {section.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const QuestionScene: React.FC<{
  question: PreparedQuestion;
  totalQuestions: number;
  readOptions: boolean;
  tickSoundFile: string;
  dingSoundFile: string;
  isPreview: boolean;
}> = ({
  question,
  totalQuestions,
  readOptions,
  tickSoundFile,
  dingSoundFile,
  isPreview,
}) => {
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
    if (!readOptions) return -1;
    for (let i = 0; i < 4; i++) {
      const start = question.optionStartFrames[i];
      const end = start + question.optionDurationFrames[i];
      if (frame >= start && frame < end) {
        return i;
      }
    }
    return -1;
  }, [frame, question, readOptions]);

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
  const optFontSize = VERTICAL_LAYOUT.optionFontSize; // 44px on 1080x1920

  const questionCardTranslateY = interpolate(questionAppear, [0, 1], [24, 0]);
  const questionCardOpacity = interpolate(questionAppear, [0, 1], [0, 1]);

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * countdownProgress;

  const countdownPulse = isInCountdown
    ? 1 + 0.05 * Math.sin(((countdownElapsed % fps) / fps) * Math.PI)
    : 1;

  const tickCount = Math.max(1, Math.round(question.countdownDurationFrames / fps));
  const tickOffsets = useMemo(
    () => Array.from({length: tickCount}, (_, i) => i * fps),
    [tickCount, fps],
  );

  const overallProgressPct =
    ((question.index - 1) +
      Math.min(1, frame / Math.max(1, question.totalDurationFrames))) /
    Math.max(1, totalQuestions);

  const correctOptionText = question.options[question.answerIndex];
  const answerBannerLabel = `✓ सही उत्तर: ${question.answer}, ${correctOptionText}`;
  const answerBannerFontSize = getBannerFontSize(answerBannerLabel);

  return (
    <AbsoluteFill
      style={{
        fontFamily: QUIZ_FONT_FAMILY,
        color: "#FFFFFF",
        paddingTop: VERTICAL_LAYOUT.paddingTop,
        paddingLeft: VERTICAL_LAYOUT.paddingLeft,
        paddingRight: VERTICAL_LAYOUT.paddingRight,
        paddingBottom: VERTICAL_LAYOUT.paddingBottom,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: VERTICAL_LAYOUT.sectionGap,
      }}
    >
      {/* Audio Tracks (disabled during instant offline Player editing preview) */}
      {!isPreview && question.qNumAudio.src ? (
        <Sequence
          from={question.qNumStartFrame}
          durationInFrames={question.qNumDurationFrames + 2}
          name={`Q${question.index}-num-audio`}
        >
          <Audio src={question.qNumAudio.src} />
        </Sequence>
      ) : null}

      {!isPreview && question.questionAudio.src ? (
        <Sequence
          from={question.questionStartFrame}
          durationInFrames={question.questionDurationFrames + 2}
          name={`Q${question.index}-question-audio`}
        >
          <Audio src={question.questionAudio.src} />
        </Sequence>
      ) : null}

      {!isPreview && readOptions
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

      {!isPreview
        ? tickOffsets.map((offset, idx) => (
            <Sequence
              key={`tick-${idx}`}
              from={question.countdownStartFrame + offset}
              durationInFrames={Math.max(10, Math.round(fps * 0.4))}
              name={`Q${question.index}-tick-${idx + 1}`}
            >
              <Audio src={staticFile(tickSoundFile)} volume={0.7} />
            </Sequence>
          ))
        : null}

      {!isPreview ? (
        <Sequence
          from={question.answerStartFrame}
          durationInFrames={Math.max(25, Math.round(fps * 1.2))}
          name={`Q${question.index}-ding`}
        >
          <Audio src={staticFile(dingSoundFile)} volume={0.82} />
        </Sequence>
      ) : null}

      {!isPreview && question.answerAudio.src ? (
        <Sequence
          from={question.answerStartFrame}
          durationInFrames={question.answerDurationFrames + 2}
          name={`Q${question.index}-answer-audio`}
        >
          <Audio src={question.answerAudio.src} />
        </Sequence>
      ) : null}

      {/* Top Header Bar */}
      <div
        style={{
          height: VERTICAL_LAYOUT.headerHeight,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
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
              background: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
              color: "#111827",
              padding: "10px 28px",
              borderRadius: 999,
              fontSize: 34,
              fontWeight: 800,
              boxShadow: "0 8px 24px rgba(245, 158, 11, 0.35)",
            }}
          >
            <span>प्रश्न संख्या {question.index}</span>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.12)",
              border: "2px solid rgba(255, 255, 255, 0.24)",
              borderRadius: 999,
              padding: "8px 22px",
              fontSize: 30,
              fontWeight: 700,
              color: "#e2e8f0",
            }}
          >
            {question.index} / {totalQuestions}
          </div>
        </div>

        <div
          style={{
            width: "100%",
            height: 9,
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

      {/* Main Content Area: uses full available safe height! */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 20,
          opacity: questionCardOpacity,
          transform: `translateY(${questionCardTranslateY}px)`,
        }}
      >
        {/* Question Card fills remaining vertical space generously */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background:
              "linear-gradient(160deg, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.96) 100%)",
            color: "#0f172a",
            borderRadius: 32,
            padding: `${VERTICAL_LAYOUT.questionCardPaddingY}px ${VERTICAL_LAYOUT.questionCardPaddingX}px`,
            boxShadow:
              "0 22px 54px rgba(0, 0, 0, 0.42), inset 0 2px 0 rgba(255,255,255,0.9)",
            border: "4px solid rgba(251, 191, 36, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontSize: qFontSize, // strictly >= 40px on 1080x1920!
              lineHeight: qLineHeight,
              fontWeight: 700,
              textAlign: qFontSize >= 50 ? "center" : "left",
              width: "100%",
              wordBreak: "break-word",
              overflowWrap: "anywhere",
            }}
          >
            {question.question}
          </div>
        </div>

        {/* Options Stack: always 44px on 1080x1920 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: VERTICAL_LAYOUT.optionGap,
            flexShrink: 0,
          }}
        >
          {question.options.map((optText, idx) => {
            const letter = OPTION_LETTERS[idx];
            const isReadingNow = activeOptionIndex === idx;
            const isCorrect = idx === question.answerIndex;
            const showAsCorrect = isRevealed && isCorrect;
            const showAsDimmed = isRevealed && !isCorrect;

            const highlightScale = isReadingNow
              ? 1.022
              : showAsCorrect
                ? interpolate(revealSpring, [0, 1], [1, 1.026])
                : 1;

            const bg = showAsCorrect
              ? "linear-gradient(135deg, #059669 0%, #10b981 100%)"
              : isReadingNow
                ? "linear-gradient(135deg, rgba(251, 191, 36, 0.30) 0%, rgba(245, 158, 11, 0.18) 100%)"
                : "rgba(15, 23, 42, 0.78)";

            const borderColor = showAsCorrect
              ? "#6ee7b7"
              : isReadingNow
                ? "#fbbf24"
                : "rgba(148, 163, 184, 0.36)";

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
              ? "0 12px 32px rgba(16, 185, 129, 0.55)"
              : isReadingNow
                ? "0 10px 28px rgba(251, 191, 36, 0.38)"
                : "0 6px 18px rgba(0, 0, 0, 0.25)";

            return (
              <div
                key={letter}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: VERTICAL_LAYOUT.optionBadgeGap,
                  padding: `${VERTICAL_LAYOUT.optionPaddingY}px ${VERTICAL_LAYOUT.optionPaddingX}px`,
                  borderRadius: 22,
                  background: bg,
                  border: `4px solid ${borderColor}`,
                  boxShadow,
                  opacity: showAsDimmed ? 0.4 : 1,
                  transform: `scale(${highlightScale})`,
                  transformOrigin: "center center",
                }}
              >
                <div
                  style={{
                    width: VERTICAL_LAYOUT.optionBadgeSize,
                    height: VERTICAL_LAYOUT.optionBadgeSize,
                    minWidth: VERTICAL_LAYOUT.optionBadgeSize,
                    borderRadius: "50%",
                    background: badgeBg,
                    color: badgeColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 33,
                    fontWeight: 800,
                  }}
                >
                  {showAsCorrect ? "✓" : letter}
                </div>
                <div
                  style={{
                    flex: 1,
                    fontSize: optFontSize, // 44px on 1080x1920!
                    lineHeight: 1.24,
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
                      width: 16,
                      height: 16,
                      minWidth: 16,
                      borderRadius: "50%",
                      background: "#fbbf24",
                      boxShadow: "0 0 16px #fbbf24",
                    }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer inside safe zone (bottom 20% = 384px below this stays completely empty!) */}
      <div
        style={{
          height: VERTICAL_LAYOUT.footerHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {isRevealed ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              padding: "16px 26px",
              borderRadius: 24,
              background: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
              border: "3px solid #a7f3d0",
              boxShadow: "0 14px 34px rgba(16, 185, 129, 0.45)",
              textAlign: "center",
              transform: `scale(${interpolate(revealSpring, [0, 1], [0.92, 1])})`,
              opacity: interpolate(revealSpring, [0, 1], [0, 1], {
                easing: Easing.out(Easing.quad),
              }),
            }}
          >
            <span
              style={{
                fontSize: answerBannerFontSize,
                lineHeight: 1.22,
                fontWeight: 800,
                wordBreak: "break-word",
              }}
            >
              {answerBannerLabel}
            </span>
          </div>
        ) : isInCountdown ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              background: "rgba(15, 23, 42, 0.88)",
              border: "3px solid rgba(251, 191, 36, 0.78)",
              padding: "10px 36px",
              borderRadius: 999,
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.42)",
              transform: `scale(${countdownPulse})`,
            }}
          >
            <div style={{position: "relative", width: 92, height: 92}}>
              <svg
                width="92"
                height="92"
                viewBox="0 0 92 92"
                style={{transform: "rotate(-90deg)"}}
              >
                <circle
                  cx="46"
                  cy="46"
                  r={ringRadius}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="9"
                  fill="none"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={ringRadius}
                  stroke="#fbbf24"
                  strokeWidth="9"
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
                  fontSize: 46,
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
              background: "rgba(255, 255, 255, 0.08)",
              border: "2px solid rgba(255, 255, 255, 0.18)",
              padding: "14px 32px",
              borderRadius: 999,
              fontSize: 32,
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
  intro,
  outro,
  questions,
  readOptions,
  tickSoundFile,
  dingSoundFile,
  isPreview = false,
}) => {
  const [fontsReady, setFontsReady] = useState(isPreview);

  useEffect(() => {
    if (isPreview) return;
    let active = true;
    void ensureQuizFontsLoaded(false).then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, [isPreview]);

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

      {intro ? (
        <Sequence
          from={intro.startFrame}
          durationInFrames={intro.durationFrames}
          name="Intro"
        >
          <TextCardScene
            section={intro}
            badgeText="स्वागत है"
            accentGradient="linear-gradient(135deg, #fbbf24 0%, #f97316 100%)"
            accentBorder="rgba(251, 191, 36, 0.85)"
            isPreview={isPreview}
          />
        </Sequence>
      ) : null}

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
            readOptions={readOptions}
            tickSoundFile={tickSoundFile}
            dingSoundFile={dingSoundFile}
            isPreview={isPreview}
          />
        </Sequence>
      ))}

      {outro ? (
        <Sequence
          from={outro.startFrame}
          durationInFrames={outro.durationFrames}
          name="Outro"
        >
          <TextCardScene
            section={outro}
            badgeText="धन्यवाद"
            accentGradient="linear-gradient(135deg, #34d399 0%, #10b981 100%)"
            accentBorder="rgba(52, 211, 153, 0.85)"
            isPreview={isPreview}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
