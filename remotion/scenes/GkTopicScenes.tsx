import React from "react";
import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";

const SvgShell: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg
    viewBox="0 0 600 600"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    style={{display: "block"}}
  >
    {children}
  </svg>
);

export const PolitySquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const wheelRot = (t * 16) % 360;
  const scaleTilt = Math.sin(t * 1.4) * 5;
  const pulse = 0.85 + Math.sin(t * 2.2) * 0.15;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-pol-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="55%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="sq-pol-glow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-pol-bg)" />
      <circle cx="300" cy="260" r="220" fill="url(#sq-pol-glow)" />

      {/* Ashoka-style rotating wheel */}
      <g transform={`translate(300, 195) rotate(${wheelRot})`} opacity={pulse * 0.72}>
        <circle cx="0" cy="0" r="78" fill="none" stroke="#93c5fd" strokeWidth="4" />
        <circle cx="0" cy="0" r="14" fill="#fde68a" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line key={deg} x1="0" y1="0" x2="0" y2="-76" stroke="#93c5fd" strokeWidth="2.5" transform={`rotate(${deg})`} />
        ))}
      </g>

      {/* Parliament / pillars silhouette */}
      <g fill="#f8fafc" opacity="0.92">
        <polygon points="300,255 120,322 480,322" />
        <rect x="135" y="326" width="330" height="14" rx="4" />
        {[165, 225, 285, 345, 405].map((x) => (
          <rect key={x} x={x} y="344" width="26" height="132" rx="4" fill="#e2e8f0" />
        ))}
        <rect x="115" y="476" width="370" height="22" rx="6" />
        <rect x="92" y="498" width="416" height="18" rx="6" fill="#cbd5e1" />
      </g>

      {/* Animated justice balance beam */}
      <g transform="translate(300, 130)">
        <g transform={`rotate(${scaleTilt})`}>
          <line x1="-68" y1="0" x2="68" y2="0" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          <path d="M -68 0 L -82 32 L -54 32 Z" fill="none" stroke="#fde68a" strokeWidth="2.5" />
          <path d="M 68 0 L 54 32 L 82 32 Z" fill="none" stroke="#fde68a" strokeWidth="2.5" />
        </g>
        <circle cx="0" cy="0" r="6" fill="#fbbf24" />
      </g>
    </SvgShell>
  );
};

export const MapSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const needleRot = Math.sin(t * 0.9) * 18;
  const ripple1 = (t * 0.7) % 1;
  const ripple2 = (t * 0.7 + 0.5) % 1;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-map-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#064e3b" />
          <stop offset="55%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-map-bg)" />

      {/* Latitude / longitude subtle grid */}
      {[100, 200, 300, 400, 500].map((p) => (
        <g key={p} opacity="0.16">
          <line x1={p} y1="0" x2={p} y2="600" stroke="#99f6e4" strokeWidth="1.5" />
          <line x1="0" y1={p} x2="600" y2={p} stroke="#99f6e4" strokeWidth="1.5" />
        </g>
      ))}

      {/* Stylized map contour blobs */}
      <path d="M 105 260 Q 170 180 285 215 Q 375 160 470 235 Q 515 320 430 390 Q 320 445 215 395 Q 110 365 105 260 Z" fill="#14b8a6" opacity="0.28" stroke="#5eead4" strokeWidth="2.5" />

      {/* Compass rose */}
      <g transform="translate(300, 300)">
        <circle cx="0" cy="0" r="118" fill="none" stroke="#99f6e4" strokeWidth="2.5" strokeDasharray="8 10" opacity="0.55" />
        <g transform={`rotate(${needleRot})`}>
          <polygon points="0,-96 14,0 0,18 -14,0" fill="#ef4444" />
          <polygon points="0,96 14,0 0,-18 -14,0" fill="#f8fafc" />
        </g>
        <circle cx="0" cy="0" r="8" fill="#fde047" />
      </g>

      {/* Pulsing pins */}
      {[{x: 185, y: 245, r: ripple1}, {x: 420, y: 350, r: ripple2}].map((pin, i) => (
        <g key={i} transform={`translate(${pin.x}, ${pin.y})`}>
          <circle cx="0" cy="0" r={10 + pin.r * 34} fill="none" stroke="#fde047" strokeWidth="3" opacity={1 - pin.r} />
          <circle cx="0" cy="0" r="8" fill="#fb7185" stroke="#fff" strokeWidth="2" />
        </g>
      ))}
    </SvgShell>
  );
};

export const PhysicsSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const orb = t * 1.9;
  const waveShift = (t * 80) % 600;
  const boltOpacity = 0.45 + 0.55 * Math.abs(Math.sin(t * 4.5));

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-phy-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="52%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <radialGradient id="sq-phy-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-phy-bg)" />
      <circle cx="300" cy="290" r="210" fill="url(#sq-phy-glow)" />

      {/* Moving sine wave */}
      <g transform={`translate(${-waveShift}, 0)`} opacity="0.4">
        {[0, 600].map((off) => (
          <path
            key={off}
            d={`M ${off} 440 Q ${off + 75} 395 ${off + 150} 440 T ${off + 300} 440 T ${off + 450} 440 T ${off + 600} 440`}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3.5"
          />
        ))}
      </g>

      {/* Atom orbits */}
      <g transform="translate(300, 275)">
        {[0, 60, -60].map((ang, i) => (
          <g key={i} transform={`rotate(${ang})`}>
            <ellipse cx="0" cy="0" rx="145" ry="52" fill="none" stroke="#7dd3fc" strokeWidth="3" opacity="0.72" />
            <circle
              cx={Math.cos(orb + i * 2.1) * 145}
              cy={Math.sin(orb + i * 2.1) * 52}
              r="9"
              fill="#fde047"
            />
          </g>
        ))}
        <circle cx="0" cy="0" r="22" fill="#38bdf8" />
        <circle cx="0" cy="0" r="12" fill="#e0f2fe" />
      </g>

      {/* Subtle lightning icon */}
      <polygon points="485,120 458,175 480,175 466,220 508,160 484,160" fill="#fde047" opacity={boltOpacity} />
    </SvgShell>
  );
};

export const ChemistrySquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const b1 = (t * 68) % 140;
  const b2 = (t * 52 + 55) % 140;
  const b3 = (t * 82 + 95) % 140;
  const hexRot = (t * 8) % 360;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-chem-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#064e3b" />
          <stop offset="50%" stopColor="#022c22" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-chem-bg)" />

      {/* Rotating background hexagons */}
      <g transform={`translate(145, 190) rotate(${hexRot})`} opacity="0.24" fill="none" stroke="#34d399" strokeWidth="3">
        <polygon points="0,-52 45,-26 45,26 0,52 -45,26 -45,-26" />
      </g>
      <g transform={`translate(465, 370) rotate(${-hexRot})`} opacity="0.22" fill="none" stroke="#22d3ee" strokeWidth="3">
        <polygon points="0,-42 36,-21 36,21 0,42 -36,21 -36,-21" />
      </g>

      {/* Rising bubbles */}
      {[
        {x: 282, y: 315 - b1, r: 9, o: 1 - b1 / 140},
        {x: 312, y: 325 - b2, r: 12, o: 1 - b2 / 140},
        {x: 298, y: 310 - b3, r: 7, o: 1 - b3 / 140},
      ].map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#6ee7b7" opacity={b.o * 0.85} />
      ))}

      {/* Conical flask */}
      <g transform="translate(300, 360)">
        <path d="M -32 -140 L -32 -65 L -112 96 Q -120 116 -98 116 L 98 116 Q 120 116 112 96 L 32 -65 L 32 -140 Z" fill="rgba(15,23,42,0.5)" stroke="#a7f3d0" strokeWidth="5" />
        <path d="M -68 10 Q 0 -4 68 10 L 106 94 Q 112 108 94 108 L -94 108 Q -112 108 -106 94 Z" fill="#10b981" opacity="0.82" />
        <rect x="-44" y="-150" width="88" height="14" rx="7" fill="#a7f3d0" />
      </g>
    </SvgShell>
  );
};

export const BiologySquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const pulse = 1 + Math.sin(t * 3.8) * 0.06;
  const ecgShift = (t * 140) % 600;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-bio-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#064e3b" />
          <stop offset="55%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#042f2e" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-bio-bg)" />

      {/* DNA double helix */}
      <g transform="translate(300, 120)">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const y = i * 38;
          const x = Math.sin(t * 2.1 + i * 0.7) * 62;
          return (
            <g key={i}>
              <line x1={-x} y1={y} x2={x} y2={y} stroke="#99f6e4" strokeWidth="3" opacity="0.6" />
              <circle cx={x} cy={y} r="8" fill="#4ade80" />
              <circle cx={-x} cy={y} r="8" fill="#38bdf8" />
            </g>
          );
        })}
      </g>

      {/* Subtle ECG heartbeat line */}
      <g transform={`translate(${-ecgShift}, 0)`} opacity="0.82">
        {[0, 600].map((off) => (
          <polyline
            key={off}
            points={`${off},455 ${off + 120},455 ${off + 150},410 ${off + 175},495 ${off + 205},385 ${off + 235},470 ${off + 265},455 ${off + 600},455`}
            fill="none"
            stroke="#fb7185"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Floating cell */}
      <g transform={`translate(115, 290) scale(${pulse})`} opacity="0.45">
        <circle cx="0" cy="0" r="38" fill="#34d399" />
        <circle cx="-6" cy="-4" r="14" fill="#ecfdf5" />
      </g>
    </SvgShell>
  );
};

export const EconomySquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const grow = interpolate(frame, [0, Math.max(1, Math.round(fps * 1.1))], [0.2, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const coinScaleX = Math.max(0.25, Math.abs(Math.cos(t * 1.6)));
  const bars = [
    {x: 130, h: 110},
    {x: 205, h: 165},
    {x: 280, h: 140},
    {x: 355, h: 225},
    {x: 430, h: 270},
  ];

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-econ-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-econ-bg)" />

      {/* Rising bars */}
      {bars.map((b, i) => {
        const bh = b.h * grow + Math.sin(t * 2.2 + i) * 6;
        return (
          <rect key={i} x={b.x} y={480 - bh} width="46" height={bh} rx="8" fill={i >= 3 ? "#10b981" : "#38bdf8"} opacity="0.88" />
        );
      })}
      <line x1="95" y1="482" x2="510" y2="482" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />

      {/* Trend arrow */}
      <polyline points="145,350 225,295 305,318 380,225 460,180" fill="none" stroke="#fde047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="468,175 446,174 458,195" fill="#fde047" />

      {/* Rotating golden coin */}
      <g transform={`translate(148, 165) scale(${coinScaleX}, 1)`}>
        <circle cx="0" cy="0" r="42" fill="#f59e0b" stroke="#fef08a" strokeWidth="4" />
        <circle cx="0" cy="0" r="28" fill="none" stroke="#fef9c3" strokeWidth="2.5" />
      </g>
    </SvgShell>
  );
};

export const CultureSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const rot = (t * 10) % 360;
  const flameScale = 1 + Math.sin(t * 7.5) * 0.08;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-cult-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="50%" stopColor="#9a3412" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <radialGradient id="sq-cult-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#7c2d12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-cult-bg)" />
      <circle cx="300" cy="300" r="230" fill="url(#sq-cult-glow)" />

      {/* Rotating lotus mandala */}
      <g transform={`translate(300, 290) rotate(${rot})`} opacity="0.52">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse key={deg} cx="0" cy="-96" rx="22" ry="62" fill="#fbbf24" transform={`rotate(${deg})`} />
        ))}
      </g>

      {/* Diya lamp */}
      <g transform="translate(300, 355)">
        <g transform={`translate(0, -18) scale(${flameScale})`}>
          <path d="M 0 -58 Q 22 -24 0 0 Q -22 -24 0 -58 Z" fill="#fef08a" />
          <path d="M 0 -42 Q 12 -18 0 -4 Q -12 -18 0 -42 Z" fill="#f97316" />
        </g>
        <path d="M -92 0 Q -76 62 0 62 Q 76 62 92 0 Z" fill="#b45309" stroke="#fde68a" strokeWidth="4" />
        <ellipse cx="0" cy="0" rx="92" ry="14" fill="#d97706" stroke="#fde68a" strokeWidth="3" />
      </g>
    </SvgShell>
  );
};

export const SportsSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const bounce = Math.abs(Math.sin(t * 3.6)) * -58;
  const lightPulse = 0.25 + 0.12 * Math.sin(t * 2.5);

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-spt-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="60%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-spt-bg)" />

      {/* Stadium spotlights */}
      <polygon points="80,60 20,420 260,420" fill="#fef9c3" opacity={lightPulse} />
      <polygon points="520,60 340,420 580,420" fill="#fef9c3" opacity={lightPulse} />

      {/* Pitch arc */}
      <ellipse cx="300" cy="465" rx="220" ry="44" fill="none" stroke="#dcfce7" strokeWidth="4" opacity="0.45" />

      {/* Shadow under ball */}
      <ellipse cx="300" cy="430" rx={36 + bounce * 0.28} ry="9" fill="#052e16" opacity="0.5" />

      {/* Bouncing sports ball */}
      <g transform={`translate(300, ${392 + bounce}) rotate(${(t * 95) % 360})`}>
        <circle cx="0" cy="0" r="38" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
        <polygon points="0,-16 15,-5 9,13 -9,13 -15,-5" fill="#0f172a" />
      </g>
    </SvgShell>
  );
};

export const AwardsSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const rayRot = (t * 16) % 360;
  const pop = spring({frame, fps, config: {damping: 12, stiffness: 150}});

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-awd-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="55%" stopColor="#451a03" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="sq-awd-glow" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#451a03" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-awd-bg)" />
      <circle cx="300" cy="280" r="230" fill="url(#sq-awd-glow)" />

      {/* Starburst rays */}
      <g transform={`translate(300, 280) rotate(${rayRot})`} opacity="0.45">
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line key={deg} x1="0" y1="-102" x2="0" y2="-168" stroke="#fde68a" strokeWidth="6" strokeLinecap="round" transform={`rotate(${deg})`} />
        ))}
      </g>

      {/* Medal */}
      <g transform={`translate(300, 278) scale(${0.86 + 0.14 * pop})`}>
        <polygon points="-38,65 -68,175 -18,145 0,182 0,72" fill="#dc2626" />
        <polygon points="38,65 68,175 18,145 0,182 0,72" fill="#b91c1c" />
        <circle cx="0" cy="0" r="82" fill="#f59e0b" stroke="#fef9c3" strokeWidth="8" />
        <circle cx="0" cy="0" r="60" fill="#fbbf24" />
        <polygon points="0,-38 11,-11 39,-9 18,9 24,36 0,21 -24,36 -18,9 -39,-9 -11,-11" fill="#fefce8" />
      </g>
    </SvgShell>
  );
};

export const DefenceSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const sweep = (t * 85) % 360;
  const jetProgress = (t * 0.22) % 1;
  const jetX = -40 + jetProgress * 680;
  const jetY = 440 - jetProgress * 300;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-def-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#052e16" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-def-bg)" />

      {/* Radar rings */}
      <g transform="translate(300, 300)">
        {[65, 125, 185].map((r) => (
          <circle key={r} cx="0" cy="0" r={r} fill="none" stroke="#22c55e" strokeWidth="2.5" opacity="0.45" />
        ))}
        <line x1="-195" y1="0" x2="195" y2="0" stroke="#22c55e" strokeWidth="1.5" opacity="0.3" />
        <line x1="0" y1="-195" x2="0" y2="195" stroke="#22c55e" strokeWidth="1.5" opacity="0.3" />
        {/* Radar sweep beam */}
        <g transform={`rotate(${sweep})`}>
          <path d="M 0 0 L 0 -185 A 185 185 0 0 1 82 -166 Z" fill="#4ade80" opacity="0.28" />
          <line x1="0" y1="0" x2="0" y2="-185" stroke="#86efac" strokeWidth="3.5" />
        </g>
        <circle cx="90" cy="-70" r="6" fill="#fde047" opacity={0.5 + 0.5 * Math.sin(t * 6)} />
      </g>

      {/* Jet silhouette + trail */}
      <g transform={`translate(${jetX}, ${jetY}) rotate(-24)`}>
        <line x1="-110" y1="0" x2="-18" y2="0" stroke="#99f6e4" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <polygon points="24,0 -18,-10 -8,0 -18,10" fill="#f8fafc" />
        <polygon points="-2,0 -16,-24 -22,-22 -14,0 -22,22 -16,24" fill="#cbd5e1" />
      </g>
    </SvgShell>
  );
};

export const EnvironmentSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const bladeRot = (t * 68) % 360;
  const sunRot = (t * 14) % 360;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-env-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#bbf7d0" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-env-bg)" />

      {/* Rotating solar rays */}
      <g transform={`translate(455, 130) rotate(${sunRot})`}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line key={deg} x1="0" y1="-52" x2="0" y2="-74" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" transform={`rotate(${deg})`} />
        ))}
        <circle cx="0" cy="0" r="38" fill="#fde047" />
      </g>

      {/* Rolling green hills */}
      <path d="M -20 450 Q 150 350 320 430 Q 470 360 620 440 L 620 600 L -20 600 Z" fill="#15803d" />

      {/* Wind turbine */}
      <g transform="translate(220, 260)">
        <rect x="-7" y="0" width="14" height="215" fill="#f8fafc" />
        <g transform={`rotate(${bladeRot})`}>
          {[0, 120, 240].map((deg) => (
            <path key={deg} d="M -5 0 L 0 -108 L 8 0 Z" fill="#f8fafc" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="11" fill="#0284c7" />
        </g>
      </g>

      {/* Leaf icon */}
      <g transform={`translate(430, ${380 + Math.sin(t * 2) * 8}) rotate(-20)`}>
        <path d="M 0 -46 Q 42 -12 0 42 Q -42 -12 0 -46 Z" fill="#22c55e" stroke="#dcfce7" strokeWidth="3" />
        <line x1="0" y1="-34" x2="0" y2="38" stroke="#dcfce7" strokeWidth="3" />
      </g>
    </SvgShell>
  );
};

export const TransportSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const trainX = ((t * 155) % 860) - 240;
  const sigGreen = Math.sin(t * 3) > 0;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-trn-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c4a6e" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-trn-bg)" />

      {/* Bridge pillars */}
      {[110, 290, 470].map((px) => (
        <rect key={px} x={px} y="370" width="28" height="230" fill="#334155" />
      ))}
      <rect x="0" y="355" width="600" height="22" fill="#475569" />
      <line x1="0" y1="353" x2="600" y2="353" stroke="#cbd5e1" strokeWidth="4" />

      {/* Signal light */}
      <g transform="translate(510, 260)">
        <rect x="-4" y="0" width="8" height="95" fill="#64748b" />
        <rect x="-14" y="-26" width="28" height="50" rx="8" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.5" />
        <circle cx="0" cy="-12" r="6" fill={sigGreen ? "#334155" : "#ef4444"} />
        <circle cx="0" cy="8" r="6" fill={sigGreen ? "#22c55e" : "#334155"} />
      </g>

      {/* Sleek gliding metro / bullet train */}
      <g transform={`translate(${trainX}, 296)`}>
        <path d="M -120 0 L 118 0 Q 152 0 164 46 L -120 46 Z" fill="#f8fafc" />
        <rect x="-120" y="30" width="276" height="8" fill="#0ea5e9" />
        {[-95, -52, -9, 34, 77].map((wx) => (
          <rect key={wx} x={wx} y="10" width="32" height="14" rx="4" fill="#1e3a8a" />
        ))}
        <path d="M 118 8 L 146 8 L 154 24 L 118 24 Z" fill="#38bdf8" />
        <circle cx="152" cy="36" r="4" fill="#fde047" />
      </g>
    </SvgShell>
  );
};

export const AgricultureSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const dropY = (t * 95) % 180;

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-agr-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="52%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#65a30d" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-agr-bg)" />
      <circle cx="300" cy="175" r="76" fill="#fde047" opacity="0.85" />
      <circle cx="300" cy="175" r="50" fill="#fef9c3" />

      {/* Ground field */}
      <path d="M -20 415 Q 150 375 300 410 Q 450 445 620 390 L 620 600 L -20 600 Z" fill="#4d7c0f" />

      {/* Swaying wheat stalks */}
      {[80, 145, 210, 275, 340, 405, 470, 535].map((x, i) => {
        const sway = Math.sin(t * 2.1 + i * 0.65) * 9;
        return (
          <g key={i} transform={`translate(${x}, 495)`}>
            <path d={`M 0 0 Q ${sway * 0.5} -75 ${sway} -145`} fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx={sway - 6} cy="-120" rx="6" ry="12" fill="#fde047" transform={`rotate(-25 ${sway - 6} -120)`} />
            <ellipse cx={sway + 6} cy="-108" rx="6" ry="12" fill="#fde047" transform={`rotate(25 ${sway + 6} -108)`} />
          </g>
        );
      })}

      {/* Shimmering irrigation drop */}
      <path d={`M 300 ${190 + dropY} Q 312 ${212 + dropY} 300 ${222 + dropY} Q 288 ${212 + dropY} 300 ${190 + dropY} Z`} fill="#38bdf8" opacity={1 - dropY / 180} />
    </SvgShell>
  );
};

export const CurrentSquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const handRot = (t * 60) % 360;
  const livePulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 4.5));

  return (
    <SvgShell>
      <defs>
        <linearGradient id="sq-cur-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="55%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="600" fill="url(#sq-cur-bg)" />

      {/* Calendar card */}
      <g transform="translate(245, 290)">
        <rect x="-95" y="-95" width="190" height="190" rx="22" fill="#f8fafc" />
        <path d="M -95 -73 Q -95 -95 -73 -95 L 73 -95 Q 95 -95 95 -73 L 95 -42 L -95 -42 Z" fill="#e11d48" />
        <rect x="-56" y="-112" width="18" height="36" rx="9" fill="#cbd5e1" />
        <rect x="38" y="-112" width="18" height="36" rx="9" fill="#cbd5e1" />
        <line x1="-58" y1="-4" x2="58" y2="-4" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
        <line x1="-58" y1="30" x2="36" y2="30" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
        <line x1="-58" y1="62" x2="14" y2="62" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
      </g>

      {/* Ticking clock */}
      <g transform="translate(435, 345)">
        <circle cx="0" cy="0" r="64" fill="#0f172a" stroke="#fde047" strokeWidth="6" />
        <line x1="0" y1="0" x2="0" y2="-32" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" transform={`rotate(${handRot * 0.25})`} />
        <line x1="0" y1="0" x2="0" y2="-46" stroke="#fde047" strokeWidth="4" strokeLinecap="round" transform={`rotate(${handRot})`} />
        <circle cx="0" cy="0" r="6" fill="#fb7185" />
      </g>

      {/* Pulsing live dot */}
      <g transform="translate(450, 145)">
        <circle cx="0" cy="0" r={16 + livePulse * 14} fill="#ef4444" opacity={0.32 * (1 - livePulse * 0.4)} />
        <circle cx="0" cy="0" r="12" fill="#ef4444" />
      </g>
    </SvgShell>
  );
};
