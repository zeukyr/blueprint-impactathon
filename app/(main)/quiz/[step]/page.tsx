"use client";

/**
 * A single quiz question screen (CLAUDE.md §3 Screen 2). Shows one question at
 * a time with Prev/Next navigation and a progress indicator. The `[step]`
 * segment is the question id, plus a final optional "postal" step for the
 * user's area (first 3 postal characters). In Next 16 `params` is a Promise,
 * unwrapped with React's `use()` in this client component.
 */
import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { QuestionCard } from "@/components/QuestionCard";
import { PostalCodeStep } from "@/components/PostalCodeStep";
import { AudioToggle } from "@/components/AudioToggle";
import { useQuizState } from "@/hooks/useQuizState";
import { useSpeech } from "@/hooks/useSpeech";

const POSTAL_STEP = "postal";

export default function QuizStepPage({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step } = use(params);
  const router = useRouter();
  const {
    answers,
    answer,
    audioMode,
    setAudioMode,
    postalCode,
    setPostalCode,
  } = useQuizState();
  const { supported } = useSpeech();

  const questions = getQuestions();
  const isPostalStep = step === POSTAL_STEP;
  const questionIndex = questions.findIndex((q) => q.id === step);
  if (!isPostalStep && questionIndex === -1) notFound();

  // The postal step is the last step, after every question.
  const totalSteps = questions.length + 1;
  const index = isPostalStep ? questions.length : questionIndex;
  const isFirst = index === 0;
  const isLast = isPostalStep;

  function goNext() {
    if (isLast) {
      router.push("/results");
    } else if (index === questions.length - 1) {
      router.push(`/quiz/${POSTAL_STEP}`);
    } else {
      router.push(`/quiz/${questions[index + 1].id}`);
    }
  }

  function goPrev() {
    if (isFirst) {
      router.push("/");
    } else if (isPostalStep) {
      router.push(`/quiz/${questions[questions.length - 1].id}`);
    } else {
      router.push(`/quiz/${questions[index - 1].id}`);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-10">
      <div className="flex items-center justify-between">
        <p
          className="text-lg font-medium text-zinc-600"
          aria-live="polite"
        >
          Question {index + 1} of {totalSteps}
        </p>
        <AudioToggle
          on={audioMode}
          onChange={setAudioMode}
          supported={supported}
        />
      </div>

      {/* Progress bar */}
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-zinc-200"
        role="progressbar"
        aria-valuenow={index + 1}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all"
          style={{ width: `${((index + 1) / totalSteps) * 100}%` }}
        />
      </div>

      {isPostalStep ? (
        <PostalCodeStep
          value={postalCode}
          onChange={setPostalCode}
          audioMode={audioMode}
        />
      ) : (
        <QuestionCard
          question={questions[index]}
          selected={answers[questions[index].id]}
          onSelect={(optionId) => answer(questions[index].id, optionId)}
          audioMode={audioMode}
        />
      )}

      <div className="mt-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          className="touch-manipulation rounded-full border-2 border-zinc-400 px-6 py-3 text-lg font-medium text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        >
          ← Back
        </button>

        <button
          type="button"
          onClick={goNext}
          className="touch-manipulation rounded-full bg-emerald-600 px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        >
          {isLast
            ? postalCode
              ? "See my results"
              : "Skip and see my results"
            : "Next →"}
        </button>
      </div>

      <Link
        href="/browse"
        className="text-center text-base font-medium text-emerald-700 underline underline-offset-4"
      >
        Skip the rest and browse all opportunities
      </Link>
    </div>
  );
}
