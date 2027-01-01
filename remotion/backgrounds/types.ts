export type QuestionTopic = "default" | "river";

export const TOPIC_OPTIONS: ReadonlyArray<{
  value: QuestionTopic;
  label: string;
}> = [
  {value: "default", label: "Default (सामान्य)"},
  {value: "river", label: "नदी (River)"},
];

export type TopicBackgroundProps = {
  topic: QuestionTopic;
};
