import {QUIZ_FONT_CHALK, QUIZ_FONT_SANS, QUIZ_FONT_SERIF} from "./fonts";
import type {TemplateId} from "./types";

export type TemplateOptionLayout = "stack" | "grid-2x2";
export type TemplateTimerStyle =
  | "studio-hex"
  | "neon-dual"
  | "chalk-circle"
  | "exam-bar"
  | "minimal-line"
  | "chakra-wheel"
  | "space-orbit"
  | "scoreboard-led";
export type TemplateAnimStyle =
  | "studio-zoom"
  | "neon-pop"
  | "chalk-write"
  | "stamp-in"
  | "editorial-rise"
  | "ribbon-sweep"
  | "warp-float"
  | "stadium-slam";

export type QuizTemplate = {
  id: TemplateId;
  name: string;
  hindiTag: string;
  description: string;
  fontFamily: string;
  isLightTheme: boolean;
  optionLayout: TemplateOptionLayout;
  timerStyle: TemplateTimerStyle;
  animStyle: TemplateAnimStyle;

  // Swatch preview colors for App picker
  swatchBg: string;
  swatchAccent: string;
  swatchText: string;

  // Header & branding
  brandBg: string;
  brandBorder: string;
  brandText: string;
  badgeBg: string;
  badgeText: string;
  progressGradient: string;

  // Title / Intro / Outro
  titleTextColor: string;
  titleChipBg: string;
  titleChipText: string;
  outroChipBg: string;
  outroChipText: string;
  logoRingColor: string;

  // Question Card
  questionBg: string;
  questionBorder: string;
  questionText: string;
  questionRadius: number;
  questionHighlightBg: string;
  questionHighlightText: string;
  questionShadow: string;
  questionSkewDeg?: number;

  // Options
  optionIdleBg: string;
  optionIdleBorder: string;
  optionText: string;
  optionActiveBg: string;
  optionActiveBorder: string;
  optionActiveBadgeBg: string;
  optionActiveBadgeText: string;
  optionBadgeBg: string;
  optionBadgeText: string;
  optionCorrectBg: string;
  optionCorrectBorder: string;
  optionCorrectBadgeBg: string;
  optionCorrectBadgeText: string;
  optionRadius: number;

  // Answer Banner
  answerBannerBg: string;
  answerBannerBorder: string;
  answerBannerText: string;
  answerBannerRadius: number;

  // Word Sync Highlight on Intro/Outro
  introHighlightBg: string;
  introHighlightText: string;
  outroHighlightBg: string;
  outroHighlightText: string;

  // Confetti colors
  confettiColors: string[];
};

export const QUIZ_TEMPLATES: QuizTemplate[] = [
  {
    id: "tv-quiz-show",
    name: "TV Quiz Show",
    hindiTag: "रॉयल स्टूडियो",
    description: "गोल्डन स्पॉटलाइट, 2×2 पिल ग्रिड और हेक्सागन टाइमर",
    fontFamily: QUIZ_FONT_SANS,
    isLightTheme: false,
    optionLayout: "grid-2x2",
    timerStyle: "studio-hex",
    animStyle: "studio-zoom",
    swatchBg: "linear-gradient(145deg, #0b1944, #1e1b66)",
    swatchAccent: "#fbbf24",
    swatchText: "#fef08a",
    brandBg: "rgba(9, 18, 52, 0.85)",
    brandBorder: "#f59e0b",
    brandText: "#fef3c7",
    badgeBg: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    badgeText: "#111827",
    progressGradient: "linear-gradient(90deg, #fde047 0%, #f59e0b 100%)",
    titleTextColor: "#fde047",
    titleChipBg: "linear-gradient(135deg, #f59e0b 0%, #b45309 100%)",
    titleChipText: "#ffffff",
    outroChipBg: "linear-gradient(135deg, #10b981 0%, #047857 100%)",
    outroChipText: "#ffffff",
    logoRingColor: "#fbbf24",
    questionBg: "linear-gradient(180deg, #102561 0%, #09153a 100%)",
    questionBorder: "#fbbf24",
    questionText: "#ffffff",
    questionRadius: 44,
    questionHighlightBg: "#fbbf24",
    questionHighlightText: "#111827",
    questionShadow: "0 20px 56px rgba(0, 0, 0, 0.58), inset 0 0 28px rgba(251, 191, 36, 0.2)",
    optionIdleBg: "linear-gradient(180deg, #132c6e 0%, #0b1b47 100%)",
    optionIdleBorder: "#d9a441",
    optionText: "#ffffff",
    optionActiveBg: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
    optionActiveBorder: "#fef08a",
    optionActiveBadgeBg: "#111827",
    optionActiveBadgeText: "#fde047",
    optionBadgeBg: "#fbbf24",
    optionBadgeText: "#111827",
    optionCorrectBg: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
    optionCorrectBorder: "#a7f3d0",
    optionCorrectBadgeBg: "#ffffff",
    optionCorrectBadgeText: "#047857",
    optionRadius: 999,
    answerBannerBg: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
    answerBannerBorder: "#fde047",
    answerBannerText: "#ffffff",
    answerBannerRadius: 999,
    introHighlightBg: "#fbbf24",
    introHighlightText: "#111827",
    outroHighlightBg: "#34d399",
    outroHighlightText: "#064e3b",
    confettiColors: ["#fbbf24", "#fde047", "#34d399", "#60a5fa", "#ffffff"],
  },
  {
    id: "neon",
    name: "Neon",
    hindiTag: "साइबर नाइट",
    description: "इलेक्ट्रिक ग्रिड, सियान-पिंक ग्लो और डुअल रिंग टाइमर",
    fontFamily: QUIZ_FONT_SANS,
    isLightTheme: false,
    optionLayout: "stack",
    timerStyle: "neon-dual",
    animStyle: "neon-pop",
    swatchBg: "linear-gradient(145deg, #050514, #1c052e)",
    swatchAccent: "#00f5ff",
    swatchText: "#ff2e97",
    brandBg: "rgba(5, 8, 25, 0.88)",
    brandBorder: "#00f5ff",
    brandText: "#e0f2fe",
    badgeBg: "linear-gradient(135deg, #ff2e97 0%, #7c3aed 100%)",
    badgeText: "#ffffff",
    progressGradient: "linear-gradient(90deg, #00f5ff 0%, #ff2e97 100%)",
    titleTextColor: "#00f5ff",
    titleChipBg: "linear-gradient(135deg, #ff2e97 0%, #a855f7 100%)",
    titleChipText: "#ffffff",
    outroChipBg: "linear-gradient(135deg, #00f5ff 0%, #0ea5e9 100%)",
    outroChipText: "#04111d",
    logoRingColor: "#00f5ff",
    questionBg: "rgba(10, 12, 34, 0.90)",
    questionBorder: "#00f5ff",
    questionText: "#f8fafc",
    questionRadius: 18,
    questionHighlightBg: "#ff2e97",
    questionHighlightText: "#ffffff",
    questionShadow: "0 0 36px rgba(0, 245, 255, 0.34), inset 0 0 24px rgba(255, 46, 151, 0.14)",
    optionIdleBg: "rgba(14, 16, 46, 0.85)",
    optionIdleBorder: "#7c3aed",
    optionText: "#f1f5f9",
    optionActiveBg: "linear-gradient(135deg, rgba(255,46,151,0.42) 0%, rgba(124,58,237,0.34) 100%)",
    optionActiveBorder: "#ff2e97",
    optionActiveBadgeBg: "#ff2e97",
    optionActiveBadgeText: "#ffffff",
    optionBadgeBg: "rgba(0, 245, 255, 0.2)",
    optionBadgeText: "#00f5ff",
    optionCorrectBg: "linear-gradient(135deg, #00c896 0%, #059669 100%)",
    optionCorrectBorder: "#6ee7b7",
    optionCorrectBadgeBg: "#041f18",
    optionCorrectBadgeText: "#6ee7b7",
    optionRadius: 16,
    answerBannerBg: "linear-gradient(135deg, #00d4aa 0%, #0ea5e9 100%)",
    answerBannerBorder: "#a7f3d0",
    answerBannerText: "#04131c",
    answerBannerRadius: 16,
    introHighlightBg: "#00f5ff",
    introHighlightText: "#04101d",
    outroHighlightBg: "#ff2e97",
    outroHighlightText: "#ffffff",
    confettiColors: ["#00f5ff", "#ff2e97", "#a855f7", "#34d399", "#fde047"],
  },
  {
    id: "chalkboard",
    name: "Chalkboard",
    hindiTag: "क्लासरूम बोर्ड",
    description: "असली हरा बोर्ड, Kalam लिखावट और चॉक-ड्रा टाइमर",
    fontFamily: QUIZ_FONT_CHALK,
    isLightTheme: false,
    optionLayout: "stack",
    timerStyle: "chalk-circle",
    animStyle: "chalk-write",
    swatchBg: "linear-gradient(145deg, #163b2b, #0e281d)",
    swatchAccent: "#fef08a",
    swatchText: "#f8fafc",
    brandBg: "rgba(15, 42, 31, 0.88)",
    brandBorder: "rgba(254, 240, 138, 0.72)",
    brandText: "#fef9c3",
    badgeBg: "#fef08a",
    badgeText: "#143326",
    progressGradient: "linear-gradient(90deg, #fef08a 0%, #86efac 100%)",
    titleTextColor: "#fef08a",
    titleChipBg: "#f59e0b",
    titleChipText: "#143326",
    outroChipBg: "#86efac",
    outroChipText: "#0f2e20",
    logoRingColor: "#fef08a",
    questionBg: "rgba(22, 59, 43, 0.55)",
    questionBorder: "rgba(255, 255, 255, 0.82)",
    questionText: "#ffffff",
    questionRadius: 16,
    questionHighlightBg: "#fef08a",
    questionHighlightText: "#102d21",
    questionShadow: "0 10px 24px rgba(0,0,0,0.22)",
    optionIdleBg: "rgba(255, 255, 255, 0.08)",
    optionIdleBorder: "rgba(255, 255, 255, 0.65)",
    optionText: "#f8fafc",
    optionActiveBg: "rgba(254, 240, 138, 0.25)",
    optionActiveBorder: "#fef08a",
    optionActiveBadgeBg: "#fef08a",
    optionActiveBadgeText: "#143326",
    optionBadgeBg: "rgba(255, 255, 255, 0.2)",
    optionBadgeText: "#ffffff",
    optionCorrectBg: "linear-gradient(135deg, #22c55e 0%, #15803d 100%)",
    optionCorrectBorder: "#fef08a",
    optionCorrectBadgeBg: "#fef08a",
    optionCorrectBadgeText: "#14532d",
    optionRadius: 14,
    answerBannerBg: "#15803d",
    answerBannerBorder: "#fef08a",
    answerBannerText: "#fefce8",
    answerBannerRadius: 16,
    introHighlightBg: "#fef08a",
    introHighlightText: "#143326",
    outroHighlightBg: "#86efac",
    outroHighlightText: "#143326",
    confettiColors: ["#fef08a", "#86efac", "#f9a8d4", "#ffffff", "#93c5fd"],
  },
  {
    id: "exam-paper",
    name: "Exam Paper",
    hindiTag: "OMR परीक्षा शीट",
    description: "रूल्ड कॉपी, Serif अक्षर, OMR बबल और स्टॉपवॉच बार",
    fontFamily: QUIZ_FONT_SERIF,
    isLightTheme: true,
    optionLayout: "stack",
    timerStyle: "exam-bar",
    animStyle: "stamp-in",
    swatchBg: "linear-gradient(145deg, #faf6ea, #ede5cf)",
    swatchAccent: "#b91c1c",
    swatchText: "#1e293b",
    brandBg: "rgba(255, 255, 255, 0.94)",
    brandBorder: "#1e3a8a",
    brandText: "#1e293b",
    badgeBg: "#b91c1c",
    badgeText: "#ffffff",
    progressGradient: "linear-gradient(90deg, #1e3a8a 0%, #b91c1c 100%)",
    titleTextColor: "#1e3a8a",
    titleChipBg: "#b91c1c",
    titleChipText: "#ffffff",
    outroChipBg: "#15803d",
    outroChipText: "#ffffff",
    logoRingColor: "#1e3a8a",
    questionBg: "#ffffff",
    questionBorder: "#1e3a8a",
    questionText: "#0f172a",
    questionRadius: 8,
    questionHighlightBg: "#fde68a",
    questionHighlightText: "#1e293b",
    questionShadow: "0 10px 26px rgba(15, 23, 42, 0.14)",
    optionIdleBg: "#fffdf7",
    optionIdleBorder: "#334155",
    optionText: "#0f172a",
    optionActiveBg: "#dbeafe",
    optionActiveBorder: "#1d4ed8",
    optionActiveBadgeBg: "#1d4ed8",
    optionActiveBadgeText: "#ffffff",
    optionBadgeBg: "#f1f5f9",
    optionBadgeText: "#0f172a",
    optionCorrectBg: "#15803d",
    optionCorrectBorder: "#14532d",
    optionCorrectBadgeBg: "#ffffff",
    optionCorrectBadgeText: "#15803d",
    optionRadius: 8,
    answerBannerBg: "#15803d",
    answerBannerBorder: "#14532d",
    answerBannerText: "#ffffff",
    answerBannerRadius: 8,
    introHighlightBg: "#fde68a",
    introHighlightText: "#1e293b",
    outroHighlightBg: "#bbf7d0",
    outroHighlightText: "#14532d",
    confettiColors: ["#1e3a8a", "#b91c1c", "#15803d", "#f59e0b", "#0ea5e9"],
  },
  {
    id: "minimal-white",
    name: "Minimal White",
    hindiTag: "क्लीन मॉडर्न",
    description: "सफ़ेद एडिटोरियल लुक, साफ़ पिल्स और पतली टाइमर लाइन",
    fontFamily: QUIZ_FONT_SANS,
    isLightTheme: true,
    optionLayout: "stack",
    timerStyle: "minimal-line",
    animStyle: "editorial-rise",
    swatchBg: "linear-gradient(145deg, #f8fafc, #e2e8f0)",
    swatchAccent: "#4f46e5",
    swatchText: "#0f172a",
    brandBg: "#ffffff",
    brandBorder: "#e2e8f0",
    brandText: "#0f172a",
    badgeBg: "#0f172a",
    badgeText: "#ffffff",
    progressGradient: "linear-gradient(90deg, #4f46e5 0%, #06b6d4 100%)",
    titleTextColor: "#0f172a",
    titleChipBg: "#4f46e5",
    titleChipText: "#ffffff",
    outroChipBg: "#10b981",
    outroChipText: "#ffffff",
    logoRingColor: "#4f46e5",
    questionBg: "#ffffff",
    questionBorder: "#e2e8f0",
    questionText: "#0f172a",
    questionRadius: 34,
    questionHighlightBg: "#e0e7ff",
    questionHighlightText: "#312e81",
    questionShadow: "0 20px 50px rgba(15, 23, 42, 0.10)",
    optionIdleBg: "#ffffff",
    optionIdleBorder: "#cbd5e1",
    optionText: "#1e293b",
    optionActiveBg: "#eef2ff",
    optionActiveBorder: "#4f46e5",
    optionActiveBadgeBg: "#4f46e5",
    optionActiveBadgeText: "#ffffff",
    optionBadgeBg: "#f1f5f9",
    optionBadgeText: "#334155",
    optionCorrectBg: "#059669",
    optionCorrectBorder: "#059669",
    optionCorrectBadgeBg: "#ffffff",
    optionCorrectBadgeText: "#059669",
    optionRadius: 24,
    answerBannerBg: "#0f172a",
    answerBannerBorder: "#10b981",
    answerBannerText: "#ffffff",
    answerBannerRadius: 24,
    introHighlightBg: "#e0e7ff",
    introHighlightText: "#312e81",
    outroHighlightBg: "#d1fae5",
    outroHighlightText: "#065f46",
    confettiColors: ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ec4899"],
  },
  {
    id: "tiranga",
    name: "Tiranga",
    hindiTag: "तिरंगा भारत",
    description: "केसरिया-सफ़ेद-हरा, अशोक चक्र टाइमर और Serif फॉन्ट",
    fontFamily: QUIZ_FONT_SERIF,
    isLightTheme: true,
    optionLayout: "stack",
    timerStyle: "chakra-wheel",
    animStyle: "ribbon-sweep",
    swatchBg: "linear-gradient(160deg, #ff9933 0%, #ffffff 50%, #138808 100%)",
    swatchAccent: "#000080",
    swatchText: "#000080",
    brandBg: "rgba(255, 255, 255, 0.94)",
    brandBorder: "#000080",
    brandText: "#000080",
    badgeBg: "#000080",
    badgeText: "#ffffff",
    progressGradient: "linear-gradient(90deg, #000080 0%, #138808 100%)",
    titleTextColor: "#000080",
    titleChipBg: "linear-gradient(135deg, #ff7a00 0%, #e65c00 100%)",
    titleChipText: "#ffffff",
    outroChipBg: "linear-gradient(135deg, #138808 0%, #0d6305 100%)",
    outroChipText: "#ffffff",
    logoRingColor: "#000080",
    questionBg: "rgba(255, 255, 255, 0.96)",
    questionBorder: "#000080",
    questionText: "#0f172a",
    questionRadius: 26,
    questionHighlightBg: "#ffd2a6",
    questionHighlightText: "#7c2d12",
    questionShadow: "0 18px 44px rgba(0, 0, 128, 0.16)",
    optionIdleBg: "rgba(255, 255, 255, 0.92)",
    optionIdleBorder: "#1e3a8a",
    optionText: "#0f172a",
    optionActiveBg: "#fff1e0",
    optionActiveBorder: "#ff7a00",
    optionActiveBadgeBg: "#ff7a00",
    optionActiveBadgeText: "#ffffff",
    optionBadgeBg: "#000080",
    optionBadgeText: "#ffffff",
    optionCorrectBg: "linear-gradient(135deg, #138808 0%, #16a34a 100%)",
    optionCorrectBorder: "#0f5132",
    optionCorrectBadgeBg: "#ffffff",
    optionCorrectBadgeText: "#138808",
    optionRadius: 20,
    answerBannerBg: "linear-gradient(135deg, #138808 0%, #0f6806 100%)",
    answerBannerBorder: "#ff9933",
    answerBannerText: "#ffffff",
    answerBannerRadius: 20,
    introHighlightBg: "#ffd2a6",
    introHighlightText: "#7c2d12",
    outroHighlightBg: "#bbf7d0",
    outroHighlightText: "#064e3b",
    confettiColors: ["#ff9933", "#ffffff", "#138808", "#000080", "#fbbf24"],
  },
  {
    id: "space",
    name: "Space",
    hindiTag: "गैलेक्सी कॉस्मिक",
    description: "तारे, नेबुला, 2×2 कॉकपिट पॉड्स और ऑर्बिटिंग टाइमर",
    fontFamily: QUIZ_FONT_SANS,
    isLightTheme: false,
    optionLayout: "grid-2x2",
    timerStyle: "space-orbit",
    animStyle: "warp-float",
    swatchBg: "linear-gradient(145deg, #050817, #2b1055)",
    swatchAccent: "#a78bfa",
    swatchText: "#c4b5fd",
    brandBg: "rgba(15, 23, 42, 0.78)",
    brandBorder: "#a78bfa",
    brandText: "#e0e7ff",
    badgeBg: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
    badgeText: "#ffffff",
    progressGradient: "linear-gradient(90deg, #38bdf8 0%, #a855f7 100%)",
    titleTextColor: "#e0e7ff",
    titleChipBg: "linear-gradient(135deg, #38bdf8 0%, #6366f1 100%)",
    titleChipText: "#ffffff",
    outroChipBg: "linear-gradient(135deg, #34d399 0%, #0ea5e9 100%)",
    outroChipText: "#03131b",
    logoRingColor: "#a78bfa",
    questionBg: "rgba(15, 23, 52, 0.80)",
    questionBorder: "#818cf8",
    questionText: "#f8fafc",
    questionRadius: 30,
    questionHighlightBg: "#38bdf8",
    questionHighlightText: "#082f49",
    questionShadow: "0 20px 56px rgba(56, 189, 248, 0.2), inset 0 0 32px rgba(167, 139, 250, 0.16)",
    optionIdleBg: "rgba(15, 23, 52, 0.78)",
    optionIdleBorder: "#6366f1",
    optionText: "#f1f5f9",
    optionActiveBg: "linear-gradient(135deg, rgba(56,189,248,0.36) 0%, rgba(168,85,247,0.36) 100%)",
    optionActiveBorder: "#38bdf8",
    optionActiveBadgeBg: "#38bdf8",
    optionActiveBadgeText: "#082f49",
    optionBadgeBg: "rgba(167, 139, 250, 0.24)",
    optionBadgeText: "#ddd6fe",
    optionCorrectBg: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
    optionCorrectBorder: "#6ee7b7",
    optionCorrectBadgeBg: "#ffffff",
    optionCorrectBadgeText: "#047857",
    optionRadius: 24,
    answerBannerBg: "linear-gradient(135deg, #059669 0%, #38bdf8 100%)",
    answerBannerBorder: "#e0e7ff",
    answerBannerText: "#ffffff",
    answerBannerRadius: 26,
    introHighlightBg: "#38bdf8",
    introHighlightText: "#082f49",
    outroHighlightBg: "#a78bfa",
    outroHighlightText: "#1e1b4b",
    confettiColors: ["#38bdf8", "#a78bfa", "#f472b6", "#34d399", "#fde047"],
  },
  {
    id: "sports-scoreboard",
    name: "Sports Scoreboard",
    hindiTag: "स्टेडियम लाइव",
    description: "तिरछे एंगल्ड बैनर, फ्लडलाइट्स और LED शॉट-क्लॉक टाइमर",
    fontFamily: QUIZ_FONT_SANS,
    isLightTheme: false,
    optionLayout: "stack",
    timerStyle: "scoreboard-led",
    animStyle: "stadium-slam",
    swatchBg: "linear-gradient(145deg, #0b1320, #163020)",
    swatchAccent: "#a3e635",
    swatchText: "#facc15",
    brandBg: "#0f172a",
    brandBorder: "#a3e635",
    brandText: "#ecfccb",
    badgeBg: "#ef4444",
    badgeText: "#ffffff",
    progressGradient: "linear-gradient(90deg, #a3e635 0%, #facc15 100%)",
    titleTextColor: "#a3e635",
    titleChipBg: "#ef4444",
    titleChipText: "#ffffff",
    outroChipBg: "#a3e635",
    outroChipText: "#0f172a",
    logoRingColor: "#a3e635",
    questionBg: "#0f172a",
    questionBorder: "#a3e635",
    questionText: "#ffffff",
    questionRadius: 12,
    questionHighlightBg: "#a3e635",
    questionHighlightText: "#0f172a",
    questionShadow: "0 18px 46px rgba(0,0,0,0.62)",
    questionSkewDeg: -4,
    optionIdleBg: "rgba(15, 23, 42, 0.90)",
    optionIdleBorder: "#475569",
    optionText: "#ffffff",
    optionActiveBg: "linear-gradient(90deg, #facc15 0%, #eab308 100%)",
    optionActiveBorder: "#fef08a",
    optionActiveBadgeBg: "#0f172a",
    optionActiveBadgeText: "#facc15",
    optionBadgeBg: "#a3e635",
    optionBadgeText: "#0f172a",
    optionCorrectBg: "linear-gradient(90deg, #16a34a 0%, #84cc16 100%)",
    optionCorrectBorder: "#ecfccb",
    optionCorrectBadgeBg: "#0f172a",
    optionCorrectBadgeText: "#a3e635",
    optionRadius: 10,
    answerBannerBg: "linear-gradient(90deg, #16a34a 0%, #a3e635 100%)",
    answerBannerBorder: "#ffffff",
    answerBannerText: "#052e16",
    answerBannerRadius: 10,
    introHighlightBg: "#a3e635",
    introHighlightText: "#0f172a",
    outroHighlightBg: "#facc15",
    outroHighlightText: "#0f172a",
    confettiColors: ["#a3e635", "#facc15", "#ef4444", "#ffffff", "#38bdf8"],
  },
];

export function getQuizTemplate(id?: TemplateId): QuizTemplate {
  return QUIZ_TEMPLATES.find((t) => t.id === id) ?? QUIZ_TEMPLATES[0];
}
