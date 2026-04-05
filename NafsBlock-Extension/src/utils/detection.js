// import { 
//   ALL_KEYWORDS, 
//   ENGLISH_KEYWORDS, 
//   HINGLISH_KEYWORDS, 
//   HINDI_KEYWORDS, 
//   ARABIC_KEYWORDS, 
//   GLOBAL_KEYWORDS 
// } from './keywords.js';

// // ==========================================
// // LAYER 0: SAFE CONTEXT FILTER (run FIRST)
// // ==========================================
// const SAFE_CONTEXT = [
//   "fire", "burning", "flames", "explosion", "smoke", "sparks",
//   "vfx", "visual effects", "cgi", "3d render", "animation",
//   "stock footage", "royalty free", "analysis", "analytics","analog",
//   "analogy", "annual", "video editing", "editing tutorial", 
//   "tutorial", "how to", "guide",
//   "after effects", "premiere pro", "davinci resolve",
//   "cinematography", "camera angles", "camera setup",
//   "filmmaking", "film production", "video production",
//   "lighting setup", "color grading", "sound design",
//   "motion graphics", "rendering", "post production",
//   "editing workflow", "cooking", "recipe", "weather",
//   "temperature", "hot water", "hot coffee", "hot tea",
//   "camping", "campfire", "webcam setup", "security camera"
// ];

// export function isSafeContext(text) {
//   if (!text) return false;
//   const lower = text.toLowerCase();
//   return SAFE_CONTEXT.some(phrase => lower.includes(phrase));
// }

// // ==========================================
// // LAYER 1: TEXT NORMALIZATION
// // ==========================================
// export function normalizeText(text) {
//   if (!text || typeof text !== 'string') return '';
//   return text
//     .toLowerCase()
//     .normalize("NFKD")
//     .replace(/[\u0300-\u036f]/g, "") // remove diacritics
//     // Keep english, hindi, arabic, numbers, and spaces
//     .replace(/[^a-z0-9\u0900-\u097F\u0600-\u06FF\s]/g, "")
//     // Normalize leetspeak
//     .replace(/3/g, "e")
//     .replace(/0/g, "o")
//     .replace(/1/g, "i")
//     // Deduplicate x
//     .replace(/x+/g, "x")
//     // Replace multiple spaces with single space
//     .replace(/\s+/g, " ")
//     .trim();
// }

// // ==========================================
// // LAYER 2: STRONG KEYWORDS (unambiguous only)
// // ==========================================
// // export function keywordMatch(text, customKeywords = []) {
// //   const all = [...ALL_KEYWORDS, ...(customKeywords || [])];
// //   return all.some(word => text.includes(word.toLowerCase()));
// // }
// function includesWord(text, word) {
//   return new RegExp(`\\b${word}\\b`, 'i').test(text);
// }

// export function keywordMatch(text, customKeywords = []) {
//   const all = [...ALL_KEYWORDS, ...(customKeywords || [])];
//   return all.some(word => includesWord(text, word));
// }

// // ==========================================
// // LAYER 3: STRICT PHRASE-BASED MATCHING (NEW)
// // ==========================================
// const STRICT_PATTERNS = [
//   /hot\s+(girls|videos|pics|babes|sex|naked)/i,
//   /adult\s+(videos|movies|content|sites|website)/i,
//   /sex\s+(videos|pics|chat|tape)/i,
//   /live\s+sex/i,
//   /nude\s+(pics|videos|photos|images|selfie)/i,
//   /cam\s+(girls|show|sex|model)/i,
//   /moaning\s+(sounds|videos|audio|compilation)/i,
// ];

// export function strictMatch(text) {
//   return STRICT_PATTERNS.some(pattern => pattern.test(text));
// }

// // ==========================================
// // LAYER 4: REGEX (NON-GENERIC — strong terms only)
// // ==========================================
// // const REGEX_PATTERN = /(xxx|porn|nude|nsfw|escort|chudai|nangi|hentai|blowjob|cumshot|gangbang|deepthroat|threesome|orgasm)/i;
// const REGEX_PATTERN = /\b(xxx|porn|nude|nsfw|escort|chudai|nangi|hentai|blowjob|cumshot|gangbang|deepthroat|threesome|orgasm)\b/i;
// export function regexMatch(text) {
//   return REGEX_PATTERN.test(text);
// }

// const FUZZY_PATTERN = /(s[e3]x+|p[o0]rn|x+x+x+|n[u]de|ch[u0]d[a4]i|b[h]?a+b+h+i+)/i;
// export function fuzzyMatch(text) {
//   return FUZZY_PATTERN.test(text);
// }

// // ==========================================
// // LAYER 5: LANGUAGE DETECTION & RULES
// // ==========================================
// export function detectLanguage(text) {
//   if (/[\u0900-\u097F]/.test(text)) return "hindi";
//   if (/[\u0600-\u06FF]/.test(text)) return "arabic";
//   if (/[a-z]/i.test(text)) return "latin";
//   return "unknown";
// }

// export function languageSpecificMatch(text) {
//   const lang = detectLanguage(text);

//   if (lang === "hindi") {
//     return HINDI_KEYWORDS.some(word => text.includes(word));
//   }
//   if (lang === "arabic") {
//     return ARABIC_KEYWORDS.some(word => text.includes(word));
//   }
//   if (lang === "latin") {
//     const latinKeywords = [...ENGLISH_KEYWORDS, ...HINGLISH_KEYWORDS, ...GLOBAL_KEYWORDS];
//     return latinKeywords.some(word => text.includes(word));
//   }
  
//   return false;
// }

// // ==========================================
// // LAYER 6: AI FALLBACK (unitary/toxic-bert via background proxy)
// // ==========================================
// const aiCache = new Map();

// export async function checkAI(text) {
//   if (!text || text.length < 5) return false;

//   const normalized = normalizeText(text);
//   const cacheKey = normalized.substring(0, 200);
//   if (aiCache.has(cacheKey)) return aiCache.get(cacheKey);

//   try {
//     const response = await new Promise((resolve) => {
//       const timeoutId = setTimeout(() => resolve({ success: false }), 2000);
      
//       chrome.runtime.sendMessage(
//         { type: 'CHECK_AI', text: normalized.substring(0, 300) },
//         (res) => {
//           clearTimeout(timeoutId);
//           if (chrome.runtime.lastError || !res) {
//             resolve({ success: false });
//           } else {
//             resolve(res);
//           }
//         }
//       );
//     });

//     const isHarmful = response?.success && response?.isHarmful === true;

//     aiCache.set(cacheKey, isHarmful);

//     if (aiCache.size > 100) {
//       aiCache.delete(aiCache.keys().next().value);
//     }

//     return isHarmful;
//   } catch (e) {
//     aiCache.set(cacheKey, false);
//     return false;
//   }
// }

// // ==========================================
// // LAYER 7: SEMANTIC & DOMAIN DETECTORS
// // ==========================================
// const INTENT = `(sex|porn|xxx|nude|adult|nsfw|erotic|18\\+)`;
// const BHABHI = `b+h+a+b+h*i+`;
// const DESI = `(${BHABHI}|a+u+n+t+y|desi|indian|girl|wife)`;
// const MEDIA = `(video|videos|pics|photos|images|clips|mms)`;

// const MASTER_REGEX = new RegExp(
//   `\\b(${INTENT})\\s+(${DESI}|${MEDIA})\\b|\\b(${DESI})\\s+(${INTENT}|${MEDIA})\\b`,
//   'i'
// );

// export function regexSmartMatch(text) {
//   return MASTER_REGEX.test(text);
// }

// const DOMAIN_REGEX = /(pornhub|xnxx|xvideos|redtube|xhamster|onlyfans)/i;

// export function domainMatch(text) {
//   return DOMAIN_REGEX.test(text);
// }

// // ==========================================
// // MASTER DETECTION FUNCTION (SCORING BASED)
// // ==========================================
// export async function detectContent(rawInput, customKeywords = [], options = {}) {
//   if (!rawInput) return false;

//   const { skipAI = false } = options;

//   const text = normalizeText(rawInput);

//   // STEP 0: SAFE CONTEXT — if text is clearly safe, bail out immediately
//   if (isSafeContext(rawInput)) return false;

//   let score = 0;

//   // Strong signals (>= 4 automatically crosses threshold)
//   if (domainMatch(text)) score += 5;
//   // if (regexSmartMatch(text) || regexSmartMatch(rawInput)) score += 4;
//   if (regexSmartMatch(text)) score += 4;
//   if (strictMatch(rawInput) || strictMatch(text)) score += 4;
//   if (keywordMatch(text, customKeywords)) score += 4;

//   // Medium signals
//   if (regexMatch(rawInput) || regexMatch(text)) score += 3;
//   if (fuzzyMatch(rawInput) || fuzzyMatch(text)) score += 2;

//   // Weak signals
//   if (languageSpecificMatch(text)) score += 1;

//   // Short-circuit API call if we already crossed the blocking threshold
//   // to save time and API quota
//   if (score >= 4) return true;

//   // AI fallback adds confidence instead of overriding
//   // const aiResult = await checkAI(rawInput);
//   // if (aiResult) score += 3;
//   if (!skipAI) {
//   const aiResult = await checkAI(rawInput);
//   if (aiResult) score += 3;
// }

//   return score >= 4;
// }



// first working old one =================================================================================
// import { 
//   ALL_KEYWORDS, 
//   ENGLISH_KEYWORDS, 
//   HINGLISH_KEYWORDS, 
//   HINDI_KEYWORDS, 
//   ARABIC_KEYWORDS, 
//   GLOBAL_KEYWORDS 
// } from './keywords.js';

// // ==========================================
// // LAYER 0: SAFE CONTEXT FILTER (run FIRST)
// // ==========================================
// const SAFE_CONTEXT = [
//   "fire", "burning", "flames", "explosion", "smoke", "sparks",
//   "vfx", "visual effects", "cgi", "3d render", "animation",
//   "stock footage", "royalty free", "analysis", "analytics",
//   "video editing", "editing tutorial", "tutorial", "how to", "guide",
//   "after effects", "premiere pro", "davinci resolve",
//   "cinematography", "camera angles", "camera setup",
//   "filmmaking", "film production", "video production",
//   "lighting setup", "color grading", "sound design",
//   "motion graphics", "rendering", "post production",
//   "editing workflow", "cooking", "recipe", "weather",
//   "temperature", "hot water", "hot coffee", "hot tea",
//   "camping", "campfire", "webcam setup", "security camera"
// ];

// export function isSafeContext(text) {
//   if (!text) return false;
//   const lower = text.toLowerCase();
//   return SAFE_CONTEXT.some(phrase => lower.includes(phrase));
// }

// // ==========================================
// // LAYER 1: TEXT NORMALIZATION
// // ==========================================
// export function normalizeText(text) {
//   if (!text || typeof text !== 'string') return '';
//   return text
//     .toLowerCase()
//     .normalize("NFKD")
//     .replace(/[\u0300-\u036f]/g, "") // remove diacritics
//     // Keep english, hindi, arabic, numbers, and spaces
//     .replace(/[^a-z0-9\u0900-\u097F\u0600-\u06FF\s]/g, "")
//     // Normalize leetspeak
//     .replace(/3/g, "e")
//     .replace(/0/g, "o")
//     .replace(/1/g, "i")
//     // Deduplicate x
//     .replace(/x+/g, "x")
//     // Replace multiple spaces with single space
//     .replace(/\s+/g, " ")
//     .trim();
// }

// // ==========================================
// // LAYER 2: STRONG KEYWORDS (unambiguous only)
// // ==========================================
// export function keywordMatch(text, customKeywords = []) {
//   const all = [...ALL_KEYWORDS, ...(customKeywords || [])];
//   return all.some(word => text.includes(word.toLowerCase()));
// }

// // ==========================================
// // LAYER 3: STRICT PHRASE-BASED MATCHING (NEW)
// // ==========================================
// const STRICT_PATTERNS = [
//   /hot\s+(girls|videos|pics|babes|sex|naked)/i,
//   /adult\s+(videos|movies|content|sites|website)/i,
//   /sex\s+(videos|pics|chat|tape)/i,
//   /live\s+sex/i,
//   /nude\s+(pics|videos|photos|images|selfie)/i,
//   /cam\s+(girls|show|sex|model)/i,
//   /moaning\s+(sounds|videos|audio|compilation)/i,
// ];

// export function strictMatch(text) {
//   return STRICT_PATTERNS.some(pattern => pattern.test(text));
// }

// // ==========================================
// // LAYER 4: REGEX (NON-GENERIC — strong terms only)
// // ==========================================
// const REGEX_PATTERN = /(xxx|porn|nude|nsfw|escort|chudai|nangi|hentai|blowjob|cumshot|gangbang|deepthroat|threesome|orgasm)/i;
// export function regexMatch(text) {
//   return REGEX_PATTERN.test(text);
// }

// const FUZZY_PATTERN = /(s[e3]x+|p[o0]rn|x+x+x+|n[u]de|ch[u0]d[a4]i|b[h]?a+b+h+i+)/i;
// export function fuzzyMatch(text) {
//   return FUZZY_PATTERN.test(text);
// }

// // ==========================================
// // LAYER 5: LANGUAGE DETECTION & RULES
// // ==========================================
// export function detectLanguage(text) {
//   if (/[\u0900-\u097F]/.test(text)) return "hindi";
//   if (/[\u0600-\u06FF]/.test(text)) return "arabic";
//   if (/[a-z]/i.test(text)) return "latin";
//   return "unknown";
// }

// export function languageSpecificMatch(text) {
//   const lang = detectLanguage(text);

//   if (lang === "hindi") {
//     return HINDI_KEYWORDS.some(word => text.includes(word));
//   }
//   if (lang === "arabic") {
//     return ARABIC_KEYWORDS.some(word => text.includes(word));
//   }
//   if (lang === "latin") {
//     const latinKeywords = [...ENGLISH_KEYWORDS, ...HINGLISH_KEYWORDS, ...GLOBAL_KEYWORDS];
//     return latinKeywords.some(word => text.includes(word));
//   }
  
//   return false;
// }

// // ==========================================
// // LAYER 6: AI FALLBACK (unitary/toxic-bert via background proxy)
// // ==========================================
// const aiCache = new Map();

// export async function checkAI(text) {
//   if (!text || text.length < 5) return false;

//   const normalized = normalizeText(text);
//   const cacheKey = normalized.substring(0, 200);
//   if (aiCache.has(cacheKey)) return aiCache.get(cacheKey);

//   try {
//     const response = await new Promise((resolve) => {
//       const timeoutId = setTimeout(() => resolve({ success: false }), 2000);
      
//       chrome.runtime.sendMessage(
//         { type: 'CHECK_AI', text: normalized.substring(0, 300) },
//         (res) => {
//           clearTimeout(timeoutId);
//           if (chrome.runtime.lastError || !res) {
//             resolve({ success: false });
//           } else {
//             resolve(res);
//           }
//         }
//       );
//     });

//     const isHarmful = response?.success && response?.isHarmful === true;

//     aiCache.set(cacheKey, isHarmful);

//     if (aiCache.size > 100) {
//       aiCache.delete(aiCache.keys().next().value);
//     }

//     return isHarmful;
//   } catch (e) {
//     aiCache.set(cacheKey, false);
//     return false;
//   }
// }

// // ==========================================
// // LAYER 7: SEMANTIC & DOMAIN DETECTORS
// // ==========================================
// const INTENT = `(sex|porn|xxx|nude|adult|nsfw|erotic|18\\+)`;
// const BHABHI = `b+h+a+b+h*i+`;
// const DESI = `(${BHABHI}|a+u+n+t+y|desi|indian|girl|wife)`;
// const MEDIA = `(video|videos|pics|photos|images|clips|mms)`;

// const MASTER_REGEX = new RegExp(
//   `\\b(${INTENT})\\s+(${DESI}|${MEDIA})\\b|\\b(${DESI})\\s+(${INTENT}|${MEDIA})\\b`,
//   'i'
// );

// export function regexSmartMatch(text) {
//   return MASTER_REGEX.test(text);
// }

// const DOMAIN_REGEX = /(pornhub|xnxx|xvideos|redtube|xhamster|onlyfans)/i;

// export function domainMatch(text) {
//   return DOMAIN_REGEX.test(text);
// }

// // ==========================================
// // MASTER DETECTION FUNCTION (SCORING BASED)
// // ==========================================
// export async function detectContent(rawInput, customKeywords = []) {
//   if (!rawInput) return false;

//   const text = normalizeText(rawInput);

//   // STEP 0: SAFE CONTEXT — if text is clearly safe, bail out immediately
//   if (isSafeContext(rawInput)) return false;

//   let score = 0;

//   // Strong signals (>= 4 automatically crosses threshold)
//   if (domainMatch(text)) score += 5;
//   if (regexSmartMatch(text) || regexSmartMatch(rawInput)) score += 4;
//   if (strictMatch(rawInput) || strictMatch(text)) score += 4;
//   if (keywordMatch(text, customKeywords)) score += 4;

//   // Medium signals
//   if (regexMatch(rawInput) || regexMatch(text)) score += 3;
//   if (fuzzyMatch(rawInput) || fuzzyMatch(text)) score += 2;

//   // Weak signals
//   if (languageSpecificMatch(text)) score += 1;

//   // Short-circuit API call if we already crossed the blocking threshold
//   // to save time and API quota
//   if (score >= 4) return true;

//   // AI fallback adds confidence instead of overriding
//   const aiResult = await checkAI(rawInput);
//   if (aiResult) score += 3;

//   return score >= 4;
// }
//=======================================================================


import { 
  ALL_KEYWORDS, 
  ENGLISH_KEYWORDS, 
  HINGLISH_KEYWORDS, 
  HINDI_KEYWORDS, 
  ARABIC_KEYWORDS, 
  GLOBAL_KEYWORDS 
} from './keywords.js';

// ==========================================
// LAYER 0: SAFE CONTEXT FILTER (run FIRST)
// ==========================================
const SAFE_CONTEXT = [
  "fire", "burning", "flames", "explosion", "smoke", "sparks",
  "vfx", "visual effects", "cgi", "3d render", "animation",
  "stock footage", "royalty free", "analysis", "analytics",
  "analyst", "analyze", "analytical", "analog", "analogy", "analemma",
  "video editing", "editing tutorial", "tutorial", "how to", "guide",
  "after effects", "premiere pro", "davinci resolve",
  "cinematography", "camera angles", "camera setup",
  "filmmaking", "film production", "video production",
  "lighting setup", "color grading", "sound design",
  "motion graphics", "rendering", "post production",
  "editing workflow", "cooking", "recipe", "weather",
  "temperature", "hot water", "hot coffee", "hot tea",
  "camping", "campfire", "webcam setup", "security camera"
];

export function isSafeContext(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return SAFE_CONTEXT.some(phrase => lower.includes(phrase));
}

// ==========================================
// LAYER 1: TEXT NORMALIZATION
// ==========================================
export function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // remove diacritics
    // Keep english, hindi, arabic, numbers, and spaces
    .replace(/[^a-z0-9\u0900-\u097F\u0600-\u06FF\s]/g, "")
    // Normalize leetspeak
    .replace(/3/g, "e")
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    // Deduplicate x
    .replace(/x+/g, "x")
    // Replace multiple spaces with single space
    .replace(/\s+/g, " ")
    .trim();
}

// ==========================================
// LAYER 2: STRONG KEYWORDS (unambiguous only)
// ==========================================
export function keywordMatch(text, customKeywords = []) {
  const all = [...ALL_KEYWORDS, ...(customKeywords || [])];
  return all.some(word => {
    // Use word boundary check instead of plain includes()
    const regex = new RegExp(`\\b${word.toLowerCase()}\\b`);
    return regex.test(text);
  });
}

// ==========================================
// LAYER 3: STRICT PHRASE-BASED MATCHING (NEW)
// ==========================================
const STRICT_PATTERNS = [
  /hot\s+(girls|videos|pics|babes|sex|naked)/i,
  /adult\s+(videos|movies|content|sites|website)/i,
  /sex\s+(videos|pics|chat|tape)/i,
  /live\s+sex/i,
  /nude\s+(pics|videos|photos|images|selfie)/i,
  /cam\s+(girls|show|sex|model)/i,
  /moaning\s+(sounds|videos|audio|compilation)/i,
];

export function strictMatch(text) {
  return STRICT_PATTERNS.some(pattern => pattern.test(text));
}

// ==========================================
// LAYER 4: REGEX (NON-GENERIC — strong terms only)
// ==========================================
const REGEX_PATTERN = /\b(xxx|porn|nude|nsfw|escort|chudai|nangi|hentai|blowjob|cumshot|gangbang|deepthroat|threesome|orgasm)\b/i;
export function regexMatch(text) {
  return REGEX_PATTERN.test(text);
}

const FUZZY_PATTERN = /\b(s[e3]x+|p[o0]rn|x+x+x+|n[u]de|ch[u0]d[a4]i|b[h]?a+b+h+i+)\b/i;
export function fuzzyMatch(text) {
  return FUZZY_PATTERN.test(text);
}

// ==========================================
// LAYER 5: LANGUAGE DETECTION & RULES
// ==========================================
export function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return "hindi";
  if (/[\u0600-\u06FF]/.test(text)) return "arabic";
  if (/[a-z]/i.test(text)) return "latin";
  return "unknown";
}

export function languageSpecificMatch(text) {
  const lang = detectLanguage(text);

  if (lang === "hindi") {
    return HINDI_KEYWORDS.some(word => text.includes(word));
  }
  if (lang === "arabic") {
    return ARABIC_KEYWORDS.some(word => text.includes(word));
  }
  if (lang === "latin") {
    const latinKeywords = [...ENGLISH_KEYWORDS, ...HINGLISH_KEYWORDS, ...GLOBAL_KEYWORDS];
    return latinKeywords.some(word => text.includes(word));
  }
  
  return false;
}

// ==========================================
// LAYER 6: AI FALLBACK (unitary/toxic-bert via background proxy)
// ==========================================
const aiCache = new Map();

export async function checkAI(text) {
  if (!text || text.length < 5) return false;

  const normalized = normalizeText(text);
  const cacheKey = normalized.substring(0, 200);
  if (aiCache.has(cacheKey)) return aiCache.get(cacheKey);

  try {
    const response = await new Promise((resolve) => {
      const timeoutId = setTimeout(() => resolve({ success: false }), 2000);
      
      chrome.runtime.sendMessage(
        { type: 'CHECK_AI', text: normalized.substring(0, 300) },
        (res) => {
          clearTimeout(timeoutId);
          if (chrome.runtime.lastError || !res) {
            resolve({ success: false });
          } else {
            resolve(res);
          }
        }
      );
    });

    const isHarmful = response?.success && response?.isHarmful === true;

    aiCache.set(cacheKey, isHarmful);

    if (aiCache.size > 100) {
      aiCache.delete(aiCache.keys().next().value);
    }

    return isHarmful;
  } catch (e) {
    aiCache.set(cacheKey, false);
    return false;
  }
}

// ==========================================
// LAYER 7: SEMANTIC & DOMAIN DETECTORS
// ==========================================
const INTENT = `(sex|porn|xxx|nude|adult|nsfw|erotic|18\\+)`;
const BHABHI = `b+h+a+b+h*i+`;
const DESI = `(${BHABHI}|a+u+n+t+y|desi|indian|girl|wife)`;
const MEDIA = `(video|videos|pics|photos|images|clips|mms)`;

const MASTER_REGEX = new RegExp(
  `\\b(${INTENT})\\s+(${DESI}|${MEDIA})\\b|\\b(${DESI})\\s+(${INTENT}|${MEDIA})\\b`,
  'i'
);

export function regexSmartMatch(text) {
  return MASTER_REGEX.test(text);
}

const DOMAIN_REGEX = /(pornhub|xnxx|xvideos|redtube|xhamster|onlyfans)/i;

export function domainMatch(text) {
  return DOMAIN_REGEX.test(text);
}

// ==========================================
// MASTER DETECTION FUNCTION (SCORING BASED)
// ==========================================
export async function detectContent(rawInput, customKeywords = []) {
  if (!rawInput) return false;

  // Don't evaluate until user has typed a full word (space-separated token check)
  const words = rawInput.trim().split(/\s+/);
  const lastWord = words[words.length - 1];
  if (lastWord.length < 5) return false; // skip if still mid-word

  const text = normalizeText(rawInput);

  // STEP 0: SAFE CONTEXT — if text is clearly safe, bail out immediately
  if (isSafeContext(rawInput)) return false;

  let score = 0;

  // Strong signals (>= 4 automatically crosses threshold)
  if (domainMatch(text)) score += 5;
  if (regexSmartMatch(text) || regexSmartMatch(rawInput)) score += 4;
  if (strictMatch(rawInput) || strictMatch(text)) score += 4;
  if (keywordMatch(text, customKeywords)) score += 4;

  // Medium signals
  if (regexMatch(rawInput) || regexMatch(text)) score += 3;
  if (fuzzyMatch(rawInput) || fuzzyMatch(text)) score += 2;

  // Weak signals
  if (languageSpecificMatch(text)) score += 1;

  // Short-circuit API call if we already crossed the blocking threshold
  // to save time and API quota
  if (score >= 4) return true;

  // AI fallback adds confidence instead of overriding
  const aiResult = await checkAI(rawInput);
  if (aiResult) score += 3;

  return score >= 4;
}

