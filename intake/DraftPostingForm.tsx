"use client";

/**
 * Editable draft posting form for organizations (nonprofit.md, Feature 1).
 *
 * - Pasting a URL prepopulates the form via /api/intake/extract; every field
 *   stays editable and nothing auto-publishes.
 * - Taggable fields are structured selects/checkboxes only — extraction may
 *   pre-select them, but the org confirms each one.
 * - Low-confidence extracted values get an amber "please check" highlight.
 * - Submitting publishes directly (reviewStatus "approved"); the pending
 *   review state still exists in the schema if moderation is wanted later.
 */
import { useState } from "react";
import type {
  AccessibilityFeature,
  ActivityType,
  AgeGroup,
  Attendance,
  Cost,
} from "@/types";
import type { ExtractedDraft, PostingIntakeFields } from "./types";
import { manualDraft } from "./parser";

const COSTS: Cost[] = ["free", "low-cost", "paid"];
const AGE_GROUPS: AgeGroup[] = ["kids", "youth", "adults", "seniors", "all-ages"];
const ACTIVITY_TYPES: ActivityType[] = [
  "outdoor",
  "arts",
  "sports",
  "music",
  "social",
  "learning",
  "wellness",
  "food",
];
const ATTENDANCE: Attendance[] = ["in-person", "virtual"];
const ACCESS_FEATURES: AccessibilityFeature[] = [
  "wheelchair-accessible",
  "sensory-friendly",
  "asl-interpretation",
  "quiet-space",
  "support-worker-welcome",
];

export interface PostingFormValues {
  name: string;
  details: string;
  date: string;
  location: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  imageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  cost: Cost | "";
  ageGroup: AgeGroup | "";
  activityType: ActivityType | "";
  attendance: Attendance | "";
  accessibilityFeatures: AccessibilityFeature[];
  imageRightsConfirmed: boolean;
}

/** Fields whose extracted value was low-confidence → highlight for review. */
type CheckFlags = Partial<Record<keyof PostingFormValues, boolean>>;

const BLANK: PostingFormValues = {
  name: "",
  details: "",
  date: "",
  location: "",
  startTime: "",
  endTime: "",
  imageUrl: "",
  ctaLabel: "",
  ctaUrl: "",
  cost: "",
  ageGroup: "",
  activityType: "",
  attendance: "",
  accessibilityFeatures: [],
  imageRightsConfirmed: false,
};

function fromDraft(d: ExtractedDraft): { form: PostingFormValues; check: CheckFlags } {
  const form: PostingFormValues = {
    ...BLANK,
    name: d.name.value ?? "",
    details: d.details.value ?? "",
    date: d.date.value ?? "",
    location: d.location.value ?? "",
    startTime: d.startTime.value ?? "",
    endTime: d.endTime.value ?? "",
    imageUrl: d.imageUrl.value ?? "",
    ctaLabel: d.ctaLabel.value ?? "",
    ctaUrl: d.ctaUrl.value ?? "",
    cost: d.suggested.cost.value ?? "",
    ageGroup: d.suggested.ageGroup.value ?? "",
    activityType: d.suggested.activityType.value ?? "",
    attendance: d.suggested.attendance.value ?? "",
    accessibilityFeatures: d.suggested.accessibilityFeatures.value ?? [],
  };
  const check: CheckFlags = {};
  const flag = (key: keyof PostingFormValues, f: { value: unknown; confidence: string }) => {
    if (f.value !== null && f.confidence === "low") check[key] = true;
  };
  flag("name", d.name);
  flag("details", d.details);
  flag("startTime", d.startTime);
  flag("endTime", d.endTime);
  flag("ctaLabel", d.ctaLabel);
  flag("ctaUrl", d.ctaUrl);
  flag("cost", d.suggested.cost);
  flag("ageGroup", d.suggested.ageGroup);
  flag("activityType", d.suggested.activityType);
  flag("attendance", d.suggested.attendance);
  flag("accessibilityFeatures", d.suggested.accessibilityFeatures);
  return { form, check };
}

const inputBase =
  "w-full rounded-xl border-2 px-4 py-3 text-lg text-zinc-900 focus:outline-none focus:ring-4 focus:ring-emerald-500";

function borderFor(needsCheck: boolean | undefined) {
  return needsCheck
    ? "border-amber-400 bg-amber-50"
    : "border-zinc-200 bg-white";
}

export function DraftPostingForm({
  onSubmit,
  initial,
  submitLabel = "Publish posting",
  successMessage = "Thank you! Your posting is live. You can edit or remove it anytime.",
}: {
  /** Receives the confirmed posting, already marked approved/live. */
  onSubmit?: (posting: PostingFormValues & PostingIntakeFields) => void;
  /** Prefill for editing an existing posting; hides the URL-extract box. */
  initial?: PostingFormValues;
  submitLabel?: string;
  successMessage?: string;
}) {
  const isEditing = initial !== undefined;
  const [sourceUrl, setSourceUrl] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [draft, setDraft] = useState<ExtractedDraft>(manualDraft());
  const [form, setForm] = useState<PostingFormValues>(initial ?? BLANK);
  const [check, setCheck] = useState<CheckFlags>({});
  const [submitted, setSubmitted] = useState(false);

  const set = <K extends keyof PostingFormValues>(key: K, value: PostingFormValues[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    // Once the org touches a field, it's confirmed — clear the highlight.
    setCheck((c) => ({ ...c, [key]: false }));
  };

  async function handleExtract() {
    if (!sourceUrl.trim()) return;
    setExtracting(true);
    try {
      const res = await fetch("/api/intake/extract", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: sourceUrl.trim() }),
      });
      const d: ExtractedDraft = await res.json();
      setDraft(d);
      const { form: f, check: c } = fromDraft(d);
      setForm(f);
      setCheck(c);
    } catch {
      // Graceful failure: keep whatever is in the form; extraction is a bonus.
    } finally {
      setExtracting(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit?.({
      ...form,
      sourceUrl: draft.sourceUrl,
      sourceType: draft.sourceType,
      extractionStatus: draft.extractionStatus,
      imageRightsConfirmed: form.imageRightsConfirmed,
      reviewStatus: "approved",
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <p
        role="status"
        className="rounded-2xl bg-emerald-50 p-6 text-xl text-emerald-900"
      >
        {successMessage}
      </p>
    );
  }

  const hasLowConfidence = Object.values(check).some(Boolean);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Prepopulation — only for new postings */}
      {!isEditing && (
      <fieldset className="flex flex-col gap-3 rounded-2xl border-2 border-zinc-200 bg-zinc-50 p-5">
        <legend className="px-2 text-lg font-semibold text-zinc-900">
          Start from a link (optional)
        </legend>
        <label htmlFor="source-url" className="text-base text-zinc-700">
          Paste an event page, Facebook, or Eventbrite link and we will fill in
          the form for you. You can change anything afterwards.
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="source-url"
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://…"
            className={`${inputBase} border-zinc-200 bg-white`}
          />
          <button
            type="button"
            onClick={handleExtract}
            disabled={extracting}
            className="shrink-0 rounded-xl bg-emerald-600 px-6 py-3 text-lg font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {extracting ? "Reading…" : "Fill in for me"}
          </button>
        </div>
      </fieldset>
      )}

      {hasLowConfidence && (
        <p
          role="status"
          className="rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-3 text-base text-amber-900"
        >
          Fields with a yellow background were guessed from the link — please
          check they are right.
        </p>
      )}

      <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
        Event name
        <input
          required
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          className={`${inputBase} ${borderFor(check.name)}`}
        />
      </label>

      <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
        Description (plain language)
        <textarea
          required
          rows={4}
          value={form.details}
          onChange={(e) => set("details", e.target.value)}
          className={`${inputBase} ${borderFor(check.details)}`}
        />
      </label>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Date
          <input
            required
            type="date"
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
            className={`${inputBase} ${borderFor(check.date)}`}
          />
        </label>
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Location
          <input
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            className={`${inputBase} ${borderFor(check.location)}`}
          />
        </label>
      </div>

      {/* Structured tags — dropdowns/checkboxes only, never free text */}
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Cost
          <select
            required
            value={form.cost}
            onChange={(e) => set("cost", e.target.value as Cost)}
            className={`${inputBase} ${borderFor(check.cost)}`}
          >
            <option value="">Choose…</option>
            {COSTS.map((c) => (
              <option key={c} value={c}>
                {c.replace("-", " ")}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Age group
          <select
            required
            value={form.ageGroup}
            onChange={(e) => set("ageGroup", e.target.value as AgeGroup)}
            className={`${inputBase} ${borderFor(check.ageGroup)}`}
          >
            <option value="">Choose…</option>
            {AGE_GROUPS.map((a) => (
              <option key={a} value={a}>
                {a.replace("-", " ")}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Activity type
          <select
            required
            value={form.activityType}
            onChange={(e) => set("activityType", e.target.value as ActivityType)}
            className={`${inputBase} ${borderFor(check.activityType)}`}
          >
            <option value="">Choose…</option>
            {ACTIVITY_TYPES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          In person or online
          <select
            required
            value={form.attendance}
            onChange={(e) => set("attendance", e.target.value as Attendance)}
            className={`${inputBase} ${borderFor(check.attendance)}`}
          >
            <option value="">Choose…</option>
            {ATTENDANCE.map((a) => (
              <option key={a} value={a}>
                {a.replace("-", " ")}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset
        className={`flex flex-col gap-2 rounded-2xl border-2 p-5 ${borderFor(
          check.accessibilityFeatures
        )}`}
      >
        <legend className="px-2 text-lg font-semibold text-zinc-900">
          Accessibility features
        </legend>
        {ACCESS_FEATURES.map((f) => (
          <label key={f} className="flex items-center gap-3 text-lg text-zinc-800">
            <input
              type="checkbox"
              checked={form.accessibilityFeatures.includes(f)}
              onChange={(e) =>
                set(
                  "accessibilityFeatures",
                  e.target.checked
                    ? [...form.accessibilityFeatures, f]
                    : form.accessibilityFeatures.filter((x) => x !== f)
                )
              }
              className="h-6 w-6 accent-emerald-600"
            />
            {f.replace(/-/g, " ")}
          </label>
        ))}
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Registration / info link
          <input
            type="url"
            value={form.ctaUrl}
            onChange={(e) => set("ctaUrl", e.target.value)}
            className={`${inputBase} ${borderFor(check.ctaUrl)}`}
          />
        </label>
        <label className="flex flex-col gap-1 text-lg font-medium text-zinc-900">
          Image link (optional)
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
            className={`${inputBase} ${borderFor(check.imageUrl)}`}
          />
        </label>
      </div>

      {form.imageUrl && (
        <label className="flex items-start gap-3 rounded-xl bg-zinc-50 p-4 text-base text-zinc-800">
          <input
            required
            type="checkbox"
            checked={form.imageRightsConfirmed}
            onChange={(e) => set("imageRightsConfirmed", e.target.checked)}
            className="mt-1 h-6 w-6 accent-emerald-600"
          />
          I confirm our organization has the rights to share this image or
          flyer.
        </label>
      )}

      <button
        type="submit"
        className="rounded-full bg-emerald-600 px-8 py-4 text-xl font-semibold text-white hover:bg-emerald-700 focus-visible:ring-4 focus-visible:ring-emerald-500"
      >
        {submitLabel}
      </button>
    </form>
  );
}
