/**
 * POST /api/postings/archive-expired — archives postings with dates in the past
 *
 * This endpoint should be called periodically (via cron job or scheduler).
 * In production, this should be authenticated and only callable by an admin or scheduler.
 *
 * Query params (optional):
 *   org_id: archive only for a specific org
 */

import { NextResponse } from "next/server";
import { archiveExpiredPostings } from "@/intake/postingStore";

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("org_id") || undefined;

  try {
    const count = await archiveExpiredPostings(orgId);
    return NextResponse.json({
      ok: true,
      archived: count,
      message: `Archived ${count} expired posting${count === 1 ? "" : "s"}`,
    });
  } catch (error) {
    console.error("Archive expired postings failed:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to archive expired postings" },
      { status: 500 }
    );
  }
}
