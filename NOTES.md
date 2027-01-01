# GK Quiz Video Maker — Project Notes

## Current State (`v0.9.0`, branch `main`)
- Repo: `nirbhay80890-web/gk-quiz-video-maker`
- CI Workflow: `.github/workflows/build-windows.yml` (Windows x64 Squirrel `Setup.exe`, bundled browser/compositor/ffmpeg, live integration render test -> GitHub Release `part-7-v0.9.0`)
- CI Sample MP4: `sample-5q-rivers-v0.9.0.mp4` (`hi-IN-MadhurNeural` male voice + `Explanation` ON)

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
- **v0.9.0 (`part-7-v0.9.0`)**:
  - Offline question-text-only topic detection + separate SVG frame-driven backgrounds under `remotion/backgrounds/` (`RiverBackground` with flowing water, boat, swaying trees, clouds + `DefaultBackground`) with light dark overlay across all 8 templates.
  - Per-question topic dropdown override added in `App.tsx` (without changing audio/CSV/other features).

## Remaining (Not Started)
- Thumbnail में topic image upload
- 16:9 long video layout

## Key Constraints
- Keep `npm_config_allow_git=all` in CI install; never remove `-vn` from ffmpeg `loudnorm` measurement pass.
- No CSS animations/transitions in Remotion components; no explicit `from={0}` on `<Sequence>`.
