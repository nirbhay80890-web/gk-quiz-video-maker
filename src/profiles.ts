import type {BgMusicTrackId} from "../remotion/music";
import type {
  AspectRatio,
  CountdownSeconds,
  TemplateId,
  VoiceId,
  VoicePresets,
} from "../remotion/types";

export type ChannelProfile = {
  id: string;
  name: string;
  templateId: TemplateId;
  voiceId: VoiceId;
  voicePresets: VoicePresets;
  countdownSeconds?: CountdownSeconds;
  aspectRatio?: AspectRatio;
  brandLogoSrc: string;
  brandName: string;
  introText: string;
  outroText: string;
  customIntroAudioPath: string | null;
  customIntroAudioName: string | null;
  customOutroAudioPath: string | null;
  customOutroAudioName: string | null;
  bgMusicEnabled: boolean;
  bgMusicTrackId: BgMusicTrackId;
  customMusicPath: string | null;
  customMusicName: string | null;
  bgMusicVolume: number;
  transitionSoundEnabled: boolean;
};

const STORAGE_KEY = "gkquiz.channelProfiles.v1";

export function loadProfiles(): ChannelProfile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChannelProfile[]) : [];
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: ChannelProfile[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // ignore storage quota errors
  }
}

export function upsertProfile(
  existing: ChannelProfile[],
  profile: Omit<ChannelProfile, "id"> & {id?: string},
): {profiles: ChannelProfile[]; saved: ChannelProfile} {
  const cleanName = profile.name.trim();
  const byName = existing.find((p) => p.name.toLowerCase() === cleanName.toLowerCase());
  const id = profile.id ?? byName?.id ?? `prof-${Date.now()}`;
  const saved: ChannelProfile = {...profile, id, name: cleanName};
  const next = existing.some((p) => p.id === id)
    ? existing.map((p) => (p.id === id ? saved : p))
    : [...existing, saved];
  saveProfiles(next);
  return {profiles: next, saved};
}

export function deleteProfile(
  existing: ChannelProfile[],
  id: string,
): ChannelProfile[] {
  const next = existing.filter((p) => p.id !== id);
  saveProfiles(next);
  return next;
}
