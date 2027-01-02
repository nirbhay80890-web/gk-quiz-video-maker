export type GkImageEntry = {
  /** Path(s) relative to `public/` (e.g. "gk-images/river-1.webp" or ["gk-images/river-1.webp", "gk-images/river-2.webp"]). */
  src: string | string[];
  /** Hindi/English keywords that map a question to this photo(s). */
  keywords: string[];
};

/**
 * Optional GK photo registry.
 * Add `.webp` images (~100-200 KB) inside `public/gk-images/` and uncomment/add entries here.
 * Empty folder & empty registry are completely build-safe (falls back to pure-SVG scenes).
 *
 * Multi-photo round-robin example:
 *   {src: ["gk-images/river-1.webp", "gk-images/river-2.webp", "gk-images/river-3.webp"], keywords: ["नदी", "river"]},
 *
 * All 22 category filename slots:
 *   {src: "gk-images/river.webp", keywords: ["नदी", "river"]},
 *   {src: "gk-images/dam.webp", keywords: ["बाँध", "dam"]},
 *   {src: "gk-images/sea.webp", keywords: ["सागर", "ocean", "sea"]},
 *   {src: "gk-images/mountain.webp", keywords: ["पर्वत", "mountain"]},
 *   {src: "gk-images/space.webp", keywords: ["अंतरिक्ष", "space"]},
 *   {src: "gk-images/tech.webp", keywords: ["तकनीक", "computer"]},
 *   {src: "gk-images/history.webp", keywords: ["इतिहास", "history"]},
 *   {src: "gk-images/general.webp", keywords: ["सामान्य ज्ञान", "gk"]},
 *   {src: "gk-images/polity.webp", keywords: ["संविधान", "parliament"]},
 *   {src: "gk-images/map.webp", keywords: ["राजधानी", "capital", "map"]},
 *   {src: "gk-images/physics.webp", keywords: ["भौतिकी", "physics"]},
 *   {src: "gk-images/chemistry.webp", keywords: ["रसायन", "chemistry"]},
 *   {src: "gk-images/biology.webp", keywords: ["विटामिन", "biology"]},
 *   {src: "gk-images/economy.webp", keywords: ["अर्थव्यवस्था", "rbi", "economy"]},
 *   {src: "gk-images/culture.webp", keywords: ["नृत्य", "culture"]},
 *   {src: "gk-images/sports.webp", keywords: ["क्रिकेट", "sports"]},
 *   {src: "gk-images/awards.webp", keywords: ["पुरस्कार", "award"]},
 *   {src: "gk-images/defence.webp", keywords: ["मिसाइल", "defence"]},
 *   {src: "gk-images/environment.webp", keywords: ["पर्यावरण", "environment"]},
 *   {src: "gk-images/transport.webp", keywords: ["रेलवे", "railway"]},
 *   {src: "gk-images/agriculture.webp", keywords: ["कृषि", "agriculture"]},
 *   {src: "gk-images/current.webp", keywords: ["करंट", "current affairs"]},
 */
export const GK_IMAGE_REGISTRY: GkImageEntry[] = [
  // Add entries here once you place matching .webp files in public/gk-images/
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesImageKeyword(lowerText: string, keyword: string): boolean {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return false;
  if (/^[a-z0-9 -]+$/.test(kw)) {
    const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i");
    return re.test(lowerText);
  }
  const re = new RegExp(`(?:^|[^\\p{L}\\p{M}])${escapeRegExp(kw)}(?:$|[^\\p{L}\\p{M}])`, "u");
  return re.test(lowerText);
}

/**
 * Normalizes an optional CSV `image` column value into a safe `public/`-relative path
 * usable with Remotion's `staticFile()`.
 * - Blocks path traversal (`..`) and empty strings.
 * - Bare filenames like `taj-mahal.webp` resolve to `gk-images/taj-mahal.webp`.
 */
export function normalizeGkImagePath(raw: string | undefined): string | undefined {
  const cleaned = (raw ?? "").trim().replace(/\\/g, "/");
  if (!cleaned) return undefined;
  // Ignore external URLs here; only local public/ paths are handled via staticFile()
  if (/^https?:\/\//i.test(cleaned)) return undefined;
  const noLeadingSlash = cleaned.replace(/^\/+/, "");
  if (!noLeadingSlash || noLeadingSlash.includes("..")) return undefined;

  if (noLeadingSlash.startsWith("gk-images/")) {
    return noLeadingSlash;
  }
  // Bare filename or subfolder path under gk-images/
  return `gk-images/${noLeadingSlash}`;
}

/**
 * Looks up a registered GK photo matching the given question text.
 * Returns `undefined` when no entry matches (or when the registry is empty).
 */
export function resolveGkImageFromQuestion(
  questionText: string,
  questionIndex = 0,
): string | undefined {
  if (GK_IMAGE_REGISTRY.length === 0) return undefined;
  const lower = questionText.trim().toLowerCase();
  if (!lower) return undefined;
  const safeIndex = Math.abs(Math.trunc(Number.isFinite(questionIndex) ? questionIndex : 0));
  for (const entry of GK_IMAGE_REGISTRY) {
    if (entry.keywords.some((kw) => matchesImageKeyword(lower, kw))) {
      if (Array.isArray(entry.src)) {
        const list = entry.src
          .map((item) => normalizeGkImagePath(item))
          .filter((item): item is string => Boolean(item));
        if (list.length === 0) return undefined;
        return list[safeIndex % list.length];
      }
      return normalizeGkImagePath(entry.src);
    }
  }
  return undefined;
}
