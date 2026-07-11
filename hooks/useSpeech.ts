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
    (text: string) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechText(text));
      utterance.rate = 0.95;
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
