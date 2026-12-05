// Pulls simple facts out of a listing's free-text description.
// Everything here is a best guess, so the UI marks it as "from listing".

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};

const FRACTIONS: Record<string, number> = {
  "½": 0.5, "¼": 0.25, "¾": 0.75,
};

const NUMBER =
  "(\\d+\\s*[½¼¾]|\\d+[\\s-]+1\\/2|\\d+(?:\\.\\d+)?|" +
  Object.keys(NUMBER_WORDS).join("|") +
  ")";

const AGE_PATTERN = new RegExp(
  `\\b${NUMBER}[\\s-]*(years?|yrs?|months?|mos?|weeks?|wks?)` +
    `[\\s-]*(?:old|young|of age)\\b`,
  "gi"
);

// Words that suggest the age belongs to someone else
const OTHER_PERSON =
  /\b(mom|mother|dad|father|owner|grandma|grandmother|grandpa|grandfather|daughter|son|child|children|kids?|wife|husband|sister|brother|neighbor|puppies|litter|littermates?)(?:\s+(?:is|was|turned|turns|will be|just turned))?\s*,?\s*$/i;

// "79-year-old mom": the age belongs to the person that follows
const AFTER_PERSON =
  /^[\s,]*(mom|mother|dad|father|grandma|grandmother|grandpa|grandfather|daughter|son|wife|husband|sister|brother|neighbor|owner)\b/i;

// Words that suggest a moment in the past ("when she was 8 weeks old")
const PAST_MOMENT =
  /\b(was|were|when|since|at|until|after|for|than)\s*(about|around|approximately|only|just)?\s*$/i;

function parseNumber(raw: string): number | null {
  const text = raw.trim().toLowerCase();

  if (NUMBER_WORDS[text]) return NUMBER_WORDS[text];

  const fraction = text.match(/^(\d+)?\s*([½¼¾])$/);
  if (fraction) {
    return Number(fraction[1] || 0) + FRACTIONS[fraction[2]];
  }

  const half = text.match(/^(\d+)[\s-]+1\/2$/);
  if (half) return Number(half[1]) + 0.5;

  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

function formatNumber(value: number): string {
  const whole = Math.floor(value);
  const rest = value - whole;

  if (rest === 0) return String(whole);
  if (rest === 0.5) return whole ? `${whole}½` : "½";
  if (rest === 0.25) return whole ? `${whole}¼` : "¼";
  if (rest === 0.75) return whole ? `${whole}¾` : "¾";

  return value.toFixed(1);
}

// Phrases like "about 5 months" or "is 1 yr" with no "old" after them
const APPROX_PATTERN = new RegExp(
  `\\b(?:about|around|approximately|approx\\.?|almost|nearly|roughly)\\s+` +
    `${NUMBER}[\\s-]*(years?|yrs?|months?|mos?|weeks?|wks?)\\b` +
    `(?!\\s*(?:ago|now|in|with|of|since|at|before|after|later))`,
  "gi"
);

const IS_PATTERN = new RegExp(
  `\\b(?:is|am|are|turned|turns)\\s+(?:about\\s+|almost\\s+)?` +
    `${NUMBER}[\\s-]*(years?|yrs?|months?|mos?)\\b` +
    `(?!\\s*(?:ago|now|in|with|of|since|at|before|after|later))`,
  "gi"
);

const YO_PATTERN = /\b(\d+)\s*(?:y\/o|yo|y\.o\.)(?!\w)/gi;

const BORN_PATTERN =
  /\b(?:born|whelped|dob|birthday)\b[^.\n]{0,25}?\b(20[012]\d)\b/gi;

// Ranges like "3-4 year old" use the middle of the range
const RANGE_PATTERN = new RegExp(
  `\\b(\\d+(?:\\.\\d+)?)\\s*(?:-|–|to)\\s*(\\d+(?:\\.\\d+)?)[\\s-]*` +
    `(years?|yrs?|months?|mos?)[\\s-]*(?:old|young|of age)\\b`,
  "gi"
);

const PUPPY_PATTERN =
  /\b(?:a|an|this|our|is a|she is a|he is a|sweet|little|adorable|playful|cute|tiny|energetic|lovable)\s+(?:[a-z]+\s+){0,2}puppy\b/gi;
const PUPPY_PAST =
  /\b(adopted|got|had|since|as|when|was|were|raised|grew|from|every|any|like|than|mill|rescue)\b[^.]{0,25}$/i;

const SENIOR_PATTERN =
  /\b(?:senior (?:dog|girl|boy|lady|gentleman|pup|pooch|years|sweetheart)|(?:a|an|is a)\s+(?:[a-z]+\s+){0,2}senior)\b/gi;
const SENIOR_OTHER = /\b(fur|citizen|brother|sister|baby|center|home|care)\b/i;

const YOUNG_PATTERN =
  /\b(?:young adult|young (?:dog|girl|boy|lady|pup|pooch))\b/gi;

// Words that suggest a length of time ("with us for about 3 years")
// "2y old", "3 yr. old"
const SHORT_PATTERN = /\b(\d{1,2})\s?y(?:rs?)?\.?[\s-]*old\b/gi;

// "age 8", "age: 3", "at the age of 5"
const AGE_WORD_PATTERN =
  /\b(?:at\s+(?:the\s+)?)?age(?:\s+of)?\s*[:\-]?\s*(\d{1,2})\b(?!\s*(?:\+|or|and|plus|to|-))/gi;
const ADOPTER_CONTEXT =
  /\b(adopter|applicant|must|over|least|minimum|children|kids?)\b/i;

// "3 years," or "6 months |" in a quick list of facts
const LIST_PATTERN = new RegExp(
  `(?:^|[,|•/\\n]\\s*)${NUMBER}\\s*(years?|yrs?|months?|mos?)\\s*(?=[,|•/\\n]|$)`,
  "gi"
);

const DURATION =
  /\b(been|spent|lived|living|have|has|had|having|stayed)\s*(with|in|for)?\s*$/i;

type AgeFound = { text: string; years: number };

function makeAge(value: number, unit: string): AgeFound | null {
  const u = unit.toLowerCase();

  if (u.startsWith("y")) {
    if (value > 20) return null;
    return {
      text: `${formatNumber(value)} ${value === 1 ? "yr" : "yrs"}`,
      years: value,
    };
  }

  if (u.startsWith("m")) {
    if (value > 36) return null;
    return { text: `${formatNumber(value)} mo`, years: value / 12 };
  }

  if (value > 52) return null;
  return { text: `${formatNumber(value)} wks`, years: value / 52 };
}

function firstAge(
  description: string,
  pattern: RegExp,
  read: (match: RegExpMatchArray) => AgeFound | null
): AgeFound | null {
  for (const match of description.matchAll(pattern)) {
    const index = match.index ?? 0;
    const before = description.slice(Math.max(0, index - 30), index);
    const after = description.slice(
      index + match[0].length,
      index + match[0].length + 14
    );

    if (OTHER_PERSON.test(before)) continue;
    if (AFTER_PERSON.test(after)) continue;
    if (PAST_MOMENT.test(before)) continue;
    if (DURATION.test(before)) continue;

    const age = read(match);
    if (age) return age;
  }

  return null;
}

// "born in April of 2025", "born 12/15/25": the sentence usually says "was born"
function bornAge(description: string): { text: string; years: number } | null {
  const now = new Date();

  const dated = description.match(
    /\b(?:born|whelped|dob)\b[^.\n]{0,15}?\b(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})\b/i
  );
  if (dated) {
    const year = Number(dated[3]) < 100 ? 2000 + Number(dated[3]) : Number(dated[3]);
    const born = new Date(year, Number(dated[1]) - 1, Number(dated[2]));
    const months = Math.round(
      (now.getTime() - born.getTime()) / (1000 * 60 * 60 * 24 * 30.4)
    );
    if (months > 0 && months <= 240) {
      return months < 24
        ? makeAge(months, "months")
        : makeAge(Math.round(months / 12), "years");
    }
  }

  const match = description.match(BORN_PATTERN);
  if (match) {
    const year = Number(match[0].match(/20[012]\d/)?.[0]);
    const years = now.getFullYear() - year;
    if (years > 0) return makeAge(years, "years");
  }

  return null;
}

export function extractAgeDetail(
  description?: string | null
): AgeFound | null {
  if (!description) return null;

  const withUnit = (match: RegExpMatchArray) => {
    const value = parseNumber(match[1]);
    return value && value > 0 ? makeAge(value, match[2]) : null;
  };

  const range = firstAge(description, RANGE_PATTERN, (match) => {
    const low = Number(match[1]);
    const high = Number(match[2]);
    if (!(low > 0) || high < low) return null;

    const middle = makeAge((low + high) / 2, match[3]);
    if (!middle) return null;

    return {
      text: `${formatNumber(low)}-${formatNumber(high)} ${
        match[3].toLowerCase().startsWith("y") ? "yrs" : "mo"
      }`,
      years: middle.years,
    };
  });

  const numeric =
    range ||
    firstAge(description, AGE_PATTERN, withUnit) ||
    firstAge(description, IS_PATTERN, withUnit) ||
    firstAge(description, APPROX_PATTERN, withUnit) ||
    firstAge(description, YO_PATTERN, (match) =>
      makeAge(Number(match[1]), "years")
    ) ||
    firstAge(description, SHORT_PATTERN, (match) =>
      makeAge(Number(match[1]), "years")
    ) ||
    firstAge(description, AGE_WORD_PATTERN, (match) => {
      const before = description.slice(
        Math.max(0, (match.index ?? 0) - 30),
        match.index ?? 0
      );
      return ADOPTER_CONTEXT.test(before)
        ? null
        : makeAge(Number(match[1]), "years");
    }) ||
    firstAge(description, LIST_PATTERN, withUnit) ||
    bornAge(description);

  if (numeric) return numeric;

  // Last resort: age words, only in clear contexts
  for (const match of description.matchAll(PUPPY_PATTERN)) {
    const before = description.slice(
      Math.max(0, (match.index ?? 0) - 40),
      match.index ?? 0
    );
    if (!PUPPY_PAST.test(before) && !OTHER_PERSON.test(before)) {
      return { text: "Puppy", years: 0.5 };
    }
  }

  for (const match of description.matchAll(SENIOR_PATTERN)) {
    const before = description.slice(
      Math.max(0, (match.index ?? 0) - 30),
      match.index ?? 0
    );
    if (!SENIOR_OTHER.test(match[0] + before)) {
      return { text: "Senior", years: 9 };
    }
  }

  if (YOUNG_PATTERN.test(description)) {
    YOUNG_PATTERN.lastIndex = 0;
    return { text: "Young", years: 2 };
  }

  return null;
}

export function extractAge(description?: string | null): string | null {
  return extractAgeDetail(description)?.text ?? null;
}

export type AgeBucket = "baby" | "young" | "adult" | "senior";

export const AGE_RANGE_LABELS: Record<AgeBucket, string> = {
  baby: "Under 1 year",
  young: "1 to 3 years",
  adult: "3 to 7 years",
  senior: "7+ years",
};

// Uses the listing's own age when it has one, otherwise the
// age found in the description.
export function getAgeBucket(pet: {
  age?: string | null;
  description?: string | null;
}): AgeBucket | null {
  const stated = pet.age?.toLowerCase().trim();

  if (
    stated === "baby" ||
    stated === "young" ||
    stated === "adult" ||
    stated === "senior"
  ) {
    return stated;
  }

  const found = extractAgeDetail(pet.description);
  if (!found) return null;

  if (found.years < 1) return "baby";
  if (found.years < 3) return "young";
  if (found.years < 7) return "adult";
  return "senior";
}

const NEGATIVE =
  /\b(not|no|never|without|cannot|can't|cant|isn't|isnt|doesn't|doesnt|won't|wont|unfortunately|except|but|only|needs?|working on|still learning|learning|partially|will be|to be|must be)\b/i;

const TRAITS: { label: string; topic: RegExp; cue: RegExp | null }[] = [
  {
    label: "Good with dogs",
    topic: /\b(dogs?|canines?|pups?)\b/i,
    cue: /(good|great|fine|friendly|well|wonderful|gets? along|plays?|loves?|lives? with|living with|social)/i,
  },
  {
    label: "Good with kids",
    topic: /\b(kids?|children|child|toddlers?)\b/i,
    cue: /(good|great|fine|friendly|well|wonderful|gets? along|loves?|lives? with|living with|gentle|patient)/i,
  },
  {
    label: "Good with cats",
    topic: /\b(cats?|kittens?|felines?)\b/i,
    cue: /(good|great|fine|friendly|well|wonderful|gets? along|loves?|lives? with|living with|tolerant)/i,
  },
  {
    label: "House-trained",
    topic: /\bhouse[\s-]?(trained|broken)|potty[\s-]trained\b/i,
    cue: null,
  },
  {
    label: "Spayed/Neutered",
    topic: /\b(spayed|neutered)\b/i,
    cue: null,
  },
  {
    label: "Vaccinated",
    topic: /\b(vaccinated|up[\s-]to[\s-]date on (?:her |his |their )?(?:shots|vaccin\w*)|current on (?:her |his |their )?(?:shots|vaccin\w*))/i,
    cue: null,
  },
  {
    label: "Playful",
    topic: /\b(playful|energetic|high[\s-]energy|zoomies|loves? to play|loves? (?:to )?(?:play )?fetch)\b/i,
    cue: null,
  },
];

export function extractTraits(description?: string | null): string[] {
  if (!description) return [];

  const sentences = description
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const found: string[] = [];

  for (const trait of TRAITS) {
    const matched = sentences.some((sentence) => {
      if (!trait.topic.test(sentence)) return false;
      if (NEGATIVE.test(sentence)) return false;
      if (trait.cue && !trait.cue.test(sentence)) return false;
      return true;
    });

    if (matched) found.push(trait.label);
  }

  return found;
}

export function getPetFacts(description?: string | null) {
  return {
    age: extractAge(description),
    traits: extractTraits(description),
  };
}
