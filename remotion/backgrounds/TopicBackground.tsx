import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {DefaultBackground} from "./DefaultBackground";
import {RiverBackground} from "./RiverBackground";
import type {TopicBackgroundProps} from "./types";

/**
 * Dispatcher that renders the animated SVG background for a question's topic.
 * Runs above TemplateBackground and below QuestionScene with a smooth frame fade-in.
 */
export const TopicBackground: React.FC<TopicBackgroundProps> = ({topic}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const fadeIn = interpolate(frame, [0, Math.round(fps * 0.35)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{opacity: fadeIn, pointerEvents: "none"}}>
      {topic === "river" ? <RiverBackground /> : <DefaultBackground />}
    </AbsoluteFill>
  );
};
