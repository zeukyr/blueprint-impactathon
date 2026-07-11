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
  const { data: demoOrg } = await supabase
    .from("organizations")
    .select("id")
    .eq("slug", "demo-org")
    .single();

  if (!demoOrg) return;

  // Get postings with dates
  const { data: postings } = await supabase
    .from("postings")
    .select("name, date, review_status, created_at")
    .eq("org_id", demoOrg.id);

  console.log("Postings for demo-org:");
  postings?.forEach(p => {
    console.log(`  ${p.name}`);
    console.log(`    date: ${p.date}`);
    console.log(`    review_status: ${p.review_status}`);
    console.log(`    created_at: ${p.created_at}`);
  });

  // Check analytics dates
  const { data: analytics } = await supabase
    .from("events_analytics")
    .select("created_at, action")
    .eq("org_id", demoOrg.id)
    .limit(3);

  console.log("\nSample analytics dates:");
  analytics?.forEach(a => console.log(`  ${a.created_at} (${a.action})`));
}

test().catch(console.error);
