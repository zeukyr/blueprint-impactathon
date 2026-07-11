/**
 * Seed script: populate events_analytics table with sample data
 *
 * Usage:
 *   npx tsx scripts/seed-analytics.ts
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (from .env.local)
 * Generates realistic engagement patterns for the seeded postings.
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

interface AnalyticsEvent {
  event_id: string | null;
  org_id: number | null;
  action: "card_impression" | "card_open" | "cta_click" | "quiz_completion" | "search" | "filter_use";
  detail: Record<string, unknown> | null;
  coarse_region: string | null;
  created_at: string;
}

async function seedAnalytics() {
  console.log("Generating sample analytics data...\n");

  // Fetch organizations to map names to IDs
  const { data: orgs, error: orgError } = await supabase
    .from("organizations")
    .select("id, name");

  if (orgError || !orgs) {
    console.error("Failed to fetch organizations:", orgError?.message);
    console.log("Tip: Make sure to seed organizations first. You can create them manually in Supabase or run:");
    console.log("  INSERT INTO organizations (name, slug) VALUES ('Belonging Collective', 'belonging-collective'), ('KW Habilitation', 'kw-habilitation'), ('demo-org', 'demo-org');");
    process.exit(1);
  }

  // Map org name -> ID
  const orgNameToId = new Map(orgs.map((o: { name: string; id: number }) => [o.name, o.id]));

  const events = eventsJson.map((e) => ({
    id: e.id,
    orgId: orgNameToId.get(e.organization) || null,
    orgName: e.organization,
  }));

  const regions = ["N2L", "N2M", "N2N", "N2P"];
  const analyticsEvents: AnalyticsEvent[] = [];

  // Create realistic engagement pattern: impressions > views > clicks
  const baseDate = new Date();
  const daysBack = 7; // Generate data for last 7 days

  for (let dayOffset = 0; dayOffset < daysBack; dayOffset++) {
    const dayDate = new Date(baseDate);
    dayDate.setDate(dayDate.getDate() - dayOffset);

    for (const event of events) {
      const region = regions[Math.floor(Math.random() * regions.length)];

      // 1. Card impressions: 20-50 per day per event
      const impressions = Math.floor(Math.random() * 30) + 20;
      for (let i = 0; i < impressions; i++) {
        const randomHour = Math.floor(Math.random() * 24);
        const randomMinute = Math.floor(Math.random() * 60);
        const eventTime = new Date(dayDate);
        eventTime.setHours(randomHour, randomMinute, 0, 0);

        analyticsEvents.push({
          event_id: event.id,
          org_id: event.orgId,
          action: "card_impression",
          detail: null,
          coarse_region: region,
          created_at: eventTime.toISOString(),
        });
      }

      // 2. Card opens: 30-50% of impressions
      const views = Math.floor(impressions * (0.3 + Math.random() * 0.2));
      for (let i = 0; i < views; i++) {
        const randomHour = Math.floor(Math.random() * 24);
        const randomMinute = Math.floor(Math.random() * 60);
        const eventTime = new Date(dayDate);
        eventTime.setHours(randomHour, randomMinute, 0, 0);

        analyticsEvents.push({
          event_id: event.id,
          org_id: event.orgId,
          action: "card_open",
          detail: null,
          coarse_region: region,
          created_at: eventTime.toISOString(),
        });
      }

      // 3. CTA clicks: 20-40% of views
      const clicks = Math.floor(views * (0.2 + Math.random() * 0.2));
      for (let i = 0; i < clicks; i++) {
        const randomHour = Math.floor(Math.random() * 24);
        const randomMinute = Math.floor(Math.random() * 60);
        const eventTime = new Date(dayDate);
        eventTime.setHours(randomHour, randomMinute, 0, 0);

        analyticsEvents.push({
          event_id: event.id,
          org_id: event.orgId,
          action: "cta_click",
          detail: { cta: "Learn More" },
          coarse_region: region,
          created_at: eventTime.toISOString(),
        });
      }
    }
  }

  // Insert in batches to avoid overwhelming the API
  const batchSize = 100;
  for (let i = 0; i < analyticsEvents.length; i += batchSize) {
    const batch = analyticsEvents.slice(i, i + batchSize);
    const { error } = await supabase
      .from("events_analytics")
      .insert(batch);

    if (error) {
      console.error(`Batch ${i / batchSize + 1} failed:`, error.message);
    } else {
      console.log(`✓ Inserted ${batch.length} analytics events (batch ${i / batchSize + 1})`);
    }
  }

  console.log(`\n✅ Done! Seeded ${analyticsEvents.length} total analytics events`);
}

seedAnalytics().catch(console.error);
