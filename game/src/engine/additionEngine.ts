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

/** Sandbox: any two numbers whose sum stays within 10. */
export function canCombine(a: number, b: number): boolean {
  return a >= MIN_NUMBER && b >= MIN_NUMBER && a + b <= MAX_NUMBER;
}
