// Single source of truth for every narrated line.
// `key` is the audio filename (key.mp3) and also the on-screen subtitle lookup.
// Run `npm run narration` to regenerate docs/NARRATION_SCRIPT.md from this file.

export interface Line { key: string; text: string; tone: string }

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const SCRIPT: Line[] = [
  { key: 'welcome', text: "Welcome to Build Your Number! Let's play with blocks!", tone: 'Big, bubbly greeting' },
  ...range(1, 10).map((n) => ({
    key: `hello_${n}`,
    text: `Hi, friend! Look, it's number ${n}! How many blocks can you see?`,
    tone: 'Excited, then a curious question. Pause 0.5s after "Look,"',
  })),
  { key: 'count_try', text: "Ooh, good try! Let's count them together!", tone: 'Gentle, encouraging, never disappointed' },
  ...range(1, 9).map((n) => ({
    key: `count_right_${n}`,
    text: `Yay, that's right! ${n}! Can you help us make ${n + 1}?`,
    tone: 'Celebrate on "Yay", then curious on the question',
  })),
  { key: 'count_right_10', text: "Yay, you did it! Ten! You counted all the way to ten!", tone: 'Biggest celebration' },
  ...range(1, 9).map((n) => ({
    key: `add_try_${n}`,
    text: `Almost! Let's try again. Which block helps us make ${n + 1}?`,
    tone: 'Warm and patient',
  })),
  ...range(1, 9).map((n) => ({
    key: `add_right_${n}`,
    text: `Woohoo! ${n} plus 1 makes ${n + 1}! We made a new number!`,
    tone: 'Joyful, slow down on "makes"',
  })),
];

export const TEXT_BY_KEY: Record<string, string> = Object.fromEntries(SCRIPT.map((l) => [l.key, l.text]));
