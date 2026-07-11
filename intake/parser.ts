/**
 * Unifying parser: turns raw extractor output (URL today; flyer OCR text
 * later) into the single ExtractedDraft contract, with a per-field
 * confidence flag so the form can highlight low-confidence values.
 *
 * Tag suggestions here are simple keyword heuristics — transparent, no ML —
 * and are only ever *suggestions*: the org confirms every tag via structured
 * inputs in DraftPostingForm.
 */
import type {
  AccessibilityFeature,
  ActivityType,
  AgeGroup,
  Attendance,
  Cost,
} from "@/types";
import type { ExtractedDraft, ExtractedField, SourceType } from "./types";
import type { RawUrlExtraction } from "./extractors/urlExtractor";

function field<T>(
  value: T | null | undefined,
  confidence: "high" | "low" = "high"
): ExtractedField<T> {
  return { value: value ?? null, confidence };
}

function none<T>(): ExtractedField<T> {
  return { value: null, confidence: "high" };
}

const ACTIVITY_KEYWORDS: Record<ActivityType, RegExp> = {
  outdoor: /\b(hike|hiking|park|trail|garden|nature|outdoor)/i,
  arts: /\b(art|craft|paint|draw|pottery|theatre|theater)/i,
  sports: /\b(sport|soccer|basketball|swim|bowling|fitness|yoga)/i,
  music: /\b(music|concert|choir|sing|drum|band)/i,
  social: /\b(social|meetup|hangout|game night|coffee|dance)/i,
  learning: /\b(workshop|class|learn|course|training|skills)/i,
  wellness: /\b(wellness|mindfulness|meditation|health|relax)/i,
  food: /\b(food|cooking|bake|dinner|lunch|potluck|bbq)/i,
};

const AGE_KEYWORDS: Partial<Record<AgeGroup, RegExp>> = {
  kids: /\b(kids|children|child)\b/i,
  youth: /\b(youth|teen|teens|teenagers)\b/i,
  seniors: /\b(senior|seniors|older adults|55\+)\b/i,
  "all-ages": /\ball[- ]ages\b/i,
};

const ACCESS_KEYWORDS: Record<AccessibilityFeature, RegExp> = {
  "wheelchair-accessible": /wheelchair/i,
  "sensory-friendly": /sensory[- ]friendly/i,
  "asl-interpretation": /\bASL\b|sign language/i,
  "quiet-space": /quiet (space|room)/i,
  "support-worker-welcome": /support worker/i,
};

function suggestFromText(text: string) {
  const activityType =
    (Object.keys(ACTIVITY_KEYWORDS) as ActivityType[]).find((k) =>
      ACTIVITY_KEYWORDS[k].test(text)
    ) ?? null;
  const ageGroup =
    (Object.keys(AGE_KEYWORDS) as AgeGroup[]).find((k) =>
      AGE_KEYWORDS[k]?.test(text)
    ) ?? null;
  const accessibilityFeatures = (
    Object.keys(ACCESS_KEYWORDS) as AccessibilityFeature[]
  ).filter((k) => ACCESS_KEYWORDS[k].test(text));
  const cost: Cost | null = /\bfree\b|no cost/i.test(text) ? "free" : null;
  const attendance: Attendance | null = /\b(online|virtual|zoom)\b/i.test(text)
    ? "virtual"
    : null;
  return { activityType, ageGroup, accessibilityFeatures, cost, attendance };
}

function emptyDraft(sourceType: SourceType): ExtractedDraft {
  return {
    name: none(),
    details: none(),
    date: none(),
    location: none(),
    startTime: none(),
    endTime: none(),
    imageUrl: none(),
    ctaLabel: none(),
    ctaUrl: none(),
    suggested: {
      cost: none(),
      ageGroup: none(),
      activityType: none(),
      attendance: none(),
      interests: none(),
      accessibilityFeatures: none(),
    },
    sourceUrl: null,
    sourceType,
    extractionStatus: "none",
  };
}

/** A blank draft for fully manual entry. */
export function manualDraft(): ExtractedDraft {
  return emptyDraft("manual");
}

/** Unify a raw URL extraction into the draft contract. */
export function parseUrlExtraction(
  raw: RawUrlExtraction,
  sourceUrl: string
): ExtractedDraft {
  const sourceType: SourceType = /facebook\.com|instagram\.com|eventbrite/i.test(
    sourceUrl
  )
    ? "social"
    : "url";
  const draft = emptyDraft(sourceType);
  draft.sourceUrl = sourceUrl;
  // Keep the source page as the default "Learn More" target.
  draft.ctaUrl = field(sourceUrl);

  draft.name = field(raw.title);
  draft.details = field(raw.description);
  draft.imageUrl = field(raw.image);
  draft.date = field(raw.startDate);
  draft.location = field(raw.locationName);

  // Structured signals from JSON-LD are high confidence…
  if (raw.isFree !== null) {
    draft.suggested.cost = field<Cost>(
      raw.isFree ? "free" : (raw.price ?? 0) <= 10 ? "low-cost" : "paid"
    );
  }
  if (raw.isVirtual !== null) {
    draft.suggested.attendance = field<Attendance>(
      raw.isVirtual ? "virtual" : "in-person"
    );
  }

  // …keyword guesses from title + description are low confidence.
  const text = [raw.title, raw.description].filter(Boolean).join(" ");
  if (text) {
    const s = suggestFromText(text);
    if (s.activityType) {
      draft.suggested.activityType = field(s.activityType, "low");
    }
    if (s.ageGroup) draft.suggested.ageGroup = field(s.ageGroup, "low");
    if (s.accessibilityFeatures.length) {
      draft.suggested.accessibilityFeatures = field(
        s.accessibilityFeatures,
        "low"
      );
    }
    if (s.cost && draft.suggested.cost.value === null) {
      draft.suggested.cost = field(s.cost, "low");
    }
    if (s.attendance && draft.suggested.attendance.value === null) {
      draft.suggested.attendance = field(s.attendance, "low");
    }
  }

  const core = [draft.name, draft.details, draft.date, draft.location];
  const filled = core.filter((f) => f.value !== null).length;
  draft.extractionStatus =
    filled === 0 ? "failed" : filled === core.length ? "complete" : "partial";
  return draft;
}

/**
 * Future tier: flyer image → OCR/LLM text → this same contract.
 * Reuses the keyword suggester so the output shape never changes.
 */
export function parseFlyerText(text: string): ExtractedDraft {
  const draft = emptyDraft("flyer");
  if (!text.trim()) {
    draft.extractionStatus = "failed";
    return draft;
  }
  const [firstLine, ...rest] = text.trim().split(/\n+/);
  draft.name = field(firstLine.trim(), "low");
  if (rest.length) draft.details = field(rest.join(" ").trim(), "low");
  const s = suggestFromText(text);
  if (s.activityType) draft.suggested.activityType = field(s.activityType, "low");
  if (s.ageGroup) draft.suggested.ageGroup = field(s.ageGroup, "low");
  if (s.cost) draft.suggested.cost = field(s.cost, "low");
  if (s.attendance) draft.suggested.attendance = field(s.attendance, "low");
  if (s.accessibilityFeatures.length) {
    draft.suggested.accessibilityFeatures = field(s.accessibilityFeatures, "low");
  }
  draft.extractionStatus = "partial";
  return draft;
}
