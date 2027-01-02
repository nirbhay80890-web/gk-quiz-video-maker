import {createHash} from "node:crypto";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import {detectSceneFromQuestion} from "../remotion/scenes/detect-scene";
import type {SceneType} from "../remotion/types";

const WIKIMEDIA_API_ENDPOINT = "https://commons.wikimedia.org/w/api.php";
const UNSPLASH_API_ENDPOINT = "https://api.unsplash.com/search/photos";
const USER_AGENT =
  "GKQuizVideoMaker/1.0 (https://github.com/nirbhay80890-web/gk-quiz-video-maker; electron-desktop)";
const DEFAULT_TIMEOUT_MS = 7000;
const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024; // 2.5 MB cap for Remotion props safety
const ALLOWED_DOWNLOAD_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_WIKIMEDIA_MIME_TYPES = new Set(["image/jpeg"]);

const SCENE_SEARCH_HINTS: Record<SceneType, string[]> = {
  river: ["Indian river", "river landscape India", "waterfall river"],
  dam: ["dam reservoir India", "hydroelectric dam"],
  sea: ["ocean sea coast", "blue sea beach"],
  mountain: ["Himalaya mountain", "snow mountain peak"],
  space: ["rocket launch space", "planet galaxy NASA"],
  tech: ["computer circuit board", "technology server"],
  history: ["India historical fort", "ancient monument India"],
  general: ["India heritage landscape", "world globe"],
  polity: ["Parliament of India", "Supreme Court of India"],
  map: ["India map atlas", "vintage compass map"],
  physics: ["physics prism light", "electricity experiment"],
  chemistry: ["chemistry laboratory flask", "science test tubes"],
  biology: ["DNA microscope cell", "green leaf macro"],
  economy: ["Reserve Bank of India", "stock exchange finance"],
  culture: ["Indian classical dance", "traditional diya festival"],
  sports: ["cricket stadium match", "Olympic stadium"],
  awards: ["golden trophy medal", "Nobel Prize ceremony"],
  defence: ["Indian Air Force jet", "naval ship defence"],
  environment: ["national park India", "wind turbine solar"],
  transport: ["Indian Railways train", "metro rail bridge"],
  agriculture: ["wheat field India", "rice paddy agriculture"],
  current: ["press conference hall", "international summit"],
};

// MariaDB-backed Commons categories (bypass CirrusSearch completely when search is busy!)
const SCENE_COMMONS_CATEGORIES: Record<SceneType, string[]> = {
  river: ["Category:Rivers_of_India", "Category:Waterfalls_of_India"],
  dam: ["Category:Dams_in_India"],
  sea: ["Category:Coasts_of_India", "Category:Oceans"],
  mountain: ["Category:Himalayas", "Category:Mountains_of_India"],
  space: ["Category:Space_missions", "Category:Rockets"],
  tech: ["Category:Integrated_circuits", "Category:Supercomputers"],
  history: ["Category:Forts_in_India", "Category:Historical_monuments_in_India"],
  general: ["Category:Geography_of_India", "Category:World_Heritage_Sites_in_India"],
  polity: ["Category:Parliament_of_India", "Category:Supreme_Court_of_India"],
  map: ["Category:Maps_of_India"],
  physics: ["Category:Physics_experiments"],
  chemistry: ["Category:Chemistry_laboratories"],
  biology: ["Category:Microscopy"],
  economy: ["Category:Reserve_Bank_of_India", "Category:Banknotes_of_India"],
  culture: ["Category:Festivals_in_India", "Category:Classical_dances_of_India"],
  sports: ["Category:Cricket_stadiums_in_India", "Category:Sports_in_India"],
  awards: ["Category:Medals", "Category:Trophies"],
  defence: ["Category:Indian_Air_Force", "Category:Indian_Navy"],
  environment: ["Category:National_parks_of_India", "Category:Wind_turbines"],
  transport: ["Category:Trains_of_India", "Category:Bridges_in_India"],
  agriculture: ["Category:Agriculture_in_India"],
  current: ["Category:Conferences_in_India"],
};

// Common Hindi GK proper nouns mapped to short English Wikimedia search terms
const HINDI_ENTITY_MAP: Array<[string, string]> = [
  ["गंगा", "Ganga river"],
  ["यमुना", "Yamuna river"],
  ["गोदावरी", "Godavari river"],
  ["कृष्णा", "Krishna river"],
  ["कावेरी", "Kaveri river"],
  ["नर्मदा", "Narmada river"],
  ["ताप्ती", "Tapi river"],
  ["ब्रह्मपुत्र", "Brahmaputra river"],
  ["सिंधु", "Indus river"],
  ["कोसी", "Kosi river"],
  ["नील", "Nile river"],
  ["अमेज़न", "Amazon river"],
  ["अमेजन", "Amazon river"],
  ["टिहरी", "Tehri dam"],
  ["भाखड़ा", "Bhakra dam"],
  ["हीराकुंड", "Hirakud dam"],
  ["सरदार सरोवर", "Sardar Sarovar dam"],
  ["एवरेस्ट", "Mount Everest"],
  ["कंचनजंगा", "Kanchenjunga peak"],
  ["हिमालय", "Himalaya mountains"],
  ["अरावली", "Aravalli range"],
  ["ताजमहल", "Taj Mahal"],
  ["ताज महल", "Taj Mahal"],
  ["लाल किला", "Red Fort Delhi"],
  ["कुतुब मीनार", "Qutub Minar"],
  ["इंडिया गेट", "India Gate Delhi"],
  ["संसद", "Parliament of India"],
  ["सुप्रीम कोर्ट", "Supreme Court of India"],
  ["चंद्रयान", "Chandrayaan ISRO"],
  ["इसरो", "ISRO rocket"],
  ["मंगल", "Mars planet"],
  ["शनि", "Saturn planet"],
  ["सूर्य", "Sun solar"],
  ["चाँद", "Moon craters"],
  ["चांद", "Moon craters"],
  ["वंदे भारत", "Vande Bharat Express"],
  ["बुलेट ट्रेन", "Shinkansen train"],
  ["राफेल", "Dassault Rafale"],
  ["ब्रह्मोस", "BrahMos missile"],
  ["भारत रत्न", "Bharat Ratna"],
  ["नोबेल", "Nobel Prize medal"],
  ["हवा महल", "Hawa Mahal Jaipur"],
  ["चारमीनार", "Charminar Hyderabad"],
  ["कोणार्क", "Konark Sun Temple"],
  ["अजंता", "Ajanta Caves"],
  ["एलोरा", "Ellora Caves"],
];

const EXCLUDE_TITLE_RE =
  /\b(map|chart|diagram|table|graph|basin|locator|district|census|list|logo|flag|coat|seal|icon|symbol|plan|schema|sketch|drawing|poster|stamp|coin|emblem|blank|outline|hydrograph|watershed|tributaries|signature|vector|banner|pdf|djvu)\b/i;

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

type CandidatePhoto = {key: string; url: string; mime: string};

export type AutoPhotoResult = {
  dataUri: string | null;
  reason?: string;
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

function formatErrorReason(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "AbortError") return "timeout";
    return err.message.slice(0, 60);
  }
  return "network error";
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
    const uniqueTokens = Array.from(new Set(latinTokens)).slice(0, 2);
    const topicWord = scene === "general" ? "" : scene;
    const subjectQuery = [uniqueTokens.join(" "), topicWord].filter(Boolean).join(" ").trim();
    if (subjectQuery) {
      queries.push(subjectQuery);
    }
  }

  // 3) Short English topic fallbacks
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
      redirect: "follow",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json,image/*",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithOneRetry(
  url: string,
  timeoutMs: number,
): Promise<Response> {
  try {
    const res = await fetchWithTimeout(url, timeoutMs);
    if (res.status >= 500 || res.status === 429) {
      return await fetchWithTimeout(url, timeoutMs);
    }
    return res;
  } catch {
    return await fetchWithTimeout(url, timeoutMs);
  }
}

function extractCandidates(
  pages: WikimediaPage[],
  _scene: SceneType,
): CandidatePhoto[] {
  const results: CandidatePhoto[] = [];

  for (const page of pages) {
    const title = page.title ?? "";
    if (!title) continue;
    // Always exclude charts, maps, diagrams, basins, tables, logos, etc. so only real photos are used
    if (EXCLUDE_TITLE_RE.test(title)) continue;

    const info = page.imageinfo?.[0];
    if (!info) continue;
    const mime = (info.mime ?? "").toLowerCase();
    // Strictly real JPEG photos only on Wikimedia fallback
    if (!ALLOWED_WIKIMEDIA_MIME_TYPES.has(mime)) continue;

    const width = info.thumbwidth ?? info.width ?? 0;
    const height = info.thumbheight ?? info.height ?? 0;
    if (width < 480 || height < 280) continue;
    const ratio = width / Math.max(1, height);
    if (ratio < 1.15 || ratio > 2.2) continue;

    const url = info.thumburl ?? info.url;
    if (!url || !/^https?:\/\//i.test(url)) continue;

    results.push({
      key: `${title.toLowerCase()}|${url}`,
      url,
      mime: "image/jpeg",
    });
  }

  return results;
}

async function searchUnsplashCandidates(
  query: string,
  accessKey: string,
  timeoutMs: number,
): Promise<{candidates: CandidatePhoto[]; reason?: string}> {
  const params = new URLSearchParams({
    query,
    orientation: "landscape",
    per_page: "10",
    content_filter: "high",
  });
  const apiUrl = `${UNSPLASH_API_ENDPOINT}?${params.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(apiUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        "Accept-Version": "v1",
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
    });
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    return {candidates: [], reason: `Unsplash HTTP ${res.status}`};
  }

  const data = (await res.json()) as {
    results?: Array<{
      id?: string;
      urls?: {regular?: string};
    }>;
  };
  const candidates: CandidatePhoto[] = [];
  for (const item of data.results ?? []) {
    const url = item.urls?.regular;
    if (!url || !/^https?:\/\//i.test(url)) continue;
    candidates.push({
      key: `unsplash:${item.id ?? url}`,
      url,
      mime: "image/jpeg",
    });
  }
  if (candidates.length === 0) {
    return {candidates: [], reason: `Unsplash 0 results for "${query}"`};
  }
  return {candidates};
}

async function searchWikimediaCandidates(
  query: string,
  scene: SceneType,
  timeoutMs: number,
): Promise<{candidates: CandidatePhoto[]; reason?: string}> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: query,
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "960",
  });

  const apiUrl = `${WIKIMEDIA_API_ENDPOINT}?${params.toString()}`;
  const res = await fetchWithOneRetry(apiUrl, timeoutMs);
  if (!res.ok) {
    return {candidates: [], reason: `HTTP ${res.status}`};
  }

  const data = (await res.json()) as {
    error?: {code?: string; info?: string};
    query?: {pages?: Record<string, WikimediaPage>};
  };
  if (data.error?.code) {
    return {candidates: [], reason: data.error.code};
  }

  const pages = Object.values(data.query?.pages ?? {});
  const candidates = extractCandidates(pages, scene);
  if (candidates.length === 0) {
    return {candidates: [], reason: `0 results for "${query}"`};
  }
  return {candidates};
}

async function fetchCategoryCandidates(
  categoryTitle: string,
  scene: SceneType,
  timeoutMs: number,
): Promise<{candidates: CandidatePhoto[]; reason?: string}> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "categorymembers",
    gcmtype: "file",
    gcmtitle: categoryTitle,
    gcmlimit: "30",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "960",
  });

  const apiUrl = `${WIKIMEDIA_API_ENDPOINT}?${params.toString()}`;
  const res = await fetchWithOneRetry(apiUrl, timeoutMs);
  if (!res.ok) {
    return {candidates: [], reason: `HTTP ${res.status}`};
  }

  const data = (await res.json()) as {
    error?: {code?: string};
    query?: {pages?: Record<string, WikimediaPage>};
  };
  if (data.error?.code) {
    return {candidates: [], reason: data.error.code};
  }

  const pages = Object.values(data.query?.pages ?? {});
  const candidates = extractCandidates(pages, scene);
  if (candidates.length === 0) {
    return {candidates: [], reason: `0 files in ${categoryTitle}`};
  }
  return {candidates};
}

async function readOrDownloadAsDataUri(
  url: string,
  mime: string,
  cacheDir: string | null | undefined,
  timeoutMs: number,
): Promise<{dataUri: string | null; reason?: string}> {
  const hash = createHash("sha1").update(url).digest("hex");
  const ext = mimeToExt(mime);
  const cacheFilePath = cacheDir ? path.join(cacheDir, `${hash}${ext}`) : null;

  if (cacheFilePath) {
    try {
      const cached = await readFile(cacheFilePath);
      if (cached.byteLength > 0 && cached.byteLength <= MAX_IMAGE_BYTES) {
        return {
          dataUri: `data:${extToMime(cacheFilePath)};base64,${cached.toString("base64")}`,
        };
      }
    } catch {
      // Cache miss — proceed to download
    }
  }

  const res = await fetchWithOneRetry(url, timeoutMs);
  if (!res.ok) return {dataUri: null, reason: `HTTP ${res.status} on image`};

  const contentType = (res.headers.get("content-type") ?? mime)
    .split(";")[0]
    .trim()
    .toLowerCase();
  const safeMime = ALLOWED_DOWNLOAD_MIME_TYPES.has(contentType) ? contentType : mime;

  const arrayBuf = await res.arrayBuffer();
  if (arrayBuf.byteLength === 0) {
    return {dataUri: null, reason: "empty image"};
  }
  if (arrayBuf.byteLength > MAX_IMAGE_BYTES) {
    return {dataUri: null, reason: "image > 2.5MB"};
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

  return {
    dataUri: `data:${safeMime};base64,${Buffer.from(arrayBuf).toString("base64")}`,
  };
}

async function tryPickUnusedCandidate(
  candidates: CandidatePhoto[],
  usedUrls: Set<string>,
  cacheDir: string | null | undefined,
  timeoutMs: number,
): Promise<{dataUri: string | null; reason?: string}> {
  let lastReason: string | undefined;
  for (const candidate of candidates) {
    if (usedUrls.has(candidate.key) || usedUrls.has(candidate.url)) {
      continue;
    }
    try {
      const dl = await readOrDownloadAsDataUri(
        candidate.url,
        candidate.mime,
        cacheDir,
        timeoutMs,
      );
      if (dl.dataUri) {
        usedUrls.add(candidate.key);
        usedUrls.add(candidate.url);
        return {dataUri: dl.dataUri};
      }
      lastReason = dl.reason ?? lastReason;
    } catch (err) {
      lastReason = formatErrorReason(err);
    }
  }
  return {dataUri: null, reason: lastReason};
}

/**
 * Fetches a unique, landscape-friendly, real HD photo for a GK question.
 * Priority:
 *   0) Unsplash API (when optional `unsplashAccessKey` is provided)
 *   1) Wikimedia Commons search (strictly JPEG real photos only, 1.15–2.2 ratio, strict blocklist)
 *   2) Wikimedia Commons MariaDB categorymembers fallback (JPEG-only, bypasses CirrusSearch busy errors)
 * Returns a Remotion-safe `data:image/...;base64,...` URI (no raw `file://` URL needed on Windows).
 * Never throws: returns `{dataUri: null, reason}` on offline/API/timeout errors.
 */
export async function fetchAutoRealPhotoForQuestion({
  question,
  scene,
  answerText,
  unsplashAccessKey,
  usedUrls,
  cacheDir,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: {
  question: string;
  scene?: SceneType;
  answerText?: string;
  unsplashAccessKey?: string;
  usedUrls: Set<string>;
  cacheDir?: string | null;
  timeoutMs?: number;
}): Promise<AutoPhotoResult> {
  let lastReason = "unknown error";
  try {
    const resolvedScene: SceneType = scene ?? detectSceneFromQuestion(question);
    const queries = buildSearchQueries(question, resolvedScene, answerText);
    const cleanUnsplashKey = (unsplashAccessKey ?? "").trim();

    // Step 0: Unsplash primary clean HD photos (when user supplies optional Access Key)
    if (cleanUnsplashKey) {
      for (const query of queries) {
        try {
          const uRes = await searchUnsplashCandidates(query, cleanUnsplashKey, timeoutMs);
          if (uRes.reason) {
            lastReason = uRes.reason;
            if (uRes.reason.includes("HTTP 401") || uRes.reason.includes("HTTP 403")) {
              break; // Invalid or rate-limited key — fall back immediately to Wikimedia JPEG
            }
          }
          if (uRes.candidates.length > 0) {
            const picked = await tryPickUnusedCandidate(
              uRes.candidates,
              usedUrls,
              cacheDir,
              timeoutMs,
            );
            if (picked.dataUri) return picked;
            if (picked.reason) lastReason = picked.reason;
          }
        } catch (err) {
          lastReason = formatErrorReason(err);
        }
      }
    }

    // Step 1: Try Wikimedia search queries (JPEG-only; skip remaining if CirrusSearch reports busy)
    let searchBusy = false;
    for (const query of queries) {
      if (searchBusy) break;
      try {
        const searchRes = await searchWikimediaCandidates(query, resolvedScene, timeoutMs);
        if (searchRes.reason) {
          lastReason = searchRes.reason;
          if (searchRes.reason.includes("cirrussearch-too-busy")) {
            searchBusy = true;
            break;
          }
        }
        if (searchRes.candidates.length > 0) {
          const picked = await tryPickUnusedCandidate(
            searchRes.candidates,
            usedUrls,
            cacheDir,
            timeoutMs,
          );
          if (picked.dataUri) return picked;
          if (picked.reason) lastReason = picked.reason;
        }
      } catch (err) {
        lastReason = formatErrorReason(err);
      }
    }

    // Step 2: Fast MariaDB Commons categorymembers fallback (JPEG-only; works even when CirrusSearch is busy!)
    const categories =
      SCENE_COMMONS_CATEGORIES[resolvedScene] ?? SCENE_COMMONS_CATEGORIES.general;
    for (const categoryTitle of categories) {
      try {
        const catRes = await fetchCategoryCandidates(categoryTitle, resolvedScene, timeoutMs);
        if (catRes.reason) lastReason = catRes.reason;
        if (catRes.candidates.length > 0) {
          const picked = await tryPickUnusedCandidate(
            catRes.candidates,
            usedUrls,
            cacheDir,
            timeoutMs,
          );
          if (picked.dataUri) return picked;
          if (picked.reason) lastReason = picked.reason;
        }
      } catch (err) {
        lastReason = formatErrorReason(err);
      }
    }

    return {dataUri: null, reason: lastReason};
  } catch (err) {
    return {dataUri: null, reason: formatErrorReason(err)};
  }
}
