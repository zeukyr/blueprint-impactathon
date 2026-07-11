# Analytics & Postings Wiring Summary

## What Was Added

### 1. **Analytics Event Tracking** ✅
- `card_impression` — logged when event cards render
- `cta_click` — logged when users click Register/Learn More/Contact
- `quiz_completion` — logged when users finish the quiz with match count

**Files changed:**
- `components/EventCard.tsx` — added useEffect for impressions, onClick for CTA clicks
- `app/(main)/results/page.tsx` — added useEffect for quiz completion
- `analytics/logEvent.ts` — no changes (was already there)

### 2. **Postings Database**
- Created `intake/schema/postings.sql` — full schema with scheduling, archiving, recurrence
- Created `scripts/seed-postings.ts` — populates postings table from events.json
- Created `intake/postingStoreSupabase.ts` — Supabase implementation

**Files changed:**
- `intake/postingStore.ts` — now routes to Supabase when configured, else localStorage
- `app/org/page.tsx` — added Duplicate button for recurring events
- `app/api/postings/archive-expired/route.ts` — auto-archive old opportunities
- `app/api/postings/publish-scheduled/route.ts` — auto-publish scheduled postings

### 3. **Form Schema Updates**
- Added `startTime`, `endTime` to PostingFormValues
- Split CTA into `ctaLabel` and `ctaUrl`
- Updated ExtractedDraft, DraftPostingForm, parser.ts

### 4. **Analytics Report Enhancement**
- `app/api/analytics/report/route.ts` — now queries postings table for `totalOpportunitiesPosted`

---

## Next Steps (Setup)

### Step 1: Run Postings Migration
Copy `intake/schema/postings.sql` and run it in Supabase SQL editor.

### Step 2: Seed Demo Data
```bash
npx tsx scripts/seed-postings.ts
```

### Step 3: Update the Form UI
Add input fields in `DraftPostingForm.tsx` for:
- `startTime` (time input)
- `endTime` (time input)
- `ctaLabel` (text input, defaults to "Learn More")

### Step 4: Set Up Cron Jobs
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

### Step 5: Test It All
1. Visit `/org` — you should see postings from seeds
2. Click "Duplicate" on any posting to create recurring events
3. Click "Archive" to soft-delete (doesn't show in browse)
4. Check `/api/analytics/report?org_id=...` to see `totalOpportunitiesPosted`

---

## Features Available Now

✅ **Manual archiving** — button on /org  
✅ **Duplicating recurring events** — button on /org + date prompt  
✅ **Auto-archiving expired** — cron job via /api/postings/archive-expired  
✅ **Scheduling future postings** — API only, `schedulePosting()` function  
✅ **Auto-publishing scheduled** — cron job via /api/postings/publish-scheduled  
✅ **Analytics for postings** — counted in `totalOpportunitiesPosted`  

---

## Database Queries

List a single org's postings:
```sql
select * from postings where org_id = 'demo-org' and review_status != 'archived';
```

Count postings in a date range:
```sql
select count(*) from postings 
where org_id = 'demo-org' and date >= '2026-07-01' and date <= '2026-07-31' and review_status != 'archived';
```

Find expired opportunities to archive:
```sql
select * from postings 
where review_status = 'approved' and date < now()::date;
```
