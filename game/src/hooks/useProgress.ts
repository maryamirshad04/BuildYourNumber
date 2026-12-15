import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PROGRESS, loadProgress, Progress, saveProgress } from '../storage/progress';

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(DEFAULT_PROGRESS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadProgress().then((p) => { setProgress(p); setReady(true); });
  }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((prev) => {
      const next = fn(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  return { progress, ready, update };
}
