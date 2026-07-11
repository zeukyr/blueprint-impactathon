"use client";

/**
 * One quiz question rendered as a large heading plus a 2×2 grid of big,
 * tappable option cards (visual-first, plain language — CLAUDE.md §3 Screen 2).
 * In audio mode the question and each option can be read aloud on demand.
 */
import { useEffect } from "react";
import type { Question } from "@/types";
import { cn } from "@/lib/utils";
import { useSpeech } from "@/hooks/useSpeech";

interface QuestionCardProps {
  question: Question;
  /** Currently selected option id, if any. */
  selected?: string;
  onSelect: (optionId: string) => void;
  audioMode?: boolean;
}

export function QuestionCard({
  question,
  selected,
  onSelect,
  audioMode = false,
}: QuestionCardProps) {
  const { speak, supported } = useSpeech();

  // Read the question aloud when it appears in audio mode.
  useEffect(() => {
    if (!audioMode) return;
    const optionsText = question.options.map((o) => o.label).join(". ");
    speak(`${question.prompt}. Your choices are: ${optionsText}`);
  }, [audioMode, question, speak]);

  return (
    <section aria-labelledby={`q-${question.id}`}>
      <h2
        id={`q-${question.id}`}
        className="mb-8 text-center text-3xl font-semibold leading-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl"
      >
        {question.prompt}
      </h2>

      <div
        role="radiogroup"
        aria-labelledby={`q-${question.id}`}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {question.options.map((option) => {
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                onSelect(option.id);
                if (audioMode && supported) speak(option.label);
              }}
              className={cn(
                "flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-4 p-6 text-center transition-all",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500",
                isSelected
                  ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950"
                  : "border-zinc-300 bg-white hover:border-emerald-400 dark:border-zinc-700 dark:bg-zinc-900"
              )}
            >
              {option.icon && (
                <span aria-hidden="true" className="text-5xl">
                  {option.icon}
                </span>
              )}
              <span className="text-xl font-medium text-zinc-900 dark:text-zinc-50">
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
