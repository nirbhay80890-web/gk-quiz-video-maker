import React from "react";
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import type {SceneType} from "../types";
import {
  detectContextLabel,
  detectOverlayProp,
  detectSceneFromQuestion,
  type OverlayPropType,
} from "./detect-scene";
import {normalizeGkImagePath, resolveGkImageFromQuestion} from "./gk-images";
import {
  AgricultureSquareScene,
  AwardsSquareScene,
  BiologySquareScene,
  ChemistrySquareScene,
  CultureSquareScene,
  CurrentSquareScene,
  DefenceSquareScene,
  EconomySquareScene,
  EnvironmentSquareScene,
  MapSquareScene,
  PhysicsSquareScene,
  PolitySquareScene,
  SportsSquareScene,
  TransportSquareScene,
} from "./GkTopicScenes";
import {VfxOverlayLayer} from "./VfxOverlayLayer";

const RIVER_SKY_PALETTES = [
  {top: "#38bdf8", mid: "#bae6fd", low: "#fde68a", waterTop: "#0ea5e9", waterMid: "#0284c7", waterLow: "#0c4a6e", sunColor: "#fef08a", birdColor: "#0f172a"},
  {top: "#0284c7", mid: "#7dd3fc", low: "#e0f2fe", waterTop: "#0ea5e9", waterMid: "#0369a1", waterLow: "#082f49", sunColor: "#fffbeb", birdColor: "#0f172a"},
  {top: "#7c2d12", mid: "#fb923c", low: "#fde68a", waterTop: "#f97316", waterMid: "#0369a1", waterLow: "#1e1b4b", sunColor: "#fef08a", birdColor: "#431407"},
  {top: "#020617", mid: "#1e1b4b", low: "#312e81", waterTop: "#1e3a8a", waterMid: "#0f172a", waterLow: "#020617", sunColor: "#e2e8f0", birdColor: "#94a3b8"},
] as const;

const RiverSquareScene: React.FC<{moodIndex?: number; questionIndex?: number}> = ({
  moodIndex = 0,
  questionIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const pal = RIVER_SKY_PALETTES[Math.abs(Math.trunc(moodIndex)) % 4];
  const isNight = Math.abs(Math.trunc(moodIndex)) % 4 === 3;
  const landmarkVariant = Math.abs(Math.trunc(questionIndex)) % 3;

  // Wooden boat glide, bob & rowing oar cycle
  const boatX = 215 + Math.sin(t * 0.42) * 82 + ((t * 14) % 100) - 50;
  const boatY = 408 + Math.sin(t * 2.1) * 6;
  const boatTilt = Math.sin(t * 1.7 + 0.5) * 3.0;
  const oarAngle = Math.sin(t * 3.4) * 26;
  const oarSplash = Math.max(0, Math.sin(t * 3.4 + 0.6));

  // Jumping fish arc every ~2.8 seconds
  const fishCycle = (t % 2.8) / 2.8;
  const fishActive = fishCycle < 0.42;
  const fishP = fishActive ? fishCycle / 0.42 : 0;
  const fishX = 435 - fishP * 76;
  const fishY = 446 - Math.sin(fishP * Math.PI) * 58;
  const fishRot = -55 + fishP * 110;
  const splashRingP = fishCycle >= 0.36 && fishCycle < 0.72 ? (fishCycle - 0.36) / 0.36 : 0;

  // Parallax river waves
  const waveShift1 = (t * 34) % 600;
  const waveShift2 = (t * 20) % 600;
  const waveShift3 = (t * 46) % 600;

  // 3 flapping birds across sky
  const birds = [
    {x: ((t * 36) % 720) - 60, y: 118 + Math.sin(t * 1.5) * 9, w: Math.sin(t * 8.2) * 6, s: 1.0},
    {x: ((t * 29 + 210) % 720) - 60, y: 152 + Math.cos(t * 1.2) * 7, w: Math.sin(t * 7.4 + 1.1) * 5, s: 0.85},
    {x: ((t * 42 + 430) % 720) - 60, y: 94 + Math.sin(t * 1.7 + 2.0) * 6, w: Math.sin(t * 9.0 + 2.2) * 5, s: 0.78},
  ];

  // Layered drifting clouds
  const cloud1X = ((t * 12) % 760) - 100;
  const cloud2X = ((t * 7 + 330) % 760) - 100;
  const treeSway = Math.sin(t * 1.9) * 3.5;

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
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="52%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.low} />
        </linearGradient>
        <radialGradient id="sq-river-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7d6" stopOpacity="1" />
          <stop offset="55%" stopColor={pal.sunColor} stopOpacity="0.88" />
          <stop offset="100%" stopColor={pal.sunColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sq-river-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.waterTop} />
          <stop offset="45%" stopColor={pal.waterMid} />
          <stop offset="100%" stopColor={pal.waterLow} />
        </linearGradient>
        <linearGradient id="sq-river-hill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isNight ? "#1e293b" : "#4ade80"} />
          <stop offset="100%" stopColor={isNight ? "#0f172a" : "#15803d"} />
        </linearGradient>
        <linearGradient id="sq-river-hill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isNight ? "#334155" : "#86efac"} />
          <stop offset="100%" stopColor={isNight ? "#1e293b" : "#16a34a"} />
        </linearGradient>
        <linearGradient id="sq-river-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x="0" y="0" width="600" height="340" fill="url(#sq-river-sky)" />

      {/* Night stars */}
      {isNight
        ? [
            {x: 80, y: 70}, {x: 170, y: 110}, {x: 260, y: 65},
            {x: 340, y: 130}, {x: 410, y: 62}, {x: 530, y: 84},
          ].map((st, idx) => (
            <circle
              key={idx}
              cx={st.x}
              cy={st.y}
              r="2.2"
              fill="#f8fafc"
              opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + idx))}
            />
          ))
        : null}

      {/* Sun or Crescent Moon */}
      <circle cx="470" cy="116" r="82" fill="url(#sq-river-sun)" opacity={isNight ? 0.45 : 1} />
      <circle cx="470" cy="116" r="32" fill={pal.sunColor} />
      {isNight ? <circle cx="484" cy="108" r="26" fill={pal.top} /> : null}

      {/* Layered drifting clouds */}
      <g transform={`translate(${cloud1X}, 88)`} opacity={isNight ? 0.25 : 0.88}>
        <ellipse cx="0" cy="0" rx="48" ry="18" fill="#ffffff" />
        <ellipse cx="28" cy="-10" rx="28" ry="16" fill="#ffffff" />
        <ellipse cx="-24" cy="-6" rx="24" ry="14" fill="#ffffff" />
      </g>
      <g transform={`translate(${cloud2X}, 152)`} opacity={isNight ? 0.18 : 0.72}>
        <ellipse cx="0" cy="0" rx="38" ry="14" fill="#ffffff" />
        <ellipse cx="22" cy="-8" rx="22" ry="12" fill="#ffffff" />
        <ellipse cx="-20" cy="-4" rx="18" ry="10" fill="#ffffff" />
      </g>

      {/* 3 flapping 2D birds */}
      {birds.map((b, idx) => (
        <path
          key={idx}
          transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}
          d={`M -11 ${b.w} Q -4 -7 0 0 Q 4 -7 11 ${b.w}`}
          fill="none"
          stroke={pal.birdColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.72"
        />
      ))}

      {/* Distant hazy mountains */}
      <path
        d="M -20 326 L 85 215 L 185 288 L 305 205 L 430 282 L 540 222 L 620 290 L 620 350 L -20 350 Z"
        fill={isNight ? "#1e293b" : "#94a3b8"}
        opacity={isNight ? 0.65 : 0.34}
      />

      {/* Midground rolling hills */}
      <path
        d="M -20 325 Q 90 232 220 282 Q 350 220 490 272 Q 555 245 620 280 L 620 350 L -20 350 Z"
        fill="url(#sq-river-hill2)"
        opacity="0.82"
      />
      <path
        d="M -20 336 Q 130 264 275 304 Q 420 250 620 315 L 620 360 L -20 360 Z"
        fill="url(#sq-river-hill1)"
      />

      {/* Swaying bank trees */}
      {[
        {x: 68, y: 298, s: 0.9, p: 0.2},
        {x: 112, y: 288, s: 1.05, p: 1.1},
        {x: 520, y: 288, s: 1.0, p: 0.7},
        {x: 560, y: 300, s: 0.85, p: 1.8},
      ].map((tr, i) => (
        <g key={i} transform={`translate(${tr.x}, ${tr.y}) scale(${tr.s}) rotate(${treeSway * Math.sin(tr.p + 0.5)})`}>
          <rect x="-3" y="0" width="6" height="24" fill="#78350f" />
          <circle cx="0" cy="-6" r="16" fill={isNight ? "#0f172a" : "#166534"} />
          <circle cx="-10" cy="-2" r="11" fill={isNight ? "#1e293b" : "#15803d"} />
          <circle cx="10" cy="-1" r="11" fill={isNight ? "#1e293b" : "#15803d"} />
        </g>
      ))}

      {/* Landmark variation by questionIndex % 3 (stone bridge / ghat+temple / suspension bridge) */}
      {landmarkVariant === 0 ? (
        <g opacity={isNight ? 0.55 : 0.78} fill={isNight ? "#334155" : "#78716c"}>
          <rect x="0" y="316" width="600" height="14" />
          {[60, 180, 300, 420, 540].map((ax) => (
            <path key={ax} d={`M ${ax - 44} 348 L ${ax - 44} 330 L ${ax + 44} 330 L ${ax + 44} 348 A 34 22 0 0 0 ${ax - 44} 348 Z`} />
          ))}
        </g>
      ) : landmarkVariant === 1 ? (
        <g opacity={isNight ? 0.62 : 0.84}>
          <rect x="14" y="314" width="132" height="22" fill="#d97706" />
          <rect x="26" y="302" width="108" height="12" fill="#f59e0b" />
          <rect x="52" y="274" width="56" height="30" fill="#b45309" />
          <path d="M 50 274 Q 80 236 110 274 Z" fill="#92400e" />
          <rect x="78" y="232" width="4" height="16" fill="#fef08a" />
        </g>
      ) : (
        <g opacity={isNight ? 0.58 : 0.8} stroke={isNight ? "#94a3b8" : "#475569"} fill="none">
          <rect x="115" y="236" width="12" height="104" fill={isNight ? "#475569" : "#64748b"} stroke="none" />
          <rect x="473" y="236" width="12" height="104" fill={isNight ? "#475569" : "#64748b"} stroke="none" />
          <path d="M 0 322 Q 60 282 121 244 Q 300 326 479 244 Q 540 282 600 322" strokeWidth="3" />
          <line x1="0" y1="322" x2="600" y2="322" strokeWidth="6" />
        </g>
      )}

      {/* River Water Base */}
      <rect x="0" y="334" width="600" height="266" fill="url(#sq-river-water)" />

      {/* Sun/Moon Reflection on Water */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const ry = 352 + idx * 24;
        const rw = 50 + idx * 18 + Math.sin(t * 2.5 + idx) * 10;
        return (
          <rect
            key={idx}
            x={470 - rw / 2 + Math.sin(t * 2.0 + idx * 1.1) * 6}
            y={ry}
            width={rw}
            height={5}
            rx={3}
            fill={pal.sunColor}
            opacity={(isNight ? 0.28 : 0.44) - idx * 0.05}
          />
        );
      })}

      {/* Back Water Ripples */}
      <g transform={`translate(${-waveShift2}, 0)`} opacity="0.38">
        {[0, 600].map((offset) => (
          <path
            key={offset}
            d={`M ${offset} 366 Q ${offset + 75} 356 ${offset + 150} 366 T ${offset + 300} 366 T ${offset + 450} 366 T ${offset + 600} 366`}
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Jumping 2D Fish Arc + Water Splash Ring */}
      {fishActive ? (
        <g transform={`translate(${fishX}, ${fishY}) rotate(${fishRot})`}>
          <ellipse cx="0" cy="0" rx="16" ry="8" fill="#fb923c" stroke="#fed7aa" strokeWidth="1.5" />
          <polygon points="14,0 26,-9 26,9" fill="#f97316" />
          <circle cx="-8" cy="-2" r="2" fill="#0f172a" />
        </g>
      ) : null}
      {splashRingP > 0 ? (
        <ellipse
          cx="362"
          cy="444"
          rx={10 + splashRingP * 32}
          ry={4 + splashRingP * 9}
          fill="none"
          stroke="#f0f9ff"
          strokeWidth="3"
          opacity={1 - splashRingP}
        />
      ) : null}

      {/* Wooden Boat with Stylized Rowing Person + Dipping Oar */}
      <g transform={`translate(${boatX}, ${boatY}) rotate(${boatTilt})`}>
        <ellipse
          cx="0"
          cy="18"
          rx={76 + Math.sin(t * 3.1) * 7}
          ry="8"
          fill="#e0f2fe"
          opacity="0.4"
        />
        {/* Stylized rowing person silhouette */}
        <g transform={`translate(-10, -18) rotate(${Math.sin(t * 3.4) * 6})`}>
          <path d="M -8 18 L -4 -6 L 6 -6 L 8 18 Z" fill="#1e293b" />
          <circle cx="1" cy="-16" r="8" fill="#f59e0b" />
          <path d="M -8 -18 Q 1 -28 11 -18 Z" fill="#dc2626" />
          {/* Rowing oar dipping into water */}
          <g transform={`translate(4, 2) rotate(${oarAngle})`}>
            <line x1="0" y1="0" x2="28" y2="34" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="30" cy="36" rx="7" ry="3.5" fill="#92400e" />
          </g>
        </g>
        {oarSplash > 0.72 ? (
          <ellipse cx="26" cy="18" rx="14" ry="4" fill="none" stroke="#f0f9ff" strokeWidth="2.2" opacity={0.75} />
        ) : null}
        {/* Mast & Sail */}
        <rect x="18" y="-80" width="5" height="82" fill="#78350f" />
        <path d="M 23 -74 Q 58 -44 52 -8 L 23 -12 Z" fill="#fffbeb" stroke="#fde68a" strokeWidth="2" />
        {/* Small flag */}
        <path d={`M 23 -80 Q 34 ${-78 + Math.sin(t * 4.5) * 4} 46 -74 L 23 -68 Z`} fill="#f97316" />
        {/* Boat Hull */}
        <path
          d="M -68 -8 Q -58 22 -36 22 L 38 22 Q 62 22 72 -12 L 52 -4 L -50 -4 Z"
          fill="url(#sq-river-hull)"
          stroke="#3b1503"
          strokeWidth="2.5"
        />
        <path d="M -52 -4 L 54 -4" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Foreground Rippling Waves (parallax) */}
      <g transform={`translate(${-waveShift1}, 0)`} opacity="0.52">
        {[0, 600].map((offset) => (
          <path
            key={offset}
            d={`M ${offset} 446 Q ${offset + 60} 434 ${offset + 120} 446 T ${offset + 240} 446 T ${offset + 360} 446 T ${offset + 480} 446 T ${offset + 600} 446`}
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
            d={`M ${offset} 500 Q ${offset + 75} 488 ${offset + 150} 500 T ${offset + 300} 500 T ${offset + 450} 500 T ${offset + 600} 500`}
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
            d={`M ${offset} 550 Q ${offset + 50} 540 ${offset + 100} 550 T ${offset + 200} 550 T ${offset + 300} 550 T ${offset + 400} 550 T ${offset + 500} 550 T ${offset + 600} 550`}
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

const DamSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const flowShift = (t * 135) % 80;
  const turbineRot = (t * 140) % 360;
  const cloudX = ((t * 11) % 760) - 100;

  return (
    <svg viewBox="0 0 600 600" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{display: "block"}}>
      <defs>
        <linearGradient id="sq-dam-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="sq-dam-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-dam-sky)" />
      <circle cx="480" cy="110" r="36" fill="#fef08a" />
      <g transform={`translate(${cloudX}, 95)`} opacity="0.82">
        <ellipse cx="0" cy="0" rx="46" ry="16" fill="#ffffff" />
        <ellipse cx="26" cy="-9" rx="26" ry="14" fill="#ffffff" />
      </g>
      {/* Distant hills */}
      <path d="M -20 320 L 140 190 L 290 290 L 440 200 L 620 320 Z" fill="#15803d" opacity="0.8" />
      {/* Concrete dam wall */}
      <polygon points="0,255 600,255 560,460 40,460" fill="url(#sq-dam-wall)" />
      <rect x="0" y="242" width="600" height="18" fill="#cbd5e1" />
      {/* Flowing waterfall spillways */}
      {[165, 275, 385].map((sx, idx) => (
        <g key={idx}>
          <rect x={sx} y="260" width="48" height="205" fill="#0ea5e9" opacity="0.92" />
          {[0, 1, 2].map((l) => (
            <rect
              key={l}
              x={sx + 6 + l * 14}
              y={260 + ((flowShift + l * 28) % 160)}
              width="6"
              height="38"
              rx="3"
              fill="#e0f2fe"
              opacity="0.85"
            />
          ))}
        </g>
      ))}
      {/* Reservoir base pool & rising mist puffs */}
      <rect x="0" y="458" width="600" height="142" fill="#0369a1" />
      {[188, 298, 408].map((mx, idx) => {
        const puff = (t * 0.9 + idx * 0.3) % 1;
        return (
          <ellipse
            key={idx}
            cx={mx}
            cy={464 - puff * 28}
            rx={34 + puff * 24}
            ry={14 + puff * 10}
            fill="#f8fafc"
            opacity={(1 - puff) * 0.65}
          />
        );
      })}
      {/* Rotating hydroelectric turbine indicator */}
      <g transform="translate(88, 365)">
        <circle cx="0" cy="0" r="32" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
        <g transform={`rotate(${turbineRot})`}>
          {[0, 90, 180, 270].map((deg) => (
            <rect key={deg} x="-4" y="-22" width="8" height="22" rx="3" fill="#7dd3fc" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="7" fill="#fde047" />
        </g>
      </g>
    </svg>
  );
};

const SeaSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const shipX = 240 + Math.sin(t * 0.35) * 45;
  const shipY = 338 + Math.sin(t * 2.0) * 6;
  const waveShift = (t * 42) % 600;
  const dolphCycle = (t % 3.2) / 3.2;
  const dolphActive = dolphCycle < 0.4;
  const dolphP = dolphActive ? dolphCycle / 0.4 : 0;
  const dolphX = 465 - dolphP * 92;
  const dolphY = 420 - Math.sin(dolphP * Math.PI) * 64;

  return (
    <svg viewBox="0 0 600 600" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{display: "block"}}>
      <defs>
        <linearGradient id="sq-sea-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="65%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="sq-sea-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="50%" stopColor="#0369a1" />
          <stop offset="100%" stopColor="#082f49" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="330" fill="url(#sq-sea-sky)" />
      <circle cx="480" cy="128" r="46" fill="#fef08a" opacity="0.92" />

      {/* Flying seagulls */}
      {[0, 1, 2].map((idx) => {
        const gx = ((t * (38 + idx * 7) + idx * 190) % 720) - 60;
        const gy = 104 + idx * 34 + Math.sin(t * 2 + idx) * 6;
        const wing = Math.sin(t * 8 + idx * 1.4) * 5;
        return (
          <path key={idx} transform={`translate(${gx}, ${gy})`} d={`M -11 ${wing} Q -4 -6 0 0 Q 4 -6 11 ${wing}`} fill="none" stroke="#f8fafc" strokeWidth="2.6" strokeLinecap="round" />
        );
      })}

      {/* Ocean base */}
      <rect x="0" y="325" width="600" height="275" fill="url(#sq-sea-water)" />

      {/* Bobbing ship with puffing smoke */}
      <g transform={`translate(${shipX}, ${shipY}) rotate(${Math.sin(t * 1.6) * 2.5})`}>
        <rect x="-18" y="-58" width="16" height="34" fill="#ef4444" />
        {[0, 1, 2].map((idx) => {
          const sm = (t * 0.8 + idx * 0.33) % 1;
          return <circle key={idx} cx={-10 - sm * 34} cy={-66 - sm * 42} r={8 + sm * 12} fill="#f1f5f9" opacity={(1 - sm) * 0.65} />;
        })}
        <rect x="-56" y="-24" width="112" height="20" rx="4" fill="#f8fafc" />
        <path d="M -78 -4 L 84 -4 L 64 26 L -62 26 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
      </g>

      {/* Jumping dolphin/fish arc */}
      {dolphActive ? (
        <g transform={`translate(${dolphX}, ${dolphY}) rotate(${-50 + dolphP * 100})`}>
          <ellipse cx="0" cy="0" rx="22" ry="9" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="18,0 34,-10 34,10" fill="#0284c7" />
        </g>
      ) : null}

      {/* Rolling wave crests */}
      {[380, 446, 518].map((wy, idx) => (
        <g key={wy} transform={`translate(${-((waveShift * (1 + idx * 0.3)) % 600)}, 0)`} opacity={0.48 - idx * 0.1}>
          {[0, 600].map((off) => (
            <path key={off} d={`M ${off} ${wy} Q ${off + 75} ${wy - 14} ${off + 150} ${wy} T ${off + 300} ${wy} T ${off + 450} ${wy} T ${off + 600} ${wy}`} fill="none" stroke="#e0f2fe" strokeWidth="5" strokeLinecap="round" />
          ))}
        </g>
      ))}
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

      {/* Flapping mountain birds */}
      {[
        {x: ((t * 34 + 140) % 720) - 60, y: 112 + Math.sin(t * 1.6) * 8, w: Math.sin(t * 7.8) * 5},
        {x: ((t * 28 + 380) % 720) - 60, y: 168 + Math.cos(t * 1.3) * 6, w: Math.sin(t * 7.1 + 1.4) * 4},
      ].map((b, idx) => (
        <path
          key={idx}
          transform={`translate(${b.x}, ${b.y})`}
          d={`M -9 ${b.w} Q -3 -5 0 0 Q 3 -5 9 ${b.w}`}
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.62"
        />
      ))}

      {/* Swaying pine trees */}
      {[
        {x: 68, y: 492, s: 1.05, p: 0.2},
        {x: 118, y: 482, s: 0.85, p: 1.0},
        {x: 162, y: 495, s: 0.92, p: 1.9},
        {x: 472, y: 492, s: 0.95, p: 0.6},
        {x: 525, y: 478, s: 1.12, p: 1.5},
        {x: 568, y: 494, s: 0.82, p: 2.3},
      ].map((tr, i) => (
        <g
          key={i}
          transform={`translate(${tr.x}, ${tr.y}) scale(${tr.s}) rotate(${Math.sin(t * 2.0 + tr.p) * 3.2})`}
        >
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

      {/* Periodic shooting star streak */}
      {(() => {
        const sc = (t * 0.32) % 1;
        if (sc >= 0.38) return null;
        const p = sc / 0.38;
        const sx = 60 + p * 460;
        const sy = 56 + p * 210;
        const op = Math.sin(p * Math.PI);
        return (
          <g opacity={op * 0.9}>
            <line x1={sx - 72} y1={sy - 32} x2={sx} y2={sy} stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
            <circle cx={sx} cy={sy} r="3.5" fill="#ffffff" />
          </g>
        );
      })()}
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

      {/* Glowing flickering torches/diyas near fort archway */}
      {[232, 368].map((tx, idx) => {
        const fl = 1 + Math.sin(t * 9.5 + idx * 1.9) * 0.14;
        return (
          <g key={tx} transform={`translate(${tx}, 418)`}>
            <circle cx="0" cy="-12" r={18 * fl} fill="#fde047" opacity={0.28} />
            <g transform={`translate(0, -6) scale(${fl})`}>
              <path d="M 0 -22 Q 9 -8 0 2 Q -9 -8 0 -22 Z" fill="#fef08a" />
              <path d="M 0 -15 Q 5 -5 0 1 Q -5 -5 0 -15 Z" fill="#f97316" />
            </g>
            <rect x="-5" y="0" width="10" height="36" rx="2" fill="#431407" />
          </g>
        );
      })}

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

const GeneralSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const compassRot = (t * 14) % 360;
  const ringRotRev = (-t * 10) % 360;
  const globePhase = t * 0.7;
  const float1Y = Math.sin(t * 1.4) * 8;
  const float2Y = Math.cos(t * 1.2 + 0.8) * 7;
  const float3Y = Math.sin(t * 1.6 + 2.1) * 9;

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{display: "block"}}
    >
      <defs>
        <linearGradient id="sq-gen-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="50%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <radialGradient id="sq-gen-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
          <stop offset="58%" stopColor="#6366f1" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sq-gen-globe" cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="48%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="600" height="600" fill="url(#sq-gen-bg)" />
      <circle cx="300" cy="290" r="220" fill="url(#sq-gen-glow)" />

      {/* Outer subtle compass ticks */}
      <g transform={`translate(300, 290) rotate(${compassRot})`} opacity="0.55">
        <circle cx="0" cy="0" r="172" fill="none" stroke="#93c5fd" strokeWidth="2.5" strokeDasharray="10 14" />
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <polygon points="0,-188 -7,-168 7,-168" fill="#fde68a" />
          </g>
        ))}
      </g>

      <g transform={`translate(300, 290) rotate(${ringRotRev})`} opacity="0.42">
        <circle cx="0" cy="0" r="138" fill="none" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="20 12" />
      </g>

      {/* Rotating globe */}
      <g transform="translate(300, 290)">
        <circle cx="0" cy="0" r="102" fill="url(#sq-gen-globe)" stroke="#bae6fd" strokeWidth="3.5" />
        {/* Latitude lines */}
        <ellipse cx="0" cy="-42" rx="92" ry="16" fill="none" stroke="#e0f2fe" strokeWidth="2" opacity="0.55" />
        <ellipse cx="0" cy="0" rx="102" ry="22" fill="none" stroke="#e0f2fe" strokeWidth="2.4" opacity="0.65" />
        <ellipse cx="0" cy="42" rx="92" ry="16" fill="none" stroke="#e0f2fe" strokeWidth="2" opacity="0.55" />
        {/* Rotating longitude arcs */}
        {[0, 1, 2].map((idx) => {
          const phase = globePhase + (idx * Math.PI) / 3;
          const rx = Math.max(8, Math.abs(Math.cos(phase)) * 100);
          return (
            <ellipse
              key={idx}
              cx="0"
              cy="0"
              rx={rx}
              ry="102"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="2.2"
              opacity={0.3 + 0.35 * Math.abs(Math.sin(phase))}
            />
          );
        })}
        {/* Soft highlight */}
        <ellipse cx="-32" cy="-36" rx="28" ry="14" fill="#ffffff" opacity="0.22" transform="rotate(-24)" />
      </g>

      {/* Subtle floating GK icons */}
      {/* Top-left sparkle / star */}
      <g transform={`translate(112, ${176 + float1Y})`} opacity="0.82">
        <path d="M 0 -16 L 4.5 -4.5 L 16 0 L 4.5 4.5 L 0 16 L -4.5 4.5 L -16 0 L -4.5 -4.5 Z" fill="#fde68a" />
      </g>

      {/* Right floating book icon */}
      <g transform={`translate(492, ${215 + float2Y})`} opacity="0.76">
        <rect x="-20" y="-14" width="40" height="28" rx="5" fill="#1e293b" stroke="#7dd3fc" strokeWidth="2.5" />
        <line x1="0" y1="-12" x2="0" y2="12" stroke="#7dd3fc" strokeWidth="2" />
        <line x1="-13" y1="-5" x2="-4" y2="-5" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
        <line x1="4" y1="-5" x2="13" y2="-5" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
        <line x1="-13" y1="3" x2="-4" y2="3" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
        <line x1="4" y1="3" x2="13" y2="3" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Bottom-left lightbulb dot */}
      <g transform={`translate(120, ${408 + float3Y})`} opacity="0.78">
        <circle cx="0" cy="-4" r="14" fill="#fef08a" opacity="0.28" />
        <circle cx="0" cy="-4" r="9" fill="#fde047" />
        <rect x="-4.5" y="5" width="9" height="6" rx="2" fill="#e2e8f0" />
      </g>

      {/* Bottom-right small compass star */}
      <g transform={`translate(476, ${392 + float1Y * -0.8})`} opacity="0.74">
        <circle cx="0" cy="0" r="16" fill="none" stroke="#a5b4fc" strokeWidth="2.2" />
        <polygon points="0,-10 3,0 0,10 -3,0" fill="#f8fafc" />
        <polygon points="-10,0 0,-3 10,0 0,3" fill="#93c5fd" />
      </g>
    </svg>
  );
};

const SCENE_TOPIC_META: Record<SceneType, {label: string; accent: string}> = {
  river: {label: "नदी", accent: "#38bdf8"},
  dam: {label: "बाँध", accent: "#60a5fa"},
  sea: {label: "सागर", accent: "#0ea5e9"},
  mountain: {label: "पर्वत", accent: "#4ade80"},
  space: {label: "अंतरिक्ष", accent: "#a78bfa"},
  tech: {label: "तकनीक", accent: "#22d3ee"},
  history: {label: "इतिहास", accent: "#fbbf24"},
  general: {label: "सामान्य ज्ञान", accent: "#93c5fd"},
  polity: {label: "संविधान", accent: "#fde047"},
  map: {label: "भूगोल", accent: "#5eead4"},
  physics: {label: "भौतिकी", accent: "#38bdf8"},
  chemistry: {label: "रसायन", accent: "#34d399"},
  biology: {label: "जीव विज्ञान", accent: "#4ade80"},
  economy: {label: "अर्थव्यवस्था", accent: "#10b981"},
  culture: {label: "कला-संस्कृति", accent: "#fb923c"},
  sports: {label: "खेल", accent: "#86efac"},
  awards: {label: "पुरस्कार", accent: "#facc15"},
  defence: {label: "रक्षा", accent: "#22c55e"},
  environment: {label: "पर्यावरण", accent: "#4ade80"},
  transport: {label: "परिवहन", accent: "#38bdf8"},
  agriculture: {label: "कृषि", accent: "#a3e635"},
  current: {label: "करंट अफेयर्स", accent: "#fb7185"},
};

const OverlayPropLayer: React.FC<{
  prop: OverlayPropType;
  isUrgent: boolean;
}> = ({prop, isUrgent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const speed = isUrgent ? 1.55 : 1;

  const enter = spring({
    frame,
    fps,
    config: {damping: 14, stiffness: 160, mass: 0.7},
  });

  if (prop === "scale") {
    const draw = interpolate(frame, [0, Math.max(1, Math.round(fps * 0.7))], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const pulse = 1 + Math.sin(t * 3.4 * speed) * 0.04;
    const lineHalf = 92 * draw;
    return (
      <svg
        viewBox="0 0 600 600"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{position: "absolute", inset: 0, pointerEvents: "none"}}
      >
        <g transform={`translate(300, 140) scale(${pulse})`} opacity={0.92 * enter}>
          <rect x="-126" y="-26" width="252" height="52" rx="26" fill="rgba(15,23,42,0.72)" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1={-lineHalf} y1="0" x2={lineHalf} y2="0" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          <polyline points={`${-lineHalf + 14},-9 ${-lineHalf},0 ${-lineHalf + 14},9`} fill="none" stroke="#fde047" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={`${lineHalf - 14},-9 ${lineHalf},0 ${lineHalf - 14},9`} fill="none" stroke="#fde047" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {[-60, -30, 0, 30, 60].map((tx) => (
            <line
              key={tx}
              x1={tx}
              y1={tx === 0 ? -11 : -6}
              x2={tx}
              y2={tx === 0 ? 11 : 6}
              stroke="#e0f2fe"
              strokeWidth="2.5"
              opacity={Math.abs(tx) <= lineHalf ? 0.9 : 0}
            />
          ))}
        </g>
      </svg>
    );
  }

  if (prop === "pin") {
    const bounceY = Math.abs(Math.sin(t * 3.8 * speed)) * -12;
    const ripple = (t * 0.9 * speed) % 1;
    const dropY = interpolate(enter, [0, 1], [-48, 0]);
    return (
      <svg
        viewBox="0 0 600 600"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{position: "absolute", inset: 0, pointerEvents: "none"}}
      >
        <g transform="translate(300, 178)" opacity={enter}>
          <ellipse
            cx="0"
            cy="24"
            rx={16 + ripple * 34}
            ry={6 + ripple * 10}
            fill="none"
            stroke="#fb7185"
            strokeWidth="3"
            opacity={(1 - ripple) * 0.78}
          />
          <ellipse cx="0" cy="24" rx="14" ry="5" fill="rgba(15,23,42,0.45)" />
          <g transform={`translate(0, ${dropY + bounceY})`}>
            <path
              d="M 0 22 C -18 2 -24 -12 -24 -24 A 24 24 0 1 1 24 -24 C 24 -12 18 2 0 22 Z"
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="3"
            />
            <circle cx="0" cy="-24" r="9" fill="#fef2f2" />
          </g>
        </g>
      </svg>
    );
  }

  if (prop === "timeline") {
    const progress = (t * 0.42 * speed) % 1;
    const dotX = -96 + progress * 192;
    return (
      <svg
        viewBox="0 0 600 600"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{position: "absolute", inset: 0, pointerEvents: "none"}}
      >
        <g transform="translate(300, 140)" opacity={0.94 * enter}>
          <rect x="-132" y="-26" width="264" height="52" rx="26" fill="rgba(15,23,42,0.74)" stroke="#fbbf24" strokeWidth="2.5" />
          <line x1="-98" y1="0" x2="98" y2="0" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="-98" y1="0" x2={dotX} y2="0" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          {[-96, -48, 0, 48, 96].map((tx) => (
            <g key={tx}>
              <line x1={tx} y1="-9" x2={tx} y2="9" stroke="#fde68a" strokeWidth="2.5" />
              <circle cx={tx} cy="0" r="3.2" fill={tx <= dotX ? "#fbbf24" : "#475569"} />
            </g>
          ))}
          <circle cx={dotX} cy="0" r="8" fill="#fef08a" stroke="#b45309" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  // medal
  const pop = spring({
    frame,
    fps,
    config: {damping: 10, stiffness: 190, mass: 0.6},
  });
  const rayRot = (t * 22 * speed) % 360;
  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    >
      <g transform={`translate(300, 152) scale(${0.7 + 0.3 * pop})`} opacity={pop}>
        <g transform={`rotate(${rayRot})`} opacity="0.55">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-32"
              x2="0"
              y2="-46"
              stroke="#fde68a"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
        <polygon points="-14,16 -22,42 -8,34 0,44 0,18" fill="#dc2626" />
        <polygon points="14,16 22,42 8,34 0,44 0,18" fill="#b91c1c" />
        <circle cx="0" cy="0" r="24" fill="#fbbf24" stroke="#fffbeb" strokeWidth="3.5" />
        <circle cx="0" cy="0" r="16" fill="#f59e0b" />
        <polygon
          points="0,-10 3,-3 10,-2 5,3 6,10 0,6 -6,10 -5,3 -10,-2 -3,-3"
          fill="#fef9c3"
        />
      </g>
    </svg>
  );
};

function resolveRenderableImageSrc(src: string): string {
  const trimmed = src.trim();
  if (/^(data:image\/|https?:\/\/)/i.test(trimmed)) {
    return trimmed;
  }
  return staticFile(trimmed);
}

const AnimatedPhotoLayer: React.FC<{src: string}> = ({src}) => (
  <AbsoluteFill style={{backgroundColor: "#0f172a", overflow: "hidden"}}>
    <Img
      src={resolveRenderableImageSrc(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
    {/* Subtle dark vignette for crisp overlay/badge contrast */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(circle at center, rgba(15,23,42,0.04) 45%, rgba(15,23,42,0.42) 100%)",
        pointerEvents: "none",
      }}
    />
  </AbsoluteFill>
);

const MOOD_PRESETS = [
  {
    name: "morning",
    tint: "linear-gradient(160deg, rgba(251, 191, 36, 0.14) 0%, rgba(253, 224, 71, 0.05) 55%, rgba(15, 23, 42, 0.06) 100%)",
    accent: "#10b981", // emerald
    glowRgb: "16, 185, 129",
  },
  {
    name: "day",
    tint: "linear-gradient(180deg, rgba(56, 189, 248, 0.08) 0%, rgba(255, 255, 255, 0) 60%, rgba(15, 23, 42, 0.04) 100%)",
    accent: "#22d3ee", // cyan
    glowRgb: "34, 211, 238",
  },
  {
    name: "sunset",
    tint: "linear-gradient(165deg, rgba(249, 115, 22, 0.16) 0%, rgba(245, 158, 11, 0.08) 55%, rgba(124, 45, 18, 0.10) 100%)",
    accent: "#f59e0b", // amber
    glowRgb: "245, 158, 11",
  },
  {
    name: "night",
    tint: "linear-gradient(180deg, rgba(49, 46, 129, 0.18) 0%, rgba(30, 27, 75, 0.10) 60%, rgba(2, 6, 23, 0.18) 100%)",
    accent: "#14b8a6", // teal
    glowRgb: "20, 184, 166",
  },
] as const;

const AMBIENT_PARTICLES = [
  {x: 68, y: 112, r: 3.2, sx: 11, sy: -14, p: 0.4, c: "#fef9c3"},
  {x: 158, y: 268, r: 2.4, sx: -8, sy: -18, p: 1.7, c: "#e0f2fe"},
  {x: 248, y: 412, r: 3.6, sx: 9, sy: -12, p: 2.6, c: "#fde68a"},
  {x: 342, y: 164, r: 2.8, sx: -10, sy: -16, p: 0.9, c: "#f8fafc"},
  {x: 426, y: 318, r: 2.2, sx: 12, sy: -15, p: 3.1, c: "#bae6fd"},
  {x: 512, y: 224, r: 3.4, sx: -9, sy: -13, p: 2.0, c: "#fef08a"},
  {x: 196, y: 492, r: 2.6, sx: 7, sy: -17, p: 4.0, c: "#f1f5f9"},
  {x: 468, y: 468, r: 3.0, sx: -11, sy: -14, p: 1.3, c: "#e0f2fe"},
];

const AmbientParticlesLayer: React.FC<{isUrgent: boolean; seed: number}> = ({isUrgent, seed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const speedFactor = 0.88 + (seed % 4) * 0.1;
  const speed = (isUrgent ? 1.45 : 1) * speedFactor;
  const xOffset = (seed * 137) % 600;
  const yOffset = (seed * 89) % 600;
  const phaseOffset = seed * 1.15;

  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    >
      {AMBIENT_PARTICLES.map((pt, idx) => {
        const driftX =
          pt.x +
          xOffset +
          Math.sin(t * 0.55 * speed + pt.p + phaseOffset) * 18 +
          ((t * pt.sx * speed) % 600);
        const rawY = pt.y + yOffset + t * pt.sy * speed;
        const wrappedX = ((driftX % 600) + 600) % 600;
        const wrappedY = ((rawY % 600) + 600) % 600;
        const shimmer =
          0.22 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2.1 * speed + pt.p + phaseOffset));
        return (
          <circle
            key={idx}
            cx={wrappedX}
            cy={wrappedY}
            r={pt.r}
            fill={pt.c}
            opacity={shimmer}
          />
        );
      })}
    </svg>
  );
};

export type SquareSceneFrameProps = {
  scene?: SceneType;
  image?: string;
  question?: string;
  questionIndex?: number;
  durationInFrames?: number;
  overlayProp?: OverlayPropType | null;
  isInCountdown?: boolean;
  countdownSecondsLeft?: number;
  isRevealed?: boolean;
  revealSpring?: number;
  enableVfx?: boolean;
  showTopicLabels?: boolean;
  enableAntiRepeat?: boolean;
  enableOverlayProps?: boolean;
};

export const SquareSceneFrame: React.FC<SquareSceneFrameProps> = ({
  scene,
  image,
  question = "",
  questionIndex = 0,
  durationInFrames,
  overlayProp,
  isInCountdown = false,
  countdownSecondsLeft = 10,
  isRevealed = false,
  revealSpring,
  enableVfx = true,
  showTopicLabels = true,
  enableAntiRepeat = true,
  enableOverlayProps = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const safeFps = Math.max(2, Math.round(fps));
  const t = frame / safeFps;
  const safeIndex = Math.abs(Math.trunc(Number.isFinite(questionIndex) ? questionIndex : 0));
  const variant = enableAntiRepeat ? safeIndex % 4 : 1; // neutral day mood when anti-repeat OFF
  const mood = MOOD_PRESETS[variant];

  // Priority order:
  // 1) Explicit CSV `image` -> AnimatedPhotoLayer
  // 2) Explicit CSV `scene` -> matching SVG scene
  // 3) Keyword match -> registered GK photo (round-robin if array) OR matching SVG scene
  // 4) Fallback -> "general" SVG scene
  const rawTrimmedImage = (image ?? "").trim();
  const explicitImage = /^(data:image\/|https?:\/\/)/i.test(rawTrimmedImage)
    ? rawTrimmedImage
    : normalizeGkImagePath(image);
  const keywordImage =
    !explicitImage && !scene ? resolveGkImageFromQuestion(question, enableAntiRepeat ? safeIndex : 0) : undefined;
  const activeImageSrc = explicitImage ?? keywordImage;

  const detectedScene: SceneType = question ? detectSceneFromQuestion(question) : "general";
  const resolvedScene: SceneType = scene ?? detectedScene;

  // Safe horizontal flip ONLY on pure non-text SVG background layer (never photos, chip, timer, or text)
  const flipSvgBg = enableAntiRepeat && !activeImageSrc && safeIndex % 2 === 1;

  const activeProp =
    overlayProp !== undefined
      ? overlayProp
      : question
        ? detectOverlayProp(question)
        : null;

  const isLastThreeSec = isInCountdown && countdownSecondsLeft <= 3;

  // 4 Cinematic Camera Motion Presets (questionIndex % 4), applied to BOTH SVG scenes and AnimatedPhotoLayer
  // Scaled smoothly across the question duration so movement is clearly noticeable with no blank edges.
  const motionDurationFrames = Math.max(
    1,
    durationInFrames ? Math.round(durationInFrames) : Math.round(safeFps * 9),
  );
  let camScale = 1.04;
  let camPanX = 0; // px
  let camPanY = 0; // px
  if (!enableAntiRepeat) {
    // Anti-repeat OFF: calm subtle zoom-in only
    camScale = interpolate(frame, [0, motionDurationFrames], [1.02, 1.06], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (variant === 0) {
    // 0: smooth zoom-in (1.0 -> 1.22) + subtle vertical drift
    camScale = interpolate(frame, [0, motionDurationFrames], [1.0, 1.22], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    camPanY = interpolate(frame, [0, motionDurationFrames], [-8, 8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (variant === 1) {
    // 1: smooth L -> R pan (-40px -> +40px) with scale 1.20 (overscan covers edges cleanly)
    camScale = 1.2;
    camPanX = interpolate(frame, [0, motionDurationFrames], [-40, 40], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (variant === 2) {
    // 2: smooth zoom-out (1.22 -> 1.0) + subtle vertical drift
    camScale = interpolate(frame, [0, motionDurationFrames], [1.22, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    camPanY = interpolate(frame, [0, motionDurationFrames], [8, -8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else {
    // 3: smooth R -> L pan (+40px -> -40px) with scale 1.20 (overscan covers edges cleanly)
    camScale = 1.2;
    camPanX = interpolate(frame, [0, motionDurationFrames], [40, -40], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  // Tick-synced micro-action (every 1s tick during countdown)
  const tickFrame = frame % safeFps;
  const tickPeak = Math.min(safeFps - 1, Math.max(1, Math.round(safeFps * 0.16)));
  const tickBeatScale = isInCountdown
    ? interpolate(tickFrame, [0, tickPeak, safeFps], [isLastThreeSec ? 1.022 : 1.012, 1, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const tickGlowOpacity = isInCountdown
    ? interpolate(tickFrame, [0, tickPeak, safeFps], [isLastThreeSec ? 0.62 : 0.28, 0.16, 0.08], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const urgentShakeDecay = isLastThreeSec
    ? interpolate(tickFrame, [0, tickPeak, safeFps], [1, 0.35, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const microShakeX = isLastThreeSec ? Math.sin(t * 42) * 2 * urgentShakeDecay : 0;

  // Parallax drift (background slow, foreground overlay slightly more responsive)
  const bgParallaxX = Math.sin(t * 0.45) * 4;
  const bgParallaxY = Math.cos(t * 0.38) * 3;
  const fgParallaxX = Math.sin(t * 0.45) * 8;
  const fgParallaxY = Math.cos(t * 0.38) * 5.5;

  // 3-phase tension/reveal multipliers combined cleanly with camera preset
  const urgentZoomMult = isLastThreeSec
    ? interpolate(countdownSecondsLeft, [0, 3], [1.055, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) +
      Math.sin(t * 8.5) * 0.006
    : 1;

  const revealVal = isRevealed ? (revealSpring ?? 1) : 0;
  const revealScaleMult = isRevealed
    ? interpolate(revealVal, [0, 0.5, 1], [1.03, 1.012, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  // Focus-Pull Entry: smooth scale (1.06 -> 1) and blur (8px -> 0px) during first 0.35s
  const focusFrames = Math.max(1, Math.round(safeFps * 0.35));
  const focusScale = interpolate(frame, [0, focusFrames], [1.06, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const focusBlurPx = interpolate(frame, [0, focusFrames], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const focusFilter =
    frame < focusFrames && focusBlurPx > 0.05 ? `blur(${focusBlurPx.toFixed(2)}px)` : undefined;

  // Question Progress Bar (top edge 0% -> 100%)
  const topProgressPct = interpolate(frame, [0, motionDurationFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Circular Countdown Ring (top-right, smooth per-second sweep)
  const countdownRingRadius = 38;
  const countdownRingCircumference = 2 * Math.PI * countdownRingRadius;
  const countdownRingOffset = isInCountdown
    ? interpolate(tickFrame, [0, safeFps], [0, countdownRingCircumference], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const sceneScale =
    camScale * focusScale * (isRevealed ? revealScaleMult : urgentZoomMult) * tickBeatScale;
  const revealGlowOpacity = isRevealed
    ? interpolate(revealVal, [0, 1], [0, 0.55], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) +
      Math.sin(t * 4.2) * 0.08
    : 0;

  // Animated checkmark stroke-draw & 1-shot diagonal shine swipe for reveal strip
  const checkDashLen = 48;
  const checkDashOffset = interpolate(revealVal, [0, 1], [checkDashLen, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shineX = interpolate(revealVal, [0, 1], [-120, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shineOpacity = isRevealed
    ? interpolate(revealVal, [0, 0.25, 0.8, 1], [0, 0.42, 0.28, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // One-shot expanding center-to-edge reveal glow ring
  const revealRingRadius = interpolate(revealVal, [0, 1], [28, 360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const revealRingOpacity = isRevealed
    ? interpolate(revealVal, [0, 0.18, 1], [0.85, 0.58, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const revealStripSlideY = interpolate(revealVal, [0, 1], [28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const meta = SCENE_TOPIC_META[resolvedScene] ?? SCENE_TOPIC_META.general;
  const chipAccent = mood.accent;
  const contextLabel = question ? detectContextLabel(question) : null;

  let sceneElement: React.ReactNode;
  if (activeImageSrc) {
    sceneElement = <AnimatedPhotoLayer src={activeImageSrc} />;
  } else {
    switch (resolvedScene) {
      case "mountain":
        sceneElement = <MountainSquareScene />;
        break;
      case "space":
        sceneElement = <SpaceSquareScene />;
        break;
      case "tech":
        sceneElement = <TechSquareScene />;
        break;
      case "history":
        sceneElement = <HistorySquareScene />;
        break;
      case "river":
        sceneElement = (
          <RiverSquareScene moodIndex={variant} questionIndex={safeIndex} />
        );
        break;
      case "dam":
        sceneElement = <DamSquareScene />;
        break;
      case "sea":
        sceneElement = <SeaSquareScene />;
        break;
      case "polity":
        sceneElement = <PolitySquareScene />;
        break;
      case "map":
        sceneElement = <MapSquareScene />;
        break;
      case "physics":
        sceneElement = <PhysicsSquareScene />;
        break;
      case "chemistry":
        sceneElement = <ChemistrySquareScene />;
        break;
      case "biology":
        sceneElement = <BiologySquareScene />;
        break;
      case "economy":
        sceneElement = <EconomySquareScene />;
        break;
      case "culture":
        sceneElement = <CultureSquareScene />;
        break;
      case "sports":
        sceneElement = <SportsSquareScene />;
        break;
      case "awards":
        sceneElement = <AwardsSquareScene />;
        break;
      case "defence":
        sceneElement = <DefenceSquareScene />;
        break;
      case "environment":
        sceneElement = <EnvironmentSquareScene />;
        break;
      case "transport":
        sceneElement = <TransportSquareScene />;
        break;
      case "agriculture":
        sceneElement = <AgricultureSquareScene />;
        break;
      case "current":
        sceneElement = <CurrentSquareScene />;
        break;
      case "general":
      default:
        sceneElement = <GeneralSquareScene />;
        break;
    }
  }

  return (
    <AbsoluteFill style={{overflow: "hidden"}}>
      {/* Animated scene background with focus-pull entry + 4-preset camera motion + 3-phase scale + tick beat + parallax + safe SVG-only flip */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${bgParallaxX + microShakeX + camPanX}px, ${bgParallaxY + camPanY}px, 0) scale(${sceneScale}) scaleX(${flipSvgBg ? -1 : 1})`,
          transformOrigin: "center center",
          filter: focusFilter,
        }}
      >
        {sceneElement}
      </AbsoluteFill>

      {/* Time-of-day subtle mood tint overlay (low opacity for readability) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: mood.tint,
          pointerEvents: "none",
        }}
      />

      {/* Topic-aware moving pure-SVG VFX overlay (above photo/SVG, below UI/chip/timer/answer) */}
      {enableVfx ? (
        <VfxOverlayLayer
          scene={resolvedScene}
          width={600}
          height={600}
          frame={frame}
          fps={safeFps}
          isLastThreeSeconds={isLastThreeSec}
          isRevealed={isRevealed}
          questionIndex={enableAntiRepeat ? safeIndex : 0}
          revealProgress={revealVal}
        />
      ) : null}

      {/* Ambient drifting dust/spark particles (seeded per questionIndex) */}
      <AmbientParticlesLayer isUrgent={isLastThreeSec} seed={enableAntiRepeat ? safeIndex : 0} />

      {/* Question-type pure-SVG overlay prop (never flipped) with slightly more responsive foreground parallax */}
      {enableOverlayProps && activeProp ? (
        <AbsoluteFill
          style={{
            transform: `translate3d(${fgParallaxX + microShakeX * 0.5}px, ${fgParallaxY}px, 0)`,
            pointerEvents: "none",
          }}
        >
          <OverlayPropLayer prop={activeProp} isUrgent={isLastThreeSec} />
        </AbsoluteFill>
      ) : null}

      {/* Contrast & readability vignette behind top corners (topic chip + timer) and bottom (answer/fact) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(15, 23, 42, 0.56) 0%, rgba(15, 23, 42, 0) 24%, rgba(15, 23, 42, 0) 68%, rgba(15, 23, 42, 0.62) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Question Progress Bar (4px smooth animated bar; coral-red glow in last 3s) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          backgroundColor: "rgba(15, 23, 42, 0.42)",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${topProgressPct}%`,
            borderRadius: "0 4px 4px 0",
            backgroundColor: isLastThreeSec ? "#fb7185" : chipAccent,
            boxShadow: isLastThreeSec
              ? "0 0 12px rgba(251, 113, 133, 0.9)"
              : `0 0 8px rgba(${mood.glowRgb}, 0.65)`,
          }}
        />
      </div>

      {/* Countdown tick border glow + last-3s rhythmic red-edge vignette pulse + circular ring */}
      {isInCountdown ? (
        <>
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              boxShadow: isLastThreeSec
                ? `inset 0 0 68px rgba(239, 68, 68, ${tickGlowOpacity}), inset 0 0 0 3px rgba(248, 113, 113, ${Math.min(0.85, tickGlowOpacity + 0.15)})`
                : `inset 0 0 32px rgba(${mood.glowRgb}, ${tickGlowOpacity})`,
            }}
          />
          <svg
            width="92"
            height="92"
            viewBox="0 0 92 92"
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              pointerEvents: "none",
              transform: "rotate(-90deg)",
              filter: isLastThreeSec
                ? `drop-shadow(0 0 10px rgba(248, 113, 113, ${Math.min(0.95, tickGlowOpacity + 0.25)}))`
                : `drop-shadow(0 0 6px rgba(${mood.glowRgb}, 0.55))`,
            }}
          >
            <circle
              cx="46"
              cy="46"
              r={countdownRingRadius}
              fill="rgba(15, 23, 42, 0.35)"
              stroke="rgba(255, 255, 255, 0.18)"
              strokeWidth="5"
            />
            <circle
              cx="46"
              cy="46"
              r={countdownRingRadius}
              fill="none"
              stroke={isLastThreeSec ? "#fb7185" : chipAccent}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={countdownRingCircumference}
              strokeDashoffset={countdownRingOffset}
            />
          </svg>
        </>
      ) : null}

      {/* Reveal-phase expanding glow ring + animated checkmark stroke-draw + diagonal shine swipe */}
      {isRevealed ? (
        <>
          <svg
            viewBox="0 0 600 600"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
            style={{position: "absolute", inset: 0, pointerEvents: "none"}}
          >
            <circle
              cx="300"
              cy="300"
              r={revealRingRadius}
              fill="none"
              stroke={chipAccent}
              strokeWidth="10"
              opacity={revealRingOpacity}
            />
          </svg>
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              boxShadow: `inset 0 0 64px rgba(${mood.glowRgb}, ${Math.max(0, Math.min(0.7, revealGlowOpacity))})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "44%",
              overflow: "hidden",
              background:
                "linear-gradient(to top, rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0))",
              opacity: interpolate(revealVal, [0, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translateY(${revealStripSlideY}px)`,
              pointerEvents: "none",
            }}
          >
            {/* 1-shot diagonal white translucent shine swipe */}
            {shineOpacity > 0.01 ? (
              <div
                style={{
                  position: "absolute",
                  top: "-25%",
                  bottom: "-25%",
                  left: `${shineX}%`,
                  width: "32%",
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)",
                  transform: "rotate(18deg)",
                  opacity: shineOpacity,
                }}
              />
            ) : null}

            {/* Animated SVG checkmark stroke-draw */}
            <svg
              width="36"
              height="36"
              viewBox="0 0 40 40"
              style={{
                position: "absolute",
                top: 16,
                right: 18,
                filter: `drop-shadow(0 0 6px rgba(${mood.glowRgb}, 0.7))`,
              }}
            >
              <circle cx="20" cy="20" r="17" fill="rgba(15, 23, 42, 0.78)" stroke={chipAccent} strokeWidth="2.5" />
              <path
                d="M 11 21 L 17.5 27.5 L 29.5 13.5"
                fill="none"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={checkDashLen}
                strokeDashoffset={checkDashOffset}
              />
            </svg>
          </div>
        </>
      ) : null}

      {/* Dynamic top-left topic chip & spoiler-free signboard (never flipped) */}
      {showTopicLabels ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              maxWidth: "60%",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.76)",
              border: `2px solid ${chipAccent}`,
              color: "#f8fafc",
              fontSize: 22,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: 0.2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.32)",
              pointerEvents: "none",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" style={{flexShrink: 0}}>
              <circle cx="6" cy="6" r="5" fill={chipAccent} />
            </svg>
            <span style={{whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>
              {meta.label}
            </span>
          </div>

          {/* Spoiler-free 2D context signboard (never horizontally flipped, clear of timer & answer) */}
          {contextLabel && contextLabel !== meta.label ? (
            <div
              style={{
                position: "absolute",
                top: 62,
                left: 14,
                maxWidth: "56%",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 12px",
                borderRadius: 10,
                backgroundColor: "rgba(120, 53, 15, 0.86)",
                border: "2px solid #fde68a",
                color: "#fffbeb",
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1.1,
                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.28)",
                pointerEvents: "none",
              }}
            >
              <span aria-hidden="true" style={{fontSize: 14}}>📍</span>
              <span style={{whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>
                {contextLabel}
              </span>
            </div>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
