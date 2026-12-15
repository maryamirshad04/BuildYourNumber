import { Platform } from 'react-native';
import { TEXT_BY_KEY } from './narrationScript';

// Plays recorded narration from game/public/narration/<key>.mp3 (served at /narration/<key>.mp3).
// A missing file is silently skipped, so the game still works before recordings are added.
// Native builds: bundle the same files with expo-audio when we package the apps.

let current: HTMLAudioElement | null = null;

export function textFor(key: string): string {
  return TEXT_BY_KEY[key] ?? '';
}

export function stopNarration() {
  if (current) { current.pause(); current = null; }
}

export function narrate(key: string, enabled = true) {
  stopNarration();
  if (!enabled || Platform.OS !== 'web' || typeof Audio === 'undefined') return;
  const audio = new Audio(`/narration/${key}.mp3`);
  audio.onerror = () => { /* recording not added yet */ };
  current = audio;
  audio.play().catch(() => { /* autoplay blocked until the first tap */ });
}
