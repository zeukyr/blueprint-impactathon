"use client";

/**
 * Persists quiz answers (multi-select), audio preference, and helper mode
 * across the conversational quiz using sessionStorage.
 */
import { useCallback, useSyncExternalStore } from "react";
import type { QuizAnswers } from "@/types";

const ANSWERS_KEY = "bc.quiz.answers";
const AUDIO_KEY = "bc.quiz.audio";
const HELPER_KEY = "bc.quiz.helper";
const HELPER_NAME_KEY = "bc.quiz.helperName";
const COMPLETED_KEY = "bc.quiz.completed";
const STARTED_KEY = "bc.quiz.started";
const EMAIL_SUBSCRIBED_KEY = "bc.quiz.emailSubscribed";
const VOICE_MODE_KEY = "bc.quiz.voiceMode";

interface QuizStateSnapshot {
  answers: QuizAnswers;
  audioMode: boolean;
  helperMode: boolean;
  helperName: string;
  quizCompleted: boolean;
  /** True once the text/audio intro question has been answered this session. */
  hasStarted: boolean;
  /** True once the user has spoken anywhere on the site — once set, every
   *  screen with voice support auto-opens its mic instead of waiting for a
   *  tap, since a "don't want to click" user shouldn't have to click to
   *  turn voice on either. */
  voiceModeEnabled: boolean;
}

const SERVER_SNAPSHOT: QuizStateSnapshot = {
  answers: {},
  audioMode: false,
  helperMode: false,
  helperName: "",
  quizCompleted: false,
  hasStarted: false,
  voiceModeEnabled: false,
};

const listeners = new Set<() => void>();
let cache: QuizStateSnapshot | null = null;

function readFromStorage(): QuizStateSnapshot {
  try {
    const answersRaw = window.sessionStorage.getItem(ANSWERS_KEY);
    const audioRaw = window.sessionStorage.getItem(AUDIO_KEY);
    const helperRaw = window.sessionStorage.getItem(HELPER_KEY);
    const helperNameRaw = window.sessionStorage.getItem(HELPER_NAME_KEY);
    const completedRaw = window.sessionStorage.getItem(COMPLETED_KEY);
    const startedRaw = window.sessionStorage.getItem(STARTED_KEY);
    const voiceModeRaw = window.sessionStorage.getItem(VOICE_MODE_KEY);
    return {
      answers: answersRaw ? (JSON.parse(answersRaw) as QuizAnswers) : {},
      audioMode: audioRaw ? (JSON.parse(audioRaw) as boolean) : false,
      helperMode: helperRaw ? (JSON.parse(helperRaw) as boolean) : false,
      helperName: helperNameRaw ?? "",
      quizCompleted: completedRaw ? (JSON.parse(completedRaw) as boolean) : false,
      hasStarted: startedRaw ? (JSON.parse(startedRaw) as boolean) : false,
      voiceModeEnabled: voiceModeRaw ? (JSON.parse(voiceModeRaw) as boolean) : false,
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
  cache = null;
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
  const {
    answers,
    audioMode,
    helperMode,
    helperName,
    quizCompleted,
    hasStarted,
    voiceModeEnabled,
  } = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);

  const setAnswer = useCallback((questionId: string, optionIds: string[]) => {
    const current = readFromStorage().answers;
    const next = { ...current, [questionId]: optionIds };
    window.sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(next));
    emit();
  }, []);

  const toggleOption = useCallback((questionId: string, optionId: string) => {
    const current = readFromStorage().answers;
    const existing = current[questionId] ?? [];
    const nextIds = existing.includes(optionId)
      ? existing.filter((id) => id !== optionId)
      : [...existing, optionId];
    const next = { ...current, [questionId]: nextIds };
    window.sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(next));
    emit();
  }, []);

  const setAudioMode = useCallback((on: boolean) => {
    window.sessionStorage.setItem(AUDIO_KEY, JSON.stringify(on));
    emit();
  }, []);

  const setHelperMode = useCallback((on: boolean) => {
    window.sessionStorage.setItem(HELPER_KEY, JSON.stringify(on));
    emit();
  }, []);

  const setHelperName = useCallback((name: string) => {
    window.sessionStorage.setItem(HELPER_NAME_KEY, name);
    emit();
  }, []);

  const setQuizCompleted = useCallback((completed: boolean) => {
    window.sessionStorage.setItem(COMPLETED_KEY, JSON.stringify(completed));
    emit();
  }, []);

  const setHasStarted = useCallback((started: boolean) => {
    window.sessionStorage.setItem(STARTED_KEY, JSON.stringify(started));
    emit();
  }, []);

  const setVoiceModeEnabled = useCallback((on: boolean) => {
    window.sessionStorage.setItem(VOICE_MODE_KEY, JSON.stringify(on));
    emit();
  }, []);

  const reset = useCallback(() => {
    window.sessionStorage.removeItem(ANSWERS_KEY);
    window.sessionStorage.removeItem(COMPLETED_KEY);
    window.sessionStorage.removeItem(EMAIL_SUBSCRIBED_KEY);
    emit();
  }, []);

  return {
    answers,
    setAnswer,
    toggleOption,
    audioMode,
    setAudioMode,
    helperMode,
    setHelperMode,
    helperName,
    setHelperName,
    quizCompleted,
    setQuizCompleted,
    hasStarted,
    setHasStarted,
    voiceModeEnabled,
    setVoiceModeEnabled,
    reset,
  };
}
