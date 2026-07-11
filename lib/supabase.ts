/**
 * Supabase client — placeholder for the MVP.
 *
 * The MVP reads events and questions from local JSON in `data/` (see
 * `lib/data.ts`). When the project moves to a live backend, install the
 * client and swap `lib/data.ts` to call these helpers:
 *
 *   npm install @supabase/supabase-js
 *
 * then implement `getSupabaseClient()` with `createClient(url, anonKey)` and
 * point the `data.ts` accessors at your `events` / `questions` tables. Row
 * Level Security gives each organization write-access to only its own rows
 * (see CLAUDE.md §2 "Multi-Organization Collaboration").
 *
 * Kept import-free on purpose so the app builds before the package is added.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/** Reads config from env; returns null until both values are set. */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export const isSupabaseConfigured = (): boolean =>
  getSupabaseConfig() !== null;
