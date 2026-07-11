"use client";

/**
 * Persists the user's chosen location for proximity sorting on the browse tab.
 */
import { useCallback, useSyncExternalStore } from "react";
import type { UserLocation } from "@/lib/location";

const LOCATION_KEY = "bc.user.location";

const listeners = new Set<() => void>();
let cache: UserLocation | null | undefined;

function readFromStorage(): UserLocation | null {
  try {
    const raw = window.sessionStorage.getItem(LOCATION_KEY);
    return raw ? (JSON.parse(raw) as UserLocation) : null;
  } catch {
    return null;
  }
}

function getSnapshot(): UserLocation | null {
  if (cache === undefined) cache = readFromStorage();
  return cache;
}

function emit() {
  cache = undefined;
  for (const l of listeners) l();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLocation() {
  const location = useSyncExternalStore(subscribe, getSnapshot, () => null);

  const setLocation = useCallback((loc: UserLocation) => {
    window.sessionStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
    emit();
  }, []);

  const clearLocation = useCallback(() => {
    window.sessionStorage.removeItem(LOCATION_KEY);
    emit();
  }, []);

  return { location, setLocation, clearLocation };
}
