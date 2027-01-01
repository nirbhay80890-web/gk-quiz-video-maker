import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import type {QuizTemplate} from "./templates";

/**
 * 8 genuinely distinct animated backgrounds (100% pure Remotion frame-driven motion).
 * Zero CSS animations/transitions so renders are deterministic and crisp.
 */
export const TemplateBackground: React.FC<{template: QuizTemplate}> = ({template}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const isLandscape = width > height;

  switch (template.id) {
    case "tv-quiz-show": {
      const sweep1 = -16 + Math.sin(t * 0.55) * 14;
      const sweep2 = 16 + Math.cos(t * 0.48) * 14;
      const ringRot = frame * 0.16;
      return (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 24%, #1e3a8a 0%, #0b1844 52%, #050a24 100%)",
            overflow: "hidden",
          }}
        >
          {/* Twin golden stage spotlights */}
          <div
            style={{
              position: "absolute",
              top: -120,
              left: "12%",
              width: 340,
              height: 1500,
              background:
                "linear-gradient(180deg, rgba(251,191,36,0.28) 0%, rgba(251,191,36,0.06) 55%, transparent 100%)",
              transformOrigin: "top center",
              transform: `rotate(${sweep1}deg)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -120,
              right: "12%",
              width: 340,
              height: 1500,
              background:
                "linear-gradient(180deg, rgba(253,224,71,0.25) 0%, rgba(56,189,248,0.06) 55%, transparent 100%)",
              transformOrigin: "top center",
              transform: `rotate(${sweep2}deg)`,
            }}
          />
          {/* Concentric studio stage arches */}
          <div
            style={{
              position: "absolute",
              top: 260,
              left: "50%",
              width: 1180,
              height: 1180,
              marginLeft: -590,
              borderRadius: "50%",
              border: "3px solid rgba(251,191,36,0.18)",
              boxShadow: "inset 0 0 80px rgba(251,191,36,0.08)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 380,
              left: "50%",
              width: 940,
              height: 940,
              marginLeft: -470,
              borderRadius: "50%",
              border: "3px dashed rgba(253,224,71,0.15)",
              transform: `rotate(${ringRot}deg)`,
            }}
          />
          {/* Floor stage glow */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 620,
              background:
                "radial-gradient(ellipse at 50% 90%, rgba(251,191,36,0.18) 0%, transparent 65%)",
            }}
          />
          {Array.from({length: 14}).map((_, i) => {
            const x = ((i * 89 + 45) % 1000) + Math.sin(t * 0.6 + i) * 14;
            const y = (((i * 151 - frame * (0.4 + (i % 3) * 0.2)) % height) + height) % height;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: 6 + (i % 3) * 3,
                  height: 6 + (i % 3) * 3,
                  borderRadius: "50%",
                  background: i % 2 === 0 ? "rgba(253,224,71,0.42)" : "rgba(147,197,253,0.3)",
                }}
              />
            );
          })}
        </AbsoluteFill>
      );
    }

    case "neon": {
      const scanOffset = (frame * 2.2) % 90;
      const orb1X = 18 + Math.sin(t * 0.7) * 10;
      const orb2X = 82 + Math.cos(t * 0.6) * 10;
      return (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${orb1X}% 18%, rgba(0,245,255,0.28) 0%, transparent 42%),
              radial-gradient(circle at ${orb2X}% 62%, rgba(255,46,151,0.28) 0%, transparent 44%),
              linear-gradient(180deg, #040414 0%, #14052b 58%, #070518 100%)`,
            overflow: "hidden",
          }}
        >
          {/* Neon perspective grid */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "linear-gradient(rgba(0,245,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(255,46,151,0.11) 2px, transparent 2px)",
              backgroundSize: "78px 78px",
              backgroundPosition: `0 ${scanOffset}px`,
            }}
          />
          {/* Glowing side neon laser bars */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 14,
              width: 5,
              background: "linear-gradient(180deg, #00f5ff 0%, #ff2e97 50%, #00f5ff 100%)",
              boxShadow: "0 0 18px #00f5ff",
              opacity: 0.75 + Math.sin(t * 3.1) * 0.15,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              right: 14,
              width: 5,
              background: "linear-gradient(180deg, #ff2e97 0%, #00f5ff 50%, #ff2e97 100%)",
              boxShadow: "0 0 18px #ff2e97",
              opacity: 0.75 + Math.cos(t * 2.8) * 0.15,
            }}
          />
          {/* Horizon glow bar */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 1120,
              height: 4,
              background: "linear-gradient(90deg, transparent 0%, #00f5ff 35%, #ff2e97 65%, transparent 100%)",
              boxShadow: "0 0 32px rgba(0,245,255,0.8)",
            }}
          />
        </AbsoluteFill>
      );
    }

    case "chalkboard": {
      const dustShift = Math.sin(t * 0.35) * 14;
      return (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, #1f4f3a 0%, #143728 58%, #0b2218 100%)",
            overflow: "hidden",
          }}
        >
          {/* Chalk dust smudges */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 22% 28%, rgba(255,255,255,0.06) 0%, transparent 32%), radial-gradient(circle at 76% 52%, rgba(255,255,255,0.05) 0%, transparent 36%), radial-gradient(circle at 40% 78%, rgba(254,240,138,0.05) 0%, transparent 30%)",
              transform: `translateX(${dustShift}px)`,
            }}
          />
          {/* Faint classroom notebook/chalk doodles */}
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{position: "absolute", inset: 0, opacity: 0.12}}
          >
            <circle
              cx={isLandscape ? 1740 : 930}
              cy={isLandscape ? 180 : 220}
              r="68"
              fill="none"
              stroke="#fef08a"
              strokeWidth="4"
              strokeDasharray="10 8"
            />
            <polygon
              points={
                isLandscape
                  ? "110,950 175,840 240,950"
                  : "100,1480 165,1370 230,1480"
              }
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <path
              d={
                isLandscape
                  ? "M1540 940 Q1610 880 1680 940 T1820 940"
                  : "M840 1440 Q910 1380 980 1440 T1060 1440"
              }
              fill="none"
              stroke="#86efac"
              strokeWidth="4"
            />
            <line
              x1="60"
              y1={isLandscape ? 985 : 1540}
              x2={width - 60}
              y2={isLandscape ? 985 : 1540}
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="6 10"
            />
            <text
              x={isLandscape ? 1715 : 905}
              y={isLandscape ? 192 : 232}
              fill="#fef08a"
              fontSize="34"
              fontFamily="Kalam, sans-serif"
            >
              Q?
            </text>
          </svg>
          {/* Warm wooden classroom frame */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              border: "20px solid #6b3f1d",
              boxShadow: "inset 0 0 0 5px #9c6232, inset 0 0 50px rgba(0,0,0,0.55)",
              pointerEvents: "none",
            }}
          />
          {/* Chalk dust ledge bar hint */}
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              bottom: 356,
              height: 16,
              background: "linear-gradient(180deg, #8b5428 0%, #563115 100%)",
              opacity: 0.72,
              boxShadow: "0 6px 14px rgba(0,0,0,0.45)",
            }}
          />
          {/* Little chalk sticks resting on ledge */}
          <div
            style={{
              position: "absolute",
              left: 110,
              bottom: 372,
              width: 68,
              height: 11,
              borderRadius: 4,
              background: "#f8fafc",
              opacity: 0.85,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 196,
              bottom: 372,
              width: 52,
              height: 11,
              borderRadius: 4,
              background: "#fef08a",
              opacity: 0.85,
            }}
          />
        </AbsoluteFill>
      );
    }

    case "exam-paper": {
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #fdfbf4 0%, #f5eedb 100%)",
            overflow: "hidden",
          }}
        >
          {/* Ruled horizontal lines */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "repeating-linear-gradient(180deg, transparent 0px, transparent 58px, rgba(59,130,246,0.18) 59px, rgba(59,130,246,0.18) 60px)",
            }}
          />
          {/* Red vertical exam margin lines */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 34,
              width: 3,
              background: "rgba(185,28,28,0.45)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 42,
              width: 1.5,
              background: "rgba(185,28,28,0.28)",
            }}
          />
          {/* Corner punch dots */}
          {[220, 620, 1020, 1420].map((y) => (
            <div
              key={y}
              style={{
                position: "absolute",
                left: 8,
                top: y,
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: "#d6ccb4",
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.25)",
              }}
            />
          ))}
        </AbsoluteFill>
      );
    }

    case "minimal-white": {
      const float1 = Math.sin(t * 0.5) * 18;
      const float2 = Math.cos(t * 0.42) * 22;
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(160deg, #ffffff 0%, #f1f5f9 55%, #e2e8f0 100%)",
            overflow: "hidden",
          }}
        >
          {/* Minimal editorial dot pattern */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "radial-gradient(rgba(79,70,229,0.11) 2px, transparent 2px)",
              backgroundSize: "48px 48px",
            }}
          />
          {/* Soft floating geometric accents */}
          <div
            style={{
              position: "absolute",
              top: -110 + float1,
              right: -90,
              width: 390,
              height: 390,
              borderRadius: "50%",
              background: "linear-gradient(135deg, rgba(79,70,229,0.16), rgba(6,182,212,0.12))",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 310 - float2,
              left: -120,
              width: 360,
              height: 360,
              borderRadius: "50%",
              background: "linear-gradient(135deg, rgba(16,185,129,0.14), rgba(56,189,248,0.1))",
            }}
          />
          {/* Crisp top accent hairline */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 12,
              background: "linear-gradient(90deg, #4f46e5 0%, #06b6d4 50%, #10b981 100%)",
            }}
          />
        </AbsoluteFill>
      );
    }

    case "tiranga": {
      const wave = Math.sin(t * 0.7) * 26;
      const chakraRot = frame * 0.35;
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #fffaf2 0%, #ffffff 50%, #f1fbf2 100%)",
            overflow: "hidden",
          }}
        >
          {/* Flowing Saffron top ribbon */}
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{position: "absolute", inset: 0}}
          >
            <path
              d={
                isLandscape
                  ? `M0,0 L${width},0 L${width},${155 + wave * 0.7} Q${width / 2},${250 - wave * 0.7} 0,${165 + wave * 0.5} Z`
                  : `M0,0 L1080,0 L1080,${300 + wave} Q540,${460 - wave} 0,${310 + wave * 0.6} Z`
              }
              fill="url(#saffronGrad)"
              opacity="0.9"
            />
            <path
              d={
                isLandscape
                  ? `M0,${180 + wave * 0.5} Q${width / 2},${265 - wave * 0.7} ${width},${170 + wave * 0.7} L${width},${190 + wave * 0.7} Q${width / 2},${285 - wave * 0.7} 0,${200 + wave * 0.5} Z`
                  : `M0,${330 + wave * 0.6} Q540,${480 - wave} 1080,${320 + wave} L1080,${345 + wave} Q540,${505 - wave} 0,${355 + wave * 0.6} Z`
              }
              fill="#f59e0b"
              opacity="0.28"
            />
            {/* Flowing India Green bottom ribbon */}
            <path
              d={
                isLandscape
                  ? `M0,${height - 170 - wave * 0.4} Q${width / 2},${height - 255 + wave * 0.6} ${width},${height - 180 - wave * 0.5} L${width},${height} L0,${height} Z`
                  : `M0,${1490 - wave * 0.5} Q540,${1360 + wave} 1080,${1470 - wave * 0.8} L1080,1920 L0,1920 Z`
              }
              fill="url(#greenGrad)"
              opacity="0.88"
            />
            <defs>
              <linearGradient id="saffronGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff7a00" />
                <stop offset="100%" stopColor="#ffaa4c" />
              </linearGradient>
              <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#138808" />
                <stop offset="100%" stopColor="#0a5c04" />
              </linearGradient>
            </defs>
          </svg>
          {/* Subtle rotating 24-spoke Ashoka Chakra watermark in middle */}
          <svg
            width="620"
            height="620"
            viewBox="0 0 200 200"
            style={{
              position: "absolute",
              left: "50%",
              top: "43%",
              marginLeft: -310,
              marginTop: -310,
              opacity: 0.09,
              transform: `rotate(${chakraRot}deg)`,
            }}
          >
            <circle cx="100" cy="100" r="88" fill="none" stroke="#000080" strokeWidth="7" />
            <circle cx="100" cy="100" r="14" fill="#000080" />
            {Array.from({length: 24}).map((_, i) => (
              <line
                key={i}
                x1="100"
                y1="100"
                x2="100"
                y2="16"
                stroke="#000080"
                strokeWidth="3"
                transform={`rotate(${i * 15} 100 100)`}
              />
            ))}
          </svg>
        </AbsoluteFill>
      );
    }

    case "space": {
      const planetFloat = Math.sin(t * 0.45) * 14;
      const meteorProg = (frame % 150) / 150;
      const meteorX = interpolate(meteorProg, [0, 0.25], [-120, 1180], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const meteorY = interpolate(meteorProg, [0, 0.25], [160, 740], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const meteorOp = meteorProg < 0.25 ? Math.sin((meteorProg / 0.25) * Math.PI) * 0.85 : 0;

      return (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 22% 24%, rgba(99,102,241,0.38) 0%, transparent 44%), radial-gradient(circle at 78% 68%, rgba(168,85,247,0.32) 0%, transparent 46%), linear-gradient(170deg, #030712 0%, #0d1033 50%, #1e0b3a 100%)",
            overflow: "hidden",
          }}
        >
          {/* Twinkling starfield */}
          {Array.from({length: 44}).map((_, i) => {
            const x = (i * 197 + 31) % width;
            const y = (i * 313 + 57) % height;
            const sz = 2 + (i % 4) * 1.6;
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.1 + (i % 5) * 0.35) + i));
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: sz,
                  height: sz,
                  borderRadius: "50%",
                  background: i % 5 === 0 ? "#a5f3fc" : i % 7 === 0 ? "#e9d5ff" : "#ffffff",
                  opacity: twinkle,
                  boxShadow: sz > 4 ? "0 0 10px rgba(255,255,255,0.8)" : undefined,
                }}
              />
            );
          })}
          {/* Cosmic ringed planet */}
          <svg
            width="280"
            height="200"
            viewBox="0 0 280 200"
            style={{
              position: "absolute",
              top: 120 + planetFloat,
              right: -25,
              opacity: 0.42,
            }}
          >
            <defs>
              <linearGradient id="planetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <circle cx="140" cy="100" r="56" fill="url(#planetGrad)" />
            <ellipse
              cx="140"
              cy="104"
              rx="108"
              ry="22"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="8"
              transform="rotate(-14 140 104)"
            />
          </svg>
          {/* Shooting star streak */}
          {meteorOp > 0.02 ? (
            <div
              style={{
                position: "absolute",
                left: meteorX,
                top: meteorY,
                width: 140,
                height: 3,
                borderRadius: 99,
                background: "linear-gradient(90deg, transparent, #38bdf8, #ffffff)",
                opacity: meteorOp,
                transform: "rotate(24deg)",
              }}
            />
          ) : null}
        </AbsoluteFill>
      );
    }

    case "sports-scoreboard": {
      const pulse = 0.72 + Math.sin(t * 2.2) * 0.16;
      const stripeShift = (frame * 1.4) % 120;
      return (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 8%, rgba(163,230,53,0.28) 0%, transparent 45%), linear-gradient(180deg, #07101f 0%, #0d2119 60%, #050a14 100%)",
            overflow: "hidden",
          }}
        >
          {/* LED scoreboard dot matrix */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "radial-gradient(rgba(163,230,53,0.12) 1.5px, transparent 1.5px)",
              backgroundSize: "26px 26px",
            }}
          />
          {/* Stadium floodlights top corners */}
          <div
            style={{
              position: "absolute",
              top: -80,
              left: -80,
              width: 520,
              height: 520,
              background:
                "radial-gradient(circle, rgba(255,255,255,0.24) 0%, rgba(163,230,53,0.08) 38%, transparent 72%)",
              opacity: pulse,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -80,
              right: -80,
              width: 520,
              height: 520,
              background:
                "radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(250,204,21,0.08) 38%, transparent 72%)",
              opacity: pulse,
            }}
          />
          {/* Dynamic angled racing/stadium stripes at side */}
          <div
            style={{
              position: "absolute",
              left: -40,
              right: -40,
              bottom: 340,
              height: 36,
              background:
                "repeating-linear-gradient(-45deg, rgba(163,230,53,0.22) 0px, rgba(163,230,53,0.22) 24px, transparent 24px, transparent 48px)",
              backgroundPosition: `${stripeShift}px 0`,
            }}
          />
        </AbsoluteFill>
      );
    }
  }
};

/**
 * 8 genuinely distinct countdown timer designs fitting inside timerSlotHeight (238px).
 */
export const TemplateTimer: React.FC<{
  template: QuizTemplate;
  secondsLeft: number;
  progress: number; // 0 (full) -> 1 (done)
  popIn: number;
  numberPulse: number;
}> = ({template, secondsLeft, progress, popIn, numberPulse}) => {
  const frame = useCurrentFrame();
  const remaining = Math.max(0, 1 - progress);
  const scale = interpolate(popIn, [0, 1], [0.58, 1]);

  switch (template.timerStyle) {
    case "studio-hex": {
      return (
        <div
          style={{
            width: 236,
            height: 218,
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scale})`,
          }}
        >
          <svg width="236" height="218" viewBox="0 0 236 218" style={{position: "absolute"}}>
            <defs>
              <linearGradient id="hexGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            <polygon
              points="64,12 172,12 224,109 172,206 64,206 12,109"
              fill="#0a163d"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="12"
            />
            <polygon
              points="64,12 172,12 224,109 172,206 64,206 12,109"
              fill="none"
              stroke="url(#hexGold)"
              strokeWidth="12"
              strokeLinejoin="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={progress * 100}
            />
          </svg>
          <div style={{textAlign: "center", zIndex: 1}}>
            <div
              style={{
                fontSize: 108,
                fontWeight: 800,
                color: "#fde047",
                lineHeight: 0.95,
                transform: `scale(${numberPulse})`,
                textShadow: "0 4px 22px rgba(251,191,36,0.55)",
              }}
            >
              {secondsLeft}
            </div>
            <div style={{fontSize: 20, fontWeight: 700, color: "#fef3c7", letterSpacing: "0.08em"}}>
              SEC
            </div>
          </div>
        </div>
      );
    }

    case "neon-dual": {
      const r1 = 96;
      const r2 = 76;
      const c1 = 2 * Math.PI * r1;
      const c2 = 2 * Math.PI * r2;
      return (
        <div
          style={{
            width: 232,
            height: 232,
            borderRadius: "50%",
            background: "rgba(6, 7, 26, 0.9)",
            boxShadow: "0 0 38px rgba(0,245,255,0.45), inset 0 0 28px rgba(255,46,151,0.3)",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scale})`,
          }}
        >
          <svg
            width="224"
            height="224"
            viewBox="0 0 224 224"
            style={{position: "absolute", transform: "rotate(-90deg)"}}
          >
            <circle cx="112" cy="112" r={r1} stroke="rgba(0,245,255,0.18)" strokeWidth="12" fill="none" />
            <circle
              cx="112"
              cy="112"
              r={r1}
              stroke="#00f5ff"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={c1}
              strokeDashoffset={c1 * progress}
            />
            <circle
              cx="112"
              cy="112"
              r={r2}
              stroke="#ff2e97"
              strokeWidth="8"
              fill="none"
              strokeDasharray="16 14"
              strokeDashoffset={frame * 2.5}
              opacity="0.85"
            />
            <circle
              cx="112"
              cy="112"
              r={r2 - 14}
              stroke="rgba(255,46,151,0.28)"
              strokeWidth="2"
              fill="none"
              strokeDasharray={c2}
            />
          </svg>
          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: "#00f5ff",
              textShadow: "0 0 24px #00f5ff, 0 0 42px #ff2e97",
              transform: `scale(${numberPulse})`,
              lineHeight: 1,
            }}
          >
            {secondsLeft}
          </div>
        </div>
      );
    }

    case "chalk-circle": {
      const r = 92;
      const c = 2 * Math.PI * r;
      return (
        <div
          style={{
            width: 224,
            height: 224,
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scale})`,
          }}
        >
          <svg
            width="224"
            height="224"
            viewBox="0 0 224 224"
            style={{position: "absolute", transform: "rotate(-90deg)"}}
          >
            <circle
              cx="112"
              cy="112"
              r={r}
              fill="rgba(12, 34, 24, 0.72)"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="12"
              strokeDasharray="18 8"
            />
            <circle
              cx="112"
              cy="112"
              r={r}
              fill="none"
              stroke="#fef08a"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * progress}
            />
          </svg>
          <div
            style={{
              fontSize: 112,
              fontWeight: 700,
              color: "#fef08a",
              fontFamily: template.fontFamily,
              transform: `scale(${numberPulse})`,
              lineHeight: 1,
            }}
          >
            {secondsLeft}
          </div>
        </div>
      );
    }

    case "exam-bar": {
      return (
        <div
          style={{
            width: "100%",
            background: "#ffffff",
            border: "4px solid #1e3a8a",
            borderRadius: 12,
            padding: "24px 32px",
            boxShadow: "0 12px 30px rgba(15,23,42,0.16)",
            display: "flex",
            alignItems: "center",
            gap: 28,
            transform: `scale(${scale})`,
          }}
        >
          <div
            style={{
              width: 108,
              height: 108,
              borderRadius: 10,
              background: "#b91c1c",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1,
              flexShrink: 0,
              transform: `scale(${numberPulse})`,
            }}
          >
            {secondsLeft}
          </div>
          <div style={{flex: 1, display: "flex", flexDirection: "column", gap: 12}}>
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline"}}>
              <span style={{fontSize: 32, fontWeight: 800, color: "#1e3a8a"}}>
                समय शेष (Time Left)
              </span>
              <span style={{fontSize: 28, fontWeight: 800, color: "#b91c1c"}}>
                {secondsLeft} sec
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: 26,
                borderRadius: 6,
                background: "#e2e8f0",
                border: "2px solid #94a3b8",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.round(remaining * 100)}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #1e3a8a 0%, #b91c1c 100%)",
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    case "minimal-line": {
      const r = 84;
      const c = 2 * Math.PI * r;
      return (
        <div
          style={{
            width: 214,
            height: 214,
            borderRadius: "50%",
            background: "#ffffff",
            boxShadow: "0 18px 46px rgba(15, 23, 42, 0.14)",
            border: "2px solid #e2e8f0",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scale})`,
          }}
        >
          <svg
            width="202"
            height="202"
            viewBox="0 0 202 202"
            style={{position: "absolute", transform: "rotate(-90deg)"}}
          >
            <circle cx="101" cy="101" r={r} stroke="#e2e8f0" strokeWidth="10" fill="none" />
            <circle
              cx="101"
              cy="101"
              r={r}
              stroke="#4f46e5"
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * progress}
            />
          </svg>
          <div
            style={{
              fontSize: 100,
              fontWeight: 800,
              color: "#0f172a",
              transform: `scale(${numberPulse})`,
              lineHeight: 1,
            }}
          >
            {secondsLeft}
          </div>
        </div>
      );
    }

    case "chakra-wheel": {
      const r = 92;
      const c = 2 * Math.PI * r;
      return (
        <div
          style={{
            width: 228,
            height: 228,
            borderRadius: "50%",
            background: "#ffffff",
            border: "6px solid #000080",
            boxShadow: "0 18px 44px rgba(0,0,128,0.22)",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scale})`,
          }}
        >
          <svg
            width="220"
            height="220"
            viewBox="0 0 220 220"
            style={{position: "absolute", transform: `rotate(${frame * 0.9}deg)`, opacity: 0.25}}
          >
            {Array.from({length: 24}).map((_, i) => (
              <line
                key={i}
                x1="110"
                y1="110"
                x2="110"
                y2="24"
                stroke="#000080"
                strokeWidth="3"
                transform={`rotate(${i * 15} 110 110)`}
              />
            ))}
          </svg>
          <svg
            width="216"
            height="216"
            viewBox="0 0 216 216"
            style={{position: "absolute", transform: "rotate(-90deg)"}}
          >
            <defs>
              <linearGradient id="tirangaArc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff7a00" />
                <stop offset="50%" stopColor="#000080" />
                <stop offset="100%" stopColor="#138808" />
              </linearGradient>
            </defs>
            <circle cx="108" cy="108" r={r} stroke="#e2e8f0" strokeWidth="16" fill="none" />
            <circle
              cx="108"
              cy="108"
              r={r}
              stroke="url(#tirangaArc)"
              strokeWidth="16"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * progress}
            />
          </svg>
          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: "#000080",
              transform: `scale(${numberPulse})`,
              lineHeight: 1,
              zIndex: 1,
            }}
          >
            {secondsLeft}
          </div>
        </div>
      );
    }

    case "space-orbit": {
      const r = 92;
      const c = 2 * Math.PI * r;
      const angleRad = -Math.PI / 2 + remaining * Math.PI * 2;
      const dotX = 116 + Math.cos(angleRad) * r;
      const dotY = 116 + Math.sin(angleRad) * r;
      return (
        <div
          style={{
            width: 232,
            height: 232,
            borderRadius: "50%",
            background: "radial-gradient(circle, #1e1b4b 0%, #090e26 100%)",
            boxShadow: "0 0 42px rgba(56,189,248,0.34), inset 0 0 30px rgba(167,139,250,0.28)",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scale})`,
          }}
        >
          <svg width="232" height="232" viewBox="0 0 232 232" style={{position: "absolute"}}>
            <circle cx="116" cy="116" r={r} stroke="rgba(167,139,250,0.28)" strokeWidth="6" fill="none" strokeDasharray="8 8" />
            <circle
              cx="116"
              cy="116"
              r={r}
              stroke="#38bdf8"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * progress}
              transform="rotate(-90 116 116)"
            />
            {/* Orbiting moon/planet dot */}
            <circle cx={dotX} cy={dotY} r="13" fill="#fde047" />
          </svg>
          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: "#e0e7ff",
              textShadow: "0 0 28px rgba(56,189,248,0.85)",
              transform: `scale(${numberPulse})`,
              lineHeight: 1,
            }}
          >
            {secondsLeft}
          </div>
        </div>
      );
    }

    case "scoreboard-led": {
      const segs = 12;
      const litSegs = Math.ceil(remaining * segs);
      return (
        <div
          style={{
            width: "100%",
            background: "#020617",
            border: "5px solid #a3e635",
            borderRadius: 14,
            padding: "20px 34px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.7), 0 0 28px rgba(163,230,53,0.26)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 28,
            transform: `skewX(-5deg) scale(${scale})`,
          }}
        >
          <div style={{transform: "skewX(5deg)", display: "flex", flexDirection: "column", gap: 6}}>
            <span
              style={{
                background: "#ef4444",
                color: "#ffffff",
                padding: "4px 14px",
                borderRadius: 6,
                fontSize: 22,
                fontWeight: 800,
                display: "inline-block",
                width: "fit-content",
                letterSpacing: "0.08em",
              }}
            >
              SHOT CLOCK
            </span>
            <div style={{display: "flex", gap: 8, marginTop: 6}}>
              {Array.from({length: segs}).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 28,
                    height: 30,
                    borderRadius: 4,
                    background:
                      i < litSegs
                        ? i < 4
                          ? "#ef4444"
                          : "#a3e635"
                        : "rgba(148,163,184,0.2)",
                  }}
                />
              ))}
            </div>
          </div>
          <div
            style={{
              transform: `skewX(5deg) scale(${numberPulse})`,
              fontSize: 112,
              fontWeight: 800,
              color: secondsLeft <= 1 ? "#ef4444" : "#facc15",
              lineHeight: 0.95,
              textShadow: "0 0 24px rgba(250,204,21,0.55)",
              minWidth: 110,
              textAlign: "right",
            }}
          >
            {secondsLeft}
          </div>
        </div>
      );
    }
  }
};
