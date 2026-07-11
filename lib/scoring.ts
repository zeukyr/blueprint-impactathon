/**
 * Tag-matching recommendation logic (CLAUDE.md §3).
 *
 * No ML: we turn the user's quiz answers into a set of desired tags, then
 * score each event by how many of those tags it satisfies. Transparent and
 * cheap — the same tag schema powers the search/filter UI.
 */
import type {
  EventItem,
  Question,
  QuizAnswers,
  ScoredEvent,
  Tags,
} from "@/types";

/** Collapse the user's chosen options into one combined tag profile. */
export function answersToTags(
  questions: Question[],
  answers: QuizAnswers
): Tags {
  const profile: Tags = {
    interests: [],
    accessibilityFeatures: [],
  };

  for (const question of questions) {
    const chosenIds = answers[question.id];
    if (!chosenIds?.length) continue;

    for (const chosenId of chosenIds) {
      const option = question.options.find((o) => o.id === chosenId);
      if (!option) continue;

      const t = option.tags;
      if (t.interests) profile.interests!.push(...t.interests);
      if (t.accessibilityFeatures)
        profile.accessibilityFeatures!.push(...t.accessibilityFeatures);
      // Single-value dimensions: last answer wins (later questions refine).
      if (t.activityType) profile.activityType = t.activityType;
      if (t.ageGroup) profile.ageGroup = t.ageGroup;
      if (t.cost) profile.cost = t.cost;
      if (t.attendance) profile.attendance = t.attendance;
    }
  }

  // De-dupe the array dimensions.
  profile.interests = [...new Set(profile.interests)];
  profile.accessibilityFeatures = [...new Set(profile.accessibilityFeatures)];
  return profile;
}

/**
 * Score one event against a tag profile. Each dimension contributes points
 * with light weighting: accessibility needs matter most (they can make an
 * event usable or not), then activity type, then everything else.
 */
export function scoreEvent(event: EventItem, profile: Tags): ScoredEvent {
  let score = 0;
  const reasons: string[] = [];

  if (profile.activityType && event.activityType === profile.activityType) {
    score += 3;
    reasons.push(`It's a ${event.activityType} activity you're into`);
  }

  const interestHits = (profile.interests ?? []).filter((i) =>
    event.interests.includes(i)
  );
  if (interestHits.length) {
    score += interestHits.length * 2;
    reasons.push(`Matches your interest in ${interestHits.join(", ")}`);
  }

  // Accessibility: an event that meets a stated need is a strong match.
  const accessHits = (profile.accessibilityFeatures ?? []).filter((a) =>
    event.accessibilityFeatures.includes(a)
  );
  if (accessHits.length) {
    score += accessHits.length * 4;
    reasons.push(`Has the access features you need`);
  }

  if (profile.attendance && event.attendance === profile.attendance) {
    score += 2;
    reasons.push(
      event.attendance === "virtual" ? "You can join online" : "It's in person"
    );
  }

  if (profile.cost) {
    // "free" wants free; "low-cost" is happy with free or low-cost.
    const ok =
      profile.cost === event.cost ||
      (profile.cost === "low-cost" && event.cost === "free");
    if (ok) {
      score += 2;
      reasons.push(event.cost === "free" ? "It's free" : "It's low cost");
    }
  }

  if (profile.ageGroup) {
    if (event.ageGroup === profile.ageGroup || event.ageGroup === "all-ages") {
      score += 1;
    }
  }

  return { event, score, reasons };
}

/**
 * Rank all events for a set of answers and return the best matches.
 * Falls back to all events (unscored order) if the quiz was skipped.
 */
export function recommendEvents(
  events: EventItem[],
  questions: Question[],
  answers: QuizAnswers,
  limit = 8
): ScoredEvent[] {
  const profile = answersToTags(questions, answers);
  const hasAnswers = Object.values(answers).some((ids) => ids.length > 0);

  const scored = events.map((event) => scoreEvent(event, profile));

  if (!hasAnswers) {
    return scored.slice(0, limit);
  }

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
