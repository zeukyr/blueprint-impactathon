/**
 * Types for the org posting intake flow (see nonprofit.md, Feature 1).
 *
 * The intake pipeline turns a pasted URL / flyer text into an editable DRAFT.
 * Extraction only seeds the form — it never auto-publishes, and every taggable
 * field is confirmed by the org via structured inputs before review.
 */
import type {
  AccessibilityFeature,
  ActivityType,
  AgeGroup,
  Attendance,
  Cost,
} from "@/types";

/** Where the draft's seed data came from. */
export type SourceType = "url" | "social" | "flyer" | "manual";

export type ExtractionStatus =
  | "none" // manual entry, nothing extracted
  | "partial" // some fields extracted, others blank
  | "complete" // all core fields extracted
  | "failed"; // extraction attempted but returned nothing usable

/** Posting lifecycle. Postings publish directly as "approved";
 *  "pending" is kept for optional future moderation. */
export type ReviewStatus = "draft" | "pending" | "approved" | "archived";

/**
 * A single extracted value with a confidence flag so low-confidence fields
 * can be visually highlighted for the org to double-check.
 */
export interface ExtractedField<T> {
  value: T | null;
  /** "high" = structured data (JSON-LD / OG tag); "low" = guessed from text. */
  confidence: "high" | "low";
}

/**
 * The single output contract for ALL extractors (URL, flyer text, …).
 * `intake/parser.ts` produces this; `DraftPostingForm` consumes it.
 */
export interface ExtractedDraft {
  name: ExtractedField<string>;
  details: ExtractedField<string>;
  date: ExtractedField<string>; // ISO yyyy-mm-dd
  location: ExtractedField<string>;
  startTime: ExtractedField<string>; // HH:MM
  endTime: ExtractedField<string>; // HH:MM
  imageUrl: ExtractedField<string>;
  ctaLabel: ExtractedField<string>;
  ctaUrl: ExtractedField<string>;
  /** Suggested tags only — the org must confirm them in the form. */
  suggested: {
    cost: ExtractedField<Cost>;
    ageGroup: ExtractedField<AgeGroup>;
    activityType: ExtractedField<ActivityType>;
    attendance: ExtractedField<Attendance>;
    interests: ExtractedField<string[]>;
    accessibilityFeatures: ExtractedField<AccessibilityFeature[]>;
  };
  sourceUrl: string | null;
  sourceType: SourceType;
  extractionStatus: ExtractionStatus;
}

/**
 * New fields the intake feature adds to a posting record.
 * Additive only — existing EventItem fields are untouched (see the
 * new-records-only rule in nonprofit.md).
 */
export interface PostingIntakeFields {
  sourceUrl: string | null;
  sourceType: SourceType;
  extractionStatus: ExtractionStatus;
  /** Org confirms it has the rights to share the image/flyer. */
  imageRightsConfirmed: boolean;
  reviewStatus: ReviewStatus;
}
