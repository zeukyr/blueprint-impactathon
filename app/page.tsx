/**
 * Landing / browse. Welcomes people and offers two clear paths: take the
 * quiz to find opportunities that fit, or browse everything. Below, a preview
 * of upcoming opportunities as friendly cards (CLAUDE.md guiding principle).
 */
import Link from "next/link";
import { getEvents } from "@/lib/data";
import { EventCard } from "@/components/EventCard";

export default function Home() {
  const events = getEvents();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-12 px-6 py-12">
      <header className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold leading-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          Find ways to connect, take part, and belong
        </h1>
        <p className="max-w-2xl text-xl leading-8 text-zinc-600 dark:text-zinc-300">
          Discover welcoming community opportunities near you. Answer a few
          simple questions and we&apos;ll suggest activities you might enjoy.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            href="/quiz"
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-8 py-4 text-xl font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
          >
            Start the quiz
          </Link>
          <Link
            href="/results"
            className="inline-flex items-center justify-center rounded-full border-2 border-zinc-400 px-8 py-4 text-xl font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Browse all opportunities
          </Link>
        </div>
      </header>

      <section aria-labelledby="upcoming" className="flex flex-col gap-6">
        <h2
          id="upcoming"
          className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50"
        >
          Upcoming opportunities
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {events.slice(0, 4).map((event) => (
            <EventCard
              key={event.id}
              scored={{ event, score: 0, reasons: [] }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
