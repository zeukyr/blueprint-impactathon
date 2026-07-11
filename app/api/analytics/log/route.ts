/**
 * POST /api/analytics/log — receives first-party analytics events from
 * `analytics/logEvent.ts` and inserts them into the `events_analytics` table
 * via Supabase's REST endpoint when configured. Before Supabase is set up
 * (JSON-file MVP), events are accepted and dropped so the client code path
 * works end to end.
 */
import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase";
import type { AnalyticsAction } from "@/analytics/logEvent";

const ACTIONS: AnalyticsAction[] = [
  "card_impression",
  "card_open",
  "cta_click",
  "quiz_completion",
  "search",
  "filter_use",
];

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!ACTIONS.includes(body.action as AnalyticsAction)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const row = {
    event_id: typeof body.eventId === "string" ? body.eventId : null,
    org_id: typeof body.orgId === "string" ? body.orgId : null,
    action: body.action,
    detail: typeof body.detail === "object" ? body.detail : null,
    // Enforce coarseness server-side: keep at most an FSA-sized token.
    coarse_region:
      typeof body.coarseRegion === "string"
        ? body.coarseRegion.slice(0, 32)
        : null,
  };

  const config = getSupabaseConfig();
  if (config) {
    try {
      await fetch(`${config.url}/rest/v1/events_analytics`, {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          authorization: `Bearer ${config.anonKey}`,
          "content-type": "application/json",
          prefer: "return=minimal",
        },
        body: JSON.stringify(row),
      });
    } catch {
      // Never surface analytics failures to the client.
    }
  }
  return NextResponse.json({ ok: true });
}
