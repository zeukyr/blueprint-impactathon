/**
 * Tier 1 extractor: fetch a page and read Open Graph meta tags, plus
 * schema.org/Event JSON-LD when present (date, location, price).
 *
 * Server-side only (fetching arbitrary pages from the browser would hit CORS).
 * Returns raw extracted values; `intake/parser.ts` turns them into the
 * unified ExtractedDraft contract with confidence flags.
 */

export interface RawUrlExtraction {
  title: string | null;
  description: string | null;
  image: string | null;
  /** From schema.org/Event JSON-LD, when present. */
  startDate: string | null;
  locationName: string | null;
  price: number | null;
  isFree: boolean | null;
  isVirtual: boolean | null;
}

const EMPTY: RawUrlExtraction = {
  title: null,
  description: null,
  image: null,
  startDate: null,
  locationName: null,
  price: null,
  isFree: null,
  isVirtual: null,
};

function metaContent(html: string, property: string): string | null {
  // Match <meta property="og:x" content="..."> with attributes in either order.
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]*>`,
    "i"
  );
  const tag = html.match(re)?.[0];
  const content = tag?.match(/content=["']([^"']*)["']/i)?.[1];
  return content ? decodeEntities(content.trim()) : null;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'");
}

/** Find a schema.org Event object in any JSON-LD block on the page. */
function findEventJsonLd(html: string): Record<string, unknown> | null {
  const blocks = html.matchAll(
    /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi
  );
  for (const m of blocks) {
    try {
      const parsed = JSON.parse(m[1]);
      const candidates = Array.isArray(parsed)
        ? parsed
        : [parsed, ...((parsed["@graph"] as unknown[]) ?? [])];
      for (const c of candidates) {
        const type = (c as Record<string, unknown>)?.["@type"];
        const types = Array.isArray(type) ? type : [type];
        if (types.some((t) => typeof t === "string" && /Event$/.test(t))) {
          return c as Record<string, unknown>;
        }
      }
    } catch {
      // malformed JSON-LD — skip this block
    }
  }
  return null;
}

export async function extractFromUrl(url: string): Promise<RawUrlExtraction> {
  let html: string;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "BelongingCollectiveBot/1.0 (event intake)" },
      signal: AbortSignal.timeout(8000),
      redirect: "follow",
    });
    if (!res.ok) return EMPTY;
    html = await res.text();
  } catch {
    // Graceful failure: the form just opens mostly blank.
    return EMPTY;
  }

  const out: RawUrlExtraction = {
    ...EMPTY,
    title:
      metaContent(html, "og:title") ??
      (decodeEntities(
        html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? ""
      ) || null),
    description:
      metaContent(html, "og:description") ?? metaContent(html, "description"),
    image: metaContent(html, "og:image"),
  };

  const event = findEventJsonLd(html);
  if (event) {
    if (typeof event.name === "string") out.title = event.name;
    if (typeof event.description === "string" && !out.description) {
      out.description = event.description;
    }
    if (typeof event.startDate === "string") {
      out.startDate = event.startDate.slice(0, 10);
    }
    const loc = event.location as Record<string, unknown> | string | undefined;
    if (typeof loc === "string") out.locationName = loc;
    else if (loc && typeof loc.name === "string") out.locationName = loc.name;
    const mode = event.eventAttendanceMode;
    if (typeof mode === "string") {
      out.isVirtual = /Online/i.test(mode);
    }
    const offers = Array.isArray(event.offers) ? event.offers[0] : event.offers;
    const rawPrice = (offers as Record<string, unknown> | undefined)?.price;
    const price =
      typeof rawPrice === "number" ? rawPrice : parseFloat(String(rawPrice));
    if (!Number.isNaN(price)) {
      out.price = price;
      out.isFree = price === 0;
    }
  }

  return out;
}
