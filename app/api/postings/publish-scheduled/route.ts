/**
 * POST /api/postings/publish-scheduled — publishes postings scheduled for the past
 *
 * This endpoint should be called periodically (via cron job or scheduler).
 * Postings with scheduled_for <= now and review_status = 'draft' are published.
 *
 * Query params (optional):
 *   org_id: publish only for a specific org
 */

import { NextResponse } from "next/server";
import { publishScheduledPostings } from "@/intake/postingStore";

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("org_id") || undefined;

  try {
    const count = await publishScheduledPostings(orgId);
    return NextResponse.json({
      ok: true,
      published: count,
      message: `Published ${count} scheduled posting${count === 1 ? "" : "s"}`,
    });
  } catch (error) {
    console.error("Publish scheduled postings failed:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to publish scheduled postings" },
      { status: 500 }
    );
  }
}
