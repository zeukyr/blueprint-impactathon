/**
 * Posting persistence adapter — routes to Supabase when configured, else localStorage.
 *
 * When Supabase is wired up, postings are stored in the postings table with RLS
 * scoping each org to its own rows. Falls back to localStorage for demos with
 * zero backend setup.
 *
 * The async, CRUD-shaped API lets both implementations work seamlessly.
 */
import { isSupabaseConfigured } from "@/lib/supabase";
import type { PostingIntakeFields } from "./types";
import type { PostingFormValues } from "./DraftPostingForm";
import * as supabaseStore from "./postingStoreSupabase";

export type PostingRecord = supabaseStore.PostingRecord;

/** Placeholder until real org auth exists (Supabase Auth later). */
export const DEMO_ORG_ID = "demo-org";

// localStorage fallback
const KEY = "bc-org-postings";

function readAllLocal(): PostingRecord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeAllLocal(records: PostingRecord[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(records));
}

function useSupabase(): boolean {
  return isSupabaseConfigured();
}

export async function listPostings(orgNameOrId: string): Promise<PostingRecord[]> {
  if (useSupabase()) {
    const orgId = await supabaseStore.resolveOrgId(orgNameOrId);
    if (!orgId) return [];
    return supabaseStore.listPostings(orgId);
  }
  return readAllLocal()
    .filter((p) => p.orgId === orgNameOrId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPosting(id: string): Promise<PostingRecord | null> {
  if (useSupabase()) {
    return supabaseStore.getPosting(id);
  }
  return readAllLocal().find((p) => p.id === id) ?? null;
}

export async function createPosting(
  orgNameOrId: string,
  values: PostingFormValues & PostingIntakeFields
): Promise<PostingRecord> {
  if (useSupabase()) {
    const orgId = await supabaseStore.resolveOrgId(orgNameOrId);
    if (!orgId) throw new Error("Failed to resolve organization");
    return supabaseStore.createPosting(orgId, values);
  }
  const now = new Date().toISOString();
  const record: PostingRecord = {
    ...values,
    id: crypto.randomUUID(),
    orgId: orgNameOrId,
    createdAt: now,
    updatedAt: now,
  };
  writeAllLocal([...readAllLocal(), record]);
  return record;
}

export async function updatePosting(
  id: string,
  values: PostingFormValues & PostingIntakeFields
): Promise<PostingRecord | null> {
  if (useSupabase()) {
    return supabaseStore.updatePosting(id, values);
  }
  const all = readAllLocal();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: PostingRecord = {
    ...all[idx],
    ...values,
    id,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = updated;
  writeAllLocal(all);
  return updated;
}

export async function deletePosting(id: string): Promise<void> {
  if (useSupabase()) {
    return supabaseStore.deletePosting(id);
  }
  writeAllLocal(readAllLocal().filter((p) => p.id !== id));
}

// Supabase-only functions (no-op in localStorage mode)
export async function archiveExpiredPostings(orgNameOrId?: string): Promise<number> {
  if (useSupabase()) {
    if (!orgNameOrId) return supabaseStore.archiveExpiredPostings();
    const orgId = await supabaseStore.resolveOrgId(orgNameOrId);
    return supabaseStore.archiveExpiredPostings(orgId || undefined);
  }
  return 0;
}

export async function duplicatePosting(
  id: string,
  newDate: string,
  recurrence?: string
): Promise<PostingRecord | null> {
  if (useSupabase()) {
    return supabaseStore.duplicatePosting(id, newDate, recurrence);
  }
  return null;
}

export async function schedulePosting(
  orgNameOrId: string,
  values: PostingFormValues & PostingIntakeFields,
  scheduledFor: string
): Promise<PostingRecord | null> {
  if (useSupabase()) {
    const orgId = await supabaseStore.resolveOrgId(orgNameOrId);
    if (!orgId) return null;
    return supabaseStore.schedulePosting(orgId, values, scheduledFor);
  }
  return null;
}

export async function publishScheduledPostings(
  orgNameOrId?: string
): Promise<number> {
  if (useSupabase()) {
    if (!orgNameOrId) return supabaseStore.publishScheduledPostings();
    const orgId = await supabaseStore.resolveOrgId(orgNameOrId);
    return supabaseStore.publishScheduledPostings(orgId || undefined);
  }
  return 0;
}
