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
  const { data: orgs, error } = await supabase
    .from("organizations")
    .select("id, name, slug");

  if (error) {
    console.error("Error querying organizations:", error);
  } else {
    console.log("Organizations in database:");
    console.log(JSON.stringify(orgs, null, 2));
  }
}

test().catch(console.error);
