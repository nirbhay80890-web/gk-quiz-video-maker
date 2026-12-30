import type {QuizQuestionInput} from "../remotion/types";

export const SAMPLE_5Q_RIVERS: QuizQuestionInput[] = [
  {
    id: "q1",
    question: "भारत की सबसे लंबी नदी कौन सी है?",
    options: ["यमुना", "गंगा", "गोदावरी", "ब्रह्मपुत्र"],
    answer: "B",
  },
  {
    id: "q2",
    question: "दक्षिण भारत की गंगा किसे कहा जाता है?",
    options: ["कृष्णा", "कावेरी", "गोदावरी", "नर्मदा"],
    answer: "C",
  },
  {
    id: "q3",
    question: "कौन सी नदी पश्चिम की ओर बहकर अरब सागर में मिलती है?",
    options: ["महानदी", "नर्मदा", "कृष्णा", "कावेरी"],
    answer: "B",
  },
  {
    id: "q4",
    question: "बिहार का शोक किस नदी को कहा जाता है?",
    options: ["गंडक", "सोन", "कोसी", "घाघरा"],
    answer: "C",
  },
  {
    id: "q5",
    question: "विश्व का सबसे बड़ा नदी द्वीप माजुली किस नदी पर स्थित है?",
    options: ["गंगा", "ब्रह्मपुत्र", "सिंधु", "सतलुज"],
    answer: "B",
  },
];

// Keep alias so any existing import continues working cleanly
export const STAGE1_SAMPLE_QUESTIONS = SAMPLE_5Q_RIVERS;
