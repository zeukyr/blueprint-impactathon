/**
 * POST /api/intake/extract  { url: string } → ExtractedDraft
 *
 * Server-side wrapper around the URL extractor (browser fetches of arbitrary
 * pages would be blocked by CORS). Always returns 200 with a draft — a page
 * we can't read just yields a mostly-blank draft, never an error the org
 * has to deal with (graceful-failure rule in nonprofit.md).
 */
import { NextResponse } from "next/server";
import { extractFromUrl } from "@/intake/extractors/urlExtractor";
import { parseUrlExtraction, manualDraft } from "@/intake/parser";

export async function POST(req: Request) {
  let url: string | undefined;
  try {
    ({ url } = await req.json());
  } catch {
    // fall through to blank draft
  }

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = url ? new URL(url) : null;
  } catch {
    parsedUrl = null;
  }
  if (!parsedUrl || !/^https?:$/.test(parsedUrl.protocol)) {
    return NextResponse.json(manualDraft());
  }

  const raw = await extractFromUrl(parsedUrl.href);
  return NextResponse.json(parseUrlExtraction(raw, parsedUrl.href));
}
