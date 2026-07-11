"use client";

/**
 * Persists the user's quiz answers and their text/audio preference across the
 * multi-step quiz routes using sessionStorage (cleared when the tab closes).
 * No backend needed for the MVP.
 *
 * Backed by a small module-level store read through `useSyncExternalStore`,
 * which is the React-sanctioned way to hydrate client state from an external
 * source without a setState-in-effect (and without SSR hydration mismatches —
 * the server snapshot is always the empty default).
 */
import { useCallback, useSyncExternalStore } from "react";
import type { QuizAnswers } from "@/types";

const ANSWERS_KEY = "bc.quiz.answers";
const AUDIO_KEY = "bc.quiz.audio";
const POSTAL_KEY = "bc.quiz.postal";

interface QuizStateSnapshot {
  answers: QuizAnswers;
  audioMode: boolean;
  /** Optional first 3 characters of the user's postal code (FSA). */
  postalCode: string;
}

const SERVER_SNAPSHOT: QuizStateSnapshot = {
  answers: {},
  audioMode: false,
  postalCode: "",
};

const listeners = new Set<() => void>();
// Cached so getSnapshot returns a stable reference until state actually changes.
let cache: QuizStateSnapshot | null = null;

function readFromStorage(): QuizStateSnapshot {
  try {
    const answersRaw = window.sessionStorage.getItem(ANSWERS_KEY);
    const audioRaw = window.sessionStorage.getItem(AUDIO_KEY);
    return {
      answers: answersRaw ? (JSON.parse(answersRaw) as QuizAnswers) : {},
      audioMode: audioRaw ? (JSON.parse(audioRaw) as boolean) : false,
      postalCode: window.sessionStorage.getItem(POSTAL_KEY) ?? "",
    };
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function getSnapshot(): QuizStateSnapshot {
  if (cache === null) cache = readFromStorage();
  return cache;
}

function emit() {
  cache = null; // invalidate; next getSnapshot re-reads
  for (const l of listeners) l();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", emit);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", emit);
  };
}

export function useQuizState() {
  const { answers, audioMode, postalCode } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => SERVER_SNAPSHOT
  );

  const answer = useCallback((questionId: string, optionId: string) => {
    const current = readFromStorage().answers;
    const next = { ...current, [questionId]: optionId };
    window.sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(next));
    emit();
  }, []);

  const setAudioMode = useCallback((on: boolean) => {
    window.sessionStorage.setItem(AUDIO_KEY, JSON.stringify(on));
    emit();
  }, []);

  const setPostalCode = useCallback((code: string) => {
    window.sessionStorage.setItem(POSTAL_KEY, code);
    emit();
  }, []);

  const reset = useCallback(() => {
    window.sessionStorage.removeItem(ANSWERS_KEY);
    window.sessionStorage.removeItem(POSTAL_KEY);
    emit();
  }, []);

  return {
    answers,
    answer,
    audioMode,
    setAudioMode,
    postalCode,
    setPostalCode,
    reset,
  };
}
