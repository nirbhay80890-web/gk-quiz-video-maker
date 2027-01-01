# GK Quiz Video Maker — Project Notes

## Current State (`v0.10.0`, branch `main`)
- Repo: `nirbhay80890-web/gk-quiz-video-maker`
- CI Workflow: `.github/workflows/build-windows.yml` (Windows x64 Squirrel `Setup.exe`, bundled browser/compositor/ffmpeg, live integration render test -> GitHub Release `part-11-v0.10.0`)
- CI Sample MP4: `sample-5q-rivers-v0.10.0.mp4` (`hi-IN-MadhurNeural` male voice + `Explanation` ON)

## Implemented Features
- **v0.1.0–v0.2.0**: Electron + Remotion x64 app, CSV/TSV (UTF-8 BOM, quoted commas), Hindi errors/warnings, live `@remotion/player` preview, progress % + Cancel, two-pass `-14 LUFS`.
- **v0.3.0–v0.3.2**: `hi-IN-SwaraNeural` prosody sliders (schema `0.4.0`), `wordBoundaryEnabled` sync + silence trim, pure Remotion animations, Safar e Success logo header + upload, confetti reveal, `प्रश्न 1` toggle (OFF default).
- **v0.4.0**: 8 distinct templates (`TV Quiz Show`, `Neon`, `Chalkboard`, `Exam Paper`, `Minimal White`, `Tiranga`, `Space`, `Sports Scoreboard`), bundled Devanagari fonts (`Noto Sans`, `Noto Serif`, `Kalam`), visual template picker, Frame 0 logo+title, 1.5× Intro/Outro logo (`306px`), clearer unspoken options (`0.66`), long question auto-fit (`44px` at 146–200 chars), `-10%` speed (`+28/+24/+26/+22/+20`).
- **v0.5.0**: Batch split queue (`src/batch-utils.ts` + folder picker + `Open Folder`), 4 CC0 1.0 music tracks (`LICENSE-MUSIC.md`), volume slider (`0–100%`, default `50%` with speech ducking), custom music file picker, transition `whoosh.wav` SFX.
- **v0.6.0–v0.6.1**:
  - Voice selector: `hi-IN-SwaraNeural` (Female) / `hi-IN-MadhurNeural` (Male)
  - Custom recorded Intro & Outro audio pickers (processed through `processSpeechClip`)
  - Optional CSV `Explanation` 7th column + `Explanation` toggle (default **OFF**; shown & spoken after correct answer when ON)
  - Larger options font (`stack`: up to `62px`, `2×2`: up to `54px`)
  - `v0.6.1`: Explanation font >= `42px` (`46px` short / `42px` min on `1080×1920`), bigger `सही जवाब` bar (`42–54px`), Question card shrinks cleanly during Explanation phase while keeping bottom 20% safe zone empty
- **v0.7.0 (`part-5-v0.7.0`, `51de248`)**:
  - Channel profiles (`src/profiles.ts`) saved in `localStorage` with dropdown, Save, and Delete in `App.tsx`.
  - "Options shuffle करो" toggle (default OFF, `src/shuffle.ts`) applied before both single and batch renders.
  - `main.ts` writes matching `<mp4-name>.txt` (title, short description, 5 hashtags) after successful render.
- **v0.7.1 (`part-5-v0.7.1`, `2c6aaa8`)**:
  - Batch Split placeholders (`{part}`, `{total}`, `{from}`, `{to}`) in `introText`, `outroText`, and `title` (common text with placeholders stays saved in Channel profile).
  - Optional per-video intro/outro textboxes (one line = one video, fallback to common text), Part 1/2/3... mapping list, and recorded Intro/Outro audio override warning.
- **v0.8.0 (`part-6-v0.8.0`, `7348a87`)**:
  - `1080×1920` thumbnail (`remotion/QuizThumbnail.tsx` via `renderStill`): "Thumbnail बनाएँ" button for single video and automatic Part-numbered PNG beside each batch video.
  - Countdown option: `3`, `5`, or `10` seconds (default `3s`), saved in Channel profile.
  - सवाल history चेतावनी (`src/question-history.ts`): local duplicate detection with non-blocking warning.
  - Batch no-overwrite: appends `-2`, `-3`, etc. when an output file already exists.
- **v0.9.0–v0.9.3**:
  - Offline whole-word question-text-only topic detection (`remotion/backgrounds/detect-topic.ts`) ignoring substrings (`गंगाधर`, `पद्मासन`) and false-positive phrases (`पी.वी. सिंधु`, `सिंधु घाटी सभ्यता`, `संगम साहित्य`).
  - Pure SVG golden-morning 6-layer parallax `RiverBackground` + `DefaultBackground` + per-question topic dropdown, compact river question card, solid opaque option cards.
- **v0.10.0 (`part-11-v0.10.0`)**:
  - **Thumbnail topic image upload** (PNG/JPG/WebP picker, preview, remove; single + batch): 9:16 places image above title with smaller logo (unchanged when omitted); 16:9 places title left and topic image right.
  - **16:9 (`1920×1080`) Long Video layout**: `9:16 Shorts / 16:9 Long` selector (default `9:16`, saved in channel profile), dedicated `HORIZONTAL_LAYOUT` (question top, 2×2 options, timer/answer/explanation bottom), separate 16:9 fit check/warnings, `RiverBackgroundHorizontal`, dynamic `DefaultBackground` / 8 templates / live preview. 9:16 verified byte-for-byte identical via SHA256.

- **v0.10.1 (`v0.10.1`)**:
  - Hindi-safe batch filename slugs (`toSafeSlug` preserves Unicode letters & matras) + auto-saved `gkquiz.draft.v1` draft (`csvText`, `titleText`, `introText`, `outroText`).
  - Loudness pass failure returns `loudnessWarning` shown in UI; batch collects thumbnail & loudness warnings and displays them together after finishing.
  - CI workflow uses `npm ci`, triggers only on `v*` tags / `workflow_dispatch`, and publishes non-prerelease releases from the tag without hardcoded `part-11`/`v0.10.0`.

## Remaining (Not Started)
- All planned core features implemented.

## Key Constraints
- Keep `npm_config_allow_git=all` in CI install; never remove `-vn` from ffmpeg `loudnorm` measurement pass.
- No CSS animations/transitions in Remotion components; no explicit `from={0}` on `<Sequence>`.
