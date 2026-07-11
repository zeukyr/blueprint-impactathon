"use client";

/**
 * One chat-style quiz turn: rainbow character + speech bubble + options.
 * Options stay fully visible and editable even after the question is
 * answered, so scrolling back up lets you change a past pick. Only the
 * active (current) question shows the Next/Not sure controls.
 *
 * Voice input: tapping the mic (or, in audio mode, automatically after the
 * question is read aloud) opens the microphone and keeps it listening —
 * saying any option's name selects it, and you can say several in a row
 * since these are multi-select questions. Saying "next" moves on, saying
 * "skip"/"not sure" skips it. The mic stays open the whole time until one
 * of those is said, the question changes, or it's tapped off manually.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Question } from "@/types";
import { RainbowCharacter } from "@/components/RainbowCharacter";
import { ChatOptionButton } from "@/components/ChatOptionButton";
import { useSpeech } from "@/hooks/useSpeech";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { isNextIntent, isSkipIntent, matchOptionByTranscript } from "@/lib/voiceMatch";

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
  /** Site-wide "this person answers by voice" flag — once true, the mic
   *  auto-opens on this question too, even without audio mode's read-aloud. */
  voiceModeEnabled?: boolean;
  /** Called the first time any speech is heard here, so using voice on any
   *  question (not just the intro) turns voiceModeEnabled on everywhere. */
  onVoiceHeard?: () => void;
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
  voiceModeEnabled = false,
  onVoiceHeard,
  onNext,
  onSkip,
  isLast = false,
}: ChatQuestionProps) {
  const { speak, supported } = useSpeech();
  const { supported: voiceSupported, listening, listen, stop } = useVoiceInput();
  const hasAutoRead = useRef(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Voice callbacks close over `selected`/`onToggle`/etc., which change as
  // answers come in — read the latest through a ref so the one long-lived
  // listening session (started once) always acts on current props.
  const selectedRef = useRef(selected);
  const onToggleRef = useRef(onToggle);
  const onNextRef = useRef(onNext);
  const onSkipRef = useRef(onSkip);
  const onVoiceHeardRef = useRef(onVoiceHeard);
  useEffect(() => {
    selectedRef.current = selected;
    onToggleRef.current = onToggle;
    onNextRef.current = onNext;
    onSkipRef.current = onSkip;
    onVoiceHeardRef.current = onVoiceHeard;
  }, [selected, onToggle, onNext, onSkip, onVoiceHeard]);

  const optionsText = question.options.map((o) => o.label).join(". ");

  function readAloud() {
    if (!supported) return;
    speak(`${prompt}. Pick any that fit: ${optionsText}`);
  }

  const startListening = useCallback(() => {
    if (!voiceSupported) return;
    setVoiceError(null);
    listen(
      (transcript) => {
        onVoiceHeardRef.current?.();
        if (isNextIntent(transcript)) {
          stop();
          onNextRef.current?.();
          return;
        }
        if (isSkipIntent(transcript)) {
          stop();
          onSkipRef.current?.();
          return;
        }
        const match = matchOptionByTranscript(transcript, question.options);
        if (match && !selectedRef.current.includes(match.id)) {
          onToggleRef.current(match.id);
        }
        // No match, or already selected: keep listening for more.
      },
      () => setVoiceError("Couldn't access the microphone. Tap the mic to try again.")
    );
  }, [voiceSupported, listen, stop, question.options]);

  const toggleListening = useCallback(() => {
    if (listening) {
      stop();
    } else {
      startListening();
    }
  }, [listening, stop, startListening]);

  useEffect(() => {
    if (!active || hasAutoRead.current) return;
    if (autoRead && supported) {
      // Audio mode: read the question first, then open the mic.
      hasAutoRead.current = true;
      speak(`${prompt}. Pick any that fit: ${optionsText}`, () => {
        startListening();
      });
    } else if (voiceModeEnabled) {
      // Voice mode without audio narration: just open the mic directly.
      // Deferred a tick so starting it isn't a setState call from directly
      // inside the effect body (same reasoning as chaining it off speak's
      // onEnd in the branch above).
      hasAutoRead.current = true;
      queueMicrotask(() => startListening());
    }
  }, [active, autoRead, supported, voiceModeEnabled, prompt, optionsText, speak, startListening]);

  // Stop any in-flight listening once this question is no longer active.
  useEffect(() => {
    if (!active) stop();
  }, [active, stop]);

  return (
    <article
      className="quiz-fade-in flex flex-col gap-3"
      aria-labelledby={`chat-q-${question.id}`}
    >
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
        <RainbowCharacter animate={active} variant={variant} />

        <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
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

            {active && voiceSupported && (
              <button
                type="button"
                onClick={toggleListening}
                className="quiz-read-btn shrink-0 rounded-full p-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
                aria-label={listening ? "Stop listening" : "Answer by voice"}
                aria-pressed={listening}
              >
                <span aria-hidden="true" className="text-2xl">
                  {listening ? "🔴" : "🎤"}
                </span>
              </button>
            )}
          </div>

          <p className="pl-1 text-sm font-medium text-[var(--quiz-muted)]">
            {active ? "Tap all that fit, or say your answers" : "Tap to change your answer"}
          </p>

          {active && listening && (
            <p
              className="pl-1 text-sm font-medium text-[var(--quiz-accent)]"
              aria-live="polite"
            >
              Listening… say any that fit, then say &ldquo;next&rdquo;
            </p>
          )}

          {active && !listening && voiceError && (
            <p className="pl-1 text-sm font-medium text-red-700" aria-live="polite">
              {voiceError}
            </p>
          )}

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

          {active && (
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
          )}
        </div>
      </div>
    </article>
  );
}
