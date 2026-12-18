// UI-independent game logic. Tap, drag and voice all call the same functions.

export const MIN_NUMBER = 1;
export const MAX_NUMBER = 10;

/** Combinations unlocked after the basic +1 levels, keyed by target. */
export const COMBINATIONS: Record<number, [number, number][]> = {
  3: [[1, 2]],
  4: [[2, 2], [3, 1]],
  5: [[2, 3], [4, 1]],
  6: [[3, 3], [4, 2]],
  7: [[5, 2], [4, 3]],
  8: [[4, 4], [5, 3]],
  9: [[6, 3], [5, 4]],
  10: [[5, 5], [6, 4], [7, 3]],
};

export interface AdditionChallenge {
  start: number;
  target: number;
  /** The number the child must add. */
  answer: number;
}

/** Basic level N: N + 1 = N + 1. */
export function basicChallenge(start: number): AdditionChallenge {
  return { start, target: start + 1, answer: 1 };
}

export function challengeFor(start: number, target: number): AdditionChallenge {
  return { start, target, answer: target - start };
}

/** Accepts any input method: the answer is correct if start + answer === target. */
export function isCorrect(challenge: AdditionChallenge, given: number): boolean {
  return challenge.start + given === challenge.target;
}

/** Three answer choices including the correct one, all within 1..10. */
export function buildChoices(correct: number, rng: () => number = Math.random): number[] {
  const choices = new Set<number>([correct]);
  while (choices.size < 3) {
    const n = 1 + Math.floor(rng() * 5 + (correct > 3 ? correct - 3 : 0));
    if (n >= MIN_NUMBER && n <= MAX_NUMBER) choices.add(n);
  }
  return [...choices].sort(() => rng() - 0.5);
}

/** Step 2 of level N: "1 + ? = N". */
export function addOneChallenge(target: number): AdditionChallenge {
  return challengeFor(1, target); // start is always 1, so the answer is target - 1
}

/** Other ways to make `target`, i.e. the stored pairs that are not just 1 + (target - 1). */
export function otherWays(target: number): [number, number][] {
  return (COMBINATIONS[target] ?? []).filter(([a, b]) => a !== 1 && b !== 1);
}

/** Step 3: the child fills two slots. Any two tiles that add up to the target count. */
export function isComboCorrect(target: number, a: number, b: number): boolean {
  return a >= MIN_NUMBER && b >= MIN_NUMBER && a + b === target;
}

/**
 * Three reusable tiles for the two-slot step: both numbers of `pair` plus decoys.
 * A decoy never forms a valid sum with any tile (or itself), so the only way to win is the real pair.
 */
export function comboChoices(target: number, pair: [number, number], rng: () => number = Math.random): number[] {
  const tiles = [...new Set(pair)];
  const pool = Array.from({ length: MAX_NUMBER }, (_, i) => i + 1).filter((d) => !tiles.includes(d));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  for (const d of pool) {
    if (tiles.length >= 3) break;
    const ok = d * 2 !== target && tiles.every((t) => t + d !== target);
    if (ok) tiles.push(d);
  }
  return tiles.sort(() => rng() - 0.5);
}

/** Sandbox: any two numbers whose sum stays within 10. */
export function canCombine(a: number, b: number): boolean {
  return a >= MIN_NUMBER && b >= MIN_NUMBER && a + b <= MAX_NUMBER;
}
