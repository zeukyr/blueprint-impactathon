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
  // Find demo-org
  const { data: demoOrg } = await supabase
    .from("organizations")
    .select("id, name, slug")
    .eq("slug", "demo-org")
    .single();

  if (!demoOrg) {
    console.error("demo-org not found");
    return;
  }

  console.log("demo-org ID:", demoOrg.id);

  // Get postings for demo-org
  const { data: postings, count: postingCount } = await supabase
    .from("postings")
    .select("id, name, org_id", { count: "exact" })
    .eq("org_id", demoOrg.id)
    .neq("review_status", "archived");

  console.log(`\nPostings for demo-org (total: ${postingCount}):`);
  if (postings) {
    postings.forEach(p => console.log(`  - ${p.name}`));
  }

  // Get analytics for demo-org
  const { data: analytics, count: analyticsCount } = await supabase
    .from("events_analytics")
    .select("org_id, action", { count: "exact" })
    .eq("org_id", demoOrg.id);

  console.log(`\nAnalytics events for demo-org (total: ${analyticsCount}):`);
  if (analytics) {
    const actionCounts: Record<string, number> = {};
    for (const row of analytics) {
      actionCounts[row.action] = (actionCounts[row.action] ?? 0) + 1;
    }
    for (const [action, count] of Object.entries(actionCounts)) {
      console.log(`  ${action}: ${count}`);
    }
  }
}

test().catch(console.error);
