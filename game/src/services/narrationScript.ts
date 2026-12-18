// Single source of truth for every narrated line.
// `key` is the audio filename (key.mp3) and also the on-screen subtitle lookup.
// Run `npm run narration` to regenerate docs/NARRATION_SCRIPT.md from this file.
//
// Every level N has up to three steps:
//   1. count      "Can you count how many blocks I have?"    hello, count_try, count_right_N
//   2. add        "1 + ? = N"  (N >= 2)                      add_try_N, add_right_N
//   3. other way  two empty slots, "how else can we make N?" (N >= 4)  combo_intro_N, combo_try, combo_right_N

export interface Line { key: string; text: string; tone: string }

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const SCRIPT: Line[] = [
  { key: 'welcome', text: "Let's build a number together, friend!", tone: 'Big, bubbly, warm. Spoken as number one finishes spinning' },
  {
    // one line for every number: it must not say the number, or counting is pointless
    key: 'hello',
    text: "Hi, friend! Can you count how many blocks I have? Hint: that's also my name!",
    tone: 'Excited greeting, then a curious question. Playful wink on "Hint"',
  },
  { key: 'count_try', text: "Ooh, good try! Let's count them together!", tone: 'Gentle, encouraging, never disappointed' },
  { key: 'count_right_1', text: "Yay, that's right! One block! That's number one!", tone: 'Celebrate, then proud and warm' },
  ...range(2, 10).map((n) => ({
    key: `count_right_${n}`,
    text: `Yay, that's right! ${n}! Here's one block. How many more blocks make ${n}?`,
    tone: 'Celebrate on "Yay", then curious on the question',
  })),
  ...range(2, 10).map((n) => ({
    key: `add_try_${n}`,
    text: `Almost! Let's try again. What do we add to 1 to make ${n}?`,
    tone: 'Warm and patient',
  })),
  ...range(2, 10).map((n) => ({
    key: `add_right_${n}`,
    text: `Woohoo! 1 plus ${n - 1} makes ${n}!`,
    tone: 'Joyful, slow down on "makes"',
  })),
  ...range(4, 10).map((n) => ({
    key: `combo_intro_${n}`,
    text: `Can you find another way to make ${n}? Pick two blocks that add up to ${n}!`,
    tone: 'Curious, inviting a challenge',
  })),
  { key: 'combo_try', text: "Hmm, those two blocks don't make it. Let's try again!", tone: 'Gentle, no blame' },
  ...range(4, 10).map((n) => ({
    key: `combo_right_${n}`,
    text: `Hooray! That's another way to make ${n}! You're a number builder!`,
    tone: 'Biggest celebration of the level',
  })),
  { key: 'voice_retry', text: "Hmm, I didn't hear a number. Tap the microphone and say it again!", tone: 'Friendly, no blame' },
];

export const TEXT_BY_KEY: Record<string, string> = Object.fromEntries(SCRIPT.map((l) => [l.key, l.text]));
