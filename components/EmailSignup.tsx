"use client";

/**
 * Post-quiz email signup — lets users get notified about similar events.
 * Submits quiz tags and recommended event ids so future mailers can match.
 */
import { useState } from "react";
import type { QuizAnswers, ScoredEvent } from "@/types";

const SUBSCRIBED_KEY = "bc.quiz.emailSubscribed";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

interface EmailSignupProps {
  answers: QuizAnswers;
  scored: ScoredEvent[];
}

export function EmailSignup({ answers, scored }: EmailSignupProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    () =>
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(SUBSCRIBED_KEY) === "true"
        ? "success"
        : "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!isValidEmail(trimmed)) {
      setErrorMessage("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          answers,
          eventIds: scored.map((s) => s.event.id),
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Something went wrong. Please try again.");
      }

      window.sessionStorage.setItem(SUBSCRIBED_KEY, "true");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    }
  }

  function handleDismiss() {
    window.sessionStorage.setItem(SUBSCRIBED_KEY, "true");
    setStatus("success");
  }

  if (status === "success") {
    return (
      <section
        className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-6 py-5 text-center"
        aria-live="polite"
      >
        <p className="text-lg font-semibold text-emerald-900">
          You&apos;re on the list!
        </p>
        <p className="mt-1 text-base text-emerald-800">
          We&apos;ll email you when similar events are added.
        </p>
      </section>
    );
  }

  return (
    <section
      className="rounded-2xl border-2 border-zinc-200 bg-zinc-50 px-6 py-6"
      aria-labelledby="email-signup-heading"
    >
      <div className="flex flex-col gap-2 text-center">
        <h2 id="email-signup-heading" className="text-2xl font-bold text-zinc-900">
          Get similar events by email
        </h2>
        <p className="text-base text-zinc-600">
          We&apos;ll let you know when new opportunities match your quiz answers.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
        <label htmlFor="quiz-email" className="sr-only">
          Email address
        </label>
        <input
          id="quiz-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder="you@example.com"
          required
          className="min-h-[52px] w-full rounded-xl border-2 border-zinc-300 bg-white px-4 text-lg text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        />

        {status === "error" && errorMessage && (
          <p className="text-base text-red-700" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="submit"
            disabled={status === "loading"}
            className="min-h-[52px] rounded-full bg-emerald-600 px-8 py-3 text-lg font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {status === "loading" ? "Signing up…" : "Notify me"}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="min-h-[48px] text-base font-medium text-zinc-600 underline underline-offset-4"
          >
            No thanks
          </button>
        </div>
      </form>
    </section>
  );
}
