import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { TEXT_BY_KEY } from './narrationScript';

// Narration order of preference:
//   1. recorded clip at game/public/narration/<key>.mp3 (web)
//   2. the device's standard text-to-speech voice reading the same line
// So the game is fully voiced before any recordings exist, and each recording
// automatically takes over its line the moment its file is added.
// Native builds: bundle the recordings with expo-audio when we package the apps.

let current: HTMLAudioElement | null = null;
let token = 0; // bumps on every call so a late "file missing" result can't speak over a newer line
const missing = new Set<string>(); // keys with no recording, so we skip straight to the standard voice

export function textFor(key: string): string {
  return TEXT_BY_KEY[key] ?? '';
}

export function stopNarration() {
  token++;
  if (current) { current.pause(); current = null; }
  Speech.stop();
}

function speakStandard(text: string) {
  if (!text) return;
  // slightly slower and higher than default, friendlier for young children
  Speech.speak(text, { language: 'en-US', rate: 0.9, pitch: 1.15 });
}

/** Standard voice only, for generated lines that are not worth a recording (e.g. free-play sums). */
export function speakText(text: string, enabled = true) {
  stopNarration();
  if (enabled) speakStandard(text);
}

export function narrate(key: string, enabled = true) {
  stopNarration();
  if (!enabled) return;
  const mine = token;
  const text = textFor(key);
  const fallback = () => { if (mine === token) { missing.add(key); speakStandard(text); } };

  if (Platform.OS !== 'web' || typeof Audio === 'undefined' || missing.has(key)) return speakStandard(text);

  const audio = new Audio(`/narration/${key}.mp3`);
  audio.onerror = fallback; // no recording yet (or not playable)
  current = audio;
  audio.play().catch((e: unknown) => {
    // NotAllowedError = browser autoplay block until the first tap; anything else means the file is unusable
    if ((e as { name?: string })?.name !== 'NotAllowedError') fallback();
  });
}
