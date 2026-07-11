-- Postings table: opportunities created by organizations
-- nonprofit.md, Feature 1 — org content management

create table if not exists public.postings (
  id uuid primary key default gen_random_uuid(),

  -- organization that owns this posting (foreign key to organizations table)
  org_id bigint not null,

  -- core event details
  name text not null,
  details text,
  location text,
  date text, -- ISO YYYY-MM-DD
  start_time text, -- HH:MM
  end_time text, -- HH:MM

  -- tags (same schema as events.json for consistency)
  cost text check (cost in ('free', 'low-cost', 'paid')),
  age_group text check (age_group in ('children', 'youth', 'adults', 'all-ages')),
  activity_type text,
  attendance text check (attendance in ('in-person', 'virtual', 'hybrid')),
  interests text[], -- array of interest tags
  accessibility_features text[], -- array of accessibility features

  -- CTA / registration
  cta_label text,
  cta_url text,

  -- image / media
  image_url text,

  -- intake metadata (from posting_intake table)
  source_url text,
  source_type text default 'manual' check (source_type in ('url', 'social', 'flyer', 'manual')),
  extraction_status text default 'none' check (extraction_status in ('none', 'partial', 'complete', 'failed')),
  image_rights_confirmed boolean default false,
  review_status text default 'approved' check (review_status in ('draft', 'pending', 'approved', 'archived')),
  stored_image_url text,

  -- scheduling & recurrence
  -- if scheduled_for is in the future, posting is auto-published at that time
  scheduled_for timestamptz,
  -- for recurring events: 'once', 'weekly', 'biweekly', 'monthly'
  recurrence text default 'once' check (recurrence in ('once', 'weekly', 'biweekly', 'monthly')),
  recurrence_end_date text, -- ISO YYYY-MM-DD, null = infinite
  parent_posting_id uuid, -- if this is a duplicate of a recurring event

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for common queries
-- Indexes for common queries
create index if not exists postings_org_id_idx on public.postings (org_id);
create index if not exists postings_review_status_idx on public.postings (review_status);
create index if not exists postings_scheduled_for_idx on public.postings (scheduled_for) where scheduled_for is not null;
create index if not exists postings_date_idx on public.postings (date);
create index if not exists postings_parent_posting_idx on public.postings (parent_posting_id);

-- Row Level Security: each org can only see/edit its own postings
alter table public.postings enable row level security;

-- MVP: allow all authenticated users (Supabase Auth users) to manage postings
-- When real org auth is added, replace these with org_id = current_user_id() checks
create policy "Authenticated users can view all postings"
on public.postings for select
using (true);

create policy "Authenticated users can create postings"
on public.postings for insert
with check (true);

create policy "Authenticated users can update postings"
on public.postings for update
using (true);

create policy "Authenticated users can delete postings"
on public.postings for delete
using (true);
