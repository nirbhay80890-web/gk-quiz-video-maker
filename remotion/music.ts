export type BuiltinMusicTrackId =
  | "quiz-bg"
  | "study-lofi"
  | "bright-discovery"
  | "epic-countdown";

export type BgMusicTrackId = BuiltinMusicTrackId | "custom";

export type MusicTrackMeta = {
  id: BuiltinMusicTrackId;
  name: string;
  hindiTag: string;
  bpm: number;
  durationSec: number;
  file: string;
  licenseName: string;
  licenseUrl: string;
  detailsUrl: string;
};

export const CC0_LICENSE_URL = "https://creativecommons.org/publicdomain/zero/1.0/";
export const REPO_MUSIC_LICENSE_URL =
  "https://github.com/nirbhay80890-web/gk-quiz-video-maker/blob/main/LICENSE-MUSIC.md";

export const BUILTIN_MUSIC_TRACKS: MusicTrackMeta[] = [
  {
    id: "quiz-bg",
    name: "Calm Studio Quiz",
    hindiTag: "शांत स्टूडियो · Marimba",
    bpm: 105,
    durationSec: 18.29,
    file: "music/quiz-bg.wav",
    licenseName: "CC0 1.0 (Monetize Safe)",
    licenseUrl: CC0_LICENSE_URL,
    detailsUrl: REPO_MUSIC_LICENSE_URL,
  },
  {
    id: "study-lofi",
    name: "Focus Lo-Fi Breeze",
    hindiTag: "सॉफ़्ट पढ़ाई · Rhodes",
    bpm: 84,
    durationSec: 11.43,
    file: "music/study-lofi.wav",
    licenseName: "CC0 1.0 (Monetize Safe)",
    licenseUrl: CC0_LICENSE_URL,
    detailsUrl: REPO_MUSIC_LICENSE_URL,
  },
  {
    id: "bright-discovery",
    name: "Bright GK Discovery",
    hindiTag: "खुशमिज़ाज · Kalimba",
    bpm: 116,
    durationSec: 16.55,
    file: "music/bright-discovery.wav",
    licenseName: "CC0 1.0 (Monetize Safe)",
    licenseUrl: CC0_LICENSE_URL,
    detailsUrl: REPO_MUSIC_LICENSE_URL,
  },
  {
    id: "epic-countdown",
    name: "Soft Focus Tension",
    hindiTag: "क्विज़ जोश · Strings",
    bpm: 96,
    durationSec: 20.0,
    file: "music/epic-countdown.wav",
    licenseName: "CC0 1.0 (Monetize Safe)",
    licenseUrl: CC0_LICENSE_URL,
    detailsUrl: REPO_MUSIC_LICENSE_URL,
  },
];

export const DEFAULT_MUSIC_TRACK_ID: BuiltinMusicTrackId = "quiz-bg";
export const DEFAULT_BG_MUSIC_VOLUME = 50; // 0..100 (50 = proven gentle v0.4.0 level)
export const DEFAULT_TRANSITION_SFX_STATIC = "sfx/whoosh.wav";

export function getBuiltinMusicTrack(id?: string): MusicTrackMeta {
  return BUILTIN_MUSIC_TRACKS.find((t) => t.id === id) ?? BUILTIN_MUSIC_TRACKS[0];
}
