"use client";

/**
 * Landing page (CLAUDE.md §3 Screen 1). This IS the intro screen — the
 * text/audio choice is the first thing people see when they open the site.
 * It can be answered by voice too: the mic opens automatically, and saying
 * "text" or "audio" picks that option. Speaking at all (matched or not)
 * turns voice mode on for the rest of the site.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { useQuizState } from "@/hooks/useQuizState";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { matchIntroChoice } from "@/lib/voiceMatch";

export default function Home() {
  const router = useRouter();
  const { setAudioMode, reset, setVoiceModeEnabled } = useQuizState();
  const { supported: voiceSupported, listening, listen, stop } = useVoiceInput();
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const hasAutoStartedMic = useRef(false);
  const firstStep = getQuestions()[0]?.id;

  const begin = useCallback(
    (audio: boolean) => {
      stop();
      reset();
      setAudioMode(audio);
      router.push(`/quiz/${firstStep}`);
    },
    [stop, reset, setAudioMode, router, firstStep]
  );

  const startListening = useCallback(() => {
    if (!voiceSupported) return;
    setVoiceError(null);
    listen(
      (transcript) => {
        // Speaking at all — matched or not — means this person would rather
        // talk than click, so keep the mic auto-on across the whole site.
        setVoiceModeEnabled(true);
        const choice = matchIntroChoice(transcript);
        if (choice === "text") begin(false);
        else if (choice === "audio") begin(true);
        // No match: keep listening.
      },
      () => setVoiceError("Couldn't access the microphone. Tap the mic to try again.")
    );
  }, [voiceSupported, listen, setVoiceModeEnabled, begin]);

  // Nobody should have to click just to turn voice control on — open the
  // mic as soon as the page appears. (Deferred a tick so the setState inside
  // isn't called synchronously from the effect body.)
  useEffect(() => {
    if (!voiceSupported || hasAutoStartedMic.current) return;
    hasAutoStartedMic.current = true;
    queueMicrotask(() => startListening());
  }, [voiceSupported, startListening]);

  function toggleListening() {
    if (listening) {
      stop();
    } else {
      startListening();
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold text-zinc-900">
          Do you want text or audio?
        </h1>
        <p className="text-xl text-zinc-600">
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
            Text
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
            Audio
          </span>
        </button>
      </div>

      {voiceSupported && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={toggleListening}
            className="flex min-h-12 touch-manipulation items-center gap-2 rounded-full border-2 border-zinc-300 bg-white px-5 py-2 text-lg font-semibold text-zinc-800 transition-colors hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
            aria-label={listening ? "Stop listening" : "Answer by voice"}
            aria-pressed={listening}
          >
            <span aria-hidden="true" className="text-2xl">
              {listening ? "🔴" : "🎤"}
            </span>
            Speak your answer if you do not want to click.
          </button>

          {listening && (
            <p className="text-base font-medium text-emerald-700" aria-live="polite">
              Listening… say &ldquo;Text&rdquo; or &ldquo;Audio&rdquo;
            </p>
          )}

          {!listening && voiceError && (
            <p className="text-base font-medium text-red-700" aria-live="polite">
              {voiceError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
