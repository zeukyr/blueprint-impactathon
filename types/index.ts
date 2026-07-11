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

/** One selectable answer inside a question. */
export interface QuizOption {
  /** Stable id, unique within its question. */
  id: string;
  /** Plain-language, visual-first label. */
  label: string;
  /** Optional emoji/icon shown on the card (visual-first design). */
  icon?: string;
  /** Tags this answer contributes to a user's profile when chosen. */
  tags: Tags;
}

/** One quiz question with its answer options. */
export interface Question {
  id: string;
  /** The prompt, in plain language (also read aloud in audio mode). */
  prompt: string;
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
  /** Forward sortation area — first 3 characters of the postal code (e.g.
   *  "N2L"). Used for optional "near you" scoring. Omit for virtual events. */
  postalCode?: string;
  date: string;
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

/** The user's accumulated quiz selections, keyed by question id → option id. */
export type QuizAnswers = Record<string, string>;

/** An event paired with its computed relevance score. */
export interface ScoredEvent {
  event: EventItem;
  score: number;
  /** Human-readable reasons the event matched — powers transparent results. */
  reasons: string[];
}
