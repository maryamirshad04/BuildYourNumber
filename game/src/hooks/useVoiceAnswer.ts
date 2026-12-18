import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { parseSpokenNumber } from '../engine/numberWords';

// Voice answers via the browser's speech recognition (Chrome / Edge / Safari).
// `supported` is false elsewhere (Firefox, native for now), and the mic button is hidden.
// Native apps need a dev-build recognizer module; that comes later with the packaging step.

type Recognition = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
};

function getCtor(): (new () => Recognition) | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useVoiceAnswer(onNumber: (n: number) => void, onNoMatch?: () => void) {
  const [listening, setListening] = useState(false);
  const [denied, setDenied] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const cbs = useRef({ onNumber, onNoMatch });
  useEffect(() => { cbs.current = { onNumber, onNoMatch }; }); // always call the latest handlers, never a stale round
  const supported = getCtor() !== null;

  const drop = () => {
    if (rec.current) { rec.current.onend = null; rec.current.onerror = null; rec.current.abort(); rec.current = null; }
  };
  const stop = useCallback(() => { drop(); setListening(false); }, []);
  useEffect(() => stop, [stop]);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    drop();
    const r = new Ctor();
    let blocked = false;
    r.lang = 'en-US';
    r.interimResults = false;
    r.continuous = false;
    r.maxAlternatives = 3; // children are hard to recognise, so try every candidate
    let heard = false;
    r.onresult = (e) => {
      for (const alt of Array.from(e.results[0] ?? [])) {
        const n = parseSpokenNumber(alt.transcript);
        if (n !== null) { heard = true; cbs.current.onNumber(n); return; }
      }
    };
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { blocked = true; setDenied(true); } };
    r.onend = () => { setListening(false); rec.current = null; if (!heard && !blocked) cbs.current.onNoMatch?.(); };
    rec.current = r;
    setDenied(false);
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  }, []);

  return { supported, listening, denied, start, stop };
}
