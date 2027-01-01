import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {RiverBackgroundHorizontal} from "./RiverBackgroundHorizontal";

const CLOUD_LAYERS = [
  {baseX: 80, y: 165, scale: 1.15, speed: 14, opacity: 0.72, top: "#9e6b85", mid: "#e8a598", rim: "#ffe5a8"},
  {baseX: 590, y: 118, scale: 0.88, speed: 10, opacity: 0.62, top: "#8f6582", mid: "#df9b8e", rim: "#ffdca2"},
  {baseX: 980, y: 245, scale: 1.28, speed: 18, opacity: 0.78, top: "#a67085", mid: "#f0ad95", rim: "#ffecb8"},
  {baseX: 340, y: 318, scale: 0.8, speed: 9, opacity: 0.56, top: "#99697f", mid: "#e8a98f", rim: "#ffe6b0"},
  {baseX: 780, y: 392, scale: 0.96, speed: 12, opacity: 0.5, top: "#b57d8a", mid: "#f4bc9c", rim: "#fff3c4"},
];

const GOD_RAYS = [
  {angle: -38, width: 145, opacity: 0.14},
  {angle: -20, width: 190, opacity: 0.18},
  {angle: -4, width: 240, opacity: 0.22},
  {angle: 14, width: 195, opacity: 0.17},
  {angle: 33, width: 150, opacity: 0.13},
];

const TREE_SPECS = [
  {x: 68, y: 895, scale: 1.14, phase: 0.0, speed: 1.15, dark: "#0f2e2b", mid: "#1d5247", hi: "#2f7860", rim: "#eab663"},
  {x: 188, y: 925, scale: 0.88, phase: 1.3, speed: 1.35, dark: "#123632", mid: "#225c4e", hi: "#348466", rim: "#f2c97d"},
  {x: 288, y: 882, scale: 0.7, phase: 2.1, speed: 1.45, dark: "#143d39", mid: "#276654", hi: "#3d8d6f", rim: "#f7d48c"},
  {x: 34, y: 1135, scale: 1.3, phase: 0.7, speed: 1.0, dark: "#0a2220", mid: "#153f37", hi: "#256150", rim: "#d99b4e"},
  {x: 156, y: 1230, scale: 0.94, phase: 1.8, speed: 1.25, dark: "#0d2a26", mid: "#1b4c41", hi: "#2c6d58", rim: "#dfa154"},
  {x: 1002, y: 890, scale: 1.12, phase: 0.5, speed: 1.2, dark: "#0f2e2b", mid: "#1d5247", hi: "#2f7860", rim: "#eab663"},
  {x: 888, y: 922, scale: 0.86, phase: 2.4, speed: 1.38, dark: "#123632", mid: "#225c4e", hi: "#348466", rim: "#f2c97d"},
  {x: 792, y: 880, scale: 0.68, phase: 1.6, speed: 1.5, dark: "#143d39", mid: "#276654", hi: "#3d8d6f", rim: "#f7d48c"},
  {x: 1044, y: 1140, scale: 1.32, phase: 1.9, speed: 1.05, dark: "#0a2220", mid: "#153f37", hi: "#256150", rim: "#d99b4e"},
  {x: 942, y: 1225, scale: 0.92, phase: 0.9, speed: 1.28, dark: "#0d2a26", mid: "#1b4c41", hi: "#2c6d58", rim: "#dfa154"},
];

// Sculpted angular boulder paths anchored tightly along the river shorelines
const ROCK_SPECS = [
  {x: 416, y: 1148, scale: 0.95, flip: false, dark: "#2d3542", mid: "#495363", light: "#c79e79"},
  {x: 245, y: 1470, scale: 1.3, flip: false, dark: "#232a35", mid: "#3d4654", light: "#b58e6d"},
  {x: 194, y: 1506, scale: 0.78, flip: true, dark: "#1e242e", mid: "#363e4b", light: "#a88264"},
  {x: 775, y: 1126, scale: 0.92, flip: true, dark: "#2d3542", mid: "#495363", light: "#c79e79"},
  {x: 912, y: 1418, scale: 1.34, flip: true, dark: "#232a35", mid: "#3d4654", light: "#b58e6d"},
  {x: 974, y: 1456, scale: 0.8, flip: false, dark: "#1e242e", mid: "#363e4b", light: "#a88264"},
];

const BUSH_SPECS = [
  {x: 74, y: 1380, scale: 1.15},
  {x: 162, y: 1418, scale: 0.82},
  {x: 96, y: 1615, scale: 1.28},
  {x: 992, y: 1345, scale: 1.18},
  {x: 904, y: 1386, scale: 0.8},
  {x: 1018, y: 1580, scale: 1.22},
];

const WATER_RIPPLES = [
  {width: 150, speed: 145, opacity: 0.68, gold: true},
  {width: 195, speed: 170, opacity: 0.52, gold: false},
  {width: 130, speed: 138, opacity: 0.74, gold: true},
  {width: 230, speed: 190, opacity: 0.46, gold: false},
  {width: 170, speed: 160, opacity: 0.66, gold: true},
  {width: 255, speed: 205, opacity: 0.44, gold: false},
  {width: 190, speed: 174, opacity: 0.64, gold: true},
  {width: 275, speed: 218, opacity: 0.42, gold: false},
  {width: 210, speed: 184, opacity: 0.62, gold: true},
  {width: 250, speed: 198, opacity: 0.5, gold: false},
  {width: 175, speed: 154, opacity: 0.7, gold: true},
  {width: 285, speed: 228, opacity: 0.4, gold: false},
];

const FOREGROUND_GRASS_LEFT = [
  {x: 10, h: 275, lean: 24, w: 15, phase: 0.1},
  {x: 38, h: 340, lean: 38, w: 17, phase: 0.8},
  {x: 68, h: 250, lean: 20, w: 13, phase: 1.5},
  {x: 98, h: 310, lean: 44, w: 16, phase: 2.2},
  {x: 130, h: 215, lean: 28, w: 12, phase: 0.5},
  {x: 162, h: 265, lean: 38, w: 14, phase: 1.9},
  {x: 198, h: 185, lean: 24, w: 11, phase: 2.7},
];

const FOREGROUND_GRASS_RIGHT = [
  {x: 1070, h: 285, lean: -28, w: 16, phase: 0.3},
  {x: 1040, h: 350, lean: -42, w: 18, phase: 1.1},
  {x: 1006, h: 260, lean: -22, w: 13, phase: 1.8},
  {x: 974, h: 318, lean: -46, w: 16, phase: 2.4},
  {x: 938, h: 220, lean: -30, w: 12, phase: 0.9},
  {x: 902, h: 268, lean: -38, w: 14, phase: 2.1},
  {x: 868, h: 192, lean: -26, w: 11, phase: 2.9},
];

// Wider natural river silhouette for richer water & reflections
const RIVER_SHAPE_PATH =
  "M442 795 C478 878, 575 955, 558 1078 C540 1205, 315 1285, 255 1455 C195 1620, 178 1765, 168 1920 L1080 1920 L1080 1600 C980 1490, 912 1388, 868 1260 C820 1125, 728 1055, 695 948 C668 860, 622 822, 588 795 Z";

const RIVER_EDGE_LEFT =
  "M442 795 C478 878, 575 955, 558 1078 C540 1205, 315 1285, 255 1455 C195 1620, 178 1765, 168 1920";

const RIVER_EDGE_RIGHT =
  "M588 795 C622 822, 668 860, 695 948 C728 1055, 820 1125, 868 1260 C912 1388, 980 1490, 1080 1600";

const SculptedBoulder: React.FC<{
  x: number;
  y: number;
  scale: number;
  flip: boolean;
  dark: string;
  mid: string;
  light: string;
}> = ({x, y, scale, flip, dark, mid, light}) => (
  <g transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}>
    <ellipse cx="4" cy="20" rx="46" ry="12" fill="#041218" opacity="0.52" />
    <path d="M-42 16 L-34 -8 L-10 -22 L20 -18 L40 -2 L38 16 Z" fill={dark} />
    <path d="M-34 -8 L-10 -22 L20 -18 L24 0 L-16 4 Z" fill={mid} />
    <path d="M-10 -22 L20 -18 L28 -8 L2 -10 Z" fill={light} opacity="0.62" />
    <path d="M-34 -8 L-28 8 L-16 4 Z" fill="#1b4332" opacity="0.55" />
  </g>
);

const OrganicBush: React.FC<{x: number; y: number; scale: number}> = ({x, y, scale}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="18" rx="68" ry="16" fill="#041410" opacity="0.48" />
    <path
      d="M-64 16 C-68 -14, -42 -36, -18 -26 C-12 -52, 24 -54, 34 -28 C58 -34, 74 -8, 62 16 Z"
      fill="#0d2b24"
    />
    <path
      d="M-50 8 C-50 -14, -28 -30, -8 -20 C-2 -42, 22 -42, 30 -22 C48 -24, 56 -6, 48 10 Z"
      fill="#1b4d3e"
    />
    <path
      d="M-16 -26 C-8 -40, 18 -40, 26 -24 C10 -24, -4 -22, -16 -26 Z"
      fill="#e8b86d"
      opacity="0.34"
    />
  </g>
);

/**
 * Rich golden-morning 2D SVG RiverBackground with 6 parallax layers:
 * 1. Sky, rising sun, soft volumetric god rays, drifting clouds & flying birds
 * 2. Far blue misty mountains
 * 3. Mid forested ridges, lush rim-lit trees & drifting morning mist
 * 4. Reflective river water with mountain/tree reflections, golden sun shimmer & crisp ripples
 * 5. Layered sunlit banks, sculpted boulders, bushes & rocking wooden boat (below timer/options)
 * 6. Foreground swaying tall grass & reeds
 *
 * Driven 100% by Remotion's useCurrentFrame() — zero CSS animations or external assets.
 */
export const RiverBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  if (width > height) {
    return <RiverBackgroundHorizontal />;
  }
  const t = frame / fps;

  // Slow cinematic camera zoom + gentle horizontal breathing pan
  const camZoom = interpolate(Math.sin(t * 0.14), [-1, 1], [1.0, 1.055]);
  const camPan = Math.sin(t * 0.18) * 18;

  // Parallax offsets by depth layer
  const pSky = camPan * 0.12;
  const pFarMtn = camPan * 0.25;
  const pMidForest = camPan * 0.45;
  const pBanks = camPan * 0.7;
  const pForeground = camPan * 1.15;

  // Sun shimmer & god-ray pulse
  const sunGlowScale = 1 + Math.sin(t * 0.9) * 0.04;
  const rayPulse = 0.85 + Math.sin(t * 1.4) * 0.15;

  // Flowing water & shimmer timing
  const waveShift = (t * 165) % 160;
  const shimmerPulse = 0.85 + Math.sin(t * 3.8) * 0.2;

  // Drifting mist wisps
  const mistDriftA = Math.sin(t * 0.35) * 45;
  const mistDriftB = Math.cos(t * 0.28) * 60;

  // Flying birds (far + near flocks)
  const bird1X = ((t * 54 + 90) % 1380) - 150;
  const bird1Flap = Math.sin(t * 7.2) * 7;
  const bird2X = ((t * 38 + 640) % 1420) - 170;
  const bird2Flap = Math.sin(t * 6.0 + 1.4) * 5;

  // Wooden boat gently rocking & sailing in the open foreground band BELOW timer & options (y = 1534..1920)
  const boatCycle = (t * 0.095) % 1;
  const boatProgress = interpolate(boatCycle, [0, 1], [0, 1]);
  const boatX = interpolate(boatProgress, [0, 1], [315, 920]);
  const boatY = 1712 + Math.sin(boatProgress * Math.PI * 2 + 0.4) * 24;
  const boatScale = interpolate(boatProgress, [0, 1], [0.96, 1.16]);
  const boatRockDeg = Math.sin(t * 2.8) * 4.2;
  const boatBobY = Math.sin(t * 3.6) * 5.5;
  const boatOpacity = interpolate(boatCycle, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);

  return (
    <AbsoluteFill style={{overflow: "hidden", pointerEvents: "none"}}>
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        preserveAspectRatio="xMidYMid slice"
        style={{display: "block", width: "100%", height: "100%"}}
      >
        <defs>
          <filter id="gmSoftBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="22" />
          </filter>

          <filter id="gmMistBlur" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="16" />
          </filter>

          {/* Golden morning sky gradient */}
          <linearGradient id="gmSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c254f" />
            <stop offset="28%" stopColor="#4c3e75" />
            <stop offset="56%" stopColor="#a65268" />
            <stop offset="78%" stopColor="#e88a5d" />
            <stop offset="93%" stopColor="#f8c36e" />
            <stop offset="100%" stopColor="#fff0b5" />
          </linearGradient>

          <radialGradient id="gmSunHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.98" />
            <stop offset="22%" stopColor="#fde68a" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#fb923c" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="gmRay" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>

          {/* Atmospheric mountain layers */}
          <linearGradient id="gmMtnFar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#586996" />
            <stop offset="55%" stopColor="#3c4c7a" />
            <stop offset="100%" stopColor="#6f7196" />
          </linearGradient>

          <linearGradient id="gmMtnMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#304869" />
            <stop offset="65%" stopColor="#21384f" />
            <stop offset="100%" stopColor="#294857" />
          </linearGradient>

          <linearGradient id="gmForestRidge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c4a47" />
            <stop offset="65%" stopColor="#113331" />
            <stop offset="100%" stopColor="#091f1e" />
          </linearGradient>

          {/* Golden-teal reflective morning water */}
          <linearGradient id="gmWater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3b66f" />
            <stop offset="18%" stopColor="#d98e6a" />
            <stop offset="40%" stopColor="#2e7e8f" />
            <stop offset="70%" stopColor="#134e6f" />
            <stop offset="100%" stopColor="#082438" />
          </linearGradient>

          <radialGradient id="gmSunReflect" cx="50%" cy="18%" r="65%">
            <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.82" />
            <stop offset="32%" stopColor="#fcd34d" stopOpacity="0.44" />
            <stop offset="68%" stopColor="#f59e0b" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0" />
          </radialGradient>

          {/* Riverbanks */}
          <linearGradient id="gmBankLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#316944" />
            <stop offset="48%" stopColor="#193d2d" />
            <stop offset="100%" stopColor="#081c16" />
          </linearGradient>

          <linearGradient id="gmBankRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#377146" />
            <stop offset="50%" stopColor="#1b402f" />
            <stop offset="100%" stopColor="#081c16" />
          </linearGradient>

          <linearGradient id="gmSand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#eab676" />
            <stop offset="55%" stopColor="#a67549" />
            <stop offset="100%" stopColor="#4f3622" />
          </linearGradient>

          {/* Mist band */}
          <linearGradient id="gmMist" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffe8c2" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffe4b5" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>

          {/* Boat gradients */}
          <linearGradient id="gmBoatHull" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c26425" />
            <stop offset="50%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#3b1608" />
          </linearGradient>

          <linearGradient id="gmBoatSail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdf5" />
            <stop offset="65%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>

          <linearGradient id="gmGrass" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#061712" />
            <stop offset="62%" stopColor="#144535" />
            <stop offset="100%" stopColor="#3c7a52" />
          </linearGradient>

          <clipPath id="gmRiverClip">
            <path d={RIVER_SHAPE_PATH} />
          </clipPath>
        </defs>

        {/* Camera Zoom Root */}
        <g transform={`translate(540, 960) scale(${camZoom}) translate(-540, -960)`}>
          {/* === LAYER 1: Golden Morning Sky, Sun, God Rays, Clouds & Birds === */}
          <g transform={`translate(${pSky}, 0)`}>
            <rect x="-60" y="-40" width="1200" height="900" fill="url(#gmSky)" />

            {/* Soft blurred volumetric god rays */}
            <g
              transform={`translate(540, 565)`}
              opacity={rayPulse}
              filter="url(#gmSoftBlur)"
            >
              {GOD_RAYS.map((ray, idx) => (
                <g
                  key={`ray-${idx}`}
                  transform={`rotate(${ray.angle + Math.sin(t * 0.4 + idx) * 2.2})`}
                >
                  <polygon
                    points={`0,0 ${-ray.width / 2},-760 ${ray.width / 2},-760`}
                    fill="url(#gmRay)"
                    opacity={ray.opacity}
                  />
                </g>
              ))}
            </g>

            {/* Glowing rising sun */}
            <g transform={`translate(540, 565) scale(${sunGlowScale})`}>
              <circle cx="0" cy="0" r="320" fill="url(#gmSunHalo)" />
              <circle cx="0" cy="0" r="88" fill="#fef3c7" opacity="0.96" />
              <circle cx="0" cy="0" r="68" fill="#ffffff" opacity="0.88" />
            </g>

            {/* Layered sunlit morning clouds */}
            {CLOUD_LAYERS.map((cloud, idx) => {
              const span = 1520;
              const cx = ((cloud.baseX + t * cloud.speed) % span) - 220;
              const bob = Math.sin(t * 0.55 + idx * 1.4) * 5;
              return (
                <g
                  key={`cloud-${idx}`}
                  transform={`translate(${cx}, ${cloud.y + bob}) scale(${cloud.scale})`}
                  opacity={cloud.opacity}
                >
                  <ellipse cx="0" cy="24" rx="124" ry="26" fill={cloud.rim} opacity="0.72" />
                  <ellipse cx="0" cy="14" rx="116" ry="24" fill={cloud.mid} />
                  <circle cx="-54" cy="-2" r="34" fill={cloud.top} opacity="0.85" />
                  <circle cx="-6" cy="-18" r="46" fill={cloud.mid} />
                  <circle cx="48" cy="-4" r="36" fill={cloud.top} opacity="0.8" />
                  <ellipse cx="-2" cy="-28" rx="34" ry="18" fill={cloud.rim} opacity="0.32" />
                </g>
              );
            })}

            {/* Far flying birds flock */}
            <g
              transform={`translate(${bird2X}, 355)`}
              opacity="0.52"
              fill="none"
              stroke="#2a1e3b"
              strokeWidth="2.8"
              strokeLinecap="round"
            >
              <path d={`M0 0 Q8 ${-9 + bird2Flap} 16 0 Q24 ${-9 + bird2Flap} 32 0`} />
              <path d={`M42 18 Q48 ${11 - bird2Flap * 0.7} 54 18 Q60 ${11 - bird2Flap * 0.7} 66 18`} />
              <path d={`M-28 24 Q-22 ${17 + bird2Flap * 0.6} -16 24 Q-10 ${17 + bird2Flap * 0.6} -4 24`} />
            </g>

            {/* Closer flying birds */}
            <g
              transform={`translate(${bird1X}, 470)`}
              opacity="0.74"
              fill="none"
              stroke="#1f172b"
              strokeWidth="3.8"
              strokeLinecap="round"
            >
              <path d={`M0 0 Q12 ${-14 + bird1Flap} 24 0 Q36 ${-14 + bird1Flap} 48 0`} />
              <path d={`M66 28 Q75 ${18 - bird1Flap * 0.8} 84 28 Q93 ${18 - bird1Flap * 0.8} 102 28`} />
            </g>
          </g>

          {/* === LAYER 2: Far Blue Misty Mountains === */}
          <g transform={`translate(${pFarMtn}, 0)`}>
            <path
              d="M-80 735 L40 590 L145 645 L285 520 L405 612 L540 555 L680 618 L815 510 L955 628 L1065 572 L1180 695 L1180 860 L-80 860 Z"
              fill="url(#gmMtnFar)"
            />
            <path
              d="M285 520 L405 612 L348 598 L285 544 Z M815 510 L768 572 L815 538 Z M540 555 L615 596 L540 578 Z"
              fill="#fde68a"
              opacity="0.34"
            />
            <rect
              x={-80 + mistDriftA * 0.4}
              y="620"
              width="1260"
              height="145"
              fill="url(#gmMist)"
              filter="url(#gmMistBlur)"
              opacity="0.72"
            />
            <path
              d="M-80 770 L90 665 L230 725 L380 648 L520 742 L675 658 L830 732 L985 648 L1160 745 L1160 885 L-80 885 Z"
              fill="url(#gmMtnMid)"
            />
          </g>

          {/* === LAYER 3: Mid Forested Ridges & Horizon Mist === */}
          <g transform={`translate(${pMidForest}, 0)`}>
            <path
              d="M-80 815 Q60 730 190 772 T470 792 Q540 770 610 794 T910 760 Q1030 735 1160 805 L1160 935 L-80 935 Z"
              fill="url(#gmForestRidge)"
            />
            <path
              d="M-40 805 L-10 768 L22 802 L58 758 L95 798 L138 762 L175 802 L222 764 L268 802 L318 770 L368 804 L418 780 L460 808 L625 805 L668 772 L712 802 L758 760 L804 798 L854 756 L902 798 L952 758 L1004 796 L1056 762 L1115 808 L1115 855 L-40 855 Z"
              fill="#113633"
              opacity="0.9"
            />
            <rect
              x={-120 + mistDriftB}
              y="725"
              width="1320"
              height="120"
              fill="url(#gmMist)"
              filter="url(#gmMistBlur)"
              opacity="0.85"
            />
          </g>

          {/* === Base Valley Floor === */}
          <rect x="-80" y="795" width="1240" height="1140" fill="#0e2620" />

          {/* === LAYER 4: Deep Reflective River Water + Soft Reflections + Ripples === */}
          <g transform={`translate(${pBanks}, 0)`}>
            <path d={RIVER_SHAPE_PATH} fill="url(#gmWater)" />

            <g clipPath="url(#gmRiverClip)">
              {/* Flipped distant mountain reflection */}
              <g
                transform={`translate(${Math.sin(t * 0.9) * 8}, 1620) scale(1, -0.78)`}
                opacity="0.28"
                filter="url(#gmMistBlur)"
              >
                <path
                  d="M-80 770 L90 665 L230 725 L380 648 L520 742 L675 658 L830 732 L985 648 L1160 745 L1160 885 L-80 885 Z"
                  fill="#1e3a5f"
                />
              </g>

              {/* Soft flipped tree reflections along left & right river edges */}
              {TREE_SPECS.slice(0, 6).map((tree, idx) => {
                const swayX = Math.sin(t * tree.speed + tree.phase) * 7;
                const refX = idx < 3 ? tree.x + 250 : tree.x - 210;
                return (
                  <g
                    key={`tref-${idx}`}
                    transform={`translate(${refX + swayX}, ${925 + (idx % 3) * 145}) scale(0.85, -1.15)`}
                    opacity="0.24"
                    filter="url(#gmMistBlur)"
                  >
                    <ellipse cx="0" cy="-40" rx="58" ry="42" fill="#0d2b24" />
                    <ellipse cx="14" cy="-78" rx="44" ry="30" fill="#1b4332" />
                  </g>
                );
              })}

              {/* Soft radial golden sun reflection (no hard diagonal edges!) */}
              <ellipse
                cx="535"
                cy="1120"
                rx="380"
                ry="680"
                fill="url(#gmSunReflect)"
                opacity={0.82 * shimmerPulse}
              />

              {/* Shimmering horizontal golden reflection glints */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                const ry = 820 + idx * 128 + ((waveShift * 0.55) % 128);
                const rw = 54 + idx * 24 + Math.sin(t * 3.4 + idx * 1.1) * 18;
                const rx = 545 + Math.sin(t * 1.7 + idx * 0.8) * 28;
                return (
                  <ellipse
                    key={`glint-${idx}`}
                    cx={rx}
                    cy={ry}
                    rx={rw}
                    ry={5.5 + idx * 1.2}
                    fill="#fef3c7"
                    opacity={Math.max(0.14, (0.5 - idx * 0.04) * shimmerPulse)}
                  />
                );
              })}

              {/* Crisp flowing water ripples */}
              {WATER_RIPPLES.map((r, idx) => {
                const progress = ((t * r.speed + idx * 88) % 1120) / 1120;
                const y = 820 + progress * 1090;
                const centerX = 545 + Math.sin(progress * Math.PI * 1.9 + 0.35) * 120;
                const lateral = Math.sin(t * 2.5 + idx * 1.5) * 36;
                const halfW = (r.width * (0.45 + progress * 0.9)) / 2;
                const fade = Math.sin(progress * Math.PI);
                return (
                  <path
                    key={`ripple-${idx}`}
                    d={`M${centerX + lateral - halfW} ${y} Q${centerX + lateral} ${y - 10} ${centerX + lateral + halfW} ${y}`}
                    fill="none"
                    stroke={r.gold ? "#fde68a" : "#e0f2fe"}
                    strokeWidth={3.5 + progress * 4.5}
                    strokeLinecap="round"
                    opacity={r.opacity * fade}
                  />
                );
              })}
            </g>

            {/* === LAYER 5: Rolling Sunlit Riverbanks, Sandy Edges, Boulders, Bushes & Boat === */}
            {/* Left bank earth + rolling meadow contour */}
            <path
              d="M-80 795 L442 795 C478 878, 575 955, 558 1078 C540 1205, 315 1285, 255 1455 C195 1620, 178 1765, 168 1920 L-80 1920 Z"
              fill="url(#gmBankLeft)"
            />
            <path
              d="M-80 1080 Q140 1030 330 1160 T210 1560 L-80 1620 Z"
              fill="#275c3e"
              opacity="0.32"
            />
            <path
              d="M426 795 L452 795 C488 880, 586 958, 568 1082 C550 1210, 326 1290, 266 1458 C206 1622, 190 1768, 180 1920 L154 1920 C164 1765, 180 1618, 240 1452 C300 1282, 526 1200, 544 1076 C560 955, 464 878, 426 795 Z"
              fill="url(#gmSand)"
              opacity="0.8"
            />

            {/* Right bank earth + rolling meadow contour */}
            <path
              d="M1160 795 L588 795 C622 822, 668 860, 695 948 C728 1055, 820 1125, 868 1260 C912 1388, 980 1490, 1080 1600 L1160 1600 Z"
              fill="url(#gmBankRight)"
            />
            <path
              d="M1160 1060 Q940 1020 790 1135 T980 1470 L1160 1510 Z"
              fill="#2b6442"
              opacity="0.3"
            />
            <path
              d="M576 795 L598 795 C632 825, 678 862, 706 950 C738 1058, 830 1128, 878 1262 C924 1390, 992 1492, 1094 1602 L1068 1618 C968 1506, 900 1402, 856 1272 C808 1138, 716 1068, 684 958 C656 870, 610 830, 576 795 Z"
              fill="url(#gmSand)"
              opacity="0.76"
            />

            {/* Soft continuous shoreline water sheen (replaces harsh highway-like dashes) */}
            <path
              d={RIVER_EDGE_LEFT}
              fill="none"
              stroke="#fef3c7"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity={0.34 + Math.sin(t * 2.5) * 0.08}
            />
            <path
              d={RIVER_EDGE_RIGHT}
              fill="none"
              stroke="#fef3c7"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity={0.3 + Math.cos(t * 2.3) * 0.08}
            />

            {/* Sculpted Shoreline Boulders */}
            {ROCK_SPECS.map((rock, idx) => (
              <SculptedBoulder key={`rock-${idx}`} {...rock} />
            ))}

            {/* Organic sunlit bank bushes */}
            {BUSH_SPECS.map((bush, idx) => (
              <OrganicBush key={`bush-${idx}`} {...bush} />
            ))}

            {/* Swaying lush multi-tone riverbank trees */}
            {TREE_SPECS.map((tree, idx) => {
              const swayDeg = Math.sin(t * tree.speed + tree.phase) * 3.8;
              return (
                <g
                  key={`tree-${idx}`}
                  transform={`translate(${tree.x}, ${tree.y}) scale(${tree.scale})`}
                >
                  <ellipse cx="6" cy="14" rx="50" ry="13" fill="#041410" opacity="0.52" />
                  <path d="M-11 14 L-7 -98 L7 -98 L12 14 Z" fill="#3b2314" />
                  <g transform={`rotate(${swayDeg} 0 -66)`}>
                    {/* Silhouette crown base */}
                    <path
                      d="M-64 -76 C-76 -112, -46 -136, -24 -128 C-20 -170, 26 -178, 36 -136 C68 -134, 78 -98, 56 -72 C34 -56, -38 -56, -64 -76 Z"
                      fill={tree.dark}
                    />
                    {/* Mid sunlit canopy */}
                    <path
                      d="M-46 -86 C-52 -114, -30 -130, -14 -122 C-10 -158, 22 -162, 30 -128 C52 -126, 56 -102, 42 -82 C22 -70, -24 -70, -46 -86 Z"
                      fill={tree.mid}
                    />
                    {/* Top lush highlight + golden morning rim */}
                    <path
                      d="M-24 -124 C-16 -152, 16 -154, 24 -128 C12 -118, -10 -116, -24 -124 Z"
                      fill={tree.hi}
                    />
                    <path
                      d="M-2 -152 C14 -152, 26 -140, 28 -126 C18 -134, 6 -142, -2 -152 Z"
                      fill={tree.rim}
                      opacity="0.58"
                    />
                  </g>
                </g>
              );
            })}

            {/* Moving Wooden Boat with Sail & Water-level Wake (strictly below timer & options) */}
            <g
              transform={`translate(${boatX}, ${boatY + boatBobY}) scale(${boatScale}) rotate(${boatRockDeg})`}
              opacity={boatOpacity}
            >
              {/* Soft water reflection & gentle trailing ripples behind hull */}
              <ellipse cx="0" cy="24" rx="74" ry="14" fill="#061d2e" opacity="0.5" />
              <path
                d={`M-72 22 Q-118 ${20 + Math.sin(t * 4) * 3} -158 26`}
                fill="none"
                stroke="#fef3c7"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.46"
              />
              <path
                d={`M-62 30 Q-102 ${30 + Math.cos(t * 4) * 3} -132 35`}
                fill="none"
                stroke="#bae6fd"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.38"
              />
              {/* Curved wooden hull */}
              <path
                d="M-76 -6 Q0 2 76 -6 L54 22 Q0 28 -54 22 Z"
                fill="url(#gmBoatHull)"
                stroke="#fde68a"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M-60 9 Q0 14 60 9" stroke="#d97706" strokeWidth="2.5" opacity="0.82" />
              {/* Small warm bow lantern */}
              <circle cx="58" cy="-14" r="10" fill="#fbbf24" opacity="0.38" />
              <circle cx="58" cy="-14" r="3.5" fill="#fef08a" />
              {/* Mast & billowing sunlit sail */}
              <line x1="-6" y1="-4" x2="-6" y2="-98" stroke="#3b1608" strokeWidth="6" strokeLinecap="round" />
              <path
                d={`M-4 -94 Q${52 + Math.sin(t * 2.9) * 8} -52 -2 -14 Z`}
                fill="url(#gmBoatSail)"
                stroke="#d97706"
                strokeWidth="2"
              />
              <path
                d={`M-8 -88 Q${-36 - Math.sin(t * 2.9) * 5} -52 -8 -20 Z`}
                fill="#fef3c7"
                opacity="0.86"
              />
              {/* Pennant flag */}
              <path
                d={`M-6 -98 L${-28 - Math.sin(t * 5.8) * 6} -91 L-6 -84 Z`}
                fill="#f97316"
              />
            </g>
          </g>

          {/* === LAYER 6: Foreground Swaying Tall Grass, Reeds & Framing Foliage === */}
          <g transform={`translate(${pForeground}, 0)`}>
            {FOREGROUND_GRASS_LEFT.map((g, idx) => {
              const sway = Math.sin(t * 1.45 + g.phase) * 18;
              return (
                <path
                  key={`gl-${idx}`}
                  d={`M${g.x - g.w / 2} 1930 Q${g.x + g.lean * 0.45 + sway * 0.4} ${1920 - g.h * 0.55} ${g.x + g.lean + sway} ${1920 - g.h} Q${g.x + g.lean * 0.5 + sway * 0.4 + g.w * 0.45} ${1920 - g.h * 0.5} ${g.x + g.w / 2} 1930 Z`}
                  fill="url(#gmGrass)"
                />
              );
            })}
            {FOREGROUND_GRASS_RIGHT.map((g, idx) => {
              const sway = Math.sin(t * 1.35 + g.phase) * 18;
              return (
                <path
                  key={`gr-${idx}`}
                  d={`M${g.x - g.w / 2} 1930 Q${g.x + g.lean * 0.45 + sway * 0.4} ${1920 - g.h * 0.55} ${g.x + g.lean + sway} ${1920 - g.h} Q${g.x + g.lean * 0.5 + sway * 0.4 + g.w * 0.45} ${1920 - g.h * 0.5} ${g.x + g.w / 2} 1930 Z`}
                  fill="url(#gmGrass)"
                />
              );
            })}
          </g>
        </g>
      </svg>

      {/* Light dark veil so quiz text stays clearly readable across all 8 templates */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6, 10, 26, 0.34) 0%, rgba(6, 10, 26, 0.28) 46%, rgba(6, 10, 26, 0.4) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
