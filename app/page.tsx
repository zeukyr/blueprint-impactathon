"use client";

/**
 * Landing page (CLAUDE.md §3 Screen 1). This IS the intro screen — the
 * text/audio choice is the first thing people see when they open the site,
 * with a clear way to skip straight to browsing all opportunities.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { useQuizState } from "@/hooks/useQuizState";

export default function Home() {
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
        <h1 className="text-4xl font-bold text-zinc-900">
          Find ways to connect, take part, and belong
        </h1>
        <p className="text-xl text-zinc-600">
          How would you like to take the quiz?
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => begin(false)}
          className="flex min-h-44 touch-manipulation flex-col items-center justify-center gap-3 rounded-2xl border-4 border-zinc-300 bg-white p-8 transition-colors hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        >
          <span aria-hidden="true" className="text-6xl">
            📖
          </span>
          <span className="text-2xl font-semibold text-zinc-900">
            Read the questions
          </span>
        </button>

        <button
          type="button"
          onClick={() => begin(true)}
          className="flex min-h-44 touch-manipulation flex-col items-center justify-center gap-3 rounded-2xl border-4 border-zinc-300 bg-white p-8 transition-colors hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        >
          <span aria-hidden="true" className="text-6xl">
            🔊
          </span>
          <span className="text-2xl font-semibold text-zinc-900">
            Listen to the questions
          </span>
        </button>
      </div>

      <Link
        href="/browse"
        className="text-lg font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800"
      >
        Skip the quiz and browse all opportunities
      </Link>
    </div>
  );
}
