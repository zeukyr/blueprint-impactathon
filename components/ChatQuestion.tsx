"use client";

/**
 * One chat-style quiz turn: rainbow character + speech bubble + options.
 * Supports active (selecting), completed (read-only summary), and fade-in.
 */
import { useEffect, useRef } from "react";
import type { Question } from "@/types";
import { RainbowCharacter } from "@/components/RainbowCharacter";
import { ChatOptionButton } from "@/components/ChatOptionButton";
import { cn } from "@/lib/utils";
import { useSpeech } from "@/hooks/useSpeech";

interface ChatQuestionProps {
  question: Question;
  prompt: string;
  selected: string[];
  onToggle: (optionId: string) => void;
  /** Active question — user can tap options and see Next/Skip. */
  active: boolean;
  /** Question was answered and is now in the chat history. */
  completed?: boolean;
  variant?: number;
  /** Auto-read when this question becomes active. */
  autoRead?: boolean;
  onNext?: () => void;
  onSkip?: () => void;
  isLast?: boolean;
}

export function ChatQuestion({
  question,
  prompt,
  selected,
  onToggle,
  active,
  completed = false,
  variant = 0,
  autoRead = false,
  onNext,
  onSkip,
  isLast = false,
}: ChatQuestionProps) {
  const { speak, supported } = useSpeech();
  const hasAutoRead = useRef(false);

  const optionsText = question.options
    .map((o) => `${o.label}${o.icon ? ` ${o.icon}` : ""}`)
    .join(". ");

  function readAloud() {
    if (!supported) return;
    speak(`${prompt}. Pick any that fit: ${optionsText}`);
  }

  useEffect(() => {
    if (!active || !autoRead || hasAutoRead.current || !supported) return;
    hasAutoRead.current = true;
    speak(`${prompt}. Pick any that fit: ${optionsText}`);
  }, [active, autoRead, supported, prompt, optionsText, speak]);

  const selectedLabels = question.options
    .filter((o) => selected.includes(o.id))
    .map((o) => o.label);

  return (
    <article
      className={cn(
        "quiz-fade-in flex flex-col gap-3",
        completed && "opacity-90"
      )}
      aria-labelledby={`chat-q-${question.id}`}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        <RainbowCharacter variant={variant} animate={active} />

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start gap-2">
            <div
              id={`chat-q-${question.id}`}
              className="quiz-bubble flex-1 px-4 py-3 text-xl font-semibold leading-snug text-[var(--quiz-ink)]"
            >
              {prompt}
            </div>

            {(active || completed) && supported && (
              <button
                type="button"
                onClick={readAloud}
                className="quiz-read-btn shrink-0 rounded-full p-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
                aria-label={`Read question aloud: ${prompt}`}
              >
                <span aria-hidden="true" className="text-2xl">
                  🔊
                </span>
              </button>
            )}
          </div>

          {completed && selectedLabels.length > 0 && (
            <p className="pl-1 text-base text-[var(--quiz-muted)]">
              You picked: {selectedLabels.join(", ")}
            </p>
          )}

          {completed && selectedLabels.length === 0 && (
            <p className="pl-1 text-base text-[var(--quiz-muted)]">Skipped</p>
          )}

          {active && (
            <>
              <p className="pl-1 text-sm font-medium text-[var(--quiz-muted)]">
                Tap all that fit
              </p>

              <div
                role="group"
                aria-label={prompt}
                className="flex flex-wrap gap-2 sm:gap-3"
              >
                {question.options.map((option) => (
                  <ChatOptionButton
                    key={option.id}
                    option={option}
                    selected={selected.includes(option.id)}
                    onToggle={() => onToggle(option.id)}
                  />
                ))}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onNext}
                  className="quiz-next-btn min-h-[48px] rounded-full px-8 py-3 text-lg font-bold text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
                >
                  {isLast ? "See events" : "Next"}
                </button>
                <button
                  type="button"
                  onClick={onSkip}
                  className="min-h-[44px] rounded-full border-2 border-[var(--quiz-muted)] px-5 py-2 text-base font-medium text-[var(--quiz-muted)] hover:bg-black/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
                >
                  Not sure
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
