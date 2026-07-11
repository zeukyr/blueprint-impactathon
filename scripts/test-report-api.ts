import { config } from "dotenv";
import fetch from "node-fetch";

config({ path: ".env.local" });

async function test() {
  const params = new URLSearchParams({
    org_id: "demo-org",
    from: "2026-07-01",
    to: "2026-07-11",
  });

  const response = await fetch(
    `http://localhost:3000/api/analytics/report?${params}`
  );

  if (!response.ok) {
    console.error(`API Error: ${response.status}`);
    console.log(await response.text());
    return;
  }

  const report = await response.json();
  console.log("Report for demo-org (2026-07-01 to 2026-07-11):");
  console.log(JSON.stringify(report, null, 2));
}

test().catch(console.error);
