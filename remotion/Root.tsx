import {Composition} from "remotion";
import {QuizThumbnail, type QuizThumbnailProps} from "./QuizThumbnail";
import {QuizVideo} from "./QuizVideo";
import {
  DEFAULT_BRAND_LOGO_STATIC,
  DEFAULT_BRAND_NAME,
  DEFAULT_VIDEO_TITLE,
} from "./layout";
import {
  DEFAULT_BG_MUSIC_STATIC,
  DEFAULT_TEMPLATE_ID,
  getDimensionsForAspectRatio,
  type QuizVideoProps,
} from "./types";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const emptyAudio = {src: "", durationSec: 1.5, words: []};

const defaultProps: QuizVideoProps = {
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
  templateId: DEFAULT_TEMPLATE_ID,
  readOptions: true,
  speakQuestionNumber: false,
  bgMusicEnabled: true,
  bgMusicFile: DEFAULT_BG_MUSIC_STATIC,
  bgMusicIsExternalUrl: false,
  bgMusicVolume: 50,
  transitionSoundEnabled: true,
  transitionSoundFile: "sfx/whoosh.wav",
  totalDurationFrames: 420,
  tickSoundFile: "sfx/tick.wav",
  dingSoundFile: "sfx/ding.wav",
  titleText: DEFAULT_VIDEO_TITLE,
  brandName: DEFAULT_BRAND_NAME,
  brandLogoSrc: DEFAULT_BRAND_LOGO_STATIC,
  titleOnlyDurationFrames: 0,
  intro: null,
  outro: null,
  questions: [
    {
      index: 1,
      question: "भारत की सबसे लंबी नदी कौन सी है?",
      options: ["यमुना", "गंगा", "गोदावरी", "ब्रह्मपुत्र"],
      answer: "B",
      answerIndex: 1,
      totalStartFrame: 0,
      totalDurationFrames: 420,
      qNumStartFrame: 0,
      qNumDurationFrames: 20,
      qNumAudio: emptyAudio,
      questionStartFrame: 22,
      questionDurationFrames: 75,
      questionAudio: emptyAudio,
      optionStartFrames: [100, 130, 160, 190],
      optionDurationFrames: [28, 28, 28, 28],
      optionAudios: [emptyAudio, emptyAudio, emptyAudio, emptyAudio],
      countdownStartFrame: 222,
      countdownDurationFrames: 90,
      dingStartFrame: 312,
      answerStartFrame: 318,
      answerDurationFrames: 45,
      answerAudio: emptyAudio,
      holdAfterAnswerFrames: 33,
    },
  ],
};

const defaultThumbnailProps: QuizThumbnailProps = {
  aspectRatio: "9:16",
  templateId: DEFAULT_TEMPLATE_ID,
  titleText: DEFAULT_VIDEO_TITLE,
  brandName: DEFAULT_BRAND_NAME,
  brandLogoSrc: DEFAULT_BRAND_LOGO_STATIC,
  questionCount: 5,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QuizVideo"
        component={QuizVideo}
        durationInFrames={defaultProps.totalDurationFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={defaultProps}
        calculateMetadata={({props}) => {
          return {
            durationInFrames: Math.max(1, props.totalDurationFrames),
            fps: props.fps || FPS,
            width: props.width || WIDTH,
            height: props.height || HEIGHT,
          };
        }}
      />
      <Composition
        id="QuizThumbnail"
        component={QuizThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={defaultThumbnailProps}
        calculateMetadata={({props}) => {
          const dims = getDimensionsForAspectRatio(props.aspectRatio);
          return {
            width: dims.width,
            height: dims.height,
          };
        }}
      />
    </>
  );
};
