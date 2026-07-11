/**
 * POST /api/analytics/log — receives first-party analytics events from
 * `analytics/logEvent.ts` and inserts them into the `events_analytics` table
 * via Supabase's REST endpoint when configured. Before Supabase is set up
 * (JSON-file MVP), events are accepted and dropped so the client code path
 * works end to end.
 */
import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";
import type { AnalyticsAction } from "@/analytics/logEvent";

const ACTIONS: AnalyticsAction[] = [
  "card_impression",
  "card_open",
  "cta_click",
  "quiz_completion",
  "search",
  "filter_use",
];

async function resolveOrgId(
  orgName: string | null | undefined
): Promise<number | null> {
  if (!orgName) return null;

  const config = getSupabaseConfig();
  if (!config) return null;

  const slug = orgName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  try {
    const response = await fetch(
      `${config.url}/rest/v1/organizations?slug=eq.${encodeURIComponent(slug)}&select=id`,
      {
        headers: {
          apikey: config.anonKey,
          authorization: `Bearer ${config.anonKey}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      if (data.length > 0) {
        return data[0].id;
      }
    }
  } catch {
    // Silently fail — analytics must never break the app
  }
  return null;
}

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

  // Resolve org name to numeric ID
  const orgId = await resolveOrgId(
    typeof body.orgId === "string" ? body.orgId : null
  );

  const row = {
    event_id: typeof body.eventId === "string" ? body.eventId : null,
    org_id: orgId,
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
