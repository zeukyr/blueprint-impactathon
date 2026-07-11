/**
 * Data access for the MVP: reads events and questions from local JSON.
 *
 * This is the single seam between the UI and the data source. When Supabase
 * is wired up (see `lib/supabase.ts`), change only this file — the pages and
 * scoring logic don't need to know where the data comes from.
 */
import eventsJson from "@/data/events.json";
import questionsJson from "@/data/questions.json";
import type { EventItem, Question } from "@/types";

export function getQuestions(): Question[] {
  return questionsJson as Question[];
}

export function getEvents(): EventItem[] {
  return eventsJson as EventItem[];
}

export function getQuestion(id: string): Question | undefined {
  return getQuestions().find((q) => q.id === id);
}
