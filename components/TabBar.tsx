"use client";

/**
 * Persistent bottom navigation for the main app shell: Quiz (left) and
 * Browse Events (right). Big, high-contrast, plain-language tabs so they
 * work as the primary way to get around on mobile/tablet.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getQuestions } from "@/lib/data";
import { useQuizState } from "@/hooks/useQuizState";

/** Resume where the quiz was left off: first unanswered question, or the
 *  results screen if every question already has an answer. */
function useQuizHref() {
  const { answers } = useQuizState();
  const questions = getQuestions();
  const next = questions.find((q) => !answers[q.id]);
  if (next) return `/quiz/${next.id}`;
  return questions.length > 0 ? "/results" : "/quiz";
}

export function TabBar() {
  const pathname = usePathname();
  const quizHref = useQuizHref();

  const isQuizTab = pathname.startsWith("/quiz") || pathname === "/results";
  const isBrowseTab = pathname.startsWith("/browse");

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex w-full max-w-2xl">
        <Link
          href={quizHref}
          aria-current={isQuizTab ? "page" : undefined}
          className={cn(
            "flex min-h-20 flex-1 touch-manipulation flex-col items-center justify-center gap-1 text-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 focus-visible:ring-inset",
            isQuizTab
              ? "bg-emerald-600 text-white"
              : "text-zinc-700 hover:bg-zinc-100"
          )}
        >
          <span aria-hidden="true" className="text-3xl">
            📝
          </span>
          Quiz
        </Link>
        <Link
          href="/browse"
          aria-current={isBrowseTab ? "page" : undefined}
          className={cn(
            "flex min-h-20 flex-1 touch-manipulation flex-col items-center justify-center gap-1 text-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 focus-visible:ring-inset",
            isBrowseTab
              ? "bg-emerald-600 text-white"
              : "text-zinc-700 hover:bg-zinc-100"
          )}
        >
          <span aria-hidden="true" className="text-3xl">
            🔍
          </span>
          Browse Events
        </Link>
      </div>
    </nav>
  );
}
