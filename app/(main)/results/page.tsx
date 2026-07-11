"use client";

/**
 * Results (CLAUDE.md §3 Screen 3). Turns the quiz answers into ranked event
 * recommendations and shows them one card at a time with simple paging, each
 * with a clear call to action. Plain browsing lives on its own Browse Events
 * tab, so this page always assumes the quiz was taken.
 */
import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { getEvents, getQuestions } from "@/lib/data";
import { recommendEvents, answersToTags } from "@/lib/scoring";
import { EventCard } from "@/components/EventCard";
import { useQuizState } from "@/hooks/useQuizState";
import { logEvent } from "@/analytics/logEvent";

export default function ResultsPage() {
  const { answers, postalCode } = useQuizState();
  const [current, setCurrent] = useState(0);
  const loggedRef = useRef<string>("");

  const scored = useMemo(
    () => recommendEvents(getEvents(), getQuestions(), answers, postalCode),
    [answers, postalCode]
  );

  // Log quiz completion exactly once per completed quiz session.
  // Use a ref to track the last logged quiz state, so refreshes don't re-log.
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      const answersKey = JSON.stringify(answers);
      if (loggedRef.current !== answersKey) {
        const tags = answersToTags(getQuestions(), answers);
        logEvent({
          action: "quiz_completion",
          detail: {
            interests: tags.interests,
            ageGroup: tags.ageGroup,
            cost: tags.cost,
            activityType: tags.activityType,
            attendance: tags.attendance,
            accessibilityFeatures: tags.accessibilityFeatures,
          },
          coarseRegion: postalCode || undefined,
        });
        loggedRef.current = answersKey;
      }
    }
  }, [answers, postalCode]);

  if (scored.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center gap-6 px-6 py-16 text-center">
        <h1 className="text-3xl font-bold text-zinc-900">
          No matches just yet
        </h1>
        <p className="text-xl text-zinc-600">
          Try the quiz again with different answers, or browse everything.
        </p>
        <Link
          href="/"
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
        <h1 className="text-3xl font-bold text-zinc-900 sm:text-4xl">
          Opportunities picked for you
        </h1>
        <p className="text-lg text-zinc-600" aria-live="polite">
          Showing {index + 1} of {scored.length}
        </p>
      </header>

      <EventCard scored={item} showReasons />

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={index === 0}
          className="touch-manipulation rounded-full border-2 border-zinc-400 px-6 py-3 text-lg font-medium text-zinc-800 transition-colors enabled:hover:bg-zinc-100 disabled:opacity-40"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() =>
            setCurrent((c) => Math.min(scored.length - 1, c + 1))
          }
          disabled={index === scored.length - 1}
          className="touch-manipulation rounded-full border-2 border-zinc-400 px-6 py-3 text-lg font-medium text-zinc-800 transition-colors enabled:hover:bg-zinc-100 disabled:opacity-40"
        >
          Next →
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-zinc-200 pt-6">
        <Link
          href="/"
          className="text-lg font-medium text-emerald-700 underline underline-offset-4"
        >
          Take the quiz again
        </Link>
      </div>
    </div>
  );
}
