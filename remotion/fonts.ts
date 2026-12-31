import {continueRender, delayRender, staticFile} from "remotion";

let fontsLoadPromise: Promise<void> | null = null;

type FontSpec = {
  family: string;
  file: string;
  weight: string;
  style?: string;
};

const BUNDLED_FONTS: FontSpec[] = [
  {family: "Noto Sans Devanagari", file: "fonts/NotoSansDevanagari-Regular.ttf", weight: "400"},
  {family: "Noto Sans Devanagari", file: "fonts/NotoSansDevanagari-SemiBold.ttf", weight: "600"},
  {family: "Noto Sans Devanagari", file: "fonts/NotoSansDevanagari-Bold.ttf", weight: "700"},
  {family: "Noto Sans Devanagari", file: "fonts/NotoSansDevanagari-ExtraBold.ttf", weight: "800"},
  {family: "Noto Serif Devanagari", file: "fonts/NotoSerifDevanagari-Regular.ttf", weight: "400"},
  {family: "Noto Serif Devanagari", file: "fonts/NotoSerifDevanagari-Bold.ttf", weight: "700"},
  {family: "Noto Serif Devanagari", file: "fonts/NotoSerifDevanagari-Bold.ttf", weight: "800"},
  {family: "Kalam", file: "fonts/Kalam-Regular.ttf", weight: "400"},
  {family: "Kalam", file: "fonts/Kalam-Bold.ttf", weight: "700"},
  {family: "Kalam", file: "fonts/Kalam-Bold.ttf", weight: "800"},
  {family: "Noto Sans", file: "fonts/NotoSans-Regular.ttf", weight: "400"},
  {family: "Noto Sans", file: "fonts/NotoSans-Bold.ttf", weight: "700"},
  {family: "Noto Sans", file: "fonts/NotoSans-ExtraBold.ttf", weight: "800"},
];

export const QUIZ_FONT_SANS = '"Noto Sans Devanagari", "Noto Sans", sans-serif';
export const QUIZ_FONT_SERIF = '"Noto Serif Devanagari", "Noto Sans Devanagari", serif';
export const QUIZ_FONT_CHALK = '"Kalam", "Noto Sans Devanagari", cursive';
export const QUIZ_FONT_FAMILY = QUIZ_FONT_SANS;

export function ensureQuizFontsLoaded(isPreview = false): Promise<void> {
  if (isPreview) {
    return document.fonts.ready.then(() => undefined);
  }

  if (fontsLoadPromise) {
    return fontsLoadPromise;
  }

  fontsLoadPromise = (async () => {
    const handle = delayRender("Loading bundled Hindi & Latin fonts");
    try {
      const faces = BUNDLED_FONTS.map(
        (spec) =>
          new FontFace(spec.family, `url("${staticFile(spec.file)}") format("truetype")`, {
            weight: spec.weight,
            style: spec.style ?? "normal",
            display: "block",
          }),
      );

      const loaded = await Promise.all(faces.map((f) => f.load()));
      for (const face of loaded) {
        document.fonts.add(face);
      }
      await document.fonts.ready;
    } catch (err) {
      console.error("Failed to load bundled fonts:", err);
      throw err;
    } finally {
      continueRender(handle);
    }
  })();

  return fontsLoadPromise;
}
