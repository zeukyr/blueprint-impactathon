/**
 * Lightweight first-party analytics logger (nonprofit.md, Feature 2).
 *
 * Privacy rules baked in: no cookies, no personal identifiers, coarse region
 * only. Fire-and-forget — logging must never slow down or break the UI.
 *
 * TODO (maintainer): call `logEvent(...)` from the existing card view / CTA
 * handlers when those files are next touched (wiring notes in nonprofit.md).
 */

export type AnalyticsAction =
  | "card_impression"
  | "card_open"
  | "cta_click"
  | "quiz_completion"
  | "search"
  | "filter_use";

export interface AnalyticsEvent {
  action: AnalyticsAction;
  /** The opportunity involved, if any. */
  eventId?: string;
  /** Owning organization — the roll-up key for funding reports. */
  orgId?: string;
  /**
   * Small non-identifying context, e.g. { cta: "Register" } or
   * { interests: ["music"] }. Never put personal data here.
   */
  detail?: Record<string, unknown>;
  /** City / FSA level only (e.g. "N2L"), never a precise location. */
  coarseRegion?: string;
}

/** A stored row, as returned when querying for reports. */
export interface AnalyticsRow {
  event_id: string | null;
  org_id: string | null;
  action: AnalyticsAction;
  detail: Record<string, unknown> | null;
  coarse_region: string | null;
  created_at: string;
}

export function logEvent(event: AnalyticsEvent): void {
  const body = JSON.stringify(event);
  try {
    // sendBeacon survives page navigations (important for cta_click).
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics/log",
        new Blob([body], { type: "application/json" })
      );
      return;
    }
    void fetch("/api/analytics/log", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Analytics must never break the app.
  }
}
