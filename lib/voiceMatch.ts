/**
 * Matches a spoken transcript ("food", "I like music", "outside please") to
 * one of a question's options, so voice input can select answers the same
 * way tapping a ChatOptionButton does.
 */
import type { QuizOption } from "@/types";

const COMBINING_DIACRITICS = /[̀-ͯ]/g;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(COMBINING_DIACRITICS, "")
    .replace(/[^\w\s]/g, "")
    .trim();
}

const SKIP_PHRASES = ["not sure", "skip", "i dont know", "dont know", "pass", "no idea"];

/** Whether a heard phrase means "skip this one" rather than an answer. */
export function isSkipIntent(transcript: string): boolean {
  const heard = normalize(transcript);
  return heard.length > 0 && SKIP_PHRASES.some((p) => heard.includes(p));
}

const NEXT_PHRASES = ["next", "continue", "move on", "im done", "done", "go on"];

/** Whether a heard phrase means "move to the next question" now. */
export function isNextIntent(transcript: string): boolean {
  const heard = normalize(transcript);
  return heard.length > 0 && NEXT_PHRASES.some((p) => heard === p || heard.includes(p));
}

const AUDIO_PHRASES = ["audio", "listen", "listening", "sound", "speak", "hear"];
const TEXT_PHRASES = ["text", "read", "reading", "written"];

/** Matches the quiz intro's "text or audio" choice to a heard phrase. */
export function matchIntroChoice(transcript: string): "text" | "audio" | null {
  const heard = normalize(transcript);
  if (!heard) return null;
  if (AUDIO_PHRASES.some((p) => heard.includes(p))) return "audio";
  if (TEXT_PHRASES.some((p) => heard.includes(p))) return "text";
  return null;
}

/**
 * Picks the best-matching option for a heard phrase, or null if nothing
 * reasonably matches. Tries, in order: exact match, substring match, then
 * word-overlap scoring — loose enough to handle "I'll pick outside" as well
 * as a bare "outside".
 */
export function matchOptionByTranscript(
  transcript: string,
  options: QuizOption[]
): QuizOption | null {
  const heard = normalize(transcript);
  if (!heard) return null;

  for (const option of options) {
    if (normalize(option.label) === heard) return option;
  }

  for (const option of options) {
    const label = normalize(option.label);
    if (heard.includes(label) || label.includes(heard)) return option;
  }

  const heardWords = new Set(heard.split(/\s+/).filter(Boolean));
  let best: QuizOption | null = null;
  let bestScore = 0;
  for (const option of options) {
    const labelWords = normalize(option.label).split(/\s+/).filter(Boolean);
    const score = labelWords.filter((w) => heardWords.has(w)).length;
    if (score > bestScore) {
      bestScore = score;
      best = option;
    }
  }
  return bestScore > 0 ? best : null;
}
