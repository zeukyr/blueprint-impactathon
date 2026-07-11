"use client";

/**
 * Conversational personality quiz — chatbot-style flow with animated
 * rainbow character, multi-select answers, helper mode, and fade-in questions.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { useQuizState } from "@/hooks/useQuizState";
import { useSpeech } from "@/hooks/useSpeech";
import { ChatQuestion } from "@/components/ChatQuestion";
import { QuizProgress } from "@/components/QuizProgress";
import { RainbowCharacter } from "@/components/RainbowCharacter";
import { TabBar } from "@/components/TabBar";
import { cn } from "@/lib/utils";

type Phase = "intro" | "questions";

export function QuizChat() {
  const router = useRouter();
  const questions = useMemo(() => getQuestions(), []);
  const {
    answers,
    toggleOption,
    setAnswer,
    audioMode,
    setAudioMode,
    helperMode,
    setHelperMode,
    helperName,
    setHelperName,
    reset,
    quizCompleted,
    setQuizCompleted,
    hasStarted,
    setHasStarted,
    voiceModeEnabled,
    setVoiceModeEnabled,
  } = useQuizState();
  const { speak, supported } = useSpeech();

  const [phase, setPhase] = useState<Phase>("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quizCompleted) {
      router.replace("/results");
    }
  }, [quizCompleted, router]);

  // The text/audio question is only asked once per session — if it's already
  // been answered, skip straight back into the questions where they left off.
  useEffect(() => {
    if (!hasStarted) return;
    const resumeIndex = questions.findIndex((q) => !(q.id in answers));
    setCurrentIndex(resumeIndex === -1 ? Math.max(questions.length - 1, 0) : resumeIndex);
    setPhase("questions");
    // Only ever needs to run once, right when the quiz view mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "questions") return;
    activeRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [currentIndex, phase]);

  const promptFor = useCallback(
    (index: number) => {
      const q = questions[index];
      if (!q) return "";
      if (helperMode && q.helperPrompt) {
        if (helperName.trim()) {
          return q.helperPrompt.replace(/\{name\}/g, helperName.trim());
        }
        return q.helperPrompt;
      }
      return q.prompt;
    },
    [questions, helperMode, helperName]
  );

  function startQuiz(withAudio: boolean) {
    reset();
    setAudioMode(withAudio);
    setHasStarted(true);
    setPhase("questions");
    setCurrentIndex(0);
    if (withAudio && supported) {
      speak("Nice to meet you! Let's find fun events for you.");
    }
  }

  function advanceQuestion() {
    if (currentIndex >= questions.length - 1) {
      setQuizCompleted(true);
      router.push("/results");
      return;
    }
    setCurrentIndex((i) => i + 1);
  }

  function skipQuestion() {
    setAnswer(questions[currentIndex].id, []);
    advanceQuestion();
  }

  function handleNext() {
    advanceQuestion();
  }

  return (
    <div
      className={cn(
        "quiz-shell mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8",
        phase === "questions" && "quiz-shell-with-tabbar"
      )}
    >
      <h1 className="mb-4 text-center text-3xl font-bold text-[var(--quiz-ink)] sm:text-4xl">
        Find an event for you!
      </h1>

      {/* Top bar: helper mode + skip quiz */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-base font-medium text-[var(--quiz-ink)]">
          <input
            type="checkbox"
            checked={helperMode}
            onChange={(e) => setHelperMode(e.target.checked)}
            className="h-5 w-5 accent-[var(--quiz-accent)]"
          />
          Helper mode
        </label>

        <Link
          href="/results"
          className="min-h-[44px] text-base font-medium text-[var(--quiz-accent)] underline underline-offset-4"
        >
          Skip quiz
        </Link>
      </header>

      {helperMode && (
        <div className="quiz-fade-in mb-4">
          <label htmlFor="helper-name" className="sr-only">
            Person&apos;s name (optional)
          </label>
          <input
            id="helper-name"
            type="text"
            value={helperName}
            onChange={(e) => setHelperName(e.target.value)}
            placeholder="Their name (optional)"
            className="w-full rounded-xl border-2 border-[var(--quiz-border)] bg-white px-4 py-3 text-lg text-[var(--quiz-ink)] placeholder:text-[var(--quiz-muted)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
          />
        </div>
      )}

      {phase === "intro" && (
        <div className="quiz-fade-in flex flex-1 flex-col justify-center gap-8">
          <div className="flex items-start gap-3">
            <RainbowCharacter animate />
            <div className="quiz-bubble px-5 py-4 text-2xl font-semibold text-[var(--quiz-ink)]">
              Nice to meet you!
            </div>
          </div>

          <p className="text-center text-lg text-[var(--quiz-muted)]">
            How do you want to go?
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => startQuiz(false)}
              className={cn(
                "quiz-intro-btn min-h-[56px] flex-1 rounded-xl border-[3px] border-[#1D4ED8] bg-white px-6 py-4",
                "text-xl font-bold text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
              )}
            >
              <span aria-hidden="true" className="mr-2">
                📖
              </span>
              Text only
            </button>
            <button
              type="button"
              onClick={() => startQuiz(true)}
              className={cn(
                "quiz-intro-btn min-h-[56px] flex-1 rounded-xl border-[3px] border-[#DC2626] bg-white px-6 py-4",
                "text-xl font-bold text-[#DC2626] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--quiz-accent)]"
              )}
            >
              <span aria-hidden="true" className="mr-2">
                🔊
              </span>
              Audio
            </button>
          </div>

          <p className="text-center text-sm text-[var(--quiz-muted)]">
            Text only turns audio off. You can still tap the speaker on each
            question.
          </p>
        </div>
      )}

      {phase === "questions" && (
        <div className="flex flex-1 flex-col gap-8">
          <QuizProgress
            total={questions.length}
            completed={currentIndex}
            current={currentIndex}
          />

          <div className="flex flex-col gap-10">
            {questions.slice(0, currentIndex + 1).map((question, index) => {
              const isActive = index === currentIndex;
              const isCompleted = index < currentIndex;
              return (
                <div
                  key={question.id}
                  ref={isActive ? activeRef : undefined}
                  className={isActive ? "quiz-active-question" : undefined}
                >
                  <ChatQuestion
                    question={question}
                    prompt={promptFor(index)}
                    selected={answers[question.id] ?? []}
                    onToggle={(optionId) => toggleOption(question.id, optionId)}
                    active={isActive}
                    completed={isCompleted}
                    variant={index}
                    autoRead={audioMode && isActive}
                    voiceModeEnabled={voiceModeEnabled}
                    onVoiceHeard={() => setVoiceModeEnabled(true)}
                    onNext={handleNext}
                    onSkip={skipQuestion}
                    isLast={index === questions.length - 1}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {phase === "questions" && <TabBar />}
    </div>
  );
}
