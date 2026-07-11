"use client";

/**
 * A single quiz question screen (CLAUDE.md §3 Screen 2). Shows one question at
 * a time with Prev/Next navigation and a progress indicator. The `[step]`
 * segment is the question id. In Next 16 `params` is a Promise, unwrapped with
 * React's `use()` in this client component.
 */
import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { QuestionCard } from "@/components/QuestionCard";
import { AudioToggle } from "@/components/AudioToggle";
import { useQuizState } from "@/hooks/useQuizState";
import { useSpeech } from "@/hooks/useSpeech";

export default function QuizStepPage({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step } = use(params);
  const router = useRouter();
  const { answers, answer, audioMode, setAudioMode } = useQuizState();
  const { supported } = useSpeech();

  const questions = getQuestions();
  const index = questions.findIndex((q) => q.id === step);
  if (index === -1) notFound();

  const question = questions[index];
  const isFirst = index === 0;
  const isLast = index === questions.length - 1;

  function goNext() {
    if (isLast) {
      router.push("/results");
    } else {
      router.push(`/quiz/${questions[index + 1].id}`);
    }
  }

  function goPrev() {
    if (isFirst) {
      router.push("/quiz");
    } else {
      router.push(`/quiz/${questions[index - 1].id}`);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-10">
      <div className="flex items-center justify-between">
        <p
          className="text-lg font-medium text-zinc-600 dark:text-zinc-400"
          aria-live="polite"
        >
          Question {index + 1} of {questions.length}
        </p>
        <AudioToggle
          on={audioMode}
          onChange={setAudioMode}
          supported={supported}
        />
      </div>

      {/* Progress bar */}
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        role="progressbar"
        aria-valuenow={index + 1}
        aria-valuemin={1}
        aria-valuemax={questions.length}
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <QuestionCard
        question={question}
        selected={answers[question.id]}
        onSelect={(optionId) => answer(question.id, optionId)}
        audioMode={audioMode}
      />

      <div className="mt-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          className="rounded-full border-2 border-zinc-400 px-6 py-3 text-lg font-medium text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          ← Back
        </button>

        <button
          type="button"
          onClick={goNext}
          className="rounded-full bg-emerald-600 px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        >
          {isLast ? "See my results" : "Next →"}
        </button>
      </div>

      <Link
        href="/results"
        className="text-center text-base font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
      >
        Skip the rest and browse all opportunities
      </Link>
    </div>
  );
}
