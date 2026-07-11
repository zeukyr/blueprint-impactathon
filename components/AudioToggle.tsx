"use client";

/**
 * A large, clearly-labelled button that turns audio mode on/off. When on,
 * quiz questions and options are read aloud (see `useSpeech`). Visual-first:
 * pairs an icon with plain-language text and an explicit pressed state.
 */
import { cn } from "@/lib/utils";

interface AudioToggleProps {
  on: boolean;
  onChange: (on: boolean) => void;
  /** Hide when the browser has no speech support. */
  supported?: boolean;
  className?: string;
}

export function AudioToggle({
  on,
  onChange,
  supported = true,
  className,
}: AudioToggleProps) {
  if (!supported) return null;

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border-2 px-5 py-3 text-lg font-medium transition-colors",
        on
          ? "border-emerald-600 bg-emerald-600 text-white"
          : "border-zinc-400 bg-white text-zinc-800 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800",
        className
      )}
    >
      <span aria-hidden="true" className="text-2xl">
        {on ? "🔊" : "🔈"}
      </span>
      {on ? "Audio is on" : "Turn on audio"}
    </button>
  );
}
