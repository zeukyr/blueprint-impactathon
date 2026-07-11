-- Intake metadata for postings (nonprofit.md, Feature 1 data-model additions).
--
-- Kept as a NEW side table keyed by posting_id rather than ALTERing the
-- existing postings/events table, per the "new records/migrations only" rule.
-- TODO (maintainer): register this migration with the existing migration runner.

create table if not exists posting_intake (
  posting_id uuid primary key,
  source_url text,
  -- where the draft's seed data came from
  source_type text not null default 'manual'
    check (source_type in ('url', 'social', 'flyer', 'manual')),
  extraction_status text not null default 'none'
    check (extraction_status in ('none', 'partial', 'complete', 'failed')),
  -- org confirms it has rights to share the image/flyer
  -- (ties to the ownership + content-responsibility disclaimers)
  image_rights_confirmed boolean not null default false,
  -- postings go live immediately; review states kept for future moderation
  review_status text not null default 'approved'
    check (review_status in ('draft', 'pending', 'approved', 'archived')),
  -- if a flyer/social image is displayed, it must be copied into our own
  -- storage (Supabase Storage) — this is the copied, hot-linkable URL
  stored_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posting_intake_review_status_idx
  on posting_intake (review_status);
