/**
 * NafsBlock — Multi-Language Keyword Definitions
 * Used by the 5-Layer Detection Engine
 *
 * ⚠️ GOLDEN RULE: No single generic words like "hot", "cam", "adult".
 *    Those are handled by STRICT_PATTERNS (phrase-based) in detection.js.
 */

export const ENGLISH_KEYWORDS = [
  // Strong unambiguous terms (single-word)
  "sex", "porn", "xxx", "nude", "nsfw",
  "hentai", "xvideos", "pornhub", "xnxx", "redtube",
  "brazzers", "onlyfans", "chaturbate", "livejasmin",
  "stripchat", "cam4", "bongacams", "myfreecams",
  "youporn", "tube8", "spankbang", "xhamster",
  "erotic", "playboy", "hustler", "penthouse",
  "blowjob", "cumshot", "gangbang", "deepthroat", "anal", "fingering",
  "bdsm", "bondage", "fetish", "spanking", "sperm", "masturbation", "handjob",
  "escort", "hookup", "penis", "pussy", "vagina", "boobs", "butt",
  "ass", "dick", "cock", "cunt", "pussy", "vagina", "boobs", "butt", "ass",
  "dick", "cock", "cunt", "breastfeeding", "breast", "breast milk", "spank",
  // Pornstar names (always unambiguous)
  "jonny sins", "mia khalifa", "Lana rhodes", "Angela white",
   "riley reid", "brandi love", "sasha grey", "lisa ann",
  // Phrase-level strong terms
  "milf porn", "milf videos", "milf pics", "milf xxx",
  "rape porn", "rape videos", "strip club", "strip club videos", "strip club xxx",
  "adult videos", "xxx videos", "sex videos", "sex movies",
  "hot girls", "hot videos", "nude pics", 
  "private videos", "live sex", "stepsis porn",
  "call girl", "cam girls", "webcam girls",
  "milf", "threesome", "orgy", "amateur porn",
  "teen porn", "stepmom porn", "stepbro porn",
  "mms leak", "moaning videos", "moaning sounds"
];

// export const JAPANESE_KEYWORDS = [
  

export const HINGLISH_KEYWORDS = [
  "chudai", "chut", "chutiya", "nangi", "desi sex", "bhabhi sex",
  "randi", "blue film", "mms leak", "suhaag raat", "lund",
  "indian porn", "desi porn", "bulla", "mallu aunti",
  "nude bhabhi", "jugaad sex", "shadi sex", "gandi video",
  "kamasutra", "nude desi", "fuddi", "savita bhabhi",
  "gand", "gandi baat", "gand marana", "gand marana",
];

export const HINDI_KEYWORDS = [
  "सेक्स", "अश्लील", "नंगी", "चुदाई", "पोर्न", "गांड",
  "लंड", "चूत", "चूतिया", "वेश्या", "कामुक",
  "ब्लू फिल्म", "देसी सेक्स", "भाभी सेक्स", "नग्न",
  "अश्लील वीडियो", "अश्लील तस्वीरें", "अश्लील साइट्स", 
  "अश्लील वेबसाइट्स", "अश्लील ऐप्स"
];

export const ARABIC_KEYWORDS = [
  "سكس", "اباحي", "جنس", "صور عارية", "نيك",
  "xnxx عربي", "أفلام سكس", "شرموطة", "قحبة",
  "دعارة", "عاهرة", "محارم"
];

export const GLOBAL_KEYWORDS = [
  // Spanish / Italian / French / General European
  "sexo", "porno", "nudo", "erotico", "sexe",
  "puta", "putain", "salope", "schlampe",
  "ficken", "pornografia"
];

// Helper to get ALL keywords for generic Layer 2 matching
export const ALL_KEYWORDS = [
  ...ENGLISH_KEYWORDS,
  ...HINGLISH_KEYWORDS,
  ...HINDI_KEYWORDS,
  ...ARABIC_KEYWORDS,
  ...GLOBAL_KEYWORDS
];
