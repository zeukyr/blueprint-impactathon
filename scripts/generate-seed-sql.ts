/**
 * Generate raw SQL INSERT statements from events.json
 * Paste the output into Supabase SQL Editor to seed postings
 */
import eventsJson from "../data/events.json";

console.log("-- Paste this into Supabase SQL Editor:\n");

for (const event of eventsJson) {
  const cta_label = event.cta.label;
  const cta_url = event.cta.url;
  const interests = JSON.stringify(event.interests);
  const accessibility_features = JSON.stringify(event.accessibilityFeatures);

  console.log(`INSERT INTO public.postings (
  org_id, name, details, location, date, start_time, end_time,
  cost, age_group, activity_type, attendance,
  interests, accessibility_features,
  cta_label, cta_url, image_url,
  source_type, extraction_status, image_rights_confirmed, review_status
) VALUES (
  '${event.organization}',
  '${event.name.replace(/'/g, "''")}',
  '${event.details.replace(/'/g, "''")}',
  '${event.location}',
  '${event.date}',
  '${event.startTime}',
  '${event.endTime}',
  '${event.cost}',
  '${event.ageGroup}',
  '${event.activityType}',
  '${event.attendance}',
  '${interests}'::text[],
  '${accessibility_features}'::text[],
  '${cta_label}',
  '${cta_url}',
  '${event.imageUrl}',
  'manual',
  'none',
  true,
  'approved'
);
`);
}
