# GK Quiz Video Maker — Project Notes

## Current State (`v0.6.1`, branch `main`)
- Repo: `nirbhay80890-web/gk-quiz-video-maker`
- CI Workflow: `.github/workflows/build-windows.yml` (Windows x64 Squirrel `Setup.exe`, bundled browser/compositor/ffmpeg, live integration render test -> GitHub Release `part-4-v0.6.1`)
- CI Sample MP4: `sample-5q-rivers-v0.6.1.mp4` (`hi-IN-MadhurNeural` male voice + `Explanation` ON)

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

## Remaining (Not Started)
- 16:9 landscape layout
- Thumbnail generator / any extra UI polish requested by user
- Final installer QA on Windows 11 Snapdragon (ARM64 via x64 emulation)

## Key Constraints
- Keep `npm_config_allow_git=all` in CI install; never remove `-vn` from ffmpeg `loudnorm` measurement pass.
- No CSS animations/transitions in Remotion components; no explicit `from={0}` on `<Sequence>`.

## v0.7.0 (`part-5-v0.7.0`)
- Channel profiles (`src/profiles.ts`) saved in `localStorage` with dropdown, Save, and Delete in `App.tsx`.
- "Options shuffle करो" toggle (default OFF, `src/shuffle.ts`) applied before both single and batch renders.
- `main.ts` writes matching `<mp4-name>.txt` (title, short description, 5 hashtags) after successful render.
