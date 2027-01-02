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
import {ensureQuizFontsLoaded} from "./fonts";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  HORIZONTAL_LAYOUT,
  VERTICAL_LAYOUT,
  getHorizontalOptionFontSize,
  getHorizontalQuestionFontSize,
  getOptionFontSize,
  getQuestionFontSize,
  getQuestionLineHeight,
} from "./layout";
import {getQuizTemplate, type QuizTemplate} from "./templates";
import {TopicBackground} from "./backgrounds/TopicBackground";
import {SquareSceneFrame} from "./scenes/SquareSceneFrame";
import {TemplateBackground, TemplateTimer} from "./TemplateVisuals";
import {
  DEFAULT_TEMPLATE_ID,
  type OptionLetter,
  type PreparedCardSection,
  type PreparedQuestion,
  type QuizVideoProps,
  type WordTiming,
} from "./types";

const OPTION_LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

function getBannerFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 19) return 54;
  if (len <= 28) return 48;
  if (len <= 40) return 42;
  return 38;
}

function getCardBodyFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 38) return 58;
  if (len <= 64) return 52;
  if (len <= 102) return 46;
  if (len <= 150) return 40;
  return 35;
}

function getTitleHookFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 24) return 72;
  if (len <= 38) return 62;
  if (len <= 55) return 52;
  return 44;
}

export const DefaultSafarLogo: React.FC<{size: number}> = ({size}) => (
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

const BrandHeader: React.FC<{
  template: QuizTemplate;
  brandName: string;
  brandLogoSrc: string;
  rightBadge?: string;
  progressPct?: number;
}> = ({template, brandName, brandLogoSrc, rightBadge, progressPct}) => {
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
            background: template.brandBg,
            border: `3px solid ${template.brandBorder}`,
            borderRadius: 999,
            padding: "6px 24px 6px 8px",
            boxShadow: template.isLightTheme
              ? "0 8px 20px rgba(15, 23, 42, 0.12)"
              : "0 8px 24px rgba(0, 0, 0, 0.35)",
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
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
              <DefaultSafarLogo size={52} />
            )}
          </div>
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: template.brandText,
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
              background: template.badgeBg,
              color: template.badgeText,
              borderRadius: template.id === "exam-paper" || template.id === "sports-scoreboard" ? 10 : 999,
              padding: "9px 22px",
              fontSize: 28,
              fontWeight: 800,
              boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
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
            height: 9,
            borderRadius: 999,
            background: template.isLightTheme
              ? "rgba(15, 23, 42, 0.12)"
              : "rgba(255, 255, 255, 0.18)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.max(0, Math.min(100, Math.round(progressPct * 100)))}%`,
              height: "100%",
              borderRadius: 999,
              background: template.progressGradient,
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

/**
 * Pure Remotion word-by-word reveal + active word highlight driven by msedge-tts WordBoundary timing.
 * Keeps layout space reserved so text never jumps or shows an empty box.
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
              ? interpolate(revealFrames, [0, 3], [0.68, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0.58;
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
              padding: isActive ? "0px 9px" : "0px 2px",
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

const ConfettiBurst: React.FC<{elapsedFrames: number; colors: string[]}> = ({
  elapsedFrames,
  colors,
}) => {
  const {fps} = useVideoConfig();
  if (elapsedFrames < 0 || elapsedFrames > fps * 1.8) return null;

  const t = elapsedFrames / fps;
  const pieces = 34;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden"}}>
      {Array.from({length: pieces}).map((_, i) => {
        const angle = (i / pieces) * Math.PI * 2 + ((i % 3) - 1) * 0.14;
        const speed = 340 + (i % 5) * 120;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed - 270;
        const gravity = 820;

        const x = 464 + vx * t;
        const y = 780 + vy * t + 0.5 * gravity * t * t;
        const rot = t * (260 + (i % 4) * 120) * (i % 2 === 0 ? 1 : -1);
        const opacity = interpolate(t, [0.9, 1.75], [1, 0], {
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
              background: colors[i % colors.length],
              opacity,
              transform: `rotate(${rot}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Centered Logo (1.5x larger = 306px) — VISIBLE RIGHT FROM FRAME 0 with energetic spring zoom!
 */
const CenteredBrandLogo: React.FC<{
  template: QuizTemplate;
  brandName: string;
  brandLogoSrc: string;
  size?: number;
}> = ({template, brandName, brandLogoSrc, size = VERTICAL_LAYOUT.introLogoSize}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 135, mass: 0.85},
  });
  const isCustomLogo =
    Boolean(brandLogoSrc) && brandLogoSrc !== DEFAULT_BRAND_LOGO_STATIC;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        // Tweak 1: fully visible at Frame 0 (no fade from 0), with crisp zoom-in pop!
        transform: `scale(${interpolate(zoom, [0, 1], [0.88, 1])})`,
        opacity: 1,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          boxShadow: template.isLightTheme
            ? "0 20px 46px rgba(15, 23, 42, 0.25)"
            : `0 24px 62px rgba(0, 0, 0, 0.62), 0 0 46px ${template.logoRingColor}66`,
          border: `8px solid ${template.logoRingColor}`,
          background: "#0f172a",
        }}
      >
        {isCustomLogo ? (
          <Img
            src={brandLogoSrc}
            style={{width: "100%", height: "100%", objectFit: "cover"}}
          />
        ) : (
          <DefaultSafarLogo size={size - 16} />
        )}
      </div>
      <div
        style={{
          fontSize: 44,
          fontWeight: 800,
          color: template.titleTextColor,
          textShadow: template.isLightTheme
            ? "0 2px 10px rgba(255,255,255,0.85)"
            : "0 6px 24px rgba(0, 0, 0, 0.68)",
          letterSpacing: "0.02em",
        }}
      >
        {brandName}
      </div>
    </div>
  );
};

const IntroOrTitleScene: React.FC<{
  template: QuizTemplate;
  titleText: string;
  section: PreparedCardSection | null;
  brandName: string;
  brandLogoSrc: string;
  isPreview: boolean;
}> = ({template, titleText, section, brandName, brandLogoSrc, isPreview}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width, height} = useVideoConfig();
  const isLandscape = width > height;

  const titleSpring = spring({
    frame,
    fps,
    config: {damping: 13, stiffness: 155},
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

  const cardTextColor = template.isLightTheme ? "#0f172a" : "#ffffff";
  const cardBg = template.isLightTheme ? "#ffffff" : template.questionBg;

  if (isLandscape) {
    return (
      <AbsoluteFill
        style={{
          fontFamily: template.fontFamily,
          color: cardTextColor,
          paddingTop: 56,
          paddingLeft: 86,
          paddingRight: 86,
          paddingBottom: 56,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          opacity: exitOpacity,
        }}
      >
        {!isPreview && section?.audio.src ? <Audio src={section.audio.src} /> : null}

        <div style={{flexShrink: 0}}>
          <CenteredBrandLogo
            template={template}
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
            size={HORIZONTAL_LAYOUT.introLogoSize}
          />
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: 28,
          }}
        >
          {titleText.trim() ? (
            <div
              style={{
                width: "100%",
                transform: `scale(${interpolate(titleSpring, [0, 1], [0.94, 1])}) translateY(${interpolate(
                  titleSpring,
                  [0, 1],
                  [10, 0],
                )}px)`,
                opacity: 1,
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  background: template.titleChipBg,
                  color: template.titleChipText,
                  padding: "10px 28px",
                  borderRadius: template.id === "exam-paper" || template.id === "sports-scoreboard" ? 10 : 999,
                  fontSize: 28,
                  fontWeight: 800,
                  marginBottom: 14,
                  boxShadow: "0 10px 26px rgba(0, 0, 0, 0.25)",
                }}
              >
                {template.hindiTag} · GK QUIZ
              </div>
              <div
                style={{
                  fontSize: Math.min(68, getTitleHookFontSize(titleText)),
                  lineHeight: 1.2,
                  fontWeight: 800,
                  color: template.titleTextColor,
                  textShadow: template.isLightTheme
                    ? "0 2px 8px rgba(255,255,255,0.8)"
                    : "0 8px 30px rgba(0, 0, 0, 0.65)",
                  wordBreak: "break-word",
                }}
              >
                {titleText}
              </div>
            </div>
          ) : null}

          {section && section.text.trim() ? (
            <div
              style={{
                width: "100%",
                background: cardBg,
                color: cardTextColor,
                borderRadius: template.questionRadius,
                padding: "30px 38px",
                border: `5px solid ${template.questionBorder}`,
                boxShadow: template.questionShadow,
              }}
            >
              <WordSyncedText
                text={section.text}
                words={section.audio.words}
                relativeSec={relativeSec}
                isSpeechActive={isIntroSpeaking}
                fontSize={Math.min(50, getCardBodyFontSize(section.text))}
                lineHeight={1.32}
                textAlign="left"
                baseColor={cardTextColor}
                highlightBg={template.introHighlightBg}
                highlightColor={template.introHighlightText}
              />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        fontFamily: template.fontFamily,
        color: cardTextColor,
        paddingTop: VERTICAL_LAYOUT.paddingTop,
        paddingLeft: VERTICAL_LAYOUT.paddingLeft,
        paddingRight: VERTICAL_LAYOUT.paddingRight,
        paddingBottom: VERTICAL_LAYOUT.paddingBottom,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
        opacity: exitOpacity,
      }}
    >
      {!isPreview && section?.audio.src ? <Audio src={section.audio.src} /> : null}

      <CenteredBrandLogo
        template={template}
        brandName={brandName}
        brandLogoSrc={brandLogoSrc}
        size={VERTICAL_LAYOUT.introLogoSize}
      />

      {titleText.trim() ? (
        <div
          style={{
            width: "100%",
            textAlign: "center",
            // Tweak 1: title visible right from Frame 0 (opacity: 1) with gentle bounce!
            transform: `scale(${interpolate(titleSpring, [0, 1], [0.92, 1])}) translateY(${interpolate(
              titleSpring,
              [0, 1],
              [12, 0],
            )}px)`,
            opacity: 1,
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: template.titleChipBg,
              color: template.titleChipText,
              padding: "10px 30px",
              borderRadius: template.id === "exam-paper" || template.id === "sports-scoreboard" ? 10 : 999,
              fontSize: 30,
              fontWeight: 800,
              marginBottom: 14,
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.25)",
            }}
          >
            {template.hindiTag} · GK QUIZ
          </div>
          <div
            style={{
              fontSize: getTitleHookFontSize(titleText),
              lineHeight: 1.24,
              fontWeight: 800,
              color: template.titleTextColor,
              textShadow: template.isLightTheme
                ? "0 2px 8px rgba(255,255,255,0.8)"
                : "0 8px 30px rgba(0, 0, 0, 0.65)",
              wordBreak: "break-word",
            }}
          >
            {titleText}
          </div>
        </div>
      ) : null}

      {section && section.text.trim() ? (
        <div
          style={{
            width: "100%",
            background: cardBg,
            color: cardTextColor,
            borderRadius: template.questionRadius,
            padding: "36px 34px",
            border: `5px solid ${template.questionBorder}`,
            boxShadow: template.questionShadow,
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
            baseColor={cardTextColor}
            highlightBg={template.introHighlightBg}
            highlightColor={template.introHighlightText}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const OutroScene: React.FC<{
  template: QuizTemplate;
  section: PreparedCardSection;
  brandName: string;
  brandLogoSrc: string;
  isPreview: boolean;
}> = ({template, section, brandName, brandLogoSrc, isPreview}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const isLandscape = width > height;
  const appear = spring({frame, fps, config: {damping: 13, stiffness: 145}});
  const relativeSec = frame / fps;
  const isSpeaking = relativeSec >= 0 && relativeSec <= section.audio.durationSec + 0.15;

  const cardTextColor = template.isLightTheme ? "#0f172a" : "#ffffff";
  const cardBg = template.isLightTheme ? "#ffffff" : template.questionBg;

  if (isLandscape) {
    return (
      <AbsoluteFill
        style={{
          fontFamily: template.fontFamily,
          color: cardTextColor,
          paddingTop: 56,
          paddingLeft: 86,
          paddingRight: 86,
          paddingBottom: 56,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
        }}
      >
        {!isPreview && section.audio.src ? <Audio src={section.audio.src} /> : null}

        <div style={{flexShrink: 0}}>
          <CenteredBrandLogo
            template={template}
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
            size={HORIZONTAL_LAYOUT.introLogoSize}
          />
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: 28,
          }}
        >
          <div
            style={{
              background: template.outroChipBg,
              color: template.outroChipText,
              padding: "14px 44px",
              borderRadius: template.id === "exam-paper" || template.id === "sports-scoreboard" ? 10 : 999,
              fontSize: 44,
              fontWeight: 800,
              boxShadow: "0 12px 30px rgba(0, 0, 0, 0.25)",
              opacity: 1,
              transform: `scale(${interpolate(appear, [0, 1], [0.9, 1])})`,
            }}
          >
            धन्यवाद!
          </div>

          {section.text.trim() ? (
            <div
              style={{
                width: "100%",
                background: cardBg,
                color: cardTextColor,
                borderRadius: template.questionRadius,
                padding: "36px 40px",
                border: `5px solid ${template.questionBorder}`,
                boxShadow: template.questionShadow,
                opacity: 1,
                transform: `translateY(${interpolate(appear, [0, 1], [14, 0])}px)`,
              }}
            >
              <WordSyncedText
                text={section.text}
                words={section.audio.words}
                relativeSec={relativeSec}
                isSpeechActive={isSpeaking}
                fontSize={Math.min(52, getCardBodyFontSize(section.text))}
                lineHeight={1.34}
                textAlign="left"
                baseColor={cardTextColor}
                highlightBg={template.outroHighlightBg}
                highlightColor={template.outroHighlightText}
              />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        fontFamily: template.fontFamily,
        color: cardTextColor,
        paddingTop: VERTICAL_LAYOUT.paddingTop,
        paddingLeft: VERTICAL_LAYOUT.paddingLeft,
        paddingRight: VERTICAL_LAYOUT.paddingRight,
        paddingBottom: VERTICAL_LAYOUT.paddingBottom,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
      }}
    >
      {!isPreview && section.audio.src ? <Audio src={section.audio.src} /> : null}

      <CenteredBrandLogo
        template={template}
        brandName={brandName}
        brandLogoSrc={brandLogoSrc}
        size={VERTICAL_LAYOUT.introLogoSize}
      />

      <div
        style={{
          background: template.outroChipBg,
          color: template.outroChipText,
          padding: "14px 44px",
          borderRadius: template.id === "exam-paper" || template.id === "sports-scoreboard" ? 10 : 999,
          fontSize: 44,
          fontWeight: 800,
          boxShadow: "0 12px 30px rgba(0, 0, 0, 0.25)",
          opacity: 1,
          transform: `scale(${interpolate(appear, [0, 1], [0.9, 1])})`,
        }}
      >
        धन्यवाद!
      </div>

      {section.text.trim() ? (
        <div
          style={{
            width: "100%",
            background: cardBg,
            color: cardTextColor,
            borderRadius: template.questionRadius,
            padding: "40px 36px",
            border: `5px solid ${template.questionBorder}`,
            boxShadow: template.questionShadow,
            opacity: 1,
            transform: `translateY(${interpolate(appear, [0, 1], [16, 0])}px)`,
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
            baseColor={cardTextColor}
            highlightBg={template.outroHighlightBg}
            highlightColor={template.outroHighlightText}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

function getOptionEnterTransform(
  animStyle: QuizTemplate["animStyle"],
  idx: number,
  slideSpring: number,
  hasAppeared: boolean,
  scale: number,
): string {
  if (!hasAppeared) return `scale(${scale})`;
  switch (animStyle) {
    case "studio-zoom":
      return `scale(${interpolate(slideSpring, [0, 1], [0.91, 1]) * scale})`;
    case "neon-pop": {
      const x = interpolate(slideSpring, [0, 1], [idx % 2 === 0 ? -44 : 44, 0]);
      return `translateX(${x}px) scale(${scale})`;
    }
    case "chalk-write": {
      const y = interpolate(slideSpring, [0, 1], [18, 0]);
      return `translateY(${y}px) scale(${scale})`;
    }
    case "stamp-in":
      return `scale(${interpolate(slideSpring, [0, 1], [1.04, 1]) * scale})`;
    case "editorial-rise": {
      const y = interpolate(slideSpring, [0, 1], [26, 0]);
      return `translateY(${y}px) scale(${scale})`;
    }
    case "ribbon-sweep": {
      const x = interpolate(slideSpring, [0, 1], [-38, 0]);
      return `translateX(${x}px) scale(${scale})`;
    }
    case "warp-float": {
      const y = interpolate(slideSpring, [0, 1], [20, 0]);
      return `translateY(${y}px) scale(${interpolate(slideSpring, [0, 1], [0.93, 1]) * scale})`;
    }
    case "stadium-slam": {
      const x = interpolate(slideSpring, [0, 1], [58, 0]);
      return `translateX(${x}px) scale(${scale})`;
    }
  }
}

const QuestionBackdrop: React.FC<{
  question: PreparedQuestion;
}> = ({question}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const isLandscape = width > height;

  const isInCountdown =
    frame >= question.countdownStartFrame && frame < question.dingStartFrame;
  const countdownElapsed = Math.max(0, frame - question.countdownStartFrame);
  const secondsLeft = Math.max(
    1,
    Math.ceil((question.countdownDurationFrames - countdownElapsed) / fps),
  );
  const isLastThreeSec = isInCountdown && secondsLeft <= 3;

  const tickBeatFrame = countdownElapsed % fps;
  const redPulse = isLastThreeSec
    ? interpolate(tickBeatFrame, [0, Math.round(fps * 0.2), fps], [0.58, 0.34, 0.22], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill style={{overflow: "hidden", pointerEvents: "none"}}>
      {isLandscape ? <TopicBackground topic={question.topic ?? "default"} /> : null}
      {redPulse > 0 ? (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 110px rgba(239, 68, 68, ${redPulse})`,
            background: `radial-gradient(circle at center, transparent 48%, rgba(220, 38, 38, ${redPulse * 0.7}) 100%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const QuestionScene: React.FC<{
  template: QuizTemplate;
  question: PreparedQuestion;
  totalQuestions: number;
  readOptions: boolean;
  tickSoundFile: string;
  dingSoundFile: string;
  transitionSoundEnabled: boolean;
  transitionSoundFile: string;
  brandName: string;
  brandLogoSrc: string;
  isPreview: boolean;
  enableVfx?: boolean;
  showTopicLabels?: boolean;
  enableAntiRepeat?: boolean;
  enableOverlayProps?: boolean;
}> = ({
  template,
  question,
  totalQuestions,
  readOptions,
  tickSoundFile,
  dingSoundFile,
  transitionSoundEnabled,
  transitionSoundFile,
  brandName,
  brandLogoSrc,
  isPreview,
  enableVfx = true,
  showTopicLabels = true,
  enableAntiRepeat = true,
  enableOverlayProps = true,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const isLandscape = width > height;

  const enterSpring = spring({
    frame,
    fps,
    config: {damping: 22, stiffness: 320, mass: 0.65},
  });
  const exitStart = Math.max(0, question.totalDurationFrames - 6);
  const exitFrac = interpolate(frame, [exitStart, question.totalDurationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const swipeInX = interpolate(enterSpring, [0, 1], [width * 0.92, 0]);
  const swipeOutX = -exitFrac * width * 0.92;
  const swipeTransform = `translateX(${swipeInX + swipeOutX}px)`;

  const isInCountdown =
    frame >= question.countdownStartFrame && frame < question.dingStartFrame;
  const isRevealed = frame >= question.dingStartFrame;
  const isShowingExplanation =
    isRevealed &&
    typeof question.explanationStartFrame === "number" &&
    frame >= question.explanationStartFrame &&
    Boolean(question.explanation);

  const revealElapsedFrames = Math.max(0, frame - question.dingStartFrame);
  const revealSpring = spring({
    frame: revealElapsedFrames,
    fps,
    config: {damping: 11, stiffness: 185},
  });
  const flashOpacity = isRevealed
    ? interpolate(revealElapsedFrames, [0, 3, 14], [0, 0.5, 0], {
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
  const numberPulse = interpolate(tickBeatFrame, [0, 5, 18], [1.26, 1.0, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isTwoCol = true;
  const qFontSize = isLandscape
    ? getHorizontalQuestionFontSize(question.question)
    : getQuestionFontSize(question.question);
  const qLineHeight = getQuestionLineHeight(qFontSize);
  const optFontSize = isLandscape
    ? getHorizontalOptionFontSize(question.options)
    : getOptionFontSize(question.options, isTwoCol);

  const qRelativeSec = (frame - question.questionStartFrame) / fps;
  const qIsSpeaking =
    frame >= question.questionStartFrame &&
    frame <= question.questionStartFrame + question.questionDurationFrames + 4;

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
  const skew = template.questionSkewDeg ?? 0;

  return (
    <AbsoluteFill
      style={{
        fontFamily: template.fontFamily,
        color: template.optionText,
        paddingTop: isLandscape ? HORIZONTAL_LAYOUT.paddingTop : VERTICAL_LAYOUT.paddingTop,
        paddingLeft: isLandscape ? HORIZONTAL_LAYOUT.paddingLeft : VERTICAL_LAYOUT.paddingLeft,
        paddingRight: isLandscape ? HORIZONTAL_LAYOUT.paddingRight : VERTICAL_LAYOUT.paddingRight,
        paddingBottom: isLandscape ? HORIZONTAL_LAYOUT.paddingBottom : VERTICAL_LAYOUT.paddingBottom,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: isLandscape ? HORIZONTAL_LAYOUT.sectionGap : VERTICAL_LAYOUT.sectionGap,
        opacity: 1,
        transform: swipeTransform,
      }}
    >
      {/* Audio Tracks */}
      {!isPreview && transitionSoundEnabled && transitionSoundFile ? (
        <Sequence
          durationInFrames={Math.max(12, Math.round(fps * 0.45))}
          name={`Q${question.index}-transition-sfx`}
        >
          <Audio src={staticFile(transitionSoundFile)} volume={0.42} />
        </Sequence>
      ) : null}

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

      {!isPreview &&
      question.explanationAudio?.src &&
      typeof question.explanationStartFrame === "number" &&
      typeof question.explanationDurationFrames === "number" ? (
        <Sequence
          from={question.explanationStartFrame}
          durationInFrames={question.explanationDurationFrames + 2}
          name={`Q${question.index}-explanation-audio`}
        >
          <Audio src={question.explanationAudio.src} />
        </Sequence>
      ) : null}

      {/* Flash & Confetti on correct answer reveal */}
      {flashOpacity > 0 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 46% 52%, ${template.confettiColors[0]}99 0%, transparent 72%)`,
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}
      {isRevealed ? (
        <ConfettiBurst elapsedFrames={revealElapsedFrames} colors={template.confettiColors} />
      ) : null}

      {/* Persistent Brand Bar */}
      <BrandHeader
        template={template}
        brandName={brandName}
        brandLogoSrc={brandLogoSrc}
        rightBadge={`प्रश्न ${question.index}/${totalQuestions}`}
        progressPct={overallProgressPct}
      />

      {/* Main Content: spreads cleanly to fill space down to the bottom 20% safe zone */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: isLandscape ? 18 : 16,
        }}
      >
        {/* Question Card */}
        <div
          style={{
            flex: isLandscape ? 1 : "0 0 auto",
            minHeight: 0,
            background: template.questionBg,
            color: template.questionText,
            borderRadius: template.questionRadius,
            padding: isLandscape
              ? `${isShowingExplanation ? 14 : HORIZONTAL_LAYOUT.questionCardPaddingY}px ${HORIZONTAL_LAYOUT.questionCardPaddingX}px`
              : `${isShowingExplanation ? 16 : 20}px ${VERTICAL_LAYOUT.questionCardPaddingX}px`,
            boxShadow: template.questionShadow,
            border:
              template.id === "chalkboard"
                ? `4px dashed ${template.questionBorder}`
                : `5px solid ${template.questionBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            transform: skew ? `skewX(${skew}deg)` : undefined,
          }}
        >
          <div style={{width: "100%", transform: skew ? `skewX(${-skew}deg)` : undefined}}>
            <WordSyncedText
              text={question.question}
              words={question.questionAudio.words}
              relativeSec={qRelativeSec}
              isSpeechActive={qIsSpeaking}
              fontSize={
                isShowingExplanation
                  ? Math.max(isLandscape ? 22 : 24, Math.round(qFontSize * 0.82))
                  : qFontSize
              }
              lineHeight={
                isShowingExplanation ? (isLandscape ? 1.2 : 1.24) : qLineHeight
              }
              textAlign={isLandscape ? "center" : qFontSize >= 46 ? "center" : "left"}
              baseColor={template.questionText}
              highlightBg={template.questionHighlightBg}
              highlightColor={template.questionHighlightText}
              revealAllWhenDone={
                frame >= question.questionStartFrame + question.questionDurationFrames
              }
            />
          </div>
        </div>

        {/* 9:16 Square 2D Animation Frame (middle): timer in corner, answer & fact at bottom */}
        {!isLandscape ? (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: 600,
                borderRadius: 28,
                overflow: "hidden",
                border: `5px solid ${template.questionBorder}`,
                boxShadow:
                  isInCountdown && countdownSecondsLeft <= 3
                    ? `0 16px 38px rgba(0, 0, 0, 0.35), 0 0 36px rgba(239, 68, 68, ${interpolate(
                        tickBeatFrame,
                        [0, Math.round(fps * 0.2), fps],
                        [0.85, 0.5, 0.35],
                        {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
                      )})`
                    : "0 16px 38px rgba(0, 0, 0, 0.35)",
              }}
            >
              <SquareSceneFrame
                scene={question.scene}
                image={question.image}
                question={question.question}
                questionIndex={Math.max(0, question.index - 1)}
                durationInFrames={question.totalDurationFrames}
                isInCountdown={isInCountdown}
                countdownSecondsLeft={countdownSecondsLeft}
                isRevealed={isRevealed}
                revealSpring={revealSpring}
                enableVfx={enableVfx}
                showTopicLabels={showTopicLabels}
                enableAntiRepeat={enableAntiRepeat}
                enableOverlayProps={enableOverlayProps}
              />

              {/* Last 3s inner red glow */}
              {isInCountdown && countdownSecondsLeft <= 3 ? (
                <AbsoluteFill
                  style={{
                    pointerEvents: "none",
                    boxShadow: `inset 0 0 72px rgba(239, 68, 68, ${interpolate(
                      tickBeatFrame,
                      [0, Math.round(fps * 0.2), fps],
                      [0.62, 0.34, 0.2],
                      {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
                    )})`,
                  }}
                />
              ) : null}

              {/* Corner Timer */}
              {isInCountdown ? (
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    transform: "scale(0.62)",
                    transformOrigin: "top right",
                    pointerEvents: "none",
                  }}
                >
                  <TemplateTimer
                    template={template}
                    secondsLeft={countdownSecondsLeft}
                    progress={countdownProgress}
                    popIn={countdownPopIn}
                    numberPulse={numberPulse}
                  />
                </div>
              ) : null}

              {/* Answer & Fact at bottom of square */}
              {isRevealed ? (
                <div
                  style={{
                    position: "absolute",
                    left: 14,
                    right: 14,
                    bottom: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    transform: `scale(${interpolate(revealSpring, [0, 1], [0.9, 1])})`,
                    opacity: interpolate(revealSpring, [0, 1], [0, 1]),
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      padding: "10px 18px",
                      borderRadius: template.answerBannerRadius,
                      background: template.answerBannerBg,
                      border: `3px solid ${template.answerBannerBorder}`,
                      boxShadow: "0 8px 20px rgba(0, 0, 0, 0.32)",
                      color: template.answerBannerText,
                      fontSize: Math.min(34, answerBannerFontSize),
                      fontWeight: 800,
                      lineHeight: 1.2,
                      textAlign: "center",
                      wordBreak: "break-word",
                    }}
                  >
                    {answerBannerLabel}
                  </div>
                  {isShowingExplanation && question.explanation ? (
                    <div
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: template.questionRadius > 20 ? 20 : template.questionRadius,
                        background: template.isLightTheme
                          ? "rgba(255, 255, 255, 0.96)"
                          : "rgba(15, 23, 42, 0.92)",
                        border: `3px solid ${template.logoRingColor}`,
                        color: template.isLightTheme ? "#0f172a" : "#f8fafc",
                        fontSize: question.explanation.length <= 65 ? 28 : 24,
                        fontWeight: 700,
                        lineHeight: 1.24,
                        textAlign: "center",
                        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.32)",
                        wordBreak: "break-word",
                      }}
                    >
                      {question.explanation}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Options Container — always 2×2 in 16:9 and 9:16 */}
        <div
          style={
            isTwoCol
              ? {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: isLandscape ? `${HORIZONTAL_LAYOUT.optionGapY}px ${HORIZONTAL_LAYOUT.optionGapX}px` : 20,
                  flexShrink: 0,
                }
              : {
                  display: "flex",
                  flexDirection: "column",
                  gap: VERTICAL_LAYOUT.optionGap,
                  flexShrink: 0,
                }
          }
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

            // Tweak 3: unspoken options are much clearer (~0.66) before speaking!
            const appearOpacity = hasAppeared
              ? interpolate(slideSpring, [0, 1], [0.76, 1])
              : 0.66;

            const scale = isReadingNow
              ? 1.032
              : showAsCorrect
                ? interpolate(revealSpring, [0, 1], [1, 1.05])
                : 1;

            const bg = showAsCorrect
              ? template.optionCorrectBg
              : isReadingNow
                ? template.optionActiveBg
                : template.optionIdleBg;

            const borderColor = showAsCorrect
              ? template.optionCorrectBorder
              : isReadingNow
                ? template.optionActiveBorder
                : template.optionIdleBorder;

            const badgeBg = showAsCorrect
              ? template.optionCorrectBadgeBg
              : isReadingNow
                ? template.optionActiveBadgeBg
                : template.optionBadgeBg;

            const badgeColor = showAsCorrect
              ? template.optionCorrectBadgeText
              : isReadingNow
                ? template.optionActiveBadgeText
                : template.optionBadgeText;

            const optTextColor = showAsCorrect ? "#ffffff" : template.optionText;

            const boxShadow = showAsCorrect
              ? "0 16px 38px rgba(16, 185, 129, 0.45)"
              : isReadingNow
                ? template.isLightTheme
                  ? "0 10px 26px rgba(15, 23, 42, 0.16)"
                  : "0 12px 32px rgba(251, 191, 36, 0.34)"
                : template.isLightTheme
                  ? "0 6px 18px rgba(15, 23, 42, 0.08)"
                  : "0 10px 24px rgba(0, 0, 0, 0.28)";

            const finalOpacity = appearOpacity * (showAsDimmed ? 0.36 : 1);
            const useStackedCell = !isLandscape && isTwoCol;

            return (
              <div
                key={letter}
                style={{
                  minHeight: isLandscape
                    ? HORIZONTAL_LAYOUT.optionMinHeight
                    : isTwoCol
                      ? 204
                      : VERTICAL_LAYOUT.optionMinHeight,
                  display: "flex",
                  padding: isLandscape
                    ? `${HORIZONTAL_LAYOUT.optionPaddingY}px ${HORIZONTAL_LAYOUT.optionPaddingX}px`
                    : isTwoCol
                      ? "18px 26px"
                      : `${VERTICAL_LAYOUT.optionPaddingY}px ${VERTICAL_LAYOUT.optionPaddingX}px`,
                  borderRadius: template.optionRadius,
                  background: bg,
                  border:
                    template.id === "chalkboard"
                      ? `3.5px dashed ${borderColor}`
                      : `4px solid ${borderColor}`,
                  boxShadow,
                  // Keep option background 100% solid opaque; fade only inner content!
                  opacity: 1,
                  transform: getOptionEnterTransform(
                    template.animStyle,
                    idx,
                    slideSpring,
                    hasAppeared,
                    scale,
                  ),
                  transformOrigin: "center center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: useStackedCell ? "column" : "row",
                    alignItems: "center",
                    justifyContent: useStackedCell ? "center" : "flex-start",
                    textAlign: useStackedCell ? "center" : "left",
                    gap: isLandscape
                      ? HORIZONTAL_LAYOUT.optionBadgeGap
                      : useStackedCell
                        ? 12
                        : VERTICAL_LAYOUT.optionBadgeGap,
                    opacity: finalOpacity,
                  }}
                >
                  <div
                    style={{
                      width: isLandscape
                        ? HORIZONTAL_LAYOUT.optionBadgeSize
                        : useStackedCell
                          ? 64
                          : VERTICAL_LAYOUT.optionBadgeSize,
                      height: isLandscape
                        ? HORIZONTAL_LAYOUT.optionBadgeSize
                        : useStackedCell
                          ? 64
                          : VERTICAL_LAYOUT.optionBadgeSize,
                      minWidth: isLandscape
                        ? HORIZONTAL_LAYOUT.optionBadgeSize
                        : useStackedCell
                          ? 64
                          : VERTICAL_LAYOUT.optionBadgeSize,
                      borderRadius: template.id === "sports-scoreboard" ? 10 : "50%",
                      border:
                        template.id === "exam-paper" && !isReadingNow && !showAsCorrect
                          ? "3px solid #0f172a"
                          : undefined,
                      background: badgeBg,
                      color: badgeColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: isLandscape ? 32 : useStackedCell ? 36 : 42,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {showAsCorrect ? "✓" : letter}
                  </div>
                  <div
                    style={{
                      flex: useStackedCell ? undefined : 1,
                      fontSize: optFontSize,
                      lineHeight: 1.22,
                      fontWeight: 800,
                      color: optTextColor,
                      wordBreak: "break-word",
                    }}
                  >
                    {optText}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dedicated Timer / Answer Slot RIGHT BELOW Options (16:9 only; 9:16 renders these inside the square frame) */}
      {isLandscape ? (
      <div
        style={{
          height: isShowingExplanation
            ? "auto"
            : HORIZONTAL_LAYOUT.timerSlotHeight,
          minHeight: HORIZONTAL_LAYOUT.timerSlotHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {isRevealed ? (
          isShowingExplanation && question.explanation ? (
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: isLandscape ? "row" : "column",
                alignItems: isLandscape ? "stretch" : undefined,
                gap: isLandscape ? 20 : 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: isLandscape ? "42%" : "100%",
                  flexShrink: isLandscape ? 0 : undefined,
                  padding: isLandscape ? "14px 24px" : "16px 28px",
                  borderRadius: template.answerBannerRadius,
                  background: template.answerBannerBg,
                  border: `4px solid ${template.answerBannerBorder}`,
                  boxShadow: "0 12px 28px rgba(0, 0, 0, 0.3)",
                  color: template.answerBannerText,
                  fontSize: isLandscape
                    ? Math.min(34, getBannerFontSize(answerBannerLabel))
                    : 44,
                  fontWeight: 800,
                  lineHeight: 1.2,
                  textAlign: "center",
                  wordBreak: "break-word",
                }}
              >
                {answerBannerLabel}
              </div>
              <div
                style={{
                  flex: isLandscape ? 1 : undefined,
                  width: isLandscape ? undefined : "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: isLandscape ? "14px 24px" : "18px 26px",
                  borderRadius: template.questionRadius > 24 ? 24 : template.questionRadius,
                  background: template.isLightTheme ? "#ffffff" : "rgba(15, 23, 42, 0.96)",
                  border: `4px solid ${template.logoRingColor}`,
                  color: template.isLightTheme ? "#0f172a" : "#f8fafc",
                  fontSize: isLandscape
                    ? question.explanation.length <= 75
                      ? 32
                      : question.explanation.length <= 130
                        ? 27
                        : 23
                    : question.explanation.length <= 55
                      ? 46
                      : 42,
                  fontWeight: 700,
                  lineHeight: 1.24,
                  textAlign: "center",
                  boxShadow: "0 12px 28px rgba(0, 0, 0, 0.3)",
                  wordBreak: "break-word",
                }}
              >
                {question.explanation}
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                padding: isLandscape ? "22px 34px" : "30px 34px",
                borderRadius: template.answerBannerRadius,
                background: template.answerBannerBg,
                border: `4px solid ${template.answerBannerBorder}`,
                boxShadow: "0 16px 38px rgba(0, 0, 0, 0.34)",
                color: template.answerBannerText,
                textAlign: "center",
                transform: `scale(${interpolate(revealSpring, [0, 1], [0.85, 1])})`,
                opacity: interpolate(revealSpring, [0, 1], [0, 1]),
              }}
            >
              <span
                style={{
                  fontSize: isLandscape ? Math.min(44, answerBannerFontSize) : answerBannerFontSize,
                  lineHeight: 1.22,
                  fontWeight: 800,
                  wordBreak: "break-word",
                }}
              >
                {answerBannerLabel}
              </span>
            </div>
          )
        ) : isInCountdown ? (
          <div
            style={
              isLandscape
                ? {
                    transform: "scale(0.82)",
                    transformOrigin: "center center",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }
                : undefined
            }
          >
            <TemplateTimer
              template={template}
              secondsLeft={countdownSecondsLeft}
              progress={countdownProgress}
              popIn={countdownPopIn}
              numberPulse={numberPulse}
            />
          </div>
        ) : null}
      </div>
      ) : null}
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
    if (
      q.explanationAudio?.src &&
      typeof q.explanationStartFrame === "number" &&
      typeof q.explanationDurationFrames === "number"
    ) {
      ranges.push({
        start: base + q.explanationStartFrame,
        end: base + q.explanationStartFrame + q.explanationDurationFrames,
      });
    }
  }

  if (outro && outro.audio.src) {
    ranges.push({start: outro.startFrame, end: outro.startFrame + outro.durationFrames});
  }

  return ranges;
}

export const QuizVideo: React.FC<QuizVideoProps> = ({
  templateId = DEFAULT_TEMPLATE_ID,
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
  bgMusicIsExternalUrl = false,
  bgMusicVolume = 50,
  transitionSoundEnabled = true,
  transitionSoundFile = "sfx/whoosh.wav",
  totalDurationFrames,
  tickSoundFile,
  dingSoundFile,
  isPreview = false,
  enableVfx = true,
  showTopicLabels = true,
  enableAntiRepeat = true,
  enableOverlayProps = true,
}) => {
  const [fontsReady, setFontsReady] = useState(isPreview);
  const template = useMemo(() => getQuizTemplate(templateId), [templateId]);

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

  // Automatic gentle speech ducking scaled by user volume slider (50% = proven v0.4.0 level):
  // 50% -> ~0.055 speaking / ~0.13 gaps; 100% -> ~0.11 / ~0.26; 0% -> silent.
  const volumeScale = Math.max(0, Math.min(100, bgMusicVolume)) / 50;
  const getBgMusicVolume = (frame: number): number => {
    if (volumeScale <= 0) return 0;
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

    let duckFactor = 0;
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

    const baseVol = interpolate(duckFactor, [0, 1], [0.13, 0.055]) * volumeScale;
    return baseVol * fadeIn * fadeOut;
  };

  if (!fontsReady) {
    return (
      <AbsoluteFill
        style={{
          background: template.swatchBg,
        }}
      />
    );
  }

  const resolvedMusicSrc = bgMusicFile
    ? bgMusicIsExternalUrl
      ? bgMusicFile
      : staticFile(bgMusicFile)
    : "";

  return (
    <AbsoluteFill style={{overflow: "hidden"}}>
      <TemplateBackground template={template} />

      {!isPreview && bgMusicEnabled && resolvedMusicSrc && volumeScale > 0 ? (
        <Audio src={resolvedMusicSrc} loop volume={getBgMusicVolume} />
      ) : null}

      {intro ? (
        <Sequence
          from={intro.startFrame}
          durationInFrames={intro.durationFrames}
          name="Title + Intro"
        >
          <IntroOrTitleScene
            template={template}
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
            template={template}
            titleText={titleText}
            section={null}
            brandName={brandName}
            brandLogoSrc={brandLogoSrc}
            isPreview={isPreview}
          />
        </Sequence>
      ) : null}

      {questions.map((q, idx) => {
        const nextQ = questions[idx + 1];
        const seqDuration = nextQ
          ? Math.max(q.totalDurationFrames, nextQ.totalStartFrame - q.totalStartFrame)
          : q.totalDurationFrames;
        return (
          <Sequence
            key={`question-${q.index}`}
            from={q.totalStartFrame}
            durationInFrames={seqDuration}
            name={`Question ${q.index}`}
          >
            <QuestionBackdrop question={q} />
            <QuestionScene
              template={template}
              question={q}
              totalQuestions={questions.length}
              readOptions={readOptions}
              tickSoundFile={tickSoundFile}
              dingSoundFile={dingSoundFile}
              transitionSoundEnabled={transitionSoundEnabled}
              transitionSoundFile={transitionSoundFile}
              brandName={brandName}
              brandLogoSrc={brandLogoSrc}
              isPreview={isPreview}
              enableVfx={enableVfx}
              showTopicLabels={showTopicLabels}
              enableAntiRepeat={enableAntiRepeat}
              enableOverlayProps={enableOverlayProps}
            />
          </Sequence>
        );
      })}

      {outro ? (
        <Sequence
          from={outro.startFrame}
          durationInFrames={outro.durationFrames}
          name="Outro"
        >
          <OutroScene
            template={template}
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
