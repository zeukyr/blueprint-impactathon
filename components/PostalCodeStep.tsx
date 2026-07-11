"use client";

/**
 * Optional final quiz step: the first 3 characters of the user's postal code
 * (the "forward sortation area", e.g. N2L). Never required — it only helps
 * rank nearby in-person events higher (lib/scoring.ts). A partial postal code
 * identifies a neighbourhood, not an address, so it's privacy-friendly.
 */
import { useEffect, useId } from "react";
import { useSpeech } from "@/hooks/useSpeech";

interface PostalCodeStepProps {
  value: string;
  onChange: (code: string) => void;
  audioMode?: boolean;
}

export function PostalCodeStep({
  value,
  onChange,
  audioMode = false,
}: PostalCodeStepProps) {
  const { speak } = useSpeech();
  const inputId = useId();

  const prompt =
    "Want to see events near you? Type the first 3 characters of your postal code. You can skip this.";

  useEffect(() => {
    if (audioMode) speak(prompt);
  }, [audioMode, speak]);

  return (
    <section aria-labelledby={`${inputId}-label`} className="text-center">
      <h2
        id={`${inputId}-label`}
        className="mb-4 text-3xl font-semibold leading-tight text-zinc-900 sm:text-4xl"
      >
        Want to see events near you?
      </h2>
      <p className="mb-8 text-xl text-zinc-600">
        Type the first 3 characters of your postal code, like{" "}
        <span className="font-semibold">N2L</span>. This is optional — you can
        skip it.
      </p>

      <div className="flex justify-center">
        <input
          id={inputId}
          type="text"
          inputMode="text"
          autoComplete="postal-code"
          maxLength={3}
          value={value}
          onChange={(e) =>
            onChange(
              e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
                .slice(0, 3)
            )
          }
          placeholder="A1B"
          aria-describedby={`${inputId}-hint`}
          className="w-48 rounded-2xl border-4 border-zinc-300 bg-white px-6 py-5 text-center text-3xl font-semibold tracking-[0.3em] text-zinc-900 placeholder:text-zinc-300 focus:border-emerald-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        />
      </div>
      <p id={`${inputId}-hint`} className="mt-4 text-base text-zinc-500">
        We only use this to show events close to you. We never ask for your
        full address.
      </p>
    </section>
  );
}
