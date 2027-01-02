export type GkImageEntry = {
  /** Path relative to `public/` (e.g. "gk-images/taj-mahal.webp"). */
  src: string;
  /** Hindi/English keywords that map a question to this photo. */
  keywords: string[];
};

/**
 * Optional GK photo registry.
 * Add `.webp` images (~100-200 KB) inside `public/gk-images/` and map them here.
 * Leave empty to fall back cleanly to animated pure-SVG scenes.
 *
 * Example:
 * {
 *   src: "gk-images/taj-mahal.webp",
 *   keywords: ["ताजमहल", "ताज महल", "taj mahal"],
 * },
 */
export const GK_IMAGE_REGISTRY: GkImageEntry[] = [
  // Add entries here once you place matching files in public/gk-images/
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
export function resolveGkImageFromQuestion(questionText: string): string | undefined {
  if (GK_IMAGE_REGISTRY.length === 0) return undefined;
  const lower = questionText.trim().toLowerCase();
  if (!lower) return undefined;
  for (const entry of GK_IMAGE_REGISTRY) {
    if (entry.keywords.some((kw) => matchesImageKeyword(lower, kw))) {
      return normalizeGkImagePath(entry.src);
    }
  }
  return undefined;
}
