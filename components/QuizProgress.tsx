"use client";

/**
 * Visual progress through the quiz — dots that fill in, no "Question 3 of 10".
 */
import { cn } from "@/lib/utils";

interface QuizProgressProps {
  total: number;
  /** How many questions have been completed (0-based count of finished steps). */
  completed: number;
  /** Index of the question currently being answered. */
  current: number;
  className?: string;
}

export function QuizProgress({
  total,
  completed,
  current,
  className,
}: QuizProgressProps) {
  return (
    <div
      className={cn("flex items-center justify-center gap-2", className)}
      role="progressbar"
      aria-valuenow={completed}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label="Quiz progress"
    >
      {Array.from({ length: total }, (_, i) => {
        const isDone = i < completed;
        const isCurrent = i === current;
        return (
          <span
            key={i}
            className={cn(
              "h-3 rounded-full transition-all duration-500",
              isCurrent ? "w-8 bg-[var(--quiz-accent)]" : "w-3",
              isDone && !isCurrent && "bg-[var(--quiz-accent)]",
              !isDone && !isCurrent && "bg-[var(--quiz-dot-empty)]"
            )}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
