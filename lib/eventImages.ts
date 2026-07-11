import type { EventItem } from "@/types";

/** Default cute illustration when an event has no site image. */
export const DEFAULT_EVENT_IMAGE = "/event-default.png";

/**
 * Open Graph hero images from each organization's event listing site.
 * Used when an event record has no explicit imageUrl.
 */
const SITE_IMAGES: Record<string, string> = {
  "https://kwhab.ca/":
    "https://kwhab.ca/wp-content/uploads/2023/11/7-1.jpg",
  "https://kwhab.ca/the-belonging-collective/":
    "https://kwhab.ca/wp-content/uploads/2025/07/IGthe-belonging-collective-community-calendar.png",
};

/** Resolve the best image for an event: explicit URL → org site OG image → default. */
export function getEventImageUrl(event: EventItem): string {
  if (event.imageUrl) return event.imageUrl;
  return SITE_IMAGES[event.cta.url] ?? DEFAULT_EVENT_IMAGE;
}
