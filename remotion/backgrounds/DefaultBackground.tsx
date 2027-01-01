import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";

const ORBS = [
  {x: 180, y: 340, r: 190, speedX: 16, speedY: 12, phase: 0.0, opacity: 0.08},
  {x: 890, y: 610, r: 240, speedX: -14, speedY: 15, phase: 1.4, opacity: 0.07},
  {x: 240, y: 1280, r: 220, speedX: 18, speedY: -10, phase: 2.3, opacity: 0.08},
  {x: 820, y: 1460, r: 170, speedX: -12, speedY: -14, phase: 3.1, opacity: 0.06},
];

/**
 * Default subtle SVG ambient motion layer overlaid above any template.
 * Keeps every template's unique style intact while adding gentle frame-driven depth.
 */
export const DefaultBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const waveOffset = Math.sin(t * 0.7) * 38;

  return (
    <AbsoluteFill style={{overflow: "hidden", pointerEvents: "none"}}>
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        preserveAspectRatio="xMidYMid slice"
        style={{display: "block", width: "100%", height: "100%"}}
      >
        {ORBS.map((orb, idx) => {
          const cx = orb.x + Math.sin(t * 0.55 + orb.phase) * orb.speedX * 2.5;
          const cy = orb.y + Math.cos(t * 0.45 + orb.phase) * orb.speedY * 2.5;
          return (
            <circle
              key={`orb-${idx}`}
              cx={cx}
              cy={cy}
              r={orb.r}
              fill="#e2e8f0"
              opacity={orb.opacity}
            />
          );
        })}

        <path
          d={`M-60 ${1560 + waveOffset} Q270 ${1490 - waveOffset} 540 ${1560 + waveOffset} T1140 ${1560 + waveOffset}`}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="4"
          opacity="0.14"
        />
        <path
          d={`M-60 ${1640 - waveOffset * 0.8} Q270 ${1705 + waveOffset * 0.8} 540 ${1640 - waveOffset * 0.8} T1140 ${1640 - waveOffset * 0.8}`}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="3"
          opacity="0.12"
        />
      </svg>

      {/* Light dark veil so text stays clearly readable across all 8 templates */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(2, 6, 23, 0.16) 0%, rgba(2, 6, 23, 0.12) 50%, rgba(2, 6, 23, 0.2) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
