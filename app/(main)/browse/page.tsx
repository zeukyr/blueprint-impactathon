/**
 * Browse Events tab: every community opportunity, unfiltered, as a scrollable
 * grid of cards (CLAUDE.md §2 UX — cards over a dense calendar view). This is
 * the "just let me look at everything" path alongside the quiz.
 */
import { getEvents } from "@/lib/data";
import { EventCard } from "@/components/EventCard";

export default function BrowsePage() {
  const events = getEvents();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold text-zinc-900 sm:text-4xl">
          All opportunities
        </h1>
        <p className="text-lg text-zinc-600">
          Browse everything happening in the community.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {events.map((event) => (
          <EventCard key={event.id} scored={{ event, score: 0, reasons: [] }} />
        ))}
      </div>
    </div>
  );
}
