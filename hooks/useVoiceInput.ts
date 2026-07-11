"use client";

/**
 * Thin wrapper around the Web Speech API's SpeechRecognition (voice input),
 * the listening counterpart to useSpeech's speaking. Not yet standardized in
 * TypeScript's DOM lib, so the shapes below are declared locally — only the
 * bits this app actually uses.
 *
 * Runs in "continuous" mode: once started, it keeps listening — including
 * restarting itself if the browser ends the session on its own (most
 * implementations time out after a stretch of silence) — until `stop()` is
 * called. `onResult` fires once per recognized phrase, so a caller can act
 * on several answers said one after another in the same listening session.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

interface MinimalSpeechRecognitionResult {
  [index: number]: { transcript: string };
}

interface MinimalSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: MinimalSpeechRecognitionResult;
  };
}

interface MinimalSpeechRecognitionErrorEvent {
  error: string;
}

interface MinimalSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: MinimalSpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: MinimalSpeechRecognitionErrorEvent) => void) | null;
}

interface MinimalSpeechRecognitionCtor {
  new (): MinimalSpeechRecognition;
}

// Errors where the browser just paused listening (silence, a stray abort) —
// worth silently restarting since we're meant to keep listening throughout.
const RECOVERABLE_ERRORS = new Set(["no-speech", "aborted", "network"]);

function getRecognitionCtor(): MinimalSpeechRecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    SpeechRecognition?: MinimalSpeechRecognitionCtor;
    webkitSpeechRecognition?: MinimalSpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

// Support is static per browser; an empty subscribe is fine. The server
// snapshot is `false` so SSR and first client render agree.
const noopSubscribe = () => () => {};

export function useVoiceInput() {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => typeof window !== "undefined" && !!getRecognitionCtor(),
    () => false
  );
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<MinimalSpeechRecognition | null>(null);
  const shouldListenRef = useRef(false);
  const onResultRef = useRef<(transcript: string) => void>(() => {});
  const onErrorRef = useRef<(() => void) | undefined>(undefined);
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // `onend` restarts by calling back in through this ref rather than
  // referencing startRecognition directly, since that function's own body
  // needs to schedule its own restart — indirection instead of a self-reference.
  const startRecognitionRef = useRef<() => void>(() => {});

  const startRecognition = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;

    const recognition = new Ctor();
    recognitionRef.current = recognition;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      const idx = event.resultIndex ?? event.results.length - 1;
      const transcript = event.results[idx]?.[0]?.transcript;
      if (transcript) onResultRef.current(transcript);
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      if (!RECOVERABLE_ERRORS.has(event.error)) {
        shouldListenRef.current = false;
        onErrorRef.current?.();
      }
      // Recoverable errors: let onend (fired right after) restart things.
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      if (shouldListenRef.current) {
        // A short pause before restarting — some browsers can end a session
        // almost immediately (a beat of silence, a stray "aborted"), and
        // restarting synchronously on every one of those spins into a tight
        // start/stop loop that can destabilize the browser's speech engine
        // (observed taking text-to-speech output down with it).
        if (restartTimeoutRef.current !== null) clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = setTimeout(() => {
          restartTimeoutRef.current = null;
          if (shouldListenRef.current) startRecognitionRef.current();
        }, 300);
      } else {
        setListening(false);
      }
    };

    setListening(true);
    recognition.start();
  }, []);

  useEffect(() => {
    startRecognitionRef.current = startRecognition;
  }, [startRecognition]);

  /** Start (or restart) a continuous listening session. `onResult` fires for
   *  every recognized phrase until `stop()` is called. */
  const listen = useCallback(
    (onResult: (transcript: string) => void, onError?: () => void) => {
      if (!getRecognitionCtor()) return;
      onResultRef.current = onResult;
      onErrorRef.current = onError;
      shouldListenRef.current = true;
      recognitionRef.current?.abort();
      startRecognition();
    },
    [startRecognition]
  );

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    if (restartTimeoutRef.current !== null) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    recognitionRef.current?.stop();
  }, []);

  // Stop any in-flight listening when the component using this unmounts.
  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      if (restartTimeoutRef.current !== null) clearTimeout(restartTimeoutRef.current);
      recognitionRef.current?.abort();
    };
  }, []);

  return { supported, listening, listen, stop };
}
