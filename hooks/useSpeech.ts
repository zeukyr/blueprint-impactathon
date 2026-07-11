"use client";

/**
 * Thin wrapper around the Web Speech API (SpeechSynthesis) for reading quiz
 * content aloud in audio mode. Free, built into browsers, client-side only.
 */
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { speechText } from "@/lib/speechText";

// Support is static per browser; an empty subscribe is fine. The server
// snapshot is `false` so SSR and first client render agree.
const noopSubscribe = () => () => {};

export function useSpeech() {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false
  );

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechText(text));
      utterance.rate = 0.95;
      if (onEnd) {
        // Browsers can fire both `end` and `error` for the same utterance
        // (e.g. right around the cancel() above) — guard so callers chaining
        // an action off onEnd (like advancing to the next quiz question)
        // never run it twice for one utterance.
        let fired = false;
        const fireOnce = () => {
          if (fired) return;
          fired = true;
          onEnd();
        };
        utterance.onend = fireOnce;
        utterance.onerror = fireOnce;
      }
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  // Stop any in-flight speech when the component using this unmounts.
  useEffect(() => () => stop(), [stop]);

  return { speak, stop, supported };
}
