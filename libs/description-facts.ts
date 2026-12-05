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
  "(\\d+\\s*[½¼¾]|\\d+\\s+1\\/2|\\d+(?:\\.\\d+)?|" +
  Object.keys(NUMBER_WORDS).join("|") +
  ")";

const AGE_PATTERN = new RegExp(
  `\\b${NUMBER}[\\s-]*(years?|yrs?|months?|mos?|weeks?|wks?)` +
    `[\\s-]*(?:old|young|of age)\\b`,
  "gi"
);

// Words that suggest the age belongs to someone else
const OTHER_PERSON =
  /\b(mom|mother|dad|father|owner|grandma|grandmother|grandpa|grandfather|daughter|son|child|children|kids?|wife|husband|sister|brother|family|neighbor|my|puppies|litter|littermates?)\b/i;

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

  const half = text.match(/^(\d+)\s+1\/2$/);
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

export function extractAge(description?: string | null): string | null {
  if (!description) return null;

  for (const match of description.matchAll(AGE_PATTERN)) {
    const index = match.index ?? 0;
    const before = description.slice(Math.max(0, index - 30), index);

    if (OTHER_PERSON.test(before)) continue;
    if (PAST_MOMENT.test(before)) continue;

    const value = parseNumber(match[1]);
    if (value === null || value <= 0) continue;

    const unit = match[2].toLowerCase();

    if (unit.startsWith("y")) {
      if (value > 20) continue;
      return `${formatNumber(value)} ${value === 1 ? "yr" : "yrs"}`;
    }

    if (unit.startsWith("m")) {
      if (value > 36) continue;
      return `${formatNumber(value)} mo`;
    }

    if (value > 52) continue;
    return `${formatNumber(value)} wks`;
  }

  return null;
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
