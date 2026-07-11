/**
 * Per-organization funding report (nonprofit.md, Feature 2).
 *
 * Pure aggregation over `events_analytics` rows scoped to one org_id and a
 * date range, so the same code works against Supabase query results or a
 * local export.
 *
 * Funding metric definition (fixed here so numbers stay comparable across
 * grant cycles — see nonprofit.md "Privacy + measurement rules"):
 * - "Reach"      = card impressions
 * - "Views"      = card opens (someone chose to look at the opportunity)
 * - "Outcomes"   = CTA clicks (Register / Learn More / Contact)
 * A view requires a card_open; an impression alone is never counted as a view.
 */
import type { AnalyticsRow } from "./logEvent";

export interface OrgReport {
  orgId: string;
  from: string; // ISO date, inclusive
  to: string; // ISO date, inclusive
  totalOpportunitiesPosted: number;
  totalImpressions: number;
  totalViews: number;
  totalCtaClicks: number;
  /** Views per opportunity, sorted best-first. */
  topOpportunities: { eventId: string; views: number; ctaClicks: number }[];
  /** Coarse-region → view count. */
  regionBreakdown: Record<string, number>;
  /** Interest tag → count, from quiz completions mentioning the org's events. */
  interestBreakdown: Record<string, number>;
}

export function buildOrgReport(
  rows: AnalyticsRow[],
  orgId: string,
  from: string,
  to: string,
  /** Number of opportunities the org had posted in the range (from postings data). */
  totalOpportunitiesPosted: number
): OrgReport {
  const start = new Date(from + "T00:00:00Z").getTime();
  const end = new Date(to + "T23:59:59Z").getTime();
  const scoped = rows.filter((r) => {
    const t = new Date(r.created_at).getTime();
    return r.org_id === orgId && t >= start && t <= end;
  });

  const byEvent = new Map<string, { views: number; ctaClicks: number }>();
  const regionBreakdown: Record<string, number> = {};
  const interestBreakdown: Record<string, number> = {};
  let totalImpressions = 0;
  let totalViews = 0;
  let totalCtaClicks = 0;

  for (const r of scoped) {
    const entry =
      r.event_id !== null
        ? byEvent.get(r.event_id) ??
          byEvent.set(r.event_id, { views: 0, ctaClicks: 0 }).get(r.event_id)!
        : null;
    switch (r.action) {
      case "card_impression":
        totalImpressions++;
        break;
      case "card_open":
        totalViews++;
        if (entry) entry.views++;
        if (r.coarse_region) {
          regionBreakdown[r.coarse_region] =
            (regionBreakdown[r.coarse_region] ?? 0) + 1;
        }
        break;
      case "cta_click":
        totalCtaClicks++;
        if (entry) entry.ctaClicks++;
        break;
      case "quiz_completion": {
        const interests = r.detail?.interests;
        if (Array.isArray(interests)) {
          for (const i of interests) {
            if (typeof i === "string") {
              interestBreakdown[i] = (interestBreakdown[i] ?? 0) + 1;
            }
          }
        }
        break;
      }
    }
  }

  const topOpportunities = [...byEvent.entries()]
    .map(([eventId, stats]) => ({ eventId, ...stats }))
    .sort((a, b) => b.views - a.views || b.ctaClicks - a.ctaClicks)
    .slice(0, 10);

  return {
    orgId,
    from,
    to,
    totalOpportunitiesPosted,
    totalImpressions,
    totalViews,
    totalCtaClicks,
    topOpportunities,
    regionBreakdown,
    interestBreakdown,
  };
}
