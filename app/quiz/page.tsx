"use client";

/**
 * Quiz intro (CLAUDE.md §3 Screen 1). Ask whether the person wants to read or
 * listen, with two large buttons, plus a clear way to skip the quiz and go
 * straight to browsing all opportunities.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { useQuizState } from "@/hooks/useQuizState";

export default function QuizIntroPage() {
  const router = useRouter();
  const { setAudioMode, reset } = useQuizState();
  const firstStep = getQuestions()[0]?.id;

  function begin(audio: boolean) {
    reset();
    setAudioMode(audio);
    router.push(`/quiz/${firstStep}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Let&apos;s find activities you&apos;ll enjoy
        </h1>
        <p className="text-xl text-zinc-600 dark:text-zinc-300">
          How would you like to take the quiz?
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => begin(false)}
          className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border-4 border-zinc-300 bg-white p-8 transition-colors hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <span aria-hidden="true" className="text-6xl">
            📖
          </span>
          <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Read the questions
          </span>
        </button>

        <button
          type="button"
          onClick={() => begin(true)}
          className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border-4 border-zinc-300 bg-white p-8 transition-colors hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <span aria-hidden="true" className="text-6xl">
            🔊
          </span>
          <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Listen to the questions
          </span>
        </button>
      </div>

      <Link
        href="/results"
        className="text-lg font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800 dark:text-emerald-400"
      >
        Skip the quiz and browse all opportunities
      </Link>
    </div>
  );
}
