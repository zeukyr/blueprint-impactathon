/**
 * A single community opportunity, shown as a friendly card rather than a dense
 * calendar row (CLAUDE.md §2 UX). Leads with name + details and a clear call to
 * action. Optionally shows why it was recommended, for transparent results.
 */
import type { AccessibilityFeature, ScoredEvent } from "@/types";
import { cn } from "@/lib/utils";

const ACCESS_LABELS: Record<AccessibilityFeature, string> = {
  "wheelchair-accessible": "♿ Wheelchair accessible",
  "sensory-friendly": "🤫 Sensory friendly",
  "asl-interpretation": "🧏 ASL interpretation",
  "quiet-space": "😌 Quiet space",
  "support-worker-welcome": "🤝 Support worker welcome",
};

interface EventCardProps {
  scored: ScoredEvent;
  /** Show the "why this matches" reasons (results view). */
  showReasons?: boolean;
  className?: string;
}

export function EventCard({
  scored,
  showReasons = false,
  className,
}: EventCardProps) {
  const { event, reasons } = scored;
  const dateLabel = new Date(event.date + "T00:00:00").toLocaleDateString(
    "en-CA",
    { weekday: "long", month: "long", day: "numeric" }
  );

  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-2xl border-2 border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
        className
      )}
    >
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          {event.organization}
        </p>
        <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          {event.name}
        </h3>
      </header>

      <dl className="flex flex-col gap-1 text-lg text-zinc-700 dark:text-zinc-300">
        <div className="flex gap-2">
          <dt aria-hidden="true">📅</dt>
          <dd>{dateLabel}</dd>
        </div>
        <div className="flex gap-2">
          <dt aria-hidden="true">📍</dt>
          <dd>
            {event.location}
            {event.attendance === "virtual" ? " (online)" : ""}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt aria-hidden="true">💲</dt>
          <dd className="capitalize">{event.cost.replace("-", " ")}</dd>
        </div>
      </dl>

      <p className="text-lg leading-7 text-zinc-800 dark:text-zinc-200">
        {event.details}
      </p>

      {event.accessibilityFeatures.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Accessibility features">
          {event.accessibilityFeatures.map((f) => (
            <li
              key={f}
              className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {ACCESS_LABELS[f]}
            </li>
          ))}
        </ul>
      )}

      {showReasons && reasons.length > 0 && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-base text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          <span className="font-medium">Why this fits you: </span>
          {reasons.join(". ")}.
        </p>
      )}

      <a
        href={event.cta.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-4 text-xl font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
      >
        {event.cta.label}
      </a>
    </article>
  );
}
