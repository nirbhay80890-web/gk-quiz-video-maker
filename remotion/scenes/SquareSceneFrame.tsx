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

const MountainSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const cloud1X = ((t * 14) % 760) - 100;
  const cloud2X = (((t * 9) + 320) % 760) - 100;
  const mistShift = Math.sin(t * 0.55) * 26;
  const eagleX = ((t * 42) % 720) - 60;
  const eagleY = 148 + Math.sin(t * 1.4) * 10;
  const wing = Math.sin(t * 5.2) * 6;
  const sunGlow = 1 + Math.sin(t * 1.1) * 0.04;

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{display: "block"}}
    >
      <defs>
        <linearGradient id="sq-mtn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="52%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <radialGradient id="sq-mtn-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
          <stop offset="50%" stopColor="#fde68a" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sq-mtn-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="sq-mtn-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="sq-mtn-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="600" height="600" fill="url(#sq-mtn-sky)" />
      <g transform={`translate(145, 130) scale(${sunGlow})`}>
        <circle cx="0" cy="0" r="88" fill="url(#sq-mtn-sun)" />
        <circle cx="0" cy="0" r="34" fill="#fef08a" />
      </g>

      <g transform={`translate(${cloud1X}, 105)`} opacity="0.88">
        <ellipse cx="0" cy="0" rx="50" ry="18" fill="#ffffff" />
        <ellipse cx="28" cy="-11" rx="28" ry="16" fill="#ffffff" />
        <ellipse cx="-26" cy="-6" rx="22" ry="13" fill="#ffffff" />
      </g>
      <g transform={`translate(${cloud2X}, 172)`} opacity="0.72">
        <ellipse cx="0" cy="0" rx="40" ry="14" fill="#ffffff" />
        <ellipse cx="20" cy="-8" rx="20" ry="11" fill="#ffffff" />
        <ellipse cx="-18" cy="-4" rx="18" ry="10" fill="#ffffff" />
      </g>

      <path
        d={`M ${eagleX - 13} ${eagleY + wing} Q ${eagleX - 5} ${eagleY - 7} ${eagleX} ${eagleY} Q ${eagleX + 5} ${eagleY - 7} ${eagleX + 13} ${eagleY + wing}`}
        fill="none"
        stroke="#0f172a"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Far snow peaks */}
      <path d="M -20 430 L 125 225 L 250 375 L 365 185 L 515 385 L 620 265 L 620 600 L -20 600 Z" fill="url(#sq-mtn-far)" />
      <path d="M 125 225 L 166 280 L 142 272 L 124 290 L 106 274 L 84 282 Z" fill="#f8fafc" />
      <path d="M 365 185 L 418 258 L 386 246 L 364 268 L 340 248 L 316 256 Z" fill="#ffffff" />

      {/* Mid ridge */}
      <path d="M -20 465 L 80 315 L 235 420 L 420 290 L 620 435 L 620 600 L -20 600 Z" fill="url(#sq-mtn-mid)" />
      <path d="M 420 290 L 460 338 L 434 330 L 418 345 L 398 332 L 382 338 Z" fill="#e2e8f0" opacity="0.92" />

      {/* Drifting valley mist */}
      <g transform={`translate(${mistShift}, 0)`} opacity="0.34">
        <ellipse cx="180" cy="408" rx="190" ry="26" fill="#ffffff" />
        <ellipse cx="450" cy="422" rx="180" ry="24" fill="#f1f5f9" />
      </g>

      {/* Foreground green slope */}
      <path d="M -20 495 Q 150 430 320 470 Q 470 505 620 455 L 620 600 L -20 600 Z" fill="url(#sq-mtn-front)" />

      {/* Pine trees */}
      {[
        {x: 68, y: 492, s: 1.05},
        {x: 118, y: 482, s: 0.85},
        {x: 162, y: 495, s: 0.92},
        {x: 472, y: 492, s: 0.95},
        {x: 525, y: 478, s: 1.12},
        {x: 568, y: 494, s: 0.82},
      ].map((tr, i) => (
        <g key={i} transform={`translate(${tr.x}, ${tr.y}) scale(${tr.s})`}>
          <rect x="-4" y="0" width="8" height="26" fill="#78350f" />
          <polygon points="0,-58 -24,-18 24,-18" fill="#14532d" />
          <polygon points="0,-42 -28,-4 28,-4" fill="#166534" />
          <polygon points="0,-24 -32,12 32,12" fill="#15803d" />
        </g>
      ))}
    </svg>
  );
};

const SpaceSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const planetY = 290 + Math.sin(t * 0.9) * 10;
  const orbitAngle = t * 0.65;
  const satX = 300 + Math.cos(orbitAngle) * 205;
  const satY = 290 + Math.sin(orbitAngle) * 82;
  const rocketProgress = (t * 0.14) % 1;
  const rocketX = -40 + rocketProgress * 680;
  const rocketY = 470 - rocketProgress * 390 + Math.sin(rocketProgress * Math.PI) * -45;

  const stars = [
    {x: 58, y: 74, r: 2.2, p: 0.2},
    {x: 142, y: 120, r: 1.6, p: 1.1},
    {x: 230, y: 62, r: 2.6, p: 2.0},
    {x: 342, y: 92, r: 1.8, p: 0.7},
    {x: 455, y: 70, r: 2.4, p: 1.9},
    {x: 540, y: 138, r: 1.7, p: 2.6},
    {x: 92, y: 218, r: 2.0, p: 1.5},
    {x: 518, y: 255, r: 2.3, p: 0.4},
    {x: 78, y: 392, r: 2.1, p: 2.3},
    {x: 192, y: 458, r: 1.8, p: 0.9},
    {x: 422, y: 472, r: 2.5, p: 1.7},
    {x: 535, y: 418, r: 1.9, p: 2.9},
    {x: 312, y: 528, r: 2.0, p: 1.3},
    {x: 118, y: 532, r: 1.5, p: 0.6},
  ];

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{display: "block"}}
    >
      <defs>
        <linearGradient id="sq-space-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="52%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="sq-space-nebula" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#9333ea" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sq-space-planet" cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="48%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="600" height="600" fill="url(#sq-space-bg)" />
      <circle cx="195" cy="185" r="210" fill="url(#sq-space-nebula)" />
      <circle cx="440" cy="410" r="190" fill="url(#sq-space-nebula)" />

      {/* Twinkling stars */}
      {stars.map((st, i) => (
        <circle
          key={i}
          cx={st.x}
          cy={st.y}
          r={st.r}
          fill="#f8fafc"
          opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + st.p))}
        />
      ))}

      {/* Back orbit arc */}
      <ellipse
        cx="300"
        cy={planetY}
        rx="205"
        ry="82"
        fill="none"
        stroke="#818cf8"
        strokeWidth="2"
        strokeDasharray="8 10"
        opacity="0.38"
      />

      {/* Ringed planet */}
      <g transform={`translate(300, ${planetY}) rotate(-16)`}>
        <ellipse cx="0" cy="0" rx="142" ry="30" fill="none" stroke="#c4b5fd" strokeWidth="14" opacity="0.35" />
        <circle cx="0" cy="0" r="78" fill="url(#sq-space-planet)" />
        <path d="M -142 0 A 142 30 0 0 0 142 0" fill="none" stroke="#ddd6fe" strokeWidth="12" opacity="0.68" />
        <path d="M -124 0 A 124 24 0 0 0 124 0" fill="none" stroke="#fde68a" strokeWidth="4" opacity="0.55" />
      </g>

      {/* Orbiting satellite */}
      <g transform={`translate(${satX}, ${satY}) rotate(${(t * 36) % 360})`}>
        <rect x="-22" y="-5" width="14" height="10" fill="#38bdf8" rx="1.5" />
        <rect x="8" y="-5" width="14" height="10" fill="#38bdf8" rx="1.5" />
        <rect x="-6" y="-8" width="12" height="16" fill="#e2e8f0" rx="3" />
      </g>

      {/* Passing rocket */}
      <g transform={`translate(${rocketX}, ${rocketY}) rotate(-32)`}>
        <ellipse cx="-26" cy="0" rx={12 + Math.sin(t * 18) * 4} ry="6" fill="#fb923c" opacity="0.88" />
        <path d="M -16 -9 L 10 -9 Q 28 0 10 9 L -16 9 Z" fill="#f8fafc" />
        <circle cx="4" cy="0" r="4.5" fill="#0ea5e9" />
        <polygon points="-16,-9 -24,-17 -10,-9" fill="#ef4444" />
        <polygon points="-16,9 -24,17 -10,9" fill="#ef4444" />
      </g>
    </svg>
  );
};

const TechSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const pulse1 = (t * 165) % 600;
  const pulse2 = ((t * 130) + 210) % 600;
  const ringRot = (t * 28) % 360;
  const ringRotRev = (-t * 18) % 360;
  const coreScale = 1 + Math.sin(t * 2.8) * 0.06;

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{display: "block"}}
    >
      <defs>
        <linearGradient id="sq-tech-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#082f49" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <radialGradient id="sq-tech-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.48" />
          <stop offset="60%" stopColor="#3b82f6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="600" height="600" fill="url(#sq-tech-bg)" />

      {/* Subtle grid */}
      {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((pos) => (
        <g key={pos} opacity="0.12">
          <line x1={pos} y1="0" x2={pos} y2="600" stroke="#38bdf8" strokeWidth="1" />
          <line x1="0" y1={pos} x2="600" y2={pos} stroke="#38bdf8" strokeWidth="1" />
        </g>
      ))}

      {/* Circuit traces */}
      <g fill="none" stroke="#06b6d4" strokeWidth="3" opacity="0.42">
        <path d="M 0 180 L 140 180 L 195 235 L 250 235" />
        <path d="M 600 160 L 455 160 L 405 215 L 355 215" />
        <path d="M 0 420 L 150 420 L 210 360 L 250 360" />
        <path d="M 600 430 L 450 430 L 395 375 L 350 375" />
        <path d="M 300 0 L 300 140" />
        <path d="M 300 600 L 300 460" />
      </g>

      {/* Moving data pulses */}
      <circle cx={pulse1} cy="180" r="6" fill="#67e8f9" opacity="0.9" />
      <circle cx={600 - pulse2} cy="430" r="6" fill="#38bdf8" opacity="0.9" />
      <circle cx="300" cy={pulse2} r="5" fill="#a5f3fc" opacity="0.85" />

      {/* Central glowing rings */}
      <circle cx="300" cy="300" r="190" fill="url(#sq-tech-glow)" />
      <g transform={`translate(300, 300) rotate(${ringRot})`}>
        <circle cx="0" cy="0" r="126" fill="none" stroke="#22d3ee" strokeWidth="4" strokeDasharray="34 18" opacity="0.72" />
      </g>
      <g transform={`translate(300, 300) rotate(${ringRotRev})`}>
        <circle cx="0" cy="0" r="96" fill="none" stroke="#60a5fa" strokeWidth="3" strokeDasharray="16 14" opacity="0.8" />
      </g>

      {/* Central chip core */}
      <g transform={`translate(300, 300) scale(${coreScale})`}>
        <rect x="-52" y="-52" width="104" height="104" rx="18" fill="#0f172a" stroke="#22d3ee" strokeWidth="4" />
        <rect x="-32" y="-32" width="64" height="64" rx="10" fill="#0891b2" opacity="0.85" />
        {[-34, -12, 12, 34].map((p) => (
          <g key={p} stroke="#67e8f9" strokeWidth="4" strokeLinecap="round">
            <line x1={p} y1="-52" x2={p} y2="-66" />
            <line x1={p} y1="52" x2={p} y2="66" />
            <line x1="-52" y1={p} x2="-66" y2={p} />
            <line x1="52" y1={p} x2="66" y2={p} />
          </g>
        ))}
      </g>
    </svg>
  );
};

const HistorySquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const cloudX = ((t * 10) % 760) - 100;
  const flagWave = Math.sin(t * 4.2) * 5;
  const birdX = ((t * 28) % 720) - 60;
  const birdY = 140 + Math.sin(t * 1.2) * 7;
  const wing = Math.sin(t * 6.5) * 4;
  const dust = [
    {x: 110, y: 310, p: 0.2},
    {x: 240, y: 265, p: 1.4},
    {x: 375, y: 295, p: 2.2},
    {x: 495, y: 330, p: 0.9},
  ];

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{display: "block"}}
    >
      <defs>
        <linearGradient id="sq-hist-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9a3412" />
          <stop offset="48%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <radialGradient id="sq-hist-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
          <stop offset="55%" stopColor="#fcd34d" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sq-hist-fort" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="100%" stopColor="#431407" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="600" height="600" fill="url(#sq-hist-sky)" />
      <circle cx="300" cy="245" r="128" fill="url(#sq-hist-sun)" />
      <circle cx="300" cy="245" r="56" fill="#fef08a" opacity="0.9" />

      <g transform={`translate(${cloudX}, 115)`} opacity="0.38">
        <ellipse cx="0" cy="0" rx="54" ry="15" fill="#fff7ed" />
        <ellipse cx="32" cy="-8" rx="28" ry="12" fill="#fff7ed" />
      </g>

      <path
        d={`M ${birdX - 10} ${birdY + wing} Q ${birdX - 4} ${birdY - 5} ${birdX} ${birdY} Q ${birdX + 4} ${birdY - 5} ${birdX + 10} ${birdY + wing}`}
        fill="none"
        stroke="#431407"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Heritage fort silhouette */}
      <g fill="url(#sq-hist-fort)">
        {/* Base ground & wall */}
        <rect x="0" y="455" width="600" height="145" />
        <rect x="70" y="340" width="460" height="125" />
        {/* Side towers */}
        <rect x="64" y="275" width="68" height="190" />
        <rect x="468" y="275" width="68" height="190" />
        {/* Side domes */}
        <path d="M 62 275 Q 98 228 134 275 Z" />
        <path d="M 466 275 Q 502 228 538 275 Z" />
        {/* Central grand dome */}
        <rect x="195" y="295" width="210" height="165" />
        <path d="M 205 295 Q 300 180 395 295 Z" />
        <rect x="296" y="185" width="8" height="32" />
        {/* Battlements */}
        {[148, 174, 412, 438].map((bx) => (
          <rect key={bx} x={bx} y="324" width="16" height="18" />
        ))}
      </g>

      {/* Archway highlight */}
      <path d="M 258 455 L 258 388 Q 300 342 342 388 L 342 455 Z" fill="#f59e0b" opacity="0.45" />
      <path d="M 150 455 L 150 408 Q 170 384 190 408 L 190 455 Z" fill="#f59e0b" opacity="0.32" />
      <path d="M 410 455 L 410 408 Q 430 384 450 408 L 450 455 Z" fill="#f59e0b" opacity="0.32" />

      {/* Fluttering heritage pennant */}
      <line x1="300" y1="186" x2="300" y2="152" stroke="#431407" strokeWidth="3.5" />
      <path
        d={`M 300 154 Q 320 ${156 + flagWave} 342 162 L 300 172 Z`}
        fill="#dc2626"
      />

      {/* Soft golden dust motes */}
      {dust.map((d, i) => (
        <circle
          key={i}
          cx={d.x + Math.sin(t * 0.8 + d.p) * 14}
          cy={d.y + Math.cos(t * 0.7 + d.p) * 10}
          r="3.2"
          fill="#fef3c7"
          opacity={0.3 + 0.35 * Math.sin(t * 1.9 + d.p)}
        />
      ))}
    </svg>
  );
};

export const SquareSceneFrame: React.FC<{
  scene?: SceneType;
}> = ({scene = "river"}) => {
  switch (scene) {
    case "mountain":
      return (
        <AbsoluteFill>
          <MountainSquareScene />
        </AbsoluteFill>
      );
    case "space":
      return (
        <AbsoluteFill>
          <SpaceSquareScene />
        </AbsoluteFill>
      );
    case "tech":
      return (
        <AbsoluteFill>
          <TechSquareScene />
        </AbsoluteFill>
      );
    case "history":
      return (
        <AbsoluteFill>
          <HistorySquareScene />
        </AbsoluteFill>
      );
    case "river":
    case "dam":
    case "sea":
    default:
      return (
        <AbsoluteFill>
          <RiverSquareScene />
        </AbsoluteFill>
      );
  }
};
