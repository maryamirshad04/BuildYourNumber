const WORDS: Record<string, number> = {
  one: 1, won: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5,
  six: 6, seven: 7, eight: 8, ate: 8, nine: 9, ten: 10,
};

/** Turns a speech transcript ("two!", "I think 3") into a number 1-10, or null. */
export function parseSpokenNumber(transcript: string): number | null {
  for (const token of transcript.toLowerCase().split(/[^a-z0-9]+/)) {
    if (token in WORDS) return WORDS[token];
    const n = Number(token);
    if (Number.isInteger(n) && n >= 1 && n <= 10) return n;
  }
  return null;
}
