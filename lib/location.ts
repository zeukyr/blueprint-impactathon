import type { EventItem } from "@/types";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface UserLocation extends Coordinates {
  label: string;
}

/** Common cities in the KW region for quick selection. */
export const REGION_CITIES: { label: string; coords: Coordinates }[] = [
  { label: "Kitchener", coords: { lat: 43.4516, lng: -80.4925 } },
  { label: "Waterloo", coords: { lat: 43.4643, lng: -80.5204 } },
  { label: "Cambridge", coords: { lat: 43.3616, lng: -80.3144 } },
];

/** Resolve free-text input (city name, address fragment) to coordinates. */
export function resolveLocationInput(input: string): UserLocation | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  for (const city of REGION_CITIES) {
    if (lower.includes(city.label.toLowerCase())) {
      return { ...city.coords, label: city.label };
    }
  }

  return { lat: 43.4516, lng: -80.4925, label: trimmed };
}

/** Haversine distance in kilometres between two points. */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function distanceToEvent(
  user: Coordinates,
  event: EventItem
): number | null {
  if (!event.coordinates) return null;
  return distanceKm(user, event.coordinates);
}

/** Sort in-person events by proximity; online events follow at the end. */
export function sortEventsByProximity(
  events: EventItem[],
  user: Coordinates
): EventItem[] {
  return [...events].sort((a, b) => {
    const distA = distanceToEvent(user, a);
    const distB = distanceToEvent(user, b);

    if (distA === null && distB === null) return 0;
    if (distA === null) return 1;
    if (distB === null) return -1;
    return distA - distB;
  });
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  return `${km.toFixed(1)} km away`;
}
