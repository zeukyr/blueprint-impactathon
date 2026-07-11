/**
 * Format event date and time for plain-language display on cards.
 */
export function formatEventDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
  });
}

/** Turn 24-hour HH:MM into friendly 12-hour time (e.g. "1:00 PM"). */
export function formatEventTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, "0")} ${period}`;
}

export function formatEventTimeRange(startTime: string, endTime: string): string {
  return `${formatEventTime(startTime)} – ${formatEventTime(endTime)}`;
}
