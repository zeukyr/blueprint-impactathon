"use client";

/**
 * One large, tappable answer button — icon + short label + color border.
 * Used in the conversational quiz (multi-select via parent).
 */
import type { QuizOption } from "@/types";
import { cn } from "@/lib/utils";
import { getOptionColorClasses } from "@/lib/quizColors";

interface ChatOptionButtonProps {
  option: QuizOption;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function ChatOptionButton({
  option,
  selected,
  onToggle,
  disabled = false,
}: ChatOptionButtonProps) {
  const colors = getOptionColorClasses(option.color);

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        "quiz-option-btn flex min-h-[52px] min-w-[44px] items-center gap-2 rounded-xl border-[3px] px-4 py-3",
        "text-lg font-semibold transition-all",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]",
        "disabled:cursor-default disabled:opacity-70",
        colors.border,
        colors.text,
        selected ? colors.selectedBg : "bg-white"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold leading-none",
          colors.border,
          selected ? cn(colors.text, "bg-white") : "text-transparent"
        )}
      >
        ✓
      </span>
      {option.icon && (
        <span aria-hidden="true" className="text-2xl leading-none">
          {option.icon}
        </span>
      )}
      <span>{option.label}</span>
    </button>
  );
}
