import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";

const TREE_SPECS = [
  {x: 92, y: 825, scale: 1.08, phase: 0.0, speed: 1.25, tint: "#15803d", crown: "#22c55e"},
  {x: 196, y: 855, scale: 0.86, phase: 1.2, speed: 1.45, tint: "#166534", crown: "#16a34a"},
  {x: 42, y: 1030, scale: 1.22, phase: 2.1, speed: 1.1, tint: "#14532d", crown: "#15803d"},
  {x: 968, y: 820, scale: 1.04, phase: 0.6, speed: 1.35, tint: "#166534", crown: "#22c55e"},
  {x: 874, y: 852, scale: 0.82, phase: 2.4, speed: 1.5, tint: "#14532d", crown: "#16a34a"},
  {x: 1032, y: 1045, scale: 1.26, phase: 1.7, speed: 1.15, tint: "#14532d", crown: "#15803d"},
];

const CLOUD_SPECS = [
  {baseX: 120, y: 195, scale: 1.05, speed: 24, opacity: 0.72},
  {baseX: 620, y: 135, scale: 0.82, speed: 17, opacity: 0.58},
  {baseX: 980, y: 290, scale: 1.22, speed: 30, opacity: 0.65},
  {baseX: 390, y: 360, scale: 0.74, speed: 14, opacity: 0.48},
];

const WATER_RIPPLES = [
  {lane: 0, width: 155, yOffset: 0, speed: 185, opacity: 0.72},
  {lane: 1, width: 195, yOffset: 90, speed: 215, opacity: 0.68},
  {lane: 2, width: 135, yOffset: 170, speed: 172, opacity: 0.8},
  {lane: 3, width: 225, yOffset: 260, speed: 238, opacity: 0.64},
  {lane: 4, width: 175, yOffset: 345, speed: 196, opacity: 0.78},
  {lane: 5, width: 250, yOffset: 430, speed: 252, opacity: 0.62},
  {lane: 6, width: 185, yOffset: 525, speed: 205, opacity: 0.74},
  {lane: 7, width: 275, yOffset: 615, speed: 268, opacity: 0.62},
  {lane: 8, width: 205, yOffset: 710, speed: 222, opacity: 0.76},
  {lane: 9, width: 260, yOffset: 805, speed: 245, opacity: 0.7},
];

/**
 * Animated SVG river background driven purely by Remotion's useCurrentFrame().
 * Includes flowing water ripples, moving wooden boat, swaying trees, and drifting clouds.
 * Zero CSS animations or transitions.
 */
export const RiverBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Flowing water vertical shimmer progress (faster & crisper in v0.9.1)
  const waveShift = (t * 175) % 160;
  const shimmerPulse = 0.85 + Math.sin(t * 4.2) * 0.25;

  // Moving wooden boat sailing in the open foreground river BELOW options & timer (y = 1534..1920)
  const boatCycle = (t * 0.11) % 1;
  const boatProgress = interpolate(boatCycle, [0, 1], [0, 1]);
  const boatX = interpolate(boatProgress, [0, 1], [310, 960]);
  const boatY = 1715 + Math.sin(boatProgress * Math.PI * 2 + 0.3) * 32;
  const boatScale = interpolate(boatProgress, [0, 1], [0.95, 1.15]);
  const boatRockDeg = Math.sin(t * 3.1) * 4.2;
  const boatBobY = Math.sin(t * 4.0) * 6;
  const boatOpacity = interpolate(
    boatCycle,
    [0, 0.08, 0.9, 1],
    [0, 1, 1, 0],
  );

  // Subtle sun reflection sway
  const sunGlowScale = 1 + Math.sin(t * 1.1) * 0.04;

  // Distant birds drifting slowly
  const birdX = ((t * 42 + 120) % 1360) - 140;
  const birdFlap = Math.sin(t * 6.5) * 6;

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
          <linearGradient id="rvSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f2947" />
            <stop offset="35%" stopColor="#1d5f8a" />
            <stop offset="70%" stopColor="#3b9bb8" />
            <stop offset="100%" stopColor="#99e2d0" />
          </linearGradient>

          <radialGradient id="rvSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#fde047" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="rvWater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="35%" stopColor="#0284c7" />
            <stop offset="72%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </linearGradient>

          <linearGradient id="rvBankLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#15803d" />
            <stop offset="65%" stopColor="#166534" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>

          <linearGradient id="rvBankRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#16a34a" />
            <stop offset="60%" stopColor="#166534" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>

          <linearGradient id="rvHillFar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#335f82" />
            <stop offset="100%" stopColor="#1e3a5f" />
          </linearGradient>

          <linearGradient id="rvHillMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e6b52" />
            <stop offset="100%" stopColor="#114034" />
          </linearGradient>

          <linearGradient id="rvBoatHull" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="55%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>

          <linearGradient id="rvBoatSail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>

          <clipPath id="rvRiverClip">
            <path d="M445 785 C470 865, 625 940, 620 1055 C615 1175, 370 1245, 355 1405 C340 1565, 455 1705, 480 1920 L1080 1920 L1080 1640 C990 1550, 910 1445, 890 1320 C868 1180, 745 1110, 730 980 C715 860, 620 820, 585 785 Z" />
          </clipPath>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="1080" height="860" fill="url(#rvSky)" />

        {/* Glowing Sun */}
        <g transform={`translate(540, 540) scale(${sunGlowScale})`}>
          <circle cx="0" cy="0" r="245" fill="url(#rvSunGlow)" />
          <circle cx="0" cy="0" r="76" fill="#fef9c3" opacity="0.92" />
        </g>

        {/* Drifting Clouds */}
        {CLOUD_SPECS.map((cloud, idx) => {
          const span = 1480;
          const cx = ((cloud.baseX + t * cloud.speed) % span) - 200;
          const bob = Math.sin(t * 0.65 + idx * 1.3) * 6;
          return (
            <g
              key={`cloud-${idx}`}
              transform={`translate(${cx}, ${cloud.y + bob}) scale(${cloud.scale})`}
              opacity={cloud.opacity}
            >
              <ellipse cx="0" cy="18" rx="110" ry="30" fill="#e0f2fe" />
              <circle cx="-46" cy="-6" r="36" fill="#f0f9ff" />
              <circle cx="2" cy="-22" r="46" fill="#ffffff" />
              <circle cx="52" cy="-4" r="34" fill="#f0f9ff" />
            </g>
          );
        })}

        {/* Distant Drifting Birds */}
        <g transform={`translate(${birdX}, 415)`} opacity="0.65" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round">
          <path d={`M0 0 Q10 ${-12 + birdFlap} 20 0 Q30 ${-12 + birdFlap} 40 0`} />
          <path d={`M58 24 Q66 ${15 - birdFlap * 0.7} 74 24 Q82 ${15 - birdFlap * 0.7} 90 24`} />
        </g>

        {/* Far Rolling Hills */}
        <path
          d="M0 720 Q180 560 390 660 T800 620 Q950 580 1080 680 L1080 860 L0 860 Z"
          fill="url(#rvHillFar)"
        />
        <path
          d="M0 760 Q220 650 470 745 T1080 715 L1080 900 L0 900 Z"
          fill="url(#rvHillMid)"
        />

        {/* Soft Mist along the horizon */}
        <rect x="0" y="745" width="1080" height="75" fill="#ccfbf1" opacity="0.26" />

        {/* Base Valley Ground */}
        <rect x="0" y="785" width="1080" height="1135" fill="#14532d" />

        {/* Flowing River Body */}
        <path
          d="M445 785 C470 865, 625 940, 620 1055 C615 1175, 370 1245, 355 1405 C340 1565, 455 1705, 480 1920 L1080 1920 L1080 1640 C990 1550, 910 1445, 890 1320 C868 1180, 745 1110, 730 980 C715 860, 620 820, 585 785 Z"
          fill="url(#rvWater)"
        />

        {/* Extra wide foreground river expansion for lush bottom fill */}
        <path
          d="M250 1920 C275 1680, 320 1440, 390 1265 C445 1130, 560 1045, 515 785 L605 785 C725 895, 765 1030, 825 1185 C895 1365, 975 1600, 1080 1750 L1080 1920 Z"
          fill="url(#rvWater)"
          opacity="0.96"
        />

        {/* Clearer, brighter Flowing Water Stripes & Ripples */}
        <g clipPath="url(#rvRiverClip)">
          {/* Sun shimmering reflection bands */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const ry = 820 + idx * 145 + waveShift * 0.65;
            const rw = 78 + idx * 28 + Math.sin(t * 3.8 + idx) * 20;
            const rx = 560 + Math.sin(t * 1.9 + idx * 0.9) * 35;
            return (
              <ellipse
                key={`sunref-${idx}`}
                cx={rx}
                cy={ry}
                rx={rw}
                ry={11 + idx * 2.4}
                fill="#f0f9ff"
                opacity={0.34 * shimmerPulse}
              />
            );
          })}
        </g>

        {/* Unclipped crisp animated wave lines layered cleanly on top of expanded river */}
        <g>
          {WATER_RIPPLES.map((r, idx) => {
            const progress = ((t * r.speed + idx * 96) % 1040) / 1040;
            const y = 840 + progress * 1060;
            const centerX = 565 + Math.sin(progress * Math.PI * 1.85 + 0.35) * 115;
            const lateralDrift = Math.sin(t * 2.6 + idx * 1.7) * 32;
            const halfW = (r.width * (0.48 + progress * 0.88)) / 2;
            const fade = Math.sin(progress * Math.PI);
            return (
              <path
                key={`ripple-${idx}`}
                d={`M${centerX + lateralDrift - halfW} ${y} Q${centerX + lateralDrift} ${y - 11} ${centerX + lateralDrift + halfW} ${y}`}
                fill="none"
                stroke={idx % 2 === 0 ? "#e0f2fe" : "#ffffff"}
                strokeWidth={5 + progress * 4.5}
                strokeLinecap="round"
                opacity={r.opacity * fade}
              />
            );
          })}
        </g>

        {/* Soft Sandy/Grass Bank Highlights */}
        <path
          d="M0 785 L455 785 C485 885, 595 965, 520 1125 C430 1315, 315 1510, 265 1920 L0 1920 Z"
          fill="url(#rvBankLeft)"
        />
        <path
          d="M442 785 L468 785 C500 890, 610 965, 535 1130 C445 1320, 330 1515, 282 1920 L256 1920 C306 1505, 420 1312, 508 1122 C582 962, 472 885, 442 785 Z"
          fill="#d6b47c"
          opacity="0.72"
        />

        <path
          d="M1080 785 L595 785 C690 890, 745 1030, 815 1190 C895 1375, 975 1615, 1080 1770 Z"
          fill="url(#rvBankRight)"
        />
        <path
          d="M586 785 L608 785 C705 895, 760 1035, 830 1195 C910 1380, 988 1615, 1080 1758 L1080 1785 C972 1628, 892 1388, 812 1200 C742 1038, 686 896, 586 785 Z"
          fill="#d6b47c"
          opacity="0.7"
        />

        {/* Crisp Faster Foam Edges Along Riverbanks */}
        <path
          d="M472 795 C506 895, 618 972, 542 1138 C452 1328, 338 1522, 290 1920"
          fill="none"
          stroke="#f0f9ff"
          strokeWidth="8"
          strokeDasharray="40 26"
          strokeDashoffset={-waveShift * 2.1}
          opacity="0.78"
        />
        <path
          d="M584 795 C680 902, 738 1042, 808 1204 C888 1390, 968 1624, 1072 1778"
          fill="none"
          stroke="#f0f9ff"
          strokeWidth="8"
          strokeDasharray="36 28"
          strokeDashoffset={-waveShift * 1.9}
          opacity="0.72"
        />

        {/* Moving Wooden Boat with Sail & Wake */}
        <g
          transform={`translate(${boatX}, ${boatY + boatBobY}) scale(${boatScale}) rotate(${boatRockDeg})`}
          opacity={boatOpacity}
        >
          {/* Wake V-ripples behind boat */}
          <path
            d="M-18 -8 L-58 -92 M18 -8 L58 -92"
            stroke="#e0f2fe"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.58"
          />
          <ellipse
            cx="0"
            cy="22"
            rx={68 + Math.sin(t * 4.5) * 6}
            ry="13"
            fill="#bae6fd"
            opacity="0.32"
          />
          {/* Boat shadow on water */}
          <ellipse cx="0" cy="18" rx="60" ry="12" fill="#082f49" opacity="0.45" />
          {/* Wooden Hull */}
          <path
            d="M-66 -4 L66 -4 L48 22 L-48 22 Z"
            fill="url(#rvBoatHull)"
            stroke="#fef3c7"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M-54 8 L54 8" stroke="#d97706" strokeWidth="2.5" opacity="0.85" />
          {/* Mast */}
          <line x1="-2" y1="-4" x2="-2" y2="-92" stroke="#451a03" strokeWidth="6" strokeLinecap="round" />
          {/* Billowing Sail */}
          <path
            d={`M0 -88 Q${48 + Math.sin(t * 3.1) * 7} -48 2 -14 Z`}
            fill="url(#rvBoatSail)"
            stroke="#f59e0b"
            strokeWidth="2"
          />
          <path
            d={`M-4 -82 Q${-32 - Math.sin(t * 3.1) * 4} -48 -4 -20 Z`}
            fill="#fef3c7"
            opacity="0.88"
          />
          {/* Small saffron flag */}
          <path
            d={`M-2 -92 L${-24 - Math.sin(t * 6) * 5} -86 L-2 -80 Z`}
            fill="#f97316"
          />
        </g>

        {/* Swaying Trees on Both Banks */}
        {TREE_SPECS.map((tree, idx) => {
          const swayDeg = Math.sin(t * tree.speed + tree.phase) * 4.2;
          return (
            <g
              key={`tree-${idx}`}
              transform={`translate(${tree.x}, ${tree.y}) scale(${tree.scale})`}
            >
              {/* Ground shadow */}
              <ellipse cx="4" cy="14" rx="46" ry="12" fill="#052e16" opacity="0.45" />
              {/* Trunk */}
              <path
                d="M-11 14 L-8 -92 L8 -92 L12 14 Z"
                fill="#713f12"
              />
              {/* Swaying foliage pivoted from top of trunk */}
              <g transform={`rotate(${swayDeg} 0 -64)`}>
                <circle cx="-30" cy="-98" r="40" fill={tree.tint} />
                <circle cx="32" cy="-96" r="38" fill={tree.tint} />
                <circle cx="0" cy="-130" r="48" fill={tree.crown} />
                <circle cx="-18" cy="-118" r="24" fill="#4ade80" opacity="0.32" />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Light dark overlay so text stays clearly readable across all 8 templates */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(2, 6, 23, 0.42) 0%, rgba(2, 6, 23, 0.34) 48%, rgba(2, 6, 23, 0.48) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
