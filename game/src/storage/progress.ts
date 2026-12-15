import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Progress {
  completedLevels: number[];
  highestNumber: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  stars: number;
}

export const DEFAULT_PROGRESS: Progress = {
  completedLevels: [],
  highestNumber: 1,
  soundEnabled: true,
  voiceEnabled: true,
  stars: 0,
};

const KEY = 'buildyournumber.progress.v1';

export async function loadProgress(): Promise<Progress> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULT_PROGRESS, ...JSON.parse(raw) } : DEFAULT_PROGRESS;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export async function saveProgress(p: Progress): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(p));
}
