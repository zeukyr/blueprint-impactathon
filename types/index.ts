/**
 * Shared, app-wide TypeScript types.
 * Import from anywhere via `@/types`.
 *
 * Keep route- or feature-specific types colocated with their code;
 * only put genuinely cross-cutting types here.
 */

/**
 * The single tag vocabulary shared by BOTH the quiz scoring and the
 * search/filter UI. Events are tagged with these values at creation time,
 * and every quiz answer maps back to the same tags — so there is only one
 * schema to maintain (see CLAUDE.md §3).
 */
export type Cost = "free" | "low-cost" | "paid";
export type ActivityType =
  | "outdoor"
  | "arts"
  | "sports"
  | "music"
  | "social"
  | "learning"
  | "wellness"
  | "food";
export type AgeGroup = "kids" | "youth" | "adults" | "seniors" | "all-ages";
export type Attendance = "in-person" | "virtual";
export type AccessibilityFeature =
  | "wheelchair-accessible"
  | "sensory-friendly"
  | "asl-interpretation"
  | "quiet-space"
  | "support-worker-welcome";

/** The tags a quiz answer can contribute. All fields optional — an answer
 *  usually only touches one or two dimensions. */
export interface Tags {
  interests?: string[];
  ageGroup?: AgeGroup;
  cost?: Cost;
  activityType?: ActivityType;
  accessibilityFeatures?: AccessibilityFeature[];
  attendance?: Attendance;
}

/** Accent color for chat-style option buttons. */
export type OptionColor =
  | "blue"
  | "red"
  | "orange"
  | "pink"
  | "purple"
  | "green";

/** One selectable answer inside a question. */
export interface QuizOption {
  /** Stable id, unique within its question. */
  id: string;
  /** Plain-language, visual-first label (keep to ~1–3 words). */
  label: string;
  /** Emoji/icon shown on the button (visual-first design). */
  icon?: string;
  /** Border and text accent color. */
  color?: OptionColor;
  /** Tags this answer contributes to a user's profile when chosen. */
  tags: Tags;
}

/** One quiz question with its answer options. */
export interface Question {
  id: string;
  /** Short prompt in plain language (≤ ~5 words). */
  prompt: string;
  /** Alternate wording when helper / caregiver mode is on. */
  helperPrompt?: string;
  options: QuizOption[];
}

/** A community opportunity, tagged by the posting organization. */
export interface EventItem {
  id: string;
  name: string;
  organization: string;
  /** Short plain-language description shown on the results card. */
  details: string;
  location: string;
  /** In-person venue coordinates for proximity sorting (omit for online events). */
  coordinates?: { lat: number; lng: number };
  date: string;
  /** Start time in 24-hour HH:MM (local). */
  startTime: string;
  /** End time in 24-hour HH:MM (local). */
  endTime: string;
  cost: Cost;
  ageGroup: AgeGroup;
  activityType: ActivityType;
  attendance: Attendance;
  interests: string[];
  accessibilityFeatures: AccessibilityFeature[];
  /** Primary call to action. */
  cta: { label: "Register" | "Learn More" | "Contact"; url: string };
  imageUrl?: string;
}

/** The user's accumulated quiz selections, keyed by question id → option ids. */
export type QuizAnswers = Record<string, string[]>;

/** An event paired with its computed relevance score. */
export interface ScoredEvent {
  event: EventItem;
  score: number;
  /** Human-readable reasons the event matched — powers transparent results. */
  reasons: string[];
}
