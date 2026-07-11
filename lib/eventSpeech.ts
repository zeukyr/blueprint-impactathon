/**
 * Builds spoken-language text for events, for audio mode (Web Speech API).
 * Mirrors the plain-language, visual-first descriptions already shown on
 * EventCard so audio and text tell the same story.
 */
import type { EventItem } from "@/types";
import { formatEventDate, formatEventTimeRange } from "@/lib/eventFormat";

/** Full spoken description of one event, for its per-card read-aloud button. */
export function speechForEvent(event: EventItem): string {
  const where =
    event.attendance === "virtual" ? "online" : event.location;
  const cost = event.cost.replace("-", " ");
  return [
    `${event.name}, from ${event.organization}.`,
    `${formatEventDate(event.date)}, ${formatEventTimeRange(event.startTime, event.endTime)}.`,
    `${where}. ${cost}.`,
    event.details,
  ].join(" ");
}

/** Short spoken summary of a whole list, read once when the list appears
 *  or changes — names only, so it doesn't take forever to get through. */
export function speechForEventList(events: EventItem[]): string {
  if (events.length === 0) {
    return "No events match right now.";
  }
  const names = events.map((e) => e.name).join(". ");
  const count = events.length === 1 ? "1 event" : `${events.length} events`;
  return `${count}: ${names}.`;
}
