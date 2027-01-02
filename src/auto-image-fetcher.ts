import {createHash} from "node:crypto";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import {detectSceneFromQuestion} from "../remotion/scenes/detect-scene";
import type {SceneType} from "../remotion/types";

const WIKIMEDIA_API_ENDPOINT = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "gk-quiz-video-maker/1.0 (https://github.com/nirbhay80890-web/gk-quiz-video-maker)";
const DEFAULT_TIMEOUT_MS = 7000;
const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024; // 2.5 MB cap for Remotion props safety
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const SCENE_SEARCH_HINTS: Record<SceneType, string[]> = {
  river: ["India river landscape", "river water nature"],
  dam: ["dam reservoir India", "hydroelectric dam"],
  sea: ["ocean sea coastline", "blue sea beach"],
  mountain: ["Himalaya mountain peak", "snow mountain range"],
  space: ["rocket launch space", "planet galaxy NASA"],
  tech: ["computer circuit board", "technology server hardware"],
  history: ["India historical fort monument", "ancient temple architecture"],
  general: ["India landscape heritage", "world globe knowledge"],
  polity: ["Parliament of India New Delhi", "Supreme Court of India"],
  map: ["India map globe atlas", "compass vintage map"],
  physics: ["physics laboratory prism light", "electricity science experiment"],
  chemistry: ["chemistry laboratory flask", "science test tubes"],
  biology: ["DNA microscope cell biology", "green leaf plant macro"],
  economy: ["Reserve Bank of India currency", "stock exchange finance building"],
  culture: ["Indian classical dance festival", "traditional diya lamp culture"],
  sports: ["cricket stadium match", "Olympic sports arena"],
  awards: ["golden trophy medal award", "nobel prize ceremony"],
  defence: ["Indian Air Force fighter jet", "naval ship radar defence"],
  environment: ["national park wildlife forest", "wind turbine solar energy"],
  transport: ["Indian Railways train bridge", "metro rail highway expressway"],
  agriculture: ["wheat farm field India", "green rice paddy agriculture"],
  current: ["newspaper headlines press conference", "summit conference hall"],
};

// Common Hindi GK proper nouns mapped to concise English Wikimedia search terms
const HINDI_ENTITY_MAP: Array<[string, string]> = [
  ["गंगा", "Ganga river India"],
  ["यमुना", "Yamuna river India"],
  ["गोदावरी", "Godavari river India"],
  ["कृष्णा", "Krishna river India"],
  ["कावेरी", "Kaveri river India"],
  ["नर्मदा", "Narmada river India"],
  ["ताप्ती", "Tapi river India"],
  ["ब्रह्मपुत्र", "Brahmaputra river"],
  ["सिंधु", "Indus river"],
  ["कोसी", "Kosi river"],
  ["नील", "Nile river"],
  ["अमेज़न", "Amazon river"],
  ["अमेजन", "Amazon river"],
  ["टिहरी", "Tehri dam Uttarakhand"],
  ["भाखड़ा", "Bhakra dam India"],
  ["हीराकुंड", "Hirakud dam Odisha"],
  ["सरदार सरोवर", "Sardar Sarovar dam"],
  ["एवरेस्ट", "Mount Everest"],
  ["कंचनजंगा", "Kanchenjunga peak"],
  ["हिमालय", "Himalaya mountains"],
  ["अरावली", "Aravalli range"],
  ["ताजमहल", "Taj Mahal Agra"],
  ["ताज महल", "Taj Mahal Agra"],
  ["लाल किला", "Red Fort Delhi"],
  ["कुतुब मीनार", "Qutub Minar Delhi"],
  ["इंडिया गेट", "India Gate Delhi"],
  ["संसद", "Parliament of India"],
  ["सुप्रीम कोर्ट", "Supreme Court of India"],
  ["चंद्रयान", "Chandrayaan ISRO"],
  ["इसरो", "ISRO rocket"],
  ["मंगल", "Mars planet"],
  ["शनि", "Saturn planet"],
  ["सूर्य", "Sun solar flare"],
  ["चाँद", "Moon craters"],
  ["चांद", "Moon craters"],
  ["वंदे भारत", "Vande Bharat Express"],
  ["बुलेट ट्रेन", "Shinkansen bullet train"],
  ["राफेल", "Dassault Rafale jet"],
  ["ब्रह्मोस", "BrahMos missile"],
  ["भारत रत्न", "Bharat Ratna medal"],
  ["नोबेल", "Nobel Prize medal"],
  ["हवा महल", "Hawa Mahal Jaipur"],
  ["चारमीनार", "Charminar Hyderabad"],
  ["कोणार्क", "Konark Sun Temple"],
  ["अजंता", "Ajanta Caves"],
  ["एलोरा", "Ellora Caves"],
];

const EXCLUDE_TITLE_RE =
  /\b(icon|logo|flag|coat[_ ]of[_ ]arms|diagram|chart|locator|seal|stamp|signature|coin|vector|symbol|emblem|banner|poster|pdf|djvu)\b/i;

const LATIN_STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "what", "which", "where",
  "when", "who", "whom", "whose", "into", "over", "under", "about", "india", "indian",
  "largest", "longest", "highest", "smallest", "first", "last", "known", "called",
  "located", "situated", "river", "state", "capital", "city", "country", "year",
  "many", "most", "much", "very", "name", "type", "part", "form", "unit", "also",
]);

type WikimediaPage = {
  pageid?: number;
  title?: string;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    width?: number;
    height?: number;
    thumbwidth?: number;
    thumbheight?: number;
    mime?: string;
  }>;
};

function mimeToExt(mime: string): string {
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return ".jpg";
}

function extToMime(filePath: string): string {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

function buildSearchQueries(
  question: string,
  scene: SceneType,
  answerText?: string,
): string[] {
  const queries: string[] = [];
  const combined = `${question} ${answerText ?? ""}`.trim();
  const lowerCombined = combined.toLowerCase();

  // 1) Known Hindi entities -> crisp English Wikimedia query
  for (const [hiTerm, enQuery] of HINDI_ENTITY_MAP) {
    if (combined.includes(hiTerm)) {
      queries.push(enQuery);
      if (queries.length >= 2) break;
    }
  }

  // 2) Specific English subject tokens from question/answer + scene noun
  const latinTokens = (lowerCombined.match(/[a-z][a-z0-9]{2,}/g) ?? []).filter(
    (tok) => !LATIN_STOPWORDS.has(tok),
  );
  if (latinTokens.length > 0) {
    const uniqueTokens = Array.from(new Set(latinTokens)).slice(0, 3);
    const topicWord = scene === "general" ? "" : scene;
    const subjectQuery = [uniqueTokens.join(" "), topicWord].filter(Boolean).join(" ").trim();
    if (subjectQuery) {
      queries.push(subjectQuery);
    }
  }

  // 3) Scene-level landscape/photo fallbacks
  const hints = SCENE_SEARCH_HINTS[scene] ?? SCENE_SEARCH_HINTS.general;
  for (const h of hints) {
    queries.push(h);
  }

  return Array.from(new Set(queries)).slice(0, 4);
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json,image/*",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function searchWikimediaCandidates(
  query: string,
  scene: SceneType,
  timeoutMs: number,
): Promise<Array<{key: string; url: string; mime: string}>> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "1024",
    origin: "*",
  });

  const apiUrl = `${WIKIMEDIA_API_ENDPOINT}?${params.toString()}`;
  const res = await fetchWithTimeout(apiUrl, timeoutMs);
  if (!res.ok) return [];

  const data = (await res.json()) as {
    query?: {pages?: Record<string, WikimediaPage>};
  };
  const pages = Object.values(data.query?.pages ?? {});
  const results: Array<{key: string; url: string; mime: string}> = [];

  for (const page of pages) {
    const title = page.title ?? "";
    if (!title) continue;
    if (scene !== "map" && EXCLUDE_TITLE_RE.test(title)) continue;
    if (scene === "map" && /\b(icon|logo|flag|stamp|signature|pdf|djvu)\b/i.test(title)) continue;

    const info = page.imageinfo?.[0];
    if (!info) continue;
    const mime = (info.mime ?? "").toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(mime)) continue;

    const width = info.thumbwidth ?? info.width ?? 0;
    const height = info.thumbheight ?? info.height ?? 0;
    if (width < 480 || height < 320) continue;
    const ratio = width / Math.max(1, height);
    if (ratio < 0.9 || ratio > 2.6) continue;

    const url = info.thumburl ?? info.url;
    if (!url || !/^https?:\/\//i.test(url)) continue;

    results.push({
      key: `${title.toLowerCase()}|${url}`,
      url,
      mime,
    });
  }

  return results;
}

async function readOrDownloadAsDataUri(
  url: string,
  mime: string,
  cacheDir: string | null | undefined,
  timeoutMs: number,
): Promise<string | null> {
  const hash = createHash("sha1").update(url).digest("hex");
  const ext = mimeToExt(mime);
  const cacheFilePath = cacheDir ? path.join(cacheDir, `${hash}${ext}`) : null;

  if (cacheFilePath) {
    try {
      const cached = await readFile(cacheFilePath);
      if (cached.byteLength > 0 && cached.byteLength <= MAX_IMAGE_BYTES) {
        return `data:${extToMime(cacheFilePath)};base64,${cached.toString("base64")}`;
      }
    } catch {
      // Cache miss — proceed to download
    }
  }

  const res = await fetchWithTimeout(url, timeoutMs);
  if (!res.ok) return null;

  const contentType = (res.headers.get("content-type") ?? mime).split(";")[0].trim().toLowerCase();
  const safeMime = ALLOWED_MIME_TYPES.has(contentType) ? contentType : mime;

  const arrayBuf = await res.arrayBuffer();
  if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_IMAGE_BYTES) {
    return null;
  }

  const bytes = new Uint8Array(arrayBuf);
  if (cacheDir && cacheFilePath) {
    try {
      await mkdir(cacheDir, {recursive: true});
      await writeFile(cacheFilePath, bytes);
    } catch {
      // Non-fatal cache write failure
    }
  }

  return `data:${safeMime};base64,${Buffer.from(arrayBuf).toString("base64")}`;
}

/**
 * Fetches a unique, landscape-friendly, real Wikimedia Commons bitmap photo for a GK question.
 * Returns a Remotion-safe `data:image/...;base64,...` URI (no raw `file://` URL needed on Windows).
 * Never throws: returns `null` when offline, timed out, or no unused photo is found.
 */
export async function fetchAutoRealPhotoForQuestion({
  question,
  scene,
  answerText,
  usedUrls,
  cacheDir,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: {
  question: string;
  scene?: SceneType;
  answerText?: string;
  usedUrls: Set<string>;
  cacheDir?: string | null;
  timeoutMs?: number;
}): Promise<string | null> {
  try {
    const resolvedScene: SceneType = scene ?? detectSceneFromQuestion(question);
    const queries = buildSearchQueries(question, resolvedScene, answerText);

    for (const query of queries) {
      let candidates: Array<{key: string; url: string; mime: string}> = [];
      try {
        candidates = await searchWikimediaCandidates(query, resolvedScene, timeoutMs);
      } catch {
        continue;
      }

      for (const candidate of candidates) {
        if (usedUrls.has(candidate.key) || usedUrls.has(candidate.url)) {
          continue;
        }
        try {
          const dataUri = await readOrDownloadAsDataUri(
            candidate.url,
            candidate.mime,
            cacheDir,
            timeoutMs,
          );
          if (dataUri) {
            usedUrls.add(candidate.key);
            usedUrls.add(candidate.url);
            return dataUri;
          }
        } catch {
          // Try next candidate
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}
