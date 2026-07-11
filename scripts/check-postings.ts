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
  const { data: postings, error } = await supabase
    .from("postings")
    .select("id, name, org_id")
    .limit(3);

  if (error) {
    console.error("Error querying postings:", error);
  } else {
    console.log("Sample postings:");
    console.log(JSON.stringify(postings, null, 2));
  }

  // Check total count
  const { count } = await supabase
    .from("postings")
    .select("*", { count: "exact", head: true });
  console.log(`\nTotal postings: ${count}`);
}

test().catch(console.error);
