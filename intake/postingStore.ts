/**
 * Posting persistence for the org dashboard.
 *
 * MVP: localStorage, so the demo works with zero backend setup — an org can
 * create, edit, and delete postings and they survive reloads (per-browser
 * only). The API is async and CRUD-shaped on purpose: when Supabase is added,
 * reimplement these five functions against the `postings` + `posting_intake`
 * tables (with RLS scoping each org to its own rows) and nothing else changes.
 */
import type { PostingIntakeFields } from "./types";
import type { PostingFormValues } from "./DraftPostingForm";

export interface PostingRecord extends PostingFormValues, PostingIntakeFields {
  id: string;
  /** Org that owns the posting; MVP uses a fixed demo org. */
  orgId: string;
  createdAt: string;
  updatedAt: string;
}

const KEY = "bc-org-postings";

/** Placeholder until real org auth exists (Supabase Auth later). */
export const DEMO_ORG_ID = "demo-org";

function readAll(): PostingRecord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeAll(records: PostingRecord[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(records));
}

export async function listPostings(orgId: string): Promise<PostingRecord[]> {
  return readAll()
    .filter((p) => p.orgId === orgId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPosting(id: string): Promise<PostingRecord | null> {
  return readAll().find((p) => p.id === id) ?? null;
}

export async function createPosting(
  orgId: string,
  values: PostingFormValues & PostingIntakeFields
): Promise<PostingRecord> {
  const now = new Date().toISOString();
  const record: PostingRecord = {
    ...values,
    id: crypto.randomUUID(),
    orgId,
    createdAt: now,
    updatedAt: now,
  };
  writeAll([...readAll(), record]);
  return record;
}

export async function updatePosting(
  id: string,
  values: PostingFormValues & PostingIntakeFields
): Promise<PostingRecord | null> {
  const all = readAll();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: PostingRecord = {
    ...all[idx],
    ...values,
    id,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = updated;
  writeAll(all);
  return updated;
}

export async function deletePosting(id: string): Promise<void> {
  writeAll(readAll().filter((p) => p.id !== id));
}
