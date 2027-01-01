import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";

const CLOUD_LAYERS = [
  {baseX: 160, y: 110, scale: 1.2, speed: 15, opacity: 0.72, top: "#9e6b85", mid: "#e8a598", rim: "#ffe5a8"},
  {baseX: 780, y: 82, scale: 0.92, speed: 11, opacity: 0.62, top: "#8f6582", mid: "#df9b8e", rim: "#ffdca2"},
  {baseX: 1380, y: 168, scale: 1.32, speed: 19, opacity: 0.76, top: "#a67085", mid: "#f0ad95", rim: "#ffecb8"},
  {baseX: 1840, y: 225, scale: 0.86, speed: 12, opacity: 0.56, top: "#99697f", mid: "#e8a98f", rim: "#ffe6b0"},
];

const GOD_RAYS = [
  {angle: -46, width: 170, opacity: 0.14},
  {angle: -24, width: 230, opacity: 0.19},
  {angle: -3, width: 280, opacity: 0.22},
  {angle: 18, width: 220, opacity: 0.17},
  {angle: 42, width: 165, opacity: 0.13},
];

const TREE_SPECS = [
  {x: 110, y: 655, scale: 1.1, phase: 0.0, speed: 1.15, dark: "#0f2e2b", mid: "#1d5247", hi: "#2f7860", rim: "#eab663"},
  {x: 290, y: 668, scale: 0.88, phase: 1.3, speed: 1.35, dark: "#123632", mid: "#225c4e", hi: "#348466", rim: "#f2c97d"},
  {x: 470, y: 620, scale: 0.72, phase: 2.1, speed: 1.45, dark: "#143d39", mid: "#276654", hi: "#3d8d6f", rim: "#f7d48c"},
  {x: 1810, y: 645, scale: 1.12, phase: 0.5, speed: 1.2, dark: "#0f2e2b", mid: "#1d5247", hi: "#2f7860", rim: "#eab663"},
  {x: 1620, y: 662, scale: 0.86, phase: 2.4, speed: 1.38, dark: "#123632", mid: "#225c4e", hi: "#348466", rim: "#f2c97d"},
  {x: 1440, y: 618, scale: 0.7, phase: 1.6, speed: 1.5, dark: "#143d39", mid: "#276654", hi: "#3d8d6f", rim: "#f7d48c"},
];

const RIVER_SHAPE_WIDE =
  "M820 560 C875 612, 995 660, 960 725 C925 795, 580 845, 440 945 C315 1030, 275 1080, 275 1080 L1920 1080 L1920 960 C1720 885, 1480 815, 1340 735 C1210 660, 1110 612, 1080 560 Z";

const WATER_RIPPLES = [
  {width: 240, speed: 120, opacity: 0.65, gold: true},
  {width: 310, speed: 145, opacity: 0.5, gold: false},
  {width: 195, speed: 112, opacity: 0.72, gold: true},
  {width: 360, speed: 160, opacity: 0.44, gold: false},
  {width: 265, speed: 132, opacity: 0.64, gold: true},
  {width: 390, speed: 175, opacity: 0.4, gold: false},
];

/**
 * Native 16:9 (1920x1080) golden-morning parallax SVG RiverBackground.
 * Pure Remotion frame-driven motion — zero CSS animations or external assets.
 */
export const RiverBackgroundHorizontal: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const camZoom = interpolate(Math.sin(t * 0.14), [-1, 1], [1.0, 1.045]);
  const camPan = Math.sin(t * 0.18) * 20;

  const sunGlowScale = 1 + Math.sin(t * 0.9) * 0.04;
  const rayPulse = 0.85 + Math.sin(t * 1.4) * 0.15;
  const waveShift = (t * 165) % 160;
  const shimmerPulse = 0.85 + Math.sin(t * 3.8) * 0.2;

  const bird1X = ((t * 68 + 140) % 2220) - 160;
  const bird1Flap = Math.sin(t * 7.2) * 7;

  // Boat gliding across the wide lower river band
  const boatCycle = (t * 0.085) % 1;
  const boatX = interpolate(boatCycle, [0, 1], [540, 1520]);
  const boatY = 935 + Math.sin(boatCycle * Math.PI * 2 + 0.4) * 18;
  const boatRockDeg = Math.sin(t * 2.8) * 3.8;
  const boatBobY = Math.sin(t * 3.6) * 4.5;
  const boatOpacity = interpolate(boatCycle, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);

  return (
    <AbsoluteFill style={{overflow: "hidden", pointerEvents: "none"}}>
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        style={{display: "block", width: "100%", height: "100%"}}
      >
        <defs>
          <filter id="gmhSoftBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
          <filter id="gmhMistBlur" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <linearGradient id="gmhSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c254f" />
            <stop offset="30%" stopColor="#4c3e75" />
            <stop offset="58%" stopColor="#a65268" />
            <stop offset="80%" stopColor="#e88a5d" />
            <stop offset="94%" stopColor="#f8c36e" />
            <stop offset="100%" stopColor="#fff0b5" />
          </linearGradient>
          <radialGradient id="gmhSunHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.98" />
            <stop offset="22%" stopColor="#fde68a" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#fb923c" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gmhRay" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gmhMtnFar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#586996" />
            <stop offset="55%" stopColor="#3c4c7a" />
            <stop offset="100%" stopColor="#6f7196" />
          </linearGradient>
          <linearGradient id="gmhMtnMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#304869" />
            <stop offset="65%" stopColor="#21384f" />
            <stop offset="100%" stopColor="#294857" />
          </linearGradient>
          <linearGradient id="gmhWater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3b66f" />
            <stop offset="20%" stopColor="#d98e6a" />
            <stop offset="46%" stopColor="#2e7e8f" />
            <stop offset="76%" stopColor="#134e6f" />
            <stop offset="100%" stopColor="#082438" />
          </linearGradient>
          <radialGradient id="gmhSunReflect" cx="50%" cy="22%" r="68%">
            <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.82" />
            <stop offset="35%" stopColor="#fcd34d" stopOpacity="0.44" />
            <stop offset="72%" stopColor="#f59e0b" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gmhBankLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#316944" />
            <stop offset="52%" stopColor="#193d2d" />
            <stop offset="100%" stopColor="#081c16" />
          </linearGradient>
          <linearGradient id="gmhBankRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#377146" />
            <stop offset="54%" stopColor="#1b402f" />
            <stop offset="100%" stopColor="#081c16" />
          </linearGradient>
          <linearGradient id="gmhSand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#eab676" />
            <stop offset="55%" stopColor="#a67549" />
            <stop offset="100%" stopColor="#4f3622" />
          </linearGradient>
          <linearGradient id="gmhMist" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffe8c2" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffe4b5" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gmhBoatHull" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c26425" />
            <stop offset="50%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#3b1608" />
          </linearGradient>
          <linearGradient id="gmhBoatSail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdf5" />
            <stop offset="65%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <clipPath id="gmhRiverClip">
            <path d={RIVER_SHAPE_WIDE} />
          </clipPath>
        </defs>

        <g transform={`translate(960, 540) scale(${camZoom}) translate(-960, -540)`}>
          {/* Sky + god rays + sun + clouds + birds */}
          <g transform={`translate(${camPan * 0.14}, 0)`}>
            <rect x="-80" y="-40" width="2080" height="620" fill="url(#gmhSky)" />
            <g transform="translate(960, 410)" opacity={rayPulse} filter="url(#gmhSoftBlur)">
              {GOD_RAYS.map((ray, idx) => (
                <g key={`ray-${idx}`} transform={`rotate(${ray.angle + Math.sin(t * 0.4 + idx) * 2.2})`}>
                  <polygon
                    points={`0,0 ${-ray.width / 2},-640 ${ray.width / 2},-640`}
                    fill="url(#gmhRay)"
                    opacity={ray.opacity}
                  />
                </g>
              ))}
            </g>
            <g transform={`translate(960, 410) scale(${sunGlowScale})`}>
              <circle cx="0" cy="0" r="290" fill="url(#gmhSunHalo)" />
              <circle cx="0" cy="0" r="82" fill="#fef3c7" opacity="0.96" />
              <circle cx="0" cy="0" r="62" fill="#ffffff" opacity="0.88" />
            </g>
            {CLOUD_LAYERS.map((cloud, idx) => {
              const cx = ((cloud.baseX + t * cloud.speed) % 2360) - 240;
              const bob = Math.sin(t * 0.55 + idx * 1.4) * 5;
              return (
                <g
                  key={`c-${idx}`}
                  transform={`translate(${cx}, ${cloud.y + bob}) scale(${cloud.scale})`}
                  opacity={cloud.opacity}
                >
                  <ellipse cx="0" cy="24" rx="128" ry="25" fill={cloud.rim} opacity="0.72" />
                  <ellipse cx="0" cy="14" rx="118" ry="24" fill={cloud.mid} />
                  <circle cx="-54" cy="-2" r="34" fill={cloud.top} opacity="0.85" />
                  <circle cx="-6" cy="-18" r="46" fill={cloud.mid} />
                  <circle cx="48" cy="-4" r="36" fill={cloud.top} opacity="0.8" />
                </g>
              );
            })}
            <g
              transform={`translate(${bird1X}, 295)`}
              opacity="0.72"
              fill="none"
              stroke="#1f172b"
              strokeWidth="3.5"
              strokeLinecap="round"
            >
              <path d={`M0 0 Q12 ${-14 + bird1Flap} 24 0 Q36 ${-14 + bird1Flap} 48 0`} />
              <path d={`M68 24 Q77 ${14 - bird1Flap * 0.8} 86 24 Q95 ${14 - bird1Flap * 0.8} 104 24`} />
            </g>
          </g>

          {/* Far misty mountains */}
          <g transform={`translate(${camPan * 0.3}, 0)`}>
            <path
              d="M-80 515 L110 385 L290 455 L485 350 L680 440 L960 398 L1190 458 L1430 342 L1665 446 L1840 382 L2020 495 L2020 620 L-80 620 Z"
              fill="url(#gmhMtnFar)"
            />
            <rect
              x={-100 + Math.sin(t * 0.35) * 45}
              y="445"
              width="2120"
              height="120"
              fill="url(#gmhMist)"
              filter="url(#gmhMistBlur)"
              opacity="0.74"
            />
            <path
              d="M-80 545 L180 455 L410 515 L690 445 L960 520 L1240 448 L1520 512 L1790 448 L2020 525 L2020 650 L-80 650 Z"
              fill="url(#gmhMtnMid)"
            />
          </g>

          {/* Valley floor & wide reflective river */}
          <rect x="-80" y="560" width="2080" height="560" fill="#0e2620" />
          <g transform={`translate(${camPan * 0.65}, 0)`}>
            <path d={RIVER_SHAPE_WIDE} fill="url(#gmhWater)" />
            <g clipPath="url(#gmhRiverClip)">
              <ellipse
                cx="960"
                cy="740"
                rx="640"
                ry="380"
                fill="url(#gmhSunReflect)"
                opacity={0.82 * shimmerPulse}
              />
              {WATER_RIPPLES.map((r, idx) => {
                const progress = ((t * r.speed + idx * 96) % 520) / 520;
                const y = 585 + progress * 480;
                const centerX = 960 + Math.sin(progress * Math.PI * 1.8 + 0.4) * 180;
                const lateral = Math.sin(t * 2.5 + idx * 1.5) * 42;
                const halfW = (r.width * (0.48 + progress * 0.92)) / 2;
                const fade = Math.sin(progress * Math.PI);
                return (
                  <path
                    key={`wr-${idx}`}
                    d={`M${centerX + lateral - halfW} ${y} Q${centerX + lateral} ${y - 8} ${centerX + lateral + halfW} ${y}`}
                    fill="none"
                    stroke={r.gold ? "#fde68a" : "#e0f2fe"}
                    strokeWidth={3.5 + progress * 4}
                    strokeLinecap="round"
                    opacity={r.opacity * fade}
                  />
                );
              })}
            </g>

            {/* Left & Right lush banks + soft sandy edges */}
            <path
              d="M-80 560 L820 560 C875 612, 995 660, 960 725 C925 795, 580 845, 440 945 C315 1030, 275 1080, 275 1080 L-80 1080 Z"
              fill="url(#gmhBankLeft)"
            />
            <path
              d="M800 560 L832 560 C888 614, 1010 662, 974 728 C938 798, 594 848, 454 948 C330 1032, 290 1080, 290 1080 L262 1080 C262 1080, 302 1028, 426 942 C566 842, 912 792, 946 722 C980 658, 862 610, 800 560 Z"
              fill="url(#gmhSand)"
              opacity="0.78"
            />
            <path
              d="M2000 560 L1080 560 C1110 612, 1210 660, 1340 735 C1480 815, 1720 885, 1920 960 L2000 960 Z"
              fill="url(#gmhBankRight)"
            />
            <path
              d="M1066 560 L1094 560 C1126 614, 1226 662, 1356 737 C1496 817, 1736 887, 1936 962 L1906 978 C1706 902, 1466 832, 1326 750 C1196 672, 1096 620, 1066 560 Z"
              fill="url(#gmhSand)"
              opacity="0.74"
            />

            {/* Swaying trees framing left & right */}
            {TREE_SPECS.map((tree, idx) => {
              const swayDeg = Math.sin(t * tree.speed + tree.phase) * 3.6;
              return (
                <g key={`tr-${idx}`} transform={`translate(${tree.x}, ${tree.y}) scale(${tree.scale})`}>
                  <ellipse cx="6" cy="14" rx="48" ry="12" fill="#041410" opacity="0.5" />
                  <path d="M-11 14 L-7 -98 L7 -98 L12 14 Z" fill="#3b2314" />
                  <g transform={`rotate(${swayDeg} 0 -66)`}>
                    <path
                      d="M-64 -76 C-76 -112, -46 -136, -24 -128 C-20 -170, 26 -178, 36 -136 C68 -134, 78 -98, 56 -72 C34 -56, -38 -56, -64 -76 Z"
                      fill={tree.dark}
                    />
                    <path
                      d="M-46 -86 C-52 -114, -30 -130, -14 -122 C-10 -158, 22 -162, 30 -128 C52 -126, 56 -102, 42 -82 C22 -70, -24 -70, -46 -86 Z"
                      fill={tree.mid}
                    />
                    <path
                      d="M-24 -124 C-16 -152, 16 -154, 24 -128 C12 -118, -10 -116, -24 -124 Z"
                      fill={tree.hi}
                    />
                  </g>
                </g>
              );
            })}

            {/* Moving wooden boat with sunlit sail */}
            <g
              transform={`translate(${boatX}, ${boatY + boatBobY}) rotate(${boatRockDeg})`}
              opacity={boatOpacity}
            >
              <ellipse cx="0" cy="22" rx="74" ry="12" fill="#061d2e" opacity="0.48" />
              <path
                d={`M-72 20 Q-118 ${18 + Math.sin(t * 4) * 3} -158 24`}
                fill="none"
                stroke="#fef3c7"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.45"
              />
              <path
                d="M-76 -6 Q0 2 76 -6 L54 22 Q0 28 -54 22 Z"
                fill="url(#gmhBoatHull)"
                stroke="#fde68a"
                strokeWidth="2.2"
              />
              <line x1="-6" y1="-4" x2="-6" y2="-92" stroke="#3b1608" strokeWidth="6" strokeLinecap="round" />
              <path
                d={`M-4 -88 Q${48 + Math.sin(t * 2.9) * 7} -48 -2 -14 Z`}
                fill="url(#gmhBoatSail)"
                stroke="#d97706"
                strokeWidth="2"
              />
              <path
                d={`M-6 -92 L${-26 - Math.sin(t * 5.8) * 6} -85 L-6 -78 Z`}
                fill="#f97316"
              />
            </g>
          </g>

          {/* Subtle shimmer line so waveShift is cleanly consumed */}
          <rect
            x="0"
            y="1072"
            width="1920"
            height="8"
            fill="#bae6fd"
            opacity={0.04 + Math.sin(waveShift * 0.04) * 0.02}
          />
        </g>
      </svg>

      {/* Light dark veil so quiz text stays clearly readable across all 8 templates */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6, 10, 26, 0.34) 0%, rgba(6, 10, 26, 0.28) 50%, rgba(6, 10, 26, 0.42) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
