"use client";

/**
 * A single community opportunity as a visual-first card: large image on top,
 * short plain-language labels, and a clear call to action. When audio mode
 * is on, a speaker button reads the event aloud (Web Speech API).
 */
"use client";

import { useEffect } from "react";
import type { AccessibilityFeature, ScoredEvent } from "@/types";
import { EventImage } from "@/components/EventImage";
import { getEventImageUrl } from "@/lib/eventImages";
import {
  formatEventDate,
  formatEventTimeRange,
} from "@/lib/eventFormat";
import { speechForEvent } from "@/lib/eventSpeech";
import { useQuizState } from "@/hooks/useQuizState";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/utils";
import { logEvent } from "@/analytics/logEvent";

const ACCESS_ICONS: Record<AccessibilityFeature, string> = {
  "wheelchair-accessible": "♿",
  "sensory-friendly": "🤫",
  "asl-interpretation": "🧏",
  "quiet-space": "😌",
  "support-worker-welcome": "🤝",
};

interface EventCardProps {
  scored: ScoredEvent;
  /** Show the "why this matches" reasons (results view). */
  showReasons?: boolean;
  /** Distance label when sorted by proximity (e.g. "2.3 km away"). */
  distanceLabel?: string;
  className?: string;
}

export function EventCard({
  scored,
  showReasons = false,
  distanceLabel,
  className,
}: EventCardProps) {
  const { event, reasons } = scored;
  const imageUrl = getEventImageUrl(event);
  const dateLabel = formatEventDate(event.date);
  const timeLabel = formatEventTimeRange(event.startTime, event.endTime);
  const locationShort =
    event.attendance === "virtual"
      ? "Online"
      : event.location.split(",")[0];

  useEffect(() => {
    logEvent({
      action: "card_impression",
      eventId: event.id,
      orgId: event.organization,
    });
  }, [event.id, event.organization]);
  const { audioMode } = useQuizState();
  const { speak, supported } = useSpeech();
  const showReadAloud = audioMode && supported;

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border-2 border-zinc-200 bg-white shadow-sm",
        className
      )}
      aria-label={`${event.name} on ${dateLabel} at ${timeLabel}, ${event.location}`}
    >
      <EventImage
        src={imageUrl}
        alt=""
        className="rounded-t-[14px]"
      />

      <div className="flex flex-1 flex-col gap-3 p-4">
        <header className="flex items-start gap-2">
          <div className="flex-1">
            <p className="text-sm font-medium text-emerald-700">
              {event.organization}
            </p>
            <h3 className="text-xl font-bold leading-tight text-zinc-900">
              {event.name}
            </h3>
          </div>

          {showReadAloud && (
            <button
              type="button"
              onClick={() => speak(speechForEvent(event))}
              className="shrink-0 touch-manipulation rounded-full border-2 border-zinc-300 bg-white p-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
              aria-label={`Read this event aloud: ${event.name}`}
            >
              <span aria-hidden="true" className="text-xl">
                🔊
              </span>
            </button>
          )}
        </header>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-zinc-600">
          <span>📅 {dateLabel}</span>
          <span aria-hidden="true">·</span>
          <span>🕐 {timeLabel}</span>
          <span aria-hidden="true">·</span>
          <span>📍 {locationShort}</span>
          {distanceLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{distanceLabel}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-sm font-medium capitalize text-zinc-700">
            {event.cost.replace("-", " ")}
          </span>
        </p>

        {event.accessibilityFeatures.length > 0 && (
          <ul
            className="flex flex-wrap gap-1.5"
            aria-label="Accessibility features"
          >
            {event.accessibilityFeatures.slice(0, 4).map((f) => (
              <li
                key={f}
                className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm text-emerald-800"
                title={f.replace(/-/g, " ")}
              >
                <span aria-hidden="true">{ACCESS_ICONS[f]}</span>
              </li>
            ))}
          </ul>
        )}

        {showReasons && reasons.length > 0 && (
          <p className="line-clamp-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            <span className="font-semibold">Why this fits: </span>
            {reasons[0]}
          </p>
        )}

        <a
          href={event.cta.url}
          onClick={() =>
            logEvent({
              action: "cta_click",
              eventId: event.id,
              orgId: event.organization,
              detail: { cta: event.cta.label },
            })
          }
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex touch-manipulation items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-lg font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
        >
          {event.cta.label}
        </a>
      </div>
    </article>
  );
}
