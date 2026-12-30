import React, {useEffect, useMemo, useState} from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {QUIZ_FONT_FAMILY, ensureQuizFontsLoaded} from "./fonts";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  VERTICAL_LAYOUT,
  getOptionFontSize,
  getQuestionFontSize,
  getQuestionLineHeight,
} from "./layout";
import type {
  OptionLetter,
  PreparedCardSection,
  PreparedQuestion,
  QuizVideoProps,
  WordTiming,
} from "./types";

const OPTION_LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

const CONFETTI_COLORS = [
  "#fbbf24",
  "#34d399",
  "#38bdf8",
  "#f472b6",
  "#facc15",
  "#a78bfa",
  "#fb923c",
  "#ffffff",
];

function getBannerFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 19) return 48;
  if (len <= 28) return 42;
  if (len <= 40) return 36;
  return 32;
}

function getCardBodyFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 40) return 60;
  if (len <= 68) return 54;
  if (len <= 105) return 48;
  if (len <= 155) return 42;
  return 36;
}

function getTitleHookFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 24) return 74;
  if (len <= 38) return 64;
  if (len <= 55) return 54;
  return 46;
}

const DefaultSafarLogo: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 256 256" style={{display: "block"}}>
    <defs>
      <linearGradient id="sesBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="sesGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
    </defs>
    <circle cx="128" cy="128" r="120" fill="url(#sesBg)" stroke="url(#sesGold)" strokeWidth="12" />
    <circle
      cx="128"
      cy="128"
      r="102"
      fill="none"
      stroke="rgba(255,255,255,0.22)"
      strokeWidth="2.5"
      strokeDasharray="6 6"
    />
    <path
      d="M58 170 L108 92 L134 128 L164 78 L198 170 Z"
      fill="rgba(251,191,36,0.18)"
      stroke="url(#sesGold)"
      strokeWidth="7"
      strokeLinejoin="round"
    />
    <polygon
      points="164,46 170,61 186,61 173,70 178,85 164,76 150,85 155,70 142,61 158,61"
      fill="#fde047"
    />
    <text
      x="128"
      y="206"
      textAnchor="middle"
      fontFamily="Noto Sans, Arial, sans-serif"
      fontSize="38"
      fontWeight="800"
      fill="#ffffff"
      letterSpacing="4"
    >
      SES
    </text>
  </svg>
);

const AnimatedBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const orb1X = 18 + Math.sin(t * 0.42) * 8;
  const orb1Y = 14 + Math.cos(t * 0.34) * 6;
  const orb2X = 82 + Math.cos(t * 0.36) * 9;
  const orb2Y = 44 + Math.sin(t * 0.28) * 7;
  const orb3X = 36 + Math.sin(t * 0.24 + 1.2) * 10;
  const orb3Y = 74 + Math.cos(t * 0.31) * 5;

  const ringRotate = frame * 0.22;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${orb1X}% ${orb1Y}%, rgba(56, 189, 248, 0.28) 0%, transparent 46%),
          radial-gradient(circle at ${orb2X}% ${orb2Y}%, rgba(251, 191, 36, 0.20) 0%, transparent 48%),
          radial-gradient(circle at ${orb3X}% ${orb3Y}%, rgba(139, 92, 246, 0.20) 0%, transparent 45%),
          linear-gradient(165deg, #090e1a 0%, #17143e 52%, #0c1426 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Slowly rotating subtle geometric ring */}
      <div
        style={{
          position: "absolute",
          top: -170,
          left: -160,
          width: 520,
          height: 520,
          borderRadius: "50%",
          border: "3px dashed rgba(255,255,255,0.07)",
          transform: `rotate(${ringRotate}deg)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -180,
          right: -140,
          width: 580,
          height: 580,
          borderRadius: "50%",
          border: "3px solid rgba(251,191,36,0.09)",
          transform: `rotate(${-ringRotate * 0.7}deg)`,
          pointerEvents: "none",
        }}
      />
      {/* Gentle drifting ambient particles */}
      {Array.from({length: 12}).map((_, i) => {
        const seedX = (i * 91 + 40) % 1020;
        const baseY = (i * 173 + 80) % 1900;
        const driftY = ((baseY - frame * (0.45 + (i % 3) * 0.25)) % 1960 + 1960) % 1960 - 20;
        const driftX = seedX + Math.sin(t * (0.5 + (i % 4) * 0.15) + i) * 18;
        const size = 4 + (i % 3) * 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: driftX,
              top: driftY,
              width: size,
              height: size,
              borderRadius: "50%",
              background: i % 2 === 0 ? "rgba(251,191,36,0.22)" : "rgba(125,211,252,0.2)",
              pointerEvents: "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const BrandHeader: React.FC<{
  brandName: string;
  brandLogoSrc: string;
  rightBadge?: string;
  progressPct?: number;
}> = ({brandName, brandLogoSrc, rightBadge, progressPct}) => {
  const isCustomLogo =
    Boolean(brandLogoSrc) && brandLogoSrc !== DEFAULT_BRAND_LOGO_STATIC;

  return (
    <div
      style={{
        height: VERTICAL_LAYOUT.brandBarHeight,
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
          gap: 16,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            background: "rgba(15, 23, 42, 0.72)",
            border: "2.5px solid rgba(251, 191, 36, 0.55)",
            borderRadius: 999,
            padding: "6px 24px 6px 8px",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.32)",
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: "50%",
              overflow: "hidden",
              flexShrink: 0,
              background: "#0f172a",
            }}
          >
            {isCustomLogo ? (
              <Img
                src={brandLogoSrc}
                style={{width: "100%", height: "100%", objectFit: "cover"}}
              />
            ) : (
              <DefaultSafarLogo size={50} />
            )}
          </div>
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: "#fef3c7",
              letterSpacing: "0.01em",
              whiteSpace: "nowrap",
            }}
          >
            {brandName}
          </span>
        </div>

        {rightBadge ? (
          <div
            style={{
              background: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
              color: "#111827",
              borderRadius: 999,
              padding: "9px 22px",
              fontSize: 28,
              fontWeight: 800,
              boxShadow: "0 6px 20px rgba(245, 158, 11, 0.35)",
              whiteSpace: "nowrap",
            }}
          >
            {rightBadge}
          </div>
        ) : null}
      </div>

      {typeof progressPct === "number" ? (
        <div
          style={{
            width: "100%",
            height: 8,
            borderRadius: 999,
            background: "rgba(255, 255, 255, 0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.max(0, Math.min(100, Math.round(progressPct * 100)))}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #fbbf24 0%, #34d399 100%)",
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

/**
 * Pure Remotion word-by-word reveal + active word highlight driven by msedge-tts WordBoundary timing.
 * Keeps invisible layout space reserved so text lines never jump!
 */
const WordSyncedText: React.FC<{
  text: string;
  words: WordTiming[];
  relativeSec: number;
  isSpeechActive: boolean;
  fontSize: number;
  lineHeight: number;
  textAlign?: "left" | "center";
  baseColor: string;
  highlightBg: string;
  highlightColor: string;
  revealAllWhenDone?: boolean;
}> = ({
  text,
  words,
  relativeSec,
  isSpeechActive,
  fontSize,
  lineHeight,
  textAlign = "left",
  baseColor,
  highlightBg,
  highlightColor,
  revealAllWhenDone = true,
}) => {
  const {fps} = useVideoConfig();

  const tokens = useMemo(() => {
    if (words && words.length > 0) return words;
    return text
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((t, i) => ({text: t, startSec: i * 0.25, endSec: (i + 1) * 0.25}));
  }, [text, words]);

  const activeWordIndex = useMemo(() => {
    if (!isSpeechActive || relativeSec < 0) return -1;
    let found = -1;
    for (let i = 0; i < tokens.length; i++) {
      if (relativeSec >= tokens[i].startSec && relativeSec <= tokens[i].endSec + 0.04) {
        found = i;
      }
    }
    return found;
  }, [isSpeechActive, relativeSec, tokens]);

  return (
    <div
      style={{
        fontSize,
        lineHeight,
        fontWeight: 800,
        textAlign,
        width: "100%",
        wordBreak: "break-word",
        overflowWrap: "anywhere",
      }}
    >
      {tokens.map((tok, i) => {
        const hasStarted =
          (revealAllWhenDone && !isSpeechActive && relativeSec >= 0) ||
          relativeSec >= tok.startSec - 0.05;

        const revealFrames = hasStarted
          ? Math.max(0, (relativeSec - (tok.startSec - 0.05)) * fps)
          : 0;
        const wordOpacity =
          revealAllWhenDone && !isSpeechActive && relativeSec >= 0
            ? 1
            : hasStarted
              ? interpolate(revealFrames, [0, 3], [0.55, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0.45;
        const wordTranslateY =
          revealAllWhenDone && !isSpeechActive && relativeSec >= 0
            ? 0
            : hasStarted
              ? interpolate(revealFrames, [0, 4], [5, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                })
              : 0;

        const isActive = i === activeWordIndex;
        const activePop = isActive ? 1.07 : 1;

        return (
          <span
            key={`${i}-${tok.text}`}
            style={{
              display: "inline-block",
              marginRight: "0.24em",
              marginBottom: "0.08em",
              padding: isActive ? "0px 8px" : "0px 2px",
              borderRadius: 10,
              color: isActive ? highlightColor : baseColor,
              background: isActive ? highlightBg : "transparent",
              opacity: wordOpacity,
              transform: `translateY(${wordTranslateY}px) scale(${activePop})`,
              transformOrigin: "center bottom",
            }}
          >
            {tok.text}
          </span>
        );
      })}
    </div>
  );
};

const ConfettiBurst: React.FC<{elapsedFrames: number}> = ({elapsedFrames}) => {
  const {fps} = useVideoConfig();
  if (elapsedFrames < 0 || elapsedFrames > fps * 1.8) return null;

  const t = elapsedFrames / fps;
  const pieces = 30;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden"}}>
      {Array.from({length: pieces}).map((_, i) => {
        const angle = ((i / pieces) * Math.PI * 2) + ((i % 3) - 1) * 0.14;
        const speed = 340 + (i % 5) * 115;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed - 260;
        const gravity = 820;

        const x = 464 + vx * t;
        const y = 760 + vy * t + 0.5 * gravity * t * t;
        const rot = t * (260 + (i % 4) * 120) * (i % 2 === 0 ? 1 : -1);
        const opacity = interpolate(t, [0.9, 1.7], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const w = 14 + (i % 3) * 6;
        const h = 8 + (i % 2) * 8;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              height: h,
              borderRadius: i % 3 === 0 ? "50%" : 3,
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              opacity,
              transform: `rotate(${rot}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

const CenteredBrandLogo: React.FC<{
  brandName: string;
  brandLogoSrc: string;
  size?: number;
}> = ({brandName, brandLogoSrc, size = 196}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 125, mass: 0.9},
  });
  const isCustomLogo =
    Boolean(brandLogoSrc) && brandLogoSrc !== DEFAULT_BRAND_LOGO_STATIC;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        transform: `scale(${interpolate(zoom, [0, 1], [0.42, 1])})`,
        opacity: interpolate(zoom, [0, 1], [0, 1]),
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          boxShadow:
            "0 24px 60px rgba(0, 0, 0, 0.62), 0 0 46px rgba(251, 191, 36, 0.36)",
          border: "6px solid rgba(251, 191, 36, 0.85)",
          background: "#0f172a",
        }}
      >
        {isCustomLogo ? (
          <Img
            src={brandLogoSrc}
            style={{width: "100%", height: "100%", objectFit: "cover"}}
          />
        ) : (
          <DefaultSafarLogo size={size - 12} />
        )}
      </div>
      <div
        style={{
          fontSize: 42,
          fontWeight: 800,
          color: "#fef3c7",
          textShadow: "0 6px 24px rgba(0, 0, 0, 0.65)",
          letterSpacing: "0.02em",
        }}
      >
        {brandName}
      </div>
    </div>
  );
};

const IntroOrTitleScene: React.FC<{
  titleText: string;
  section: PreparedCardSection | null;
  brandName: string;
  brandLogoSrc: string;
  isPreview: boolean;
}> = ({titleText, section, brandName, brandLogoSrc, isPreview}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: {damping: 12, stiffness: 145},
  });
  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 8), durationInFrames],
    [1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );

  const relativeSec = frame / fps;
  const isIntroSpeaking = Boolean(
    section && relativeSec >= 0 && relativeSec <= section.audio.durationSec + 0.15,
  );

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
        opacity: exitOpacity,
      }}
    >
      {!isPreview && section?.audio.src ? <Audio src={section.audio.src} /> : null}

      <CenteredBrandLogo brandName={brandName} brandLogoSrc={brandLogoSrc} size={204} />

      {titleText.trim() ? (
        <div
          style={{
            width: "100%",
            textAlign: "center",
            transform: `scale(${interpolate(titleSpring, [0, 1], [0.8, 1])}) translateY(${interpolate(
              titleSpring,
              [0, 1],
              [26, 0],
            )}px)`,
            opacity: interpolate(titleSpring, [0, 1], [0, 1]),
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
              color: "#FFFFFF",
              padding: "12px 32px",
              borderRadius: 999,
              fontSize: 32,
              fontWeight: 800,
              marginBottom: 18,
              boxShadow: "0 10px 28px rgba(245, 158, 11, 0.42)",
            }}
          >
            GK CHALLENGE
          </div>
          <div
            style={{
              fontSize: getTitleHookFontSize(titleText),
              lineHeight: 1.24,
              fontWeight: 800,
              color: "#fef08a",
              textShadow: "0 8px 30px rgba(0, 0, 0, 0.65)",
              wordBreak: "break-word",
            }}
          >
            {titleText}
          </div>
        </div>
      ) : null}

      {section ? (
        <div
          style={{
            width: "100%",
            background:
              "linear-gradient(160deg, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.95) 100%)",
            color: "#0f172a",
            borderRadius: 34,
            padding: "40px 36px",
            border: "5px solid rgba(251, 191, 36, 0.88)",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.5)",
          }}
        >
          <WordSyncedText
            text={section.text}
            words={section.audio.words}
            relativeSec={relativeSec}
            isSpeechActive={isIntroSpeaking}
            fontSize={getCardBodyFontSize(section.text)}
            lineHeight={1.34}
            textAlign="center"
            baseColor="#0f172a"
            highlightBg="#fbbf24"
            highlightColor="#111827"
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const OutroScene: React.FC<{
  section: PreparedCardSection;
  brandName: string;
  brandLogoSrc: string;
  isPreview: boolean;
}> = ({section, brandName, brandLogoSrc, isPreview}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const appear = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 14, stiffness: 130}});
  const relativeSec = frame / fps;
  const isSpeaking = relativeSec >= 0 && relativeSec <= section.audio.durationSec + 0.15;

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
      {!isPreview && section.audio.src ? <Audio src={section.audio.src} /> : null}

      <CenteredBrandLogo brandName={brandName} brandLogoSrc={brandLogoSrc} size={204} />

      <div
        style={{
          background: "linear-gradient(135deg, #34d399 0%, #059669 100%)",
          color: "#FFFFFF",
          padding: "16px 44px",
          borderRadius: 999,
          fontSize: 44,
          fontWeight: 800,
          boxShadow: "0 12px 30px rgba(16, 185, 129, 0.46)",
          opacity: interpolate(appear, [0, 1], [0, 1]),
          transform: `scale(${interpolate(appear, [0, 1], [0.8, 1])})`,
        }}
      >
        धन्यवाद!
      </div>

      <div
        style={{
          width: "100%",
          background:
            "linear-gradient(160deg, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.95) 100%)",
          color: "#0f172a",
          borderRadius: 34,
          padding: "44px 38px",
          border: "5px solid rgba(52, 211, 153, 0.88)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.5)",
          opacity: interpolate(appear, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(appear, [0, 1], [28, 0])}px)`,
        }}
      >
        <WordSyncedText
          text={section.text}
          words={section.audio.words}
          relativeSec={relativeSec}
          isSpeechActive={isSpeaking}
          fontSize={getCardBodyFontSize(section.text)}
          lineHeight={1.36}
          textAlign="center"
          baseColor="#0f172a"
          highlightBg="#34d399"
          highlightColor="#064e3b"
        />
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
  brandName: string;
  brandLogoSrc: string;
  isPreview: boolean;
}> = ({
  question,
  totalQuestions,
  readOptions,
  tickSoundFile,
  dingSoundFile,
  brandName,
  brandLogoSrc,
  isPreview,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Smooth transition between questions (enter slide + subtle exit fade/slide)
  const enterSpring = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 150, mass: 0.85},
  });
  const enterX = interpolate(enterSpring, [0, 1], [68, 0]);
  const enterOpacity = interpolate(enterSpring, [0, 1], [0, 1]);

  const exitStart = Math.max(0, question.totalDurationFrames - 8);
  const exitOpacity = interpolate(
    frame,
    [exitStart, question.totalDurationFrames],
    [1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  const exitX = interpolate(
    frame,
    [exitStart, question.totalDurationFrames],
    [0, -48],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );

  const isInCountdown =
    frame >= question.countdownStartFrame && frame < question.dingStartFrame;
  const isRevealed = frame >= question.dingStartFrame;

  const revealElapsedFrames = Math.max(0, frame - question.dingStartFrame);
  const revealSpring = spring({
    frame: revealElapsedFrames,
    fps,
    config: {damping: 11, stiffness: 185},
  });
  const flashOpacity = isRevealed
    ? interpolate(revealElapsedFrames, [0, 3, 14], [0, 0.55, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const activeOptionIndex = useMemo(() => {
    if (!readOptions) return -1;
    for (let i = 0; i < 4; i++) {
      const start = question.optionStartFrames[i];
      const end = start + question.optionDurationFrames[i];
      if (frame >= start && frame < end) return i;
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
  const countdownPopIn = spring({
    frame: countdownElapsed,
    fps,
    config: {damping: 13, stiffness: 180},
  });
  const tickBeatFrame = countdownElapsed % fps;
  const numberPulse = interpolate(tickBeatFrame, [0, 5, 18], [1.28, 1.0, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const qFontSize = getQuestionFontSize(question.question);
  const qLineHeight = getQuestionLineHeight(qFontSize);
  const optFontSize = getOptionFontSize(question.options);

  const qRelativeSec = (frame - question.questionStartFrame) / fps;
  const qIsSpeaking =
    frame >= question.questionStartFrame &&
    frame <= question.questionStartFrame + question.questionDurationFrames + 4;

  const ringRadius = 100;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * countdownProgress;

  const tickCount = Math.max(1, Math.round(question.countdownDurationFrames / fps));
  const tickOffsets = useMemo(
    () => Array.from({length: tickCount}, (_, i) => i * fps),
    [tickCount, fps],
  );

  const overallProgressPct =
    (question.index - 1 + Math.min(1, frame / Math.max(1, question.totalDurationFrames))) /
    Math.max(1, totalQuestions);

  const correctOptionText = question.options[question.answerIndex];
  const answerBannerLabel = `✓ सही जवाब: ${question.answer}, ${correctOptionText}`;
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
        opacity: enterOpacity * exitOpacity,
        transform: `translateX(${enterX + exitX}px)`,
      }}
    >
      {/* Audio Tracks */}
      {!isPreview && question.qNumDurationFrames > 0 && question.qNumAudio.src ? (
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
              <Audio src={staticFile(tickSoundFile)} volume={0.75} />
            </Sequence>
          ))
        : null}

      {/* Ding plays FIRST, then excited answer speech */}
      {!isPreview ? (
        <Sequence
          from={question.dingStartFrame}
          durationInFrames={Math.max(25, Math.round(fps * 1.2))}
          name={`Q${question.index}-ding`}
        >
          <Audio src={staticFile(dingSoundFile)} volume={0.85} />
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

      {/* Flash & Confetti on correct answer reveal */}
      {flashOpacity > 0 ? (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 46% 52%, rgba(52,211,153,0.65) 0%, rgba(251,191,36,0.22) 38%, transparent 72%)",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}
      {isRevealed ? <ConfettiBurst elapsedFrames={revealElapsedFrames} /> : null}

      {/* Persistent Safar e Success Brand Bar */}
      <BrandHeader
        brandName={brandName}
        brandLogoSrc={brandLogoSrc}
        rightBadge={`प्रश्न ${question.index}/${totalQuestions}`}
        progressPct={overallProgressPct}
      />

      {/* Main Content: fills ALL space smoothly between Header & bottom Timer/Answer slot! */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        {/* Spacious >= 64px Question Card (fills remaining vertical room cleanly!) */}
        <div
          style={{
            flex: 1,
            minHeight: 300,
            background:
              "linear-gradient(160deg, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.96) 100%)",
            color: "#0f172a",
            borderRadius: 32,
            padding: `${VERTICAL_LAYOUT.questionCardPaddingY}px ${VERTICAL_LAYOUT.questionCardPaddingX}px`,
            boxShadow:
              "0 20px 52px rgba(0, 0, 0, 0.42), inset 0 2px 0 rgba(255,255,255,0.9)",
            border: "5px solid rgba(251, 191, 36, 0.80)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <WordSyncedText
            text={question.question}
            words={question.questionAudio.words}
            relativeSec={qRelativeSec}
            isSpeechActive={qIsSpeaking}
            fontSize={qFontSize}
            lineHeight={qLineHeight}
            textAlign={qFontSize >= 46 ? "center" : "left"}
            baseColor="#0f172a"
            highlightBg="#fde047"
            highlightColor="#111827"
            revealAllWhenDone={frame >= question.questionStartFrame + question.questionDurationFrames}
          />
        </div>

        {/* Tall Bold Options Stack (minHeight: 132px each, 54-58px text!) */}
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

            const slideStartFrame = readOptions
              ? question.optionStartFrames[idx]
              : question.questionStartFrame + idx * 6;
            const slideSpring = spring({
              frame: Math.max(0, frame - slideStartFrame),
              fps,
              config: {damping: 14, stiffness: 170},
            });
            const hasAppeared = frame >= slideStartFrame;
            // Subtle crisp slide-in on reveal, staying visibly positioned from Frame 0 so all 4 option slots always show!
            const slideX = hasAppeared
              ? interpolate(slideSpring, [0, 1], [idx % 2 === 0 ? -42 : 42, 0])
              : 0;
            const appearOpacity = hasAppeared
              ? interpolate(slideSpring, [0, 1], [0.46, 1])
              : 0.36;

            const scale = isReadingNow
              ? 1.032
              : showAsCorrect
                ? interpolate(revealSpring, [0, 1], [1, 1.05])
                : 1;

            const bg = showAsCorrect
              ? "linear-gradient(135deg, #059669 0%, #10b981 100%)"
              : isReadingNow
                ? "linear-gradient(135deg, rgba(251, 191, 36, 0.36) 0%, rgba(245, 158, 11, 0.24) 100%)"
                : hasAppeared
                  ? "rgba(15, 23, 42, 0.84)"
                  : "rgba(15, 23, 42, 0.42)";

            const borderColor = showAsCorrect
              ? "#a7f3d0"
              : isReadingNow
                ? "#fbbf24"
                : hasAppeared
                  ? "rgba(148, 163, 184, 0.44)"
                  : "rgba(148, 163, 184, 0.28)";

            const badgeBg = showAsCorrect
              ? "#ffffff"
              : isReadingNow
                ? "#fbbf24"
                : "rgba(255, 255, 255, 0.16)";

            const badgeColor = showAsCorrect
              ? "#047857"
              : isReadingNow
                ? "#111827"
                : "#f8fafc";

            const boxShadow = showAsCorrect
              ? "0 16px 40px rgba(16, 185, 129, 0.62)"
              : isReadingNow
                ? "0 12px 34px rgba(251, 191, 36, 0.46)"
                : "0 10px 26px rgba(0, 0, 0, 0.32)";

            const finalOpacity = appearOpacity * (showAsDimmed ? 0.34 : 1);

            return (
              <div
                key={letter}
                style={{
                  minHeight: VERTICAL_LAYOUT.optionMinHeight,
                  display: "flex",
                  alignItems: "center",
                  gap: VERTICAL_LAYOUT.optionBadgeGap,
                  padding: `${VERTICAL_LAYOUT.optionPaddingY}px ${VERTICAL_LAYOUT.optionPaddingX}px`,
                  borderRadius: 28,
                  background: bg,
                  border: `4px solid ${borderColor}`,
                  boxShadow,
                  opacity: finalOpacity,
                  transform: `translateX(${slideX}px) scale(${scale})`,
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
                    fontSize: 42,
                    fontWeight: 800,
                  }}
                >
                  {showAsCorrect ? "✓" : letter}
                </div>
                <div
                  style={{
                    flex: 1,
                    fontSize: optFontSize,
                    lineHeight: 1.22,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    wordBreak: "break-word",
                  }}
                >
                  {optText}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dedicated slot RIGHT BELOW Option D (above bottom 20% safe zone): BIG 236px Timer OR Answer Bar! */}
      <div
        style={{
          height: VERTICAL_LAYOUT.timerSlotHeight,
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
              padding: "26px 32px",
              borderRadius: 28,
              background: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
              border: "4px solid #a7f3d0",
              boxShadow: "0 16px 40px rgba(16, 185, 129, 0.55)",
              textAlign: "center",
              transform: `scale(${interpolate(revealSpring, [0, 1], [0.85, 1])})`,
              opacity: interpolate(revealSpring, [0, 1], [0, 1]),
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
              width: 236,
              height: 236,
              borderRadius: "50%",
              background: "rgba(9, 14, 26, 0.92)",
              border: "5px solid rgba(251, 191, 36, 0.6)",
              boxShadow:
                "0 22px 58px rgba(0, 0, 0, 0.68), 0 0 48px rgba(251, 191, 36, 0.40)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              transform: `scale(${interpolate(countdownPopIn, [0, 1], [0.55, 1])})`,
            }}
          >
            <svg
              width="216"
              height="216"
              viewBox="0 0 224 224"
              style={{transform: "rotate(-90deg)", position: "absolute"}}
            >
              <circle
                cx="112"
                cy="112"
                r={ringRadius}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="18"
                fill="none"
              />
              <circle
                cx="112"
                cy="112"
                r={ringRadius}
                stroke="#fbbf24"
                strokeWidth="18"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
              />
            </svg>
            <div
              style={{
                fontSize: 118,
                fontWeight: 800,
                color: "#fde047",
                textShadow: "0 6px 26px rgba(251, 191, 36, 0.6)",
                transform: `scale(${numberPulse})`,
                lineHeight: 1,
              }}
            >
              {countdownSecondsLeft}
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

type FrameRange = {start: number; end: number};

function buildSpeechRanges(
  intro: PreparedCardSection | null,
  outro: PreparedCardSection | null,
  questions: PreparedQuestion[],
  readOptions: boolean,
): FrameRange[] {
  const ranges: FrameRange[] = [];

  if (intro && intro.audio.src) {
    ranges.push({start: intro.startFrame, end: intro.startFrame + intro.durationFrames});
  }

  for (const q of questions) {
    const base = q.totalStartFrame;
    if (q.qNumDurationFrames > 0 && q.qNumAudio.src) {
      ranges.push({start: base + q.qNumStartFrame, end: base + q.qNumStartFrame + q.qNumDurationFrames});
    }
    if (q.questionAudio.src) {
      ranges.push({start: base + q.questionStartFrame, end: base + q.questionStartFrame + q.questionDurationFrames});
    }
    if (readOptions) {
      for (let i = 0; i < 4; i++) {
        if (q.optionAudios[i]?.src) {
          ranges.push({
            start: base + q.optionStartFrames[i],
            end: base + q.optionStartFrames[i] + q.optionDurationFrames[i],
          });
        }
      }
    }
    if (q.answerAudio.src) {
      ranges.push({start: base + q.answerStartFrame, end: base + q.answerStartFrame + q.answerDurationFrames});
    }
  }

  if (outro && outro.audio.src) {
    ranges.push({start: outro.startFrame, end: outro.startFrame + outro.durationFrames});
  }

  return ranges;
}

export const QuizVideo: React.FC<QuizVideoProps> = ({
  titleText,
  brandName,
  brandLogoSrc,
  titleOnlyDurationFrames,
  intro,
  outro,
  questions,
  readOptions,
  bgMusicEnabled = true,
  bgMusicFile = "music/quiz-bg.wav",
  totalDurationFrames,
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

  const speechRanges = useMemo(
    () => buildSpeechRanges(intro, outro, questions, readOptions),
    [intro, outro, questions, readOptions],
  );

  // Automatic gentle speech ducking: music stays very soft (~0.06) during voice,
  // gently breathes up (~0.13) during countdown/gaps, fades cleanly in/out.
  const getBgMusicVolume = (frame: number): number => {
    const fadeIn = interpolate(frame, [0, 15], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const fadeOut = interpolate(
      frame,
      [Math.max(0, totalDurationFrames - 22), Math.max(1, totalDurationFrames)],
      [1, 0],
      {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
    );

    let duckFactor = 0; // 0 = no speech, 1 = speaking
    const ramp = 6;
    for (const r of speechRanges) {
      if (frame >= r.start && frame <= r.end) {
        duckFactor = 1;
        break;
      }
      if (frame >= r.start - ramp && frame < r.start) {
        duckFactor = Math.max(duckFactor, (frame - (r.start - ramp)) / ramp);
      } else if (frame > r.end && frame <= r.end + ramp) {
        duckFactor = Math.max(duckFactor, 1 - (frame - r.end) / ramp);
      }
    }

    const baseVol = interpolate(duckFactor, [0, 1], [0.13, 0.055]);
    return baseVol * fadeIn * fadeOut;
  };

  if (!fontsReady) {
    return (
      <AbsoluteFill
        style={{
          background: "linear-gradient(160deg, #090e1a 0%, #17143e 55%, #0c1426 100%)",
        }}
      />
    );
  }

  return (
    <AbsoluteFill style={{overflow: "hidden"}}>
      <AnimatedBackground />

      {!isPreview && bgMusicEnabled && bgMusicFile ? (
        <Audio src={staticFile(bgMusicFile)} loop volume={getBgMusicVolume} />
      ) : null}

      {intro ? (
        <Sequence
          from={intro.startFrame}
          durationInFrames={intro.durationFrames}
          name="Title + Intro"
        >
          <IntroOrTitleScene
            titleText={titleText}
            section={intro}
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
            isPreview={isPreview}
          />
        </Sequence>
      ) : titleOnlyDurationFrames > 0 ? (
        <Sequence durationInFrames={titleOnlyDurationFrames} name="Title Hook">
          <IntroOrTitleScene
            titleText={titleText}
            section={null}
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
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
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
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
          <OutroScene
            section={outro}
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
            isPreview={isPreview}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
