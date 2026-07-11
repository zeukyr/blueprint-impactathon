"use client";

/**
 * Modal that asks where the user is so we can sort in-person events by proximity.
 */
import { useEffect, useRef, useState } from "react";
import { REGION_CITIES, resolveLocationInput } from "@/lib/location";
import type { UserLocation } from "@/lib/location";
import { cn } from "@/lib/utils";

interface LocationModalProps {
  open: boolean;
  onSave: (location: UserLocation) => void;
  onDismiss?: () => void;
}

export function LocationModal({ open, onSave, onDismiss }: LocationModalProps) {
  const [input, setInput] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function selectCity(label: string, coords: { lat: number; lng: number }) {
    onSave({ ...coords, label });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const resolved = resolveLocationInput(input);
    if (resolved) onSave(resolved);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onDismiss}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2 border-zinc-300 bg-white p-0 shadow-xl backdrop:bg-black/40"
      aria-labelledby="location-modal-title"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 p-6">
        <header className="flex flex-col gap-2 text-center">
          <h2
            id="location-modal-title"
            className="text-2xl font-bold text-zinc-900"
          >
            Where are you?
          </h2>
          <p className="text-lg text-zinc-600">
            We&apos;ll show events closest to you first.
          </p>
        </header>

        <div className="flex flex-wrap justify-center gap-3">
          {REGION_CITIES.map((city) => (
            <button
              key={city.label}
              type="button"
              onClick={() => selectCity(city.label, city.coords)}
              className="touch-manipulation rounded-full border-2 border-emerald-600 bg-emerald-50 px-6 py-3 text-lg font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
            >
              {city.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="location-input" className="text-base font-medium text-zinc-700">
            Or type your city or area
          </label>
          <input
            id="location-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Kitchener"
            className="rounded-xl border-2 border-zinc-300 px-4 py-3 text-lg text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
          />
        </div>

        <button
          type="submit"
          disabled={!input.trim()}
          className={cn(
            "touch-manipulation rounded-full bg-emerald-600 px-8 py-4 text-xl font-semibold text-white transition-colors",
            "hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500",
            "disabled:cursor-not-allowed disabled:opacity-40"
          )}
        >
          Show nearby events
        </button>
      </form>
    </dialog>
  );
}
