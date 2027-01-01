import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import type {SceneType} from "../types";

const RiverSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  // Pure frame-driven boat glide & gentle bobbing (no CSS animations)
  const boatX = 180 + Math.sin(t * 0.42) * 95 + ((t * 14) % 120) - 60;
  const boatY = 398 + Math.sin(t * 2.1) * 5.5;
  const boatTilt = Math.sin(t * 1.7 + 0.6) * 2.8;

  // Water shimmer & ripple phase
  const waveShift1 = (t * 28) % 600;
  const waveShift2 = (t * 18) % 600;
  const waveShift3 = (t * 36) % 600;

  // Gentle birds drifting across sky
  const bird1X = ((t * 32) % 720) - 60;
  const bird1Y = 128 + Math.sin(t * 1.3) * 8;
  const bird1Wing = Math.sin(t * 7.5) * 5;
  const bird2X = (((t * 24) + 280) % 720) - 60;
  const bird2Y = 165 + Math.cos(t * 1.1) * 6;
  const bird2Wing = Math.sin(t * 6.8 + 1.2) * 4;

  // Soft clouds drifting slowly
  const cloud1X = ((t * 11) % 760) - 100;
  const cloud2X = (((t * 7) + 340) % 760) - 100;

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{display: "block"}}
    >
      <defs>
        <linearGradient id="sq-river-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="52%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <radialGradient id="sq-river-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7d6" stopOpacity="1" />
          <stop offset="55%" stopColor="#fde68a" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sq-river-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="45%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
        <linearGradient id="sq-river-hill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id="sq-river-hill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id="sq-river-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x="0" y="0" width="600" height="340" fill="url(#sq-river-sky)" />

      {/* Warm Sun */}
      <circle cx="470" cy="118" r="82" fill="url(#sq-river-sun)" />
      <circle cx="470" cy="118" r="34" fill="#fef08a" />

      {/* Drifting Clouds */}
      <g transform={`translate(${cloud1X}, 90)`} opacity="0.88">
        <ellipse cx="0" cy="0" rx="46" ry="18" fill="#ffffff" />
        <ellipse cx="28" cy="-10" rx="28" ry="16" fill="#ffffff" />
        <ellipse cx="-24" cy="-6" rx="24" ry="14" fill="#ffffff" />
      </g>
      <g transform={`translate(${cloud2X}, 152)`} opacity="0.72">
        <ellipse cx="0" cy="0" rx="38" ry="14" fill="#ffffff" />
        <ellipse cx="22" cy="-8" rx="22" ry="12" fill="#ffffff" />
        <ellipse cx="-20" cy="-4" rx="18" ry="10" fill="#ffffff" />
      </g>

      {/* Birds */}
      <path
        d={`M ${bird1X - 10} ${bird1Y + bird1Wing} Q ${bird1X - 4} ${bird1Y - 6} ${bird1X} ${bird1Y} Q ${bird1X + 4} ${bird1Y - 6} ${bird1X + 10} ${bird1Y + bird1Wing}`}
        fill="none"
        stroke="#0f172a"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d={`M ${bird2X - 8} ${bird2Y + bird2Wing} Q ${bird2X - 3} ${bird2Y - 5} ${bird2X} ${bird2Y} Q ${bird2X + 3} ${bird2Y - 5} ${bird2X + 8} ${bird2Y + bird2Wing}`}
        fill="none"
        stroke="#0f172a"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Distant Rolling Hills */}
      <path
        d="M -20 325 Q 90 230 220 282 Q 350 220 490 272 Q 555 245 620 280 L 620 350 L -20 350 Z"
        fill="url(#sq-river-hill2)"
        opacity="0.75"
      />
      <path
        d="M -20 336 Q 130 262 275 304 Q 420 250 620 315 L 620 360 L -20 360 Z"
        fill="url(#sq-river-hill1)"
      />

      {/* Simple Trees on far bank */}
      {[
        {x: 68, y: 298, s: 0.9},
        {x: 112, y: 288, s: 1.05},
        {x: 520, y: 288, s: 1.0},
        {x: 560, y: 300, s: 0.85},
      ].map((tr, i) => (
        <g key={i} transform={`translate(${tr.x}, ${tr.y}) scale(${tr.s})`}>
          <rect x="-3" y="0" width="6" height="22" fill="#78350f" />
          <circle cx="0" cy="-6" r="16" fill="#166534" />
          <circle cx="-10" cy="-2" r="11" fill="#15803d" />
          <circle cx="10" cy="-1" r="11" fill="#15803d" />
        </g>
      ))}

      {/* River Water Base */}
      <rect x="0" y="332" width="600" height="268" fill="url(#sq-river-water)" />

      {/* Sun Reflection on Water */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const ry = 350 + idx * 24;
        const rw = 52 + idx * 18 + Math.sin(t * 2.4 + idx) * 10;
        return (
          <rect
            key={idx}
            x={470 - rw / 2 + Math.sin(t * 1.9 + idx * 1.1) * 6}
            y={ry}
            width={rw}
            height={5}
            rx={3}
            fill="#fef08a"
            opacity={0.42 - idx * 0.06}
          />
        );
      })}

      {/* Back Water Ripples */}
      <g transform={`translate(${-waveShift2}, 0)`} opacity="0.38">
        {[0, 600].map((offset) => (
          <path
            key={offset}
            d={`M ${offset} 364 Q ${offset + 75} 354 ${offset + 150} 364 T ${offset + 300} 364 T ${offset + 450} 364 T ${offset + 600} 364`}
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Wooden Boat */}
      <g transform={`translate(${boatX}, ${boatY}) rotate(${boatTilt})`}>
        {/* Water ripple directly under boat */}
        <ellipse
          cx="0"
          cy="18"
          rx={72 + Math.sin(t * 3.1) * 7}
          ry="8"
          fill="#e0f2fe"
          opacity="0.4"
        />
        {/* Mast & Sail */}
        <rect x="-3" y="-88" width="6" height="92" fill="#78350f" />
        <path
          d="M 3 -82 Q 44 -48 38 -8 L 3 -12 Z"
          fill="#fffbeb"
          stroke="#fde68a"
          strokeWidth="2"
        />
        <path
          d="M -3 -74 Q -28 -44 -26 -14 L -3 -16 Z"
          fill="#fef3c7"
          opacity="0.92"
        />
        {/* Small flag */}
        <path
          d={`M 3 -88 Q 16 ${-86 + Math.sin(t * 4.5) * 4} 28 -82 L 3 -76 Z`}
          fill="#f97316"
        />
        {/* Boat Hull */}
        <path
          d="M -68 -8 Q -58 22 -36 22 L 38 22 Q 62 22 72 -12 L 52 -4 L -50 -4 Z"
          fill="url(#sq-river-hull)"
          stroke="#3b1503"
          strokeWidth="2.5"
        />
        {/* Deck trim */}
        <path
          d="M -52 -4 L 54 -4"
          stroke="#fbbf24"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      {/* Foreground Rippling Waves */}
      <g transform={`translate(${-waveShift1}, 0)`} opacity="0.52">
        {[0, 600].map((offset) => (
          <path
            key={offset}
            d={`M ${offset} 438 Q ${offset + 60} 426 ${offset + 120} 438 T ${offset + 240} 438 T ${offset + 360} 438 T ${offset + 480} 438 T ${offset + 600} 438`}
            fill="none"
            stroke="#bae6fd"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ))}
      </g>
      <g transform={`translate(${-waveShift3}, 0)`} opacity="0.34">
        {[0, 600].map((offset) => (
          <path
            key={offset}
            d={`M ${offset} 492 Q ${offset + 75} 480 ${offset + 150} 492 T ${offset + 300} 492 T ${offset + 450} 492 T ${offset + 600} 492`}
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
      </g>
      <g transform={`translate(${-waveShift2}, 0)`} opacity="0.28">
        {[0, 600].map((offset) => (
          <path
            key={offset}
            d={`M ${offset} 546 Q ${offset + 50} 536 ${offset + 100} 546 T ${offset + 200} 546 T ${offset + 300} 546 T ${offset + 400} 546 T ${offset + 500} 546 T ${offset + 600} 546`}
            fill="none"
            stroke="#f0f9ff"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
};

export const SquareSceneFrame: React.FC<{
  scene?: SceneType;
}> = ({scene = "river"}) => {
  // Currently river scene is implemented; dam, sea, and mountain fall back to river until approved.
  switch (scene) {
    case "river":
    case "dam":
    case "sea":
    case "mountain":
    default:
      return (
        <AbsoluteFill>
          <RiverSquareScene />
        </AbsoluteFill>
      );
  }
};
