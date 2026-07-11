"use client";

/**
 * Results (CLAUDE.md §3 Screen 3). Turns the quiz answers into ranked event
 * recommendations shown in a two-column grid. Persists via sessionStorage so
 * returning to the Quiz tab after browsing still shows these picks.
 */
import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getEvents, getQuestions } from "@/lib/data";
import { recommendEvents } from "@/lib/scoring";
import { EventCard } from "@/components/EventCard";
import { EmailSignup } from "@/components/EmailSignup";
import { RainbowCharacter } from "@/components/RainbowCharacter";
import { useQuizState } from "@/hooks/useQuizState";
import { useSpeech } from "@/hooks/useSpeech";
import { speechForEventList } from "@/lib/eventSpeech";

export default function ResultsPage() {
  const router = useRouter();
  const { answers, reset, audioMode, quizCompleted } = useQuizState();
  const { speak } = useSpeech();
  const hasReadResults = useRef(false);

  const scored = useMemo(
    () => recommendEvents(getEvents(), getQuestions(), answers),
    [answers]
  );

  // Audio mode: announce the picks once, the same way each quiz question is
  // read aloud when it appears. Per-card 🔊 buttons cover hearing one again.
  useEffect(() => {
    if (!audioMode || hasReadResults.current || scored.length === 0) return;
    hasReadResults.current = true;
    speak(
      `Opportunities picked for you. ${speechForEventList(
        scored.map((s) => s.event)
      )}`
    );
  }, [audioMode, scored, speak]);

  function takeQuizAgain() {
    reset();
    router.push("/quiz");
  }

  if (scored.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center gap-6 px-6 py-16 text-center">
        <RainbowCharacter size={100} />
        <h1 className="text-3xl font-bold text-zinc-900">
          No matches just yet
        </h1>
        <p className="text-xl text-zinc-600">
          Try the quiz again with different answers, or browse everything.
        </p>
        <button
          type="button"
          onClick={takeQuizAgain}
          className="rounded-full bg-emerald-600 px-8 py-4 text-xl font-semibold text-white hover:bg-emerald-700"
        >
          Start over
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10">
      <button
        type="button"
        onClick={takeQuizAgain}
        className="self-start text-lg font-medium text-emerald-700 underline underline-offset-4"
      >
        Take the quiz again
      </button>

      <header className="flex flex-col items-center gap-4 text-center">
        <RainbowCharacter size={110} />
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-bold text-zinc-900 sm:text-4xl">
            Opportunities picked for you
          </h1>
          <p className="text-lg text-zinc-600">
            {scored.length} {scored.length === 1 ? "match" : "matches"} based on
            your answers
          </p>
        </div>
      </header>

      {quizCompleted && (
        <EmailSignup answers={answers} scored={scored} />
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {scored.map((item) => (
          <EventCard key={item.event.id} scored={item} showReasons />
        ))}
      </div>

      <div className="flex justify-center border-t border-zinc-200 pt-6">
        <Link
          href="/browse"
          className="text-base text-zinc-600 underline underline-offset-4"
        >
          Browse all events
        </Link>
      </div>
    </div>
  );
}
