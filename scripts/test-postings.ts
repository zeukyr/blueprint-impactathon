/**
 * Test script: verify postings table and RLS
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import ws from "ws";

// Load .env.local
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
  console.log("Testing postings table...\n");

  // Test 1: Try to read postings
  console.log("1. Reading postings...");
  const { data, error } = await supabase
    .from("postings")
    .select("id, name, org_id, review_status")
    .limit(10);

  if (error) {
    console.error("❌ Read failed:", error.message);
  } else {
    console.log(`✅ Read succeeded. Found ${data?.length || 0} rows`);
    if (data && data.length > 0) {
      console.log("Sample:", data[0]);
    }
  }

  // Test 2: Try to insert a test row
  console.log("\n2. Attempting insert...");
  const testRow = {
    org_id: "test-org",
    name: "Test Event",
    details: "Test",
    date: "2026-08-01",
    start_time: "10:00",
    end_time: "11:00",
    cost: "free",
    age_group: "all-ages",
    activity_type: "social",
    attendance: "in-person",
    interests: ["test"],
    accessibility_features: [],
    cta_label: "Learn More",
    cta_url: "https://example.com",
    image_url: "",
    source_type: "manual",
    extraction_status: "none",
    image_rights_confirmed: true,
    review_status: "approved",
  };

  const { data: insertData, error: insertError } = await supabase
    .from("postings")
    .insert([testRow]);

  if (insertError) {
    console.error("❌ Insert failed:", insertError.message);
    console.error("Details:", insertError);
  } else {
    console.log("✅ Insert succeeded");
  }

  // Test 3: Count all rows
  console.log("\n3. Counting all rows...");
  const { count, error: countError } = await supabase
    .from("postings")
    .select("*", { count: "exact", head: true });

  if (countError) {
    console.error("❌ Count failed:", countError.message);
  } else {
    console.log(`✅ Total rows in postings table: ${count}`);
  }
}

test().catch(console.error);
