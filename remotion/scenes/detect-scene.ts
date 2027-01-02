import type {SceneType} from "../types";

const SCENE_KEYWORDS: {scene: Exclude<SceneType, "general">; words: string[]}[] = [
  {
    scene: "river",
    words: [
      "नदी", "नदियाँ", "नदियां", "गंगा", "यमुना", "ब्रह्मपुत्र", "सिंधु", "गोदावरी",
      "कृष्णा", "कावेरी", "नर्मदा", "ताप्ती", "महानदी", "सहायक नदी", "सहायक", "संगम",
      "डेल्टा", "घाट", "चंबल", "सोन", "घाघरा", "कोसी", "दामोदर", "व्यास", "सतलुज",
      "river", "rivers", "ganga", "ganges", "yamuna", "brahmaputra", "indus",
      "godavari", "krishna", "kaveri", "narmada", "tapti", "mahanadi", "tributary",
      "delta", "nile", "amazon", "confluence", "riverbank",
    ],
  },
  {
    scene: "dam",
    words: [
      "बाँध", "बांध", "जलाशय", "परियोजना", "टिहरी", "भाखड़ा", "हीराकुंड",
      "सरदार सरोवर", "नागार्जुन सागर", "इडुक्की", "मेट्टूर", "जलविद्युत",
      "dam", "dams", "reservoir", "barrage", "hydroelectric", "tehri", "bhakra",
      "hirakud", "sardar sarovar", "multipurpose project",
    ],
  },
  {
    scene: "sea",
    words: [
      "सागर", "महासागर", "समुद्र", "खाड़ी", "बंगाल की खाड़ी", "अरब सागर",
      "प्रशांत महासागर", "हिंद महासागर", "अटलांटिक", "द्वीप", "तट", "ज्वार भाटा",
      "प्रवाल", "जलडमरूमध्य", "sea", "ocean", "bay", "gulf", "island", "coast",
      "pacific", "atlantic", "indian ocean", "arabian sea", "strait", "coral", "tide",
    ],
  },
  {
    scene: "mountain",
    words: [
      "पर्वत", "पहाड़", "पहाड़ी", "हिमालय", "चोटी", "शिखर", "दर्रा", "ग्लेशियर",
      "हिमनद", "घाटी", "पठार", "अरावली", "विंध्य", "सतपुड़ा", "एवरेस्ट", "कंचनजंगा",
      "काराकोरम", "नीलगिरी", "ज्वालामुखी", "पर्वतारोहण", "पर्वतमाला", "पश्चिमी घाट",
      "पूर्वी घाट", "नाथूला", "रोहतांग", "mountain", "hills", "himalaya", "himalayas",
      "peak", "summit", "pass", "glacier", "valley", "plateau", "everest", "aravalli",
      "karakoram", "volcano", "alps", "andes", "ridge", "kanchenjunga",
    ],
  },
  {
    scene: "space",
    words: [
      "अंतरिक्ष", "ग्रह", "तारा", "तारे", "चाँद", "चांद", "चंद्रमा", "चंद्रयान",
      "सूर्य", "उपग्रह", "रॉकेट", "आकाशगंगा", "मंगल", "शुक्र", "बृहस्पति", "शनि",
      "बुध", "धूमकेतु", "उल्का", "इसरो", "नासा", "ब्लैक होल", "सौरमंडल", "सौर मंडल",
      "ग्रहण", "आदित्य एल1", "गगनयान", "कक्षा", "space", "planet", "star", "moon",
      "sun", "satellite", "rocket", "galaxy", "mars", "venus", "jupiter", "saturn",
      "mercury", "orbit", "isro", "nasa", "solar system", "comet", "meteor",
      "astronaut", "universe", "cosmos", "black hole", "eclipse", "chandrayaan",
    ],
  },
  {
    scene: "tech",
    words: [
      "कंप्यूटर", "कम्प्यूटर", "तकनीक", "प्रौद्योगिकी", "इंटरनेट", "सॉफ्टवेयर",
      "हार्डवेयर", "मोबाइल", "स्मार्टफोन", "रोबोट", "कृत्रिम बुद्धिमत्ता", "एआई",
      "डेटा", "वेबसाइट", "नेटवर्क", "प्रोग्राम", "चिप", "प्रोसेसर", "साइबर", "डिजिटल",
      "वाई-फाई", "ब्लूटूथ", "ईमेल", "ट्रांजिस्टर", "सुपरकंप्यूटर", "ऑपरेटिंग सिस्टम",
      "computer", "technology", "internet", "software", "hardware", "mobile",
      "smartphone", "robot", "artificial intelligence", "website", "network", "coding",
      "programming", "processor", "cpu", "ram", "cyber", "digital", "wifi", "bluetooth",
      "email", "browser", "algorithm", "server", "database", "electronics", "transistor",
    ],
  },
  {
    scene: "history",
    words: [
      "इतिहास", "ऐतिहासिक", "प्राचीन", "मध्यकाल", "महाराजा", "सम्राट", "शासक",
      "साम्राज्य", "मुगल", "मौर्य", "गुप्त वंश", "मराठा", "चोल", "युद्ध", "लड़ाई",
      "क्रांति", "आंदोलन", "स्वतंत्रता", "आज़ादी", "आजादी", "अंग्रेज", "किला", "महल",
      "स्तूप", "सभ्यता", "हड़प्पा", "सिंधु घाटी", "संधि", "ईसा पूर्व", "शताब्दी",
      "अशोक", "अकबर", "शिवाजी", "1857", "गांधी", "कांग्रेस", "history", "historical",
      "ancient", "medieval", "emperor", "dynasty", "empire", "mughal", "maurya",
      "maratha", "battle", "revolution", "independence", "freedom", "british", "fort",
      "palace", "monument", "civilization", "harappa", "indus valley", "treaty",
      "century", "bce", "ruler", "war",
    ],
  },
  {
    scene: "polity",
    words: [
      "अनुच्छेद", "संशोधन", "अनुसूची", "संविधान", "संसद", "राष्ट्रपति", "प्रधानमंत्री",
      "सुप्रीम कोर्ट", "उच्च न्यायालय", "चुनाव आयोग", "पंचायती राज", "मौलिक अधिकार",
      "मौलिक कर्तव्य", "लोकसभा", "राज्यसभा", "राज्यपाल", "मुख्यमंत्री", "महान्यायवादी",
      "article", "amendment", "schedule", "constitution", "parliament", "president",
      "prime minister", "supreme court", "high court", "court", "election", "panchayati raj",
      "fundamental rights", "lok sabha", "rajya sabha", "polity", "governor",
    ],
  },
  {
    scene: "map",
    words: [
      "राजधानी", "मुद्रा", "राज्य", "केंद्र शासित", "सीमा", "पड़ोसी देश", "महाद्वीप",
      "अक्षांश", "देशांतर", "कर्क रेखा", "मकर रेखा", "मानचित्र", "नक्शा", "क्षेत्रफल",
      "capital", "currency", "border", "state", "union territory", "continent",
      "latitude", "longitude", "tropic of cancer", "equator", "map", "country", "neighbor",
    ],
  },
  {
    scene: "physics",
    words: [
      "मात्रक", "si unit", "बल", "गति", "प्रकाश", "दर्पण", "लेंस", "ध्वनि", "बिजली",
      "विद्युत", "चुंबक", "ऊर्जा", "आवृत्ति", "आविष्कार", "गुरुत्वाकर्षण", "दाब", "कार्य",
      "शक्ति", "वेग", "त्वरण", "तरंग", "वाट", "न्यूटन", "ओम", "जूल",
      "force", "motion", "light", "mirror", "lens", "sound", "electricity", "magnet",
      "energy", "frequency", "watt", "newton", "ohm", "joule", "physics", "gravity",
      "velocity", "pressure", "voltage", "current", "invention",
    ],
  },
  {
    scene: "chemistry",
    words: [
      "आवर्त सारणी", "तत्व", "परमाणु", "अम्ल", "क्षार", "लवण", "धातु", "अधातु",
      "मिश्र धातु", "गैस", "रासायनिक", "सूत्र", "ph", "अणु", "इलेक्ट्रॉन", "प्रोटॉन",
      "कार्बन", "ऑक्सीजन", "नाइट्रोजन", "हाइड्रोजन", "सोडियम", "पीतल", "कांसा",
      "periodic table", "acid", "base", "salt", "metal", "non-metal", "alloy", "gas",
      "chemical", "element", "atom", "molecule", "carbon", "oxygen", "hydrogen",
      "nitrogen", "chemistry", "formula", "ph value", "compound",
    ],
  },
  {
    scene: "biology",
    words: [
      "विटामिन", "रोग", "बीमारी", "वैक्सीन", "टीका", "रक्त", "कोशिका", "dna", "rna",
      "हृदय", "मस्तिष्क", "यकृत", "ग्रंथि", "पादप", "पोषण", "हार्मोन", "जीवाणु",
      "विषाणु", "फेफड़े", "गुर्दा", "पाचन", "एंजाइम", "प्रोटीन",
      "vitamin", "disease", "vaccine", "blood", "cell", "heart", "brain", "liver",
      "gland", "plant", "nutrition", "hormone", "biology", "bacteria", "virus",
      "kidney", "lung", "protein", "enzyme", "organ",
    ],
  },
  {
    scene: "economy",
    words: [
      "rbi", "रेपो रेट", "gdp", "बजट", "gst", "पंचवर्षीय योजना", "मुद्रास्फीति",
      "कर", "टैक्स", "शेयर", "बैंक", "योजना", "नीति आयोग", "रिज़र्व बैंक", "महंगाई",
      "राजकोषीय", "सेबी", "निफ्टी", "सेंसेक्स", "आयकर", "अर्थव्यवस्था",
      "budget", "tax", "inflation", "bank", "stock", "economy", "repo", "repo rate",
      "nifty", "sensex", "sebi", "niti aayog", "fiscal", "five year plan", "currency reserve",
    ],
  },
  {
    scene: "culture",
    words: [
      "नृत्य", "शास्त्रीय", "लोक", "लोक नृत्य", "त्यौहार", "त्योहार", "मेला", "मंदिर",
      "वाद्ययंत्र", "तबला", "सितार", "शहनाई", "बांसुरी", "unesco", "पुस्तक", "लेखक",
      "gi टैग", "कला", "भरतनाट्यम", "कथक", "कथकली", "ओडिसी", "गरबा", "बिहू",
      "dance", "classical dance", "folk dance", "festival", "fair", "temple",
      "instrument", "book", "author", "heritage", "culture", "art", "gi tag",
    ],
  },
  {
    scene: "sports",
    words: [
      "क्रिकेट", "फुटबॉल", "हॉकी", "ओलंपिक", "एशियन", "कॉमनवेल्थ", "ट्रॉफी", "कप",
      "स्टेडियम", "खिलाड़ी", "विश्व कप", "ग्रैंड स्लैम", "बैडमिंटन", "शतरंज", "टेनिस",
      "कबड्डी", "मुक्केबाजी", "कुश्ती", "रणजी", "आईपीएल", "फीफा",
      "cricket", "football", "hockey", "olympic", "olympics", "asian games",
      "commonwealth", "trophy", "cup", "stadium", "player", "world cup", "grand slam",
      "badminton", "chess", "tennis", "kabaddi", "sports", "ipl", "fifa", "medal tally",
    ],
  },
  {
    scene: "awards",
    words: [
      "भारत रत्न", "पद्म", "पद्म श्री", "पद्म भूषण", "पद्म विभूषण", "नोबेल", "ऑस्कर",
      "बुकर", "दादा साहेब", "पुरस्कार", "सम्मान", "अर्जुन पुरस्कार", "ज्ञानपीठ",
      "un", "who", "imf", "brics", "g20", "मुख्यालय", "शिखर सम्मेलन", "संयुक्त राष्ट्र",
      "award", "awards", "nobel", "oscar", "bharat ratna", "padma", "booker",
      "summit", "headquarters", "united nations", "unesco", "prize", "honour", "honor",
    ],
  },
  {
    scene: "defence",
    words: [
      "मिसाइल", "drdo", "युद्धाभ्यास", "सेना", "थलसेना", "वायुसेना", "नौसेना",
      "रडार", "पनडुब्बी", "लड़ाकू विमान", "राफेल", "ब्रह्मोस", "अग्नि", "पृथ्वी मिसाइल",
      "तेजस", "आईएनएस", "सैन्य", "रक्षा",
      "missile", "defence", "defense", "army", "navy", "air force", "radar",
      "submarine", "fighter jet", "rafale", "brahmos", "tejas", "exercise", "military",
    ],
  },
  {
    scene: "environment",
    words: [
      "राष्ट्रीय उद्यान", "अभयारण्य", "टाइगर रिज़र्व", "टाइगर रिजर्व", "प्रदूषण",
      "ओज़ोन", "ओजोन", "जलवायु", "cop", "सौर ऊर्जा", "पवन ऊर्जा", "जैव विविधता",
      "रामसर", "आर्द्रभूमि", "ग्लोबल वार्मिंग", "हरितगृह", "वन", "पर्यावरण",
      "national park", "sanctuary", "tiger reserve", "pollution", "ozone", "climate",
      "solar", "wind", "biodiversity", "environment", "ramsar", "wetland", "greenhouse",
      "forest", "ecology",
    ],
  },
  {
    scene: "transport",
    words: [
      "रेलवे", "ज़ोन", "जोन", "ट्रेन", "मेट्रो", "बुलेट ट्रेन", "वंदे भारत",
      "राष्ट्रीय राजमार्ग", "nh", "एयरपोर्ट", "हवाई अड्डा", "पुल", "सुरंग", "बंदरगाह",
      "एक्सप्रेसवे", "परिवहन", "रेल", "सड़क",
      "railway", "railways", "rail", "train", "metro", "bullet train", "vande bharat",
      "highway", "national highway", "airport", "bridge", "tunnel", "port", "harbour",
      "harbor", "expressway", "transport",
    ],
  },
  {
    scene: "agriculture",
    words: [
      "फसल", "रबी", "खरीफ", "जायद", "गेहूँ", "गेहूं", "चावल", "धान", "मक्का", "कपास",
      "गन्ना", "चाय", "कॉफी", "हरित क्रांति", "श्वेत क्रांति", "नीली क्रांति", "सिंचाई",
      "मिट्टी", "काली मिट्टी", "जलोढ़", "कृषि", "खेती", "किसान",
      "crop", "crops", "rabi", "kharif", "wheat", "rice", "paddy", "cotton", "sugarcane",
      "green revolution", "white revolution", "blue revolution", "irrigation", "soil",
      "agriculture", "farming", "farmer",
    ],
  },
  {
    scene: "current",
    words: [
      "दिवस", "नियुक्ति", "सूचकांक", "रैंकिंग", "विधेयक", "कानून", "करंट", "हाल ही",
      "दिन", "अंतर्राष्ट्रीय दिवस", "राष्ट्रीय दिवस", "रिपोर्ट", "थीम", "अध्यक्ष बने",
      "index", "ranking", "appointment", "appointed", "bill", "act", "day",
      "current affairs", "report", "theme", "recently", "launched", "news",
    ],
  },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesKeyword(lowerText: string, keyword: string): boolean {
  const kw = keyword.toLowerCase();
  // Pure ASCII keywords use word boundaries so "ai"/"un"/"nh"/"sun" don't match substrings.
  if (/^[a-z0-9 -]+$/.test(kw)) {
    const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i");
    return re.test(lowerText);
  }
  // Devanagari keywords match as standalone word tokens (surrounded by start/end/non-letter/mark).
  const re = new RegExp(`(?:^|[^\\p{L}\\p{M}])${escapeRegExp(kw)}(?:$|[^\\p{L}\\p{M}])`, "u");
  return re.test(lowerText);
}

export type OverlayPropType = "scale" | "pin" | "timeline" | "medal";

const OVERLAY_PROP_KEYWORDS: {prop: OverlayPropType; words: string[]}[] = [
  {
    prop: "scale",
    words: [
      "सबसे लंबा", "सबसे लंबी", "सबसे बड़ा", "सबसे बड़ी", "सबसे ऊँचा", "सबसे ऊंचा",
      "सबसे ऊँची", "सबसे ऊंची", "लंबा", "बड़ा", "ऊँचा", "ऊंचा",
      "longest", "largest", "highest", "tallest", "biggest",
    ],
  },
  {
    prop: "pin",
    words: [
      "कहाँ", "कहां", "राज्य", "राजधानी", "स्थित",
      "where", "state", "capital", "located",
    ],
  },
  {
    prop: "timeline",
    words: [
      "कब", "साल", "युद्ध", "वर्ष",
      "when", "year", "battle",
    ],
  },
  {
    prop: "medal",
    words: [
      "प्रथम", "पहले", "पहला", "पहली", "कौन", "पुरस्कार",
      "first", "who", "award",
    ],
  },
];

/**
 * Scores each scene category by matched keyword count + specificity (multi-word/longer matches weigh more).
 * Deterministic tie-breaking follows SCENE_KEYWORDS declaration order.
 * Returns "general" when no keyword matches.
 */
export function detectSceneFromQuestion(questionText: string): SceneType {
  const lower = questionText.trim().toLowerCase();
  if (!lower) return "general";

  let bestScene: SceneType = "general";
  let bestScore = 0;

  for (const entry of SCENE_KEYWORDS) {
    let score = 0;
    for (const w of entry.words) {
      if (matchesKeyword(lower, w)) {
        // Multi-word phrases & longer specific terms score higher than short generic words
        const isPhrase = w.includes(" ");
        score += isPhrase ? 3 : w.length >= 6 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestScene = entry.scene;
    }
  }

  return bestScene;
}

export function detectOverlayProp(questionText: string): OverlayPropType | null {
  const lower = questionText.trim().toLowerCase();
  if (!lower) return null;
  for (const entry of OVERLAY_PROP_KEYWORDS) {
    if (entry.words.some((w) => matchesKeyword(lower, w))) {
      return entry.prop;
    }
  }
  return null;
}

const CONTEXT_LABEL_PATTERNS: Array<{label: string; words: string[]}> = [
  {label: "दक्षिण भारत", words: ["दक्षिण भारत", "south india"]},
  {label: "उत्तर भारत", words: ["उत्तर भारत", "north india"]},
  {label: "पूर्वोत्तर भारत", words: ["पूर्वोत्तर", "northeast india", "north-east"]},
  {label: "उत्तर प्रदेश", words: ["उत्तर प्रदेश", "uttar pradesh"]},
  {label: "मध्य प्रदेश", words: ["मध्य प्रदेश", "madhya pradesh"]},
  {label: "पश्चिम बंगाल", words: ["पश्चिम बंगाल", "west bengal", "बंगाल", "bengal"]},
  {label: "तमिलनाडु", words: ["तमिलनाडु", "tamil nadu"]},
  {label: "पंजाब", words: ["पंजाब", "punjab"]},
  {label: "बिहार", words: ["बिहार", "bihar"]},
  {label: "राजस्थान", words: ["राजस्थान", "rajasthan"]},
  {label: "उत्तराखंड", words: ["उत्तराखंड", "uttarakhand"]},
  {label: "असम", words: ["असम", "assam"]},
  {label: "गुजरात", words: ["गुजरात", "gujarat"]},
  {label: "महाराष्ट्र", words: ["महाराष्ट्र", "maharashtra"]},
  {label: "ओडिशा", words: ["ओडिशा", "उड़ीसा", "odisha"]},
  {label: "केरल", words: ["केरल", "kerala"]},
  {label: "एशिया", words: ["एशिया", "asia"]},
  {label: "अफ्रीका", words: ["अफ्रीका", "africa"]},
  {label: "यूरोप", words: ["यूरोप", "europe"]},
  {label: "विश्व", words: ["विश्व", "दुनिया", "world"]},
  {label: "भारत", words: ["भारत", "india"]},
];

/**
 * Returns a short, spoiler-free region/context label extracted strictly from the question text.
 * Returns null if no region/context phrase matches (caller falls back to topic label).
 */
export function detectContextLabel(questionText: string): string | null {
  const lower = questionText.trim().toLowerCase();
  if (!lower) return null;
  for (const entry of CONTEXT_LABEL_PATTERNS) {
    if (entry.words.some((w) => matchesKeyword(lower, w))) {
      return entry.label;
    }
  }
  return null;
}
