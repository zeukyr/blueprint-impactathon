"use client";

/**
 * Results (CLAUDE.md §3 Screen 3). Turns the quiz answers into ranked event
 * recommendations and shows them one card at a time with simple paging, each
 * with a clear call to action. If the quiz was skipped, this becomes a plain
 * browse of all opportunities.
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { getEvents, getQuestions } from "@/lib/data";
import { recommendEvents } from "@/lib/scoring";
import { EventCard } from "@/components/EventCard";
import { useQuizState } from "@/hooks/useQuizState";

export default function ResultsPage() {
  const { answers } = useQuizState();
  const [current, setCurrent] = useState(0);

  const scored = useMemo(
    () => recommendEvents(getEvents(), getQuestions(), answers),
    [answers]
  );

  const tookQuiz = Object.values(answers).some((ids) => ids.length > 0);

  if (scored.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center gap-6 px-6 py-16 text-center">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          No matches just yet
        </h1>
        <p className="text-xl text-zinc-600 dark:text-zinc-300">
          Try the quiz again with different answers, or browse everything.
        </p>
        <Link
          href="/quiz"
          className="rounded-full bg-emerald-600 px-8 py-4 text-xl font-semibold text-white hover:bg-emerald-700"
        >
          Start over
        </Link>
      </div>
    );
  }

  const index = Math.min(current, scored.length - 1);
  const item = scored[index];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          {tookQuiz ? "Events for you!" : "All opportunities"}
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-300" aria-live="polite">
          Showing {index + 1} of {scored.length}
        </p>
      </header>

      <EventCard scored={item} showReasons={tookQuiz} />

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={index === 0}
          className="rounded-full border-2 border-zinc-400 px-6 py-3 text-lg font-medium text-zinc-800 transition-colors enabled:hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-100 dark:enabled:hover:bg-zinc-800"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() =>
            setCurrent((c) => Math.min(scored.length - 1, c + 1))
          }
          disabled={index === scored.length - 1}
          className="rounded-full border-2 border-zinc-400 px-6 py-3 text-lg font-medium text-zinc-800 transition-colors enabled:hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-100 dark:enabled:hover:bg-zinc-800"
        >
          Next →
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Link
          href="/quiz"
          className="text-lg font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
        >
          {tookQuiz ? "Take the quiz again" : "Take the quiz"}
        </Link>
        <Link
          href="/"
          className="text-base text-zinc-500 underline underline-offset-4 dark:text-zinc-400"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
