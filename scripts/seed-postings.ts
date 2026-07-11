/**
 * Seed script: populate organizations and postings tables
 *
 * Usage:
 *   npx tsx scripts/seed-postings.ts
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (from .env.local)
 */

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import eventsJson from "../data/events.json";

// Load .env.local
config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  realtime: { transport: ws },
});

// Map org names to slugs
function nameToSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

async function ensureOrganization(name: string): Promise<number | null> {
  const slug = nameToSlug(name);

  // Try to get existing org
  const { data: existing } = await supabase
    .from("organizations")
    .select("id")
    .eq("slug", slug)
    .single();

  if (existing) {
    return existing.id;
  }

  // Create new org
  const { data: created, error } = await supabase
    .from("organizations")
    .insert([{ name, slug }])
    .select("id")
    .single();

  if (error) {
    console.error(`Failed to create org "${name}":`, error.message);
    return null;
  }

  return created?.id || null;
}

async function seedPostings() {
  console.log(`Seeding ${eventsJson.length} postings from events.json...`);

  // Build org cache
  const orgCache = new Map<string, number | null>();

  for (const event of eventsJson) {
    // Ensure organization exists and get its ID
    if (!orgCache.has(event.organization)) {
      const orgId = await ensureOrganization(event.organization);
      orgCache.set(event.organization, orgId);
    }

    const orgId = orgCache.get(event.organization);
    if (!orgId) {
      console.error(`Skipping ${event.name}: failed to get org ID for "${event.organization}"`);
      continue;
    }

    const posting = {
      org_id: orgId,
      name: event.name,
      details: event.details,
      location: event.location,
      date: event.date,
      start_time: event.startTime,
      end_time: event.endTime,
      cost: event.cost,
      age_group: event.ageGroup,
      activity_type: event.activityType,
      attendance: event.attendance,
      interests: event.interests,
      accessibility_features: event.accessibilityFeatures,
      cta_label: event.cta.label,
      cta_url: event.cta.url,
      image_url: event.imageUrl,
      source_type: "manual",
      extraction_status: "none",
      image_rights_confirmed: true,
      review_status: "approved",
    };

    const { error } = await supabase
      .from("postings")
      .insert([posting]);

    if (error) {
      console.error(`Failed to insert ${event.name}:`, error.message);
    } else {
      console.log(`✓ ${event.name}`);
    }
  }

  console.log("Done!");
}

seedPostings().catch(console.error);
