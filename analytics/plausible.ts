/**
 * Plausible integration (secondary, site-wide analytics — nonprofit.md,
 * Feature 2). Cookie-free and PIPEDA/GDPR-friendly; no consent banner needed.
 *
 * Plausible gives the overall site picture; per-org funding numbers come
 * from the first-party `events_analytics` table (see logEvent.ts), which
 * Plausible cannot break down reliably.
 *
 * Setup: set NEXT_PUBLIC_PLAUSIBLE_DOMAIN (e.g. "belongingcollective.ca").
 * TODO (maintainer): render `plausibleScriptProps()` as a <script> tag in the
 * shared root layout when it is next touched (wiring notes in nonprofit.md).
 */

export function plausibleDomain(): string | null {
  return process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? null;
}

/** Props for the Plausible <script> tag, or null if not configured. */
export function plausibleScriptProps():
  | { "data-domain": string; src: string; defer: true }
  | null {
  const domain = plausibleDomain();
  if (!domain) return null;
  return {
    "data-domain": domain,
    src: "https://plausible.io/js/script.js",
    defer: true,
  };
}

/** Fire a custom Plausible goal (no-op when the script isn't loaded). */
export function trackPlausibleGoal(
  goal: string,
  props?: Record<string, string | number>
): void {
  const w = window as Window & {
    plausible?: (g: string, o?: { props?: Record<string, string | number> }) => void;
  };
  w.plausible?.(goal, props ? { props } : undefined);
}
