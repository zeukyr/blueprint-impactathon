# Postings Setup Guide

This guide covers setting up the org postings system with Supabase, seeding it with demo data, and using the features for recurring events, archiving, and scheduling.

## 1. Create the Postings Table

Run the migration in Supabase:

```bash
# In Supabase Dashboard:
# 1. Go to SQL Editor
# 2. Copy the contents of intake/schema/postings.sql
# 3. Paste and run
```

Or via the Supabase CLI:

```bash
supabase db push
```

## 2. Seed with Demo Data

Populate the postings table with events from `data/events.json`:

```bash
# Install dependencies if needed
npm install

# Run the seed script
npx tsx scripts/seed-postings.ts
```

The script requires either:
- `SUPABASE_SERVICE_ROLE_KEY` (preferred, has full access)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (falls back if service role key not available)

Both should be in `.env.local`.

## 3. Features

### Manual Archiving

On the org dashboard (`/org`), use the **Archive** button to manually archive any posting. This soft-deletes it (sets `review_status = 'archived'`) so it doesn't show in the public browse feed but remains queryable for analytics.

### Duplicating Recurring Events

Use the **Duplicate** button to create a copy of an event with a new date. Perfect for weekly or monthly recurring opportunities:

1. Click "Duplicate" on an existing posting
2. Enter the new date (YYYY-MM-DD format)
3. The new posting is created and linked to the parent via `parent_posting_id`

### Automatic Archiving (Expired Opportunities)

A cron job (or manual trigger) should periodically call:

```
POST /api/postings/archive-expired
```

This archives all postings with dates in the past. Optionally scope to one org:

```
POST /api/postings/archive-expired?org_id=my-org
```

**Example cron setup (Vercel):**

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/postings/archive-expired",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/postings/publish-scheduled",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

### Scheduling Future Postings

Create a posting to publish at a specific time:

```typescript
import { schedulePosting } from "@/intake/postingStore";

await schedulePosting(
  orgId,
  postingValues,
  "2026-08-01T14:00:00Z" // ISO timestamp
);
```

The posting is created as `review_status: 'draft'` with `scheduled_for` set. A cron job will automatically publish it when the time arrives.

Call `POST /api/postings/publish-scheduled` periodically (every 5 minutes is reasonable):

```
POST /api/postings/publish-scheduled?org_id=my-org
```

## 4. Analytics Integration

The analytics report now includes `totalOpportunitiesPosted`, which counts postings per org in the date range. Query:

```
GET /api/analytics/report?org_id=demo-org&from=2026-07-01&to=2026-07-31
```

Response includes:

```json
{
  "totalOpportunitiesPosted": 3,
  "totalImpressions": 45,
  "totalCtaClicks": 12,
  ...
}
```

## 5. Database Schema

### postings table

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| org_id | text | Organization owning the posting |
| name | text | Event name |
| date | text | ISO YYYY-MM-DD |
| review_status | text | `draft`, `approved`, `archived` |
| scheduled_for | timestamptz | For future postings; null if immediate |
| recurrence | text | `once`, `weekly`, `biweekly`, `monthly` |
| parent_posting_id | uuid | Links duplicated events to original |
| created_at | timestamptz | Auto-set |
| updated_at | timestamptz | Auto-set on update |

### Key Indexes

- `postings_org_id_idx` — fast org lookups
- `postings_review_status_idx` — filters approved vs archived
- `postings_scheduled_for_idx` — for finding postings to publish
- `postings_date_idx` — for analytics date ranges

## 6. Row Level Security (RLS)

Postings use RLS to ensure orgs can only view/edit their own:

- Orgs can only **insert** postings for their own `org_id`
- Orgs can only **update/delete** their own postings
- Approved postings are visible to all users (for analytics and browsing)

When you enable real Supabase Auth, replace `current_user_id()` in the RLS policies with the actual user's org ID from the auth JWT claims.

## 7. Fallback to localStorage

If Supabase is not configured (`NEXT_PUBLIC_SUPABASE_URL` missing), postingStore falls back to browser localStorage. This is useful for local development or demos, but:

- Data is browser-local only (not synced across devices)
- Scheduling/archiving APIs are no-ops
- Analytics can't count posted opportunities

To enable Supabase, set env vars and run migrations above.

## 8. Next Steps

- [ ] Set up Supabase Auth so real organizations can log in
- [ ] Wire up the org creation flow (currently uses DEMO_ORG_ID)
- [ ] Add a UI for scheduling postings (currently API-only)
- [ ] Add recurrence UI (weekly/monthly/biweekly scheduling)
- [ ] Set up cron jobs in Vercel or your hosting provider
- [ ] Create an admin dashboard to monitor posting health
