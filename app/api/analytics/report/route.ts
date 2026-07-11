/**
 * GET /api/analytics/report — retrieves an aggregated funding report for an org.
 *
 * Query params:
 *   org_id: organization name (required)
 *   from: ISO date (YYYY-MM-DD), inclusive (required)
 *   to: ISO date (YYYY-MM-DD), inclusive (required)
 *   format: "json" (default) | "csv" | "pdf"
 *
 * Returns the OrgReport as JSON. CSV/PDF downloads can be built by the client
 * using reportToCsv() / downloadReportCsv() (see analytics/exportReport.ts).
 */
import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase";
import { buildOrgReport } from "@/analytics/orgReport";
import { reportToCsv } from "@/analytics/exportReport";
import type { AnalyticsRow } from "@/analytics/logEvent";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("org_id");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const format = searchParams.get("format") ?? "json";

  // Validate required params
  if (!orgId || !from || !to) {
    return NextResponse.json(
      {
        error:
          "Missing required params: org_id, from (YYYY-MM-DD), to (YYYY-MM-DD)",
      },
      { status: 400 }
    );
  }

  // Validate date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(from) || !dateRegex.test(to)) {
    return NextResponse.json(
      { error: "Invalid date format; use YYYY-MM-DD" },
      { status: 400 }
    );
  }

  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          "Analytics backend not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
      { status: 503 }
    );
  }

  try {
    // Query events_analytics for this org in the date range
    const res = await fetch(
      `${config.url}/rest/v1/events_analytics?org_id=eq.${encodeURIComponent(orgId)}&select=event_id,org_id,action,detail,coarse_region,created_at&order=created_at`,
      {
        method: "GET",
        headers: {
          apikey: config.anonKey,
          authorization: `Bearer ${config.anonKey}`,
          "content-type": "application/json",
        },
      }
    );

    if (!res.ok) {
      console.error("Supabase query failed:", res.status, await res.text());
      return NextResponse.json(
        { error: "Failed to query analytics data" },
        { status: 503 }
      );
    }

    const rows: AnalyticsRow[] = await res.json();

    // TODO (maintainer): fetch totalOpportunitiesPosted from the postings table
    // scoped to this org and date range. For now, we return 0 and let the
    // front-end supply it if needed.
    const totalOpportunitiesPosted = 0;

    const report = buildOrgReport(rows, orgId, from, to, totalOpportunitiesPosted);

    // Return in requested format
    if (format === "csv") {
      const csv = reportToCsv(report);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "content-type": "text/csv;charset=utf-8",
          "content-disposition": `attachment; filename="${orgId}-report-${from}-to-${to}.csv"`,
        },
      });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("Report generation failed:", error);
    return NextResponse.json(
      { error: "Internal error generating report" },
      { status: 500 }
    );
  }
}
