import type {QuizQuestionInput} from "../remotion/types";

export const SAMPLE_5Q_RIVERS: QuizQuestionInput[] = [
  {
    id: "q1",
    question: "गंगा की सबसे लंबी सहायक नदी कौन सी है?",
    options: ["सोन", "यमुना", "घाघरा", "गंडक"],
    answer: "B",
  },
  {
    id: "q2",
    question: "किस नदी को दक्षिण गंगा कहा जाता है?",
    options: ["कृष्णा", "तुंगभद्रा", "गोदावरी", "महानदी"],
    answer: "C",
  },
  {
    id: "q3",
    question: "इनमें से कौन सी नदी अरब सागर में गिरती है?",
    options: ["नर्मदा", "गोदावरी", "कृष्णा", "कावेरी"],
    answer: "A",
  },
  {
    id: "q4",
    question: "हीराकुंड बाँध किस नदी पर बना है?",
    options: ["दामोदर", "सतलुज", "नर्मदा", "महानदी"],
    answer: "D",
  },
  {
    id: "q5",
    question: "तिब्बत में ब्रह्मपुत्र नदी को किस नाम से जाना जाता है?",
    options: ["पद्मा", "सांगपो", "मेघना", "जमुना"],
    answer: "B",
  },
];

export const STAGE1_SAMPLE_QUESTIONS = SAMPLE_5Q_RIVERS;
