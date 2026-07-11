import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import ws from "ws";

config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing env vars");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  realtime: { transport: ws },
});

async function test() {
  // Count total analytics events
  const { count: totalCount } = await supabase
    .from("events_analytics")
    .select("*", { count: "exact", head: true });

  console.log(`\n📊 Total analytics events in database: ${totalCount}\n`);

  // Get analytics for Belonging Collective
  const { data: analytics } = await supabase
    .from("events_analytics")
    .select("org_id, action")
    .eq("org_id", "Belonging Collective")
    .limit(1000);

  if (analytics) {
    const actionCounts: Record<string, number> = {};
    for (const row of analytics) {
      actionCounts[row.action] = (actionCounts[row.action] ?? 0) + 1;
    }

    console.log("✅ Analytics for 'Belonging Collective':");
    console.log(`   Total reach (impressions): ${actionCounts["card_impression"] ?? 0}`);
    console.log(`   People engaged (views): ${actionCounts["card_open"] ?? 0}`);
    console.log(`   Registrations (CTA clicks): ${actionCounts["cta_click"] ?? 0}`);
  }

  // Get all orgs
  const { data: allAnalytics } = await supabase
    .from("events_analytics")
    .select("org_id")
    .limit(100);

  if (allAnalytics) {
    const orgs = new Set(allAnalytics.map(r => r.org_id).filter(Boolean));
    console.log(`\n📍 Organizations with analytics data: ${Array.from(orgs).join(", ")}`);
  }
}

test().catch(console.error);
