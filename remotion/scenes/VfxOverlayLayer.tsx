import React from "react";
import {interpolate} from "remotion";
import type {SceneType} from "../types";

export type VfxOverlayLayerProps = {
  scene: SceneType;
  width: number;
  height: number;
  frame: number;
  fps: number;
  isLastThreeSeconds: boolean;
  isRevealed: boolean;
  questionIndex: number;
  revealProgress?: number;
};

type VfxCategory = "water" | "nature" | "space" | "heritage" | "tech" | "default";

function getVfxCategory(scene: SceneType): VfxCategory {
  switch (scene) {
    case "river":
    case "sea":
    case "dam":
      return "water";
    case "mountain":
    case "environment":
    case "agriculture":
      return "nature";
    case "space":
      return "space";
    case "history":
    case "culture":
    case "awards":
      return "heritage";
    case "tech":
    case "physics":
    case "chemistry":
    case "biology":
    case "defence":
      return "tech";
    default:
      return "default";
  }
}

function seededUnit(seed: number, salt: number): number {
  const raw = Math.sin((seed + 1) * 12.9898 + (salt + 1) * 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

const WaterVfx: React.FC<{vw: number; vh: number; t: number; seed: number}> = ({
  vw,
  vh,
  t,
  seed,
}) => {
  const waveRows = [0.58, 0.68, 0.78, 0.88];
  const glints = [0, 1, 2, 3, 4, 5];
  const breezes = [0, 1, 2];

  return (
    <g>
      {waveRows.map((ratioY, idx) => {
        const y = vh * ratioY;
        const speed = 26 + idx * 14;
        const shift = ((t * speed + seed * 37) % vw) - vw;
        const opacity = 0.16 + 0.1 * Math.sin(t * 1.8 + idx * 1.2 + seed);
        return (
          <g key={`wave-${idx}`} transform={`translate(${shift}, 0)`} opacity={opacity}>
            {[0, vw].map((offsetX) => (
              <path
                key={offsetX}
                d={`M ${offsetX} ${y} Q ${offsetX + vw * 0.25} ${y - 8} ${offsetX + vw * 0.5} ${y} T ${offsetX + vw} ${y}`}
                fill="none"
                stroke="#e0f2fe"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}

      {glints.map((idx) => {
        const bx = seededUnit(seed, idx * 3) * vw;
        const by = vh * (0.56 + seededUnit(seed, idx * 3 + 1) * 0.36);
        const rx = 14 + seededUnit(seed, idx * 3 + 2) * 26;
        const glintX = ((bx + t * (16 + idx * 5)) % vw + vw) % vw;
        const pulse = Math.max(0, Math.sin(t * 2.6 + idx * 1.7 + seed));
        return (
          <ellipse
            key={`glint-${idx}`}
            cx={glintX}
            cy={by}
            rx={rx * (0.7 + 0.4 * pulse)}
            ry={2.8}
            fill="#fef9c3"
            opacity={0.08 + pulse * 0.24}
          />
        );
      })}

      {breezes.map((idx) => {
        const by = vh * (0.2 + idx * 0.14);
        const len = vw * 0.22;
        const x = ((t * (75 + idx * 18) + idx * 240 + seed * 90) % (vw + len)) - len;
        return (
          <line
            key={`breeze-${idx}`}
            x1={x}
            y1={by}
            x2={x + len}
            y2={by - 4}
            stroke="#bae6fd"
            strokeWidth="2"
            strokeLinecap="round"
            opacity={0.18}
          />
        );
      })}
    </g>
  );
};

const NatureVfx: React.FC<{vw: number; vh: number; t: number; seed: number}> = ({
  vw,
  vh,
  t,
  seed,
}) => {
  const mistBands = [
    {y: 0.42, rx: 0.38, ry: 0.08, speed: 14, op: 0.14},
    {y: 0.62, rx: 0.44, ry: 0.09, speed: -10, op: 0.12},
    {y: 0.78, rx: 0.36, ry: 0.07, speed: 18, op: 0.1},
  ];
  const rays = [0, 1, 2, 3];
  const rayPulse = 0.08 + 0.08 * (0.5 + 0.5 * Math.sin(t * 1.1 + seed));
  const raySwing = Math.sin(t * 0.35 + seed) * 6;

  return (
    <g>
      <g transform={`translate(${vw * 0.12}, ${-vh * 0.08}) rotate(${raySwing})`}>
        {rays.map((idx) => {
          const angle = 22 + idx * 14;
          return (
            <polygon
              key={`ray-${idx}`}
              points={`0,0 ${vw * 0.12},${vh * 1.35} ${vw * 0.22},${vh * 1.35}`}
              fill="#fef3c7"
              opacity={rayPulse * (1 - idx * 0.12)}
              transform={`rotate(${angle})`}
            />
          );
        })}
      </g>

      {mistBands.map((band, idx) => {
        const span = vw + vw * band.rx * 2;
        const baseX = seededUnit(seed, idx + 10) * span;
        const rawX = baseX + t * band.speed;
        const cx = (((rawX % span) + span) % span) - vw * band.rx;
        const cy = vh * band.y + Math.sin(t * 0.6 + idx * 1.4) * 10;
        return (
          <ellipse
            key={`mist-${idx}`}
            cx={cx}
            cy={cy}
            rx={vw * band.rx}
            ry={vh * band.ry}
            fill="#f1f5f9"
            opacity={band.op}
          />
        );
      })}
    </g>
  );
};

const SpaceVfx: React.FC<{vw: number; vh: number; t: number; seed: number}> = ({
  vw,
  vh,
  t,
  seed,
}) => {
  const stars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  // Periodic diagonal shooting star streak
  const cycle = (t * 0.28 + seededUnit(seed, 42)) % 1;
  const active = cycle < 0.35;
  const p = active ? cycle / 0.35 : 0;
  const sx = interpolate(p, [0, 1], [vw * 0.08, vw * 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sy = interpolate(p, [0, 1], [vh * 0.08, vh * 0.56], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const streakOpacity = active
    ? interpolate(p, [0, 0.2, 0.85, 1], [0, 0.85, 0.65, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <g>
      {stars.map((idx) => {
        const cx = seededUnit(seed, idx * 4) * vw;
        const cy = seededUnit(seed, idx * 4 + 1) * vh * 0.82;
        const r = 1.6 + seededUnit(seed, idx * 4 + 2) * 2.2;
        const twinkle = 0.15 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.8 + idx * 1.9 + seed));
        return (
          <g key={`star-${idx}`} transform={`translate(${cx}, ${cy})`} opacity={twinkle}>
            <circle cx="0" cy="0" r={r} fill="#f8fafc" />
            <line x1={-r * 2.2} y1="0" x2={r * 2.2} y2="0" stroke="#bae6fd" strokeWidth="1" />
            <line x1="0" y1={-r * 2.2} x2="0" y2={r * 2.2} stroke="#bae6fd" strokeWidth="1" />
          </g>
        );
      })}

      {active ? (
        <g opacity={streakOpacity}>
          <line
            x1={sx - 78}
            y1={sy - 44}
            x2={sx}
            y2={sy}
            stroke="url(#vfx-shooting-tail)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx={sx} cy={sy} r="3.5" fill="#ffffff" />
        </g>
      ) : null}
    </g>
  );
};

const HeritageVfx: React.FC<{vw: number; vh: number; t: number; seed: number}> = ({
  vw,
  vh,
  t,
  seed,
}) => {
  const motes = [0, 1, 2, 3, 4, 5, 6, 7];
  const leakX = vw * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.32 + seed)));
  const leakY = vh * (0.25 + 0.3 * (0.5 + 0.5 * Math.cos(t * 0.27 + seed)));

  return (
    <g>
      <ellipse
        cx={leakX}
        cy={leakY}
        rx={vw * 0.42}
        ry={vh * 0.36}
        fill="url(#vfx-golden-leak)"
        opacity={0.42}
      />
      {motes.map((idx) => {
        const bx = seededUnit(seed, idx * 5) * vw;
        const by = seededUnit(seed, idx * 5 + 1) * vh;
        const cx = ((bx + Math.sin(t * 0.65 + idx * 1.4) * 22 + t * 8) % vw + vw) % vw;
        const cy = ((by - t * (10 + idx * 2.2)) % vh + vh) % vh;
        const r = 2 + seededUnit(seed, idx * 5 + 2) * 3.2;
        const op = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(t * 2.1 + idx * 1.8));
        return <circle key={`mote-${idx}`} cx={cx} cy={cy} r={r} fill="#fde68a" opacity={op} />;
      })}
    </g>
  );
};

const TechVfx: React.FC<{vw: number; vh: number; t: number; seed: number}> = ({
  vw,
  vh,
  t,
  seed,
}) => {
  const scanY = (t * 95 + seed * 60) % vh;
  const nodes = [0, 1, 2, 3, 4, 5, 6];

  return (
    <g>
      {/* Subtle horizontal scan-line sweep */}
      <rect x="0" y={scanY - 26} width={vw} height="52" fill="url(#vfx-scan-grad)" opacity="0.34" />
      <line x1="0" y1={scanY} x2={vw} y2={scanY} stroke="#67e8f9" strokeWidth="1.5" opacity="0.38" />

      {/* Faint drifting energy/node dots */}
      {nodes.map((idx) => {
        const bx = seededUnit(seed, idx * 3 + 20) * vw;
        const by = seededUnit(seed, idx * 3 + 21) * vh;
        const cx = ((bx + t * (12 + idx * 3) + Math.sin(t * 1.2 + idx) * 14) % vw + vw) % vw;
        const cy = ((by + Math.cos(t * 0.9 + idx * 1.5) * 16) % vh + vh) % vh;
        const pulse = 0.18 + 0.28 * (0.5 + 0.5 * Math.sin(t * 3 + idx * 1.4));
        return (
          <g key={`node-${idx}`} opacity={pulse}>
            <circle cx={cx} cy={cy} r="3.5" fill="#22d3ee" />
            <circle cx={cx} cy={cy} r="9" fill="none" stroke="#67e8f9" strokeWidth="1" />
          </g>
        );
      })}
    </g>
  );
};

const DefaultLensBokehVfx: React.FC<{vw: number; vh: number; t: number; seed: number}> = ({
  vw,
  vh,
  t,
  seed,
}) => {
  const bandSpan = vw + 260;
  const bandX = ((t * 62 + seed * 110) % bandSpan) - 180;
  const bokehs = [0, 1, 2, 3, 4, 5];

  return (
    <g>
      {/* Soft diagonal sweeping lens-flare light band */}
      <g transform={`translate(${bandX}, 0) rotate(18)`} opacity="0.16">
        <rect x="0" y={-vh * 0.25} width="84" height={vh * 1.5} fill="#e0f2fe" />
        <rect x="28" y={-vh * 0.25} width="24" height={vh * 1.5} fill="#ffffff" opacity="0.55" />
      </g>

      {/* Seeded floating bokeh circles */}
      {bokehs.map((idx) => {
        const bx = seededUnit(seed, idx * 4 + 30) * vw;
        const by = seededUnit(seed, idx * 4 + 31) * vh;
        const cx = ((bx + Math.sin(t * 0.45 + idx * 1.7 + seed) * 26) % vw + vw) % vw;
        const cy = ((by - t * (8 + idx * 1.8)) % vh + vh) % vh;
        const r = 14 + seededUnit(seed, idx * 4 + 32) * 24;
        const op = 0.06 + 0.08 * (0.5 + 0.5 * Math.sin(t * 1.3 + idx + seed));
        return (
          <circle
            key={`bokeh-${idx}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={idx % 2 === 0 ? "#bae6fd" : "#fef08a"}
            opacity={op}
          />
        );
      })}
    </g>
  );
};

export const VfxOverlayLayer: React.FC<VfxOverlayLayerProps> = ({
  scene,
  width,
  height,
  frame,
  fps,
  isLastThreeSeconds,
  isRevealed,
  questionIndex,
  revealProgress,
}) => {
  const vw = Math.max(1, width);
  const vh = Math.max(1, height);
  const safeFps = Math.max(1, fps);
  const speed = isLastThreeSeconds ? 1.8 : 1.0;
  const t = (frame / safeFps) * speed;
  const seed = Math.abs(Math.trunc(Number.isFinite(questionIndex) ? questionIndex : 0));
  const category = getVfxCategory(scene);

  // One-shot horizontal reveal glint sweep across the frame
  const rawReveal =
    typeof revealProgress === "number"
      ? revealProgress
      : isRevealed
        ? 1
        : 0;
  const glintX = interpolate(rawReveal, [0, 1], [-vw * 0.35, vw * 1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glintOpacity = isRevealed
    ? interpolate(rawReveal, [0, 0.25, 0.8, 1], [0, 0.52, 0.35, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  let fxContent: React.ReactNode;
  switch (category) {
    case "water":
      fxContent = <WaterVfx vw={vw} vh={vh} t={t} seed={seed} />;
      break;
    case "nature":
      fxContent = <NatureVfx vw={vw} vh={vh} t={t} seed={seed} />;
      break;
    case "space":
      fxContent = <SpaceVfx vw={vw} vh={vh} t={t} seed={seed} />;
      break;
    case "heritage":
      fxContent = <HeritageVfx vw={vw} vh={vh} t={t} seed={seed} />;
      break;
    case "tech":
      fxContent = <TechVfx vw={vw} vh={vh} t={t} seed={seed} />;
      break;
    case "default":
    default:
      fxContent = <DefaultLensBokehVfx vw={vw} vh={vh} t={t} seed={seed} />;
      break;
  }

  return (
    <svg
      viewBox={`0 0 ${vw} ${vh}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      <defs>
        <linearGradient id="vfx-shooting-tail" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="vfx-golden-leak" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vfx-scan-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
      </defs>

      {fxContent}

      {/* One-shot horizontal reveal light glint sweep */}
      {isRevealed && glintOpacity > 0.01 ? (
        <g transform={`translate(${glintX}, 0) rotate(14)`} opacity={glintOpacity}>
          <rect x="-48" y={-vh * 0.2} width="96" height={vh * 1.4} fill="#ffffff" opacity="0.4" />
          <rect x="-12" y={-vh * 0.2} width="24" height={vh * 1.4} fill="#fef9c3" opacity="0.85" />
        </g>
      ) : null}
    </svg>
  );
};
