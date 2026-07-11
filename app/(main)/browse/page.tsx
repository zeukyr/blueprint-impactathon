"use client";

/**
 * Browse Events tab: filterable grid of community opportunities, sorted by
 * proximity once the user shares their location via the welcome popup.
 */
import { useEffect, useMemo, useState } from "react";
import { getEvents } from "@/lib/data";
import { EventCard } from "@/components/EventCard";
import { EventFiltersPanel } from "@/components/EventFilters";
import { LocationModal } from "@/components/LocationModal";
import { useLocation } from "@/hooks/useLocation";
import { useQuizState } from "@/hooks/useQuizState";
import { useSpeech } from "@/hooks/useSpeech";
import { speechForEventList } from "@/lib/eventSpeech";
import {
  applyEventFilters,
  EMPTY_FILTERS,
  getUniqueOrganizations,
} from "@/lib/filters";
import {
  distanceToEvent,
  formatDistance,
  sortEventsByProximity,
} from "@/lib/location";

export default function BrowsePage() {
  const allEvents = useMemo(() => getEvents(), []);
  const organizations = useMemo(
    () => getUniqueOrganizations(allEvents),
    [allEvents]
  );
  const { location, setLocation } = useLocation();
  const { audioMode } = useQuizState();
  const { speak } = useSpeech();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    if (!location) setShowLocationModal(true);
  }, [location]);

  const filtered = useMemo(
    () => applyEventFilters(allEvents, filters),
    [allEvents, filters]
  );

  const sorted = useMemo(() => {
    if (!location) return filtered;
    return sortEventsByProximity(filtered, location);
  }, [filtered, location]);

  const resultCount = sorted.length;

  // Audio mode: read out the events whenever the visible list settles (on
  // load, and again whenever filters/location change what's shown).
  useEffect(() => {
    if (!audioMode) return;
    speak(speechForEventList(sorted));
  }, [audioMode, sorted, speak]);

  return (
    <>
      <LocationModal
        open={showLocationModal}
        onSave={(loc) => {
          setLocation(loc);
          setShowLocationModal(false);
        }}
        onDismiss={() => setShowLocationModal(false)}
      />

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-3xl font-bold text-zinc-900 sm:text-4xl">
            All opportunities
          </h1>
          <p className="text-lg text-zinc-600">
            Browse everything happening in the community.
          </p>
          {location ? (
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="text-base font-medium text-emerald-700 underline underline-offset-4"
            >
              Near {location.label} · Change location
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="touch-manipulation rounded-full bg-emerald-600 px-6 py-3 text-lg font-semibold text-white hover:bg-emerald-700"
            >
              Set your location
            </button>
          )}
        </header>

        <EventFiltersPanel
          filters={filters}
          organizations={organizations}
          onChange={setFilters}
        />

        <p className="text-base text-zinc-600" aria-live="polite">
          {resultCount} {resultCount === 1 ? "event" : "events"}
          {location ? ", closest first" : ""}
        </p>

        {resultCount === 0 ? (
          <p className="py-12 text-center text-xl text-zinc-600">
            No events match these filters. Try clearing some filters.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {sorted.map((event) => {
              const km = location ? distanceToEvent(location, event) : null;
              return (
                <EventCard
                  key={event.id}
                  scored={{ event, score: 0, reasons: [] }}
                  distanceLabel={
                    km !== null ? formatDistance(km) : undefined
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
