import {Composition} from "remotion";
import {QuizVideo} from "./QuizVideo";
import type {QuizVideoProps} from "./types";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const emptyAudio = {src: "", durationSec: 1.5};

const defaultProps: QuizVideoProps = {
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
  readOptions: true,
  totalDurationFrames: 465,
  tickSoundFile: "sfx/tick.wav",
  dingSoundFile: "sfx/ding.wav",
  intro: null,
  outro: null,
  questions: [
    {
      index: 1,
      question: "भारत का राष्ट्रीय पशु कौन सा है?",
      options: ["शेर", "बाघ", "हाथी", "मोर"],
      answer: "B",
      answerIndex: 1,
      totalStartFrame: 0,
      totalDurationFrames: 465,
      qNumStartFrame: 0,
      qNumDurationFrames: 45,
      qNumAudio: emptyAudio,
      questionStartFrame: 49,
      questionDurationFrames: 70,
      questionAudio: emptyAudio,
      optionStartFrames: [123, 165, 207, 249],
      optionDurationFrames: [39, 39, 39, 39],
      optionAudios: [emptyAudio, emptyAudio, emptyAudio, emptyAudio],
      countdownStartFrame: 294,
      countdownDurationFrames: 90,
      answerStartFrame: 384,
      answerDurationFrames: 36,
      answerAudio: emptyAudio,
      holdAfterAnswerFrames: 45,
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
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
  );
};
