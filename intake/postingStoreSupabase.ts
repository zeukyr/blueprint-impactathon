/**
 * Supabase-backed posting store — replaces localStorage version when configured.
 *
 * Implements the same async CRUD interface as the localStorage fallback so the
 * rest of the codebase doesn't need to change.
 */

import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase";
import type { PostingFormValues } from "./DraftPostingForm";
import type { PostingIntakeFields } from "./types";
import type {
  AccessibilityFeature,
  ActivityType,
  AgeGroup,
  Attendance,
  Cost,
} from "@/types";
import type { ExtractionStatus, ReviewStatus, SourceType } from "./types";

export interface PostingRecord extends PostingFormValues, PostingIntakeFields {
  id: string;
  orgId: string;
  createdAt: string;
  updatedAt: string;
}

function getClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.anonKey);
}

/** Convert org name/slug to UUID */
export async function resolveOrgId(orgName: string): Promise<string | null> {
  const client = getClient();
  if (!client) return null;

  const slug = orgName
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  const { data, error } = await client
    .from("organizations")
    .select("id")
    .eq("slug", slug)
    .single();

  if (error) {
    console.error("Failed to resolve org:", error);
    return null;
  }

  return data?.id || null;
}

/** Map database row to PostingRecord */
function rowToRecord(row: Record<string, unknown>): PostingRecord {
  return {
    id: row.id as string,
    orgId: row.org_id as string,
    name: row.name as string,
    details: row.details as string,
    location: row.location as string,
    date: row.date as string,
    startTime: row.start_time as string,
    endTime: row.end_time as string,
    cost: (row.cost || "") as Cost | "",
    ageGroup: (row.age_group || "") as AgeGroup | "",
    activityType: (row.activity_type || "") as ActivityType | "",
    attendance: (row.attendance || "") as Attendance | "",
    accessibilityFeatures:
      (row.accessibility_features as AccessibilityFeature[]) || [],
    ctaLabel: row.cta_label as string,
    ctaUrl: row.cta_url as string,
    imageUrl: row.image_url as string,
    sourceUrl: row.source_url as string | null,
    sourceType: row.source_type as SourceType,
    extractionStatus: row.extraction_status as ExtractionStatus,
    imageRightsConfirmed: row.image_rights_confirmed as boolean,
    reviewStatus: row.review_status as ReviewStatus,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

/** Map PostingRecord to database row */
function recordToRow(
  record: Omit<PostingRecord, "id" | "createdAt" | "updatedAt">
) {
  return {
    org_id: record.orgId,
    name: record.name,
    details: record.details,
    location: record.location,
    date: record.date,
    start_time: record.startTime,
    end_time: record.endTime,
    cost: record.cost,
    age_group: record.ageGroup,
    activity_type: record.activityType,
    attendance: record.attendance,
    accessibility_features: record.accessibilityFeatures,
    cta_label: record.ctaLabel,
    cta_url: record.ctaUrl,
    image_url: record.imageUrl,
    source_url: record.sourceUrl,
    source_type: record.sourceType,
    extraction_status: record.extractionStatus,
    image_rights_confirmed: record.imageRightsConfirmed,
    review_status: record.reviewStatus,
  };
}

export async function listPostings(orgId: string): Promise<PostingRecord[]> {
  const client = getClient();
  if (!client) return [];

  const { data, error } = await client
    .from("postings")
    .select("*")
    .eq("org_id", orgId)
    .neq("review_status", "archived")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to list postings:", error);
    return [];
  }

  return (data || []).map(rowToRecord);
}

export async function getPosting(id: string): Promise<PostingRecord | null> {
  const client = getClient();
  if (!client) return null;

  const { data, error } = await client
    .from("postings")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Failed to get posting:", error);
    return null;
  }

  return data ? rowToRecord(data) : null;
}

export async function createPosting(
  orgId: string,
  values: PostingFormValues & PostingIntakeFields
): Promise<PostingRecord> {
  const client = getClient();
  if (!client) throw new Error("Supabase not configured");

  const row = recordToRow({ ...values, orgId });

  const { data, error } = await client
    .from("postings")
    .insert([row])
    .select()
    .single();

  if (error) throw error;
  return rowToRecord(data);
}

export async function updatePosting(
  id: string,
  values: PostingFormValues & PostingIntakeFields
): Promise<PostingRecord | null> {
  const client = getClient();
  if (!client) return null;

  const row = recordToRow({ ...values, orgId: "" }); // orgId not used in update
  delete (row as any).org_id; // Remove org_id from update payload

  const { data, error } = await client
    .from("postings")
    .update({ ...row, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Failed to update posting:", error);
    return null;
  }

  return data ? rowToRecord(data) : null;
}

export async function deletePosting(id: string): Promise<void> {
  const client = getClient();
  if (!client) return;

  const { error } = await client
    .from("postings")
    .update({ review_status: "archived", updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("Failed to archive posting:", error);
  }
}

/**
 * Archive postings with dates in the past (called by a cron job or on-demand).
 * Returns the number of postings archived.
 */
export async function archiveExpiredPostings(orgId?: string): Promise<number> {
  const client = getClient();
  if (!client) return 0;

  const today = new Date().toISOString().split("T")[0];

  const query = client
    .from("postings")
    .update({
      review_status: "archived",
      updated_at: new Date().toISOString(),
    })
    .eq("review_status", "approved")
    .lt("date", today);

  if (orgId) {
    query.eq("org_id", orgId);
  }

  const { error, data } = await query.select();

  if (error) {
    console.error("Failed to archive expired postings:", error);
    return 0;
  }

  return (data || []).length;
}

/**
 * Duplicate a posting (typically for recurring events).
 * Creates a new posting with the same details, new date, and links back to parent.
 */
export async function duplicatePosting(
  id: string,
  newDate: string,
  recurrence?: string
): Promise<PostingRecord | null> {
  const client = getClient();
  if (!client) return null;

  const original = await getPosting(id);
  if (!original) return null;

  const duplicate: PostingFormValues & PostingIntakeFields = {
    ...original,
    date: newDate,
  };

  const row = recordToRow({ ...duplicate, orgId: original.orgId });

  const { data, error } = await client
    .from("postings")
    .insert([{ ...row, parent_posting_id: id }])
    .select()
    .single();

  if (error) {
    console.error("Failed to duplicate posting:", error);
    return null;
  }

  return data ? rowToRecord(data) : null;
}

/**
 * Schedule a posting for future publication.
 * The posting is created as "draft" with scheduled_for set.
 * A cron job should check for scheduled_for <= now and update review_status to "approved".
 */
export async function schedulePosting(
  orgId: string,
  values: PostingFormValues & PostingIntakeFields,
  scheduledFor: string // ISO timestamp
): Promise<PostingRecord | null> {
  const client = getClient();
  if (!client) return null;

  const row = recordToRow({ ...values, orgId });

  const { data, error } = await client
    .from("postings")
    .insert([
      {
        ...row,
        review_status: "draft",
        scheduled_for: scheduledFor,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Failed to schedule posting:", error);
    return null;
  }

  return data ? rowToRecord(data) : null;
}

/**
 * Publish scheduled postings (run periodically).
 * Returns the number of postings published.
 */
export async function publishScheduledPostings(
  orgId?: string
): Promise<number> {
  const client = getClient();
  if (!client) return 0;

  const now = new Date().toISOString();

  const query = client
    .from("postings")
    .update({
      review_status: "approved",
      updated_at: now,
    })
    .eq("review_status", "draft")
    .lte("scheduled_for", now);

  if (orgId) {
    query.eq("org_id", orgId);
  }

  const { error, data } = await query.select();

  if (error) {
    console.error("Failed to publish scheduled postings:", error);
    return 0;
  }

  return (data || []).length;
}
