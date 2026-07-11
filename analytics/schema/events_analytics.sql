-- First-party analytics event log
-- Feature 2 data-model additions
--
-- Privacy:
-- - No personal identifiers
-- - No precise location
-- - No cookies
-- - Coarse region only
-- - Append-only rows for reporting

create table if not exists public.events_analytics (
  id bigint generated always as identity primary key,

  -- opportunity involved (null for site-wide actions)
  event_id text,

  -- owning organization (null for site-wide actions, foreign key to organizations.id)
  org_id bigint,

  action text not null check (action in (
    'card_impression',
    'card_open',
    'cta_click',
    'quiz_completion',
    'search',
    'filter_use'
  )),

  -- Non-identifying metadata only
  -- Example:
  -- {"cta": "Register"}
  -- {"interests": ["music", "outdoor"]}
  detail jsonb,

  -- City/FSA level only, never precise location
  coarse_region text,

  created_at timestamptz not null default now()
);


-- Index for per-organization reporting
create index if not exists events_analytics_org_time_idx
  on public.events_analytics (org_id, created_at);


-- Index for filtering by event type
create index if not exists events_analytics_action_idx
  on public.events_analytics (action);


-- Enable Row Level Security
alter table public.events_analytics enable row level security;


-- Allow authenticated users to insert analytics events
-- (append-only)
create policy "Authenticated users can create analytics events"
on public.events_analytics
for insert
to authenticated
with check (true);


-- Allow authenticated users to view analytics
create policy "Authenticated users can view analytics events"
on public.events_analytics
for select
to authenticated
using (true);


-- Explicitly prevent updates
create policy "Analytics events cannot be updated"
on public.events_analytics
for update
to authenticated
using (false);


-- Explicitly prevent deletes
create policy "Analytics events cannot be deleted"
on public.events_analytics
for delete
to authenticated
using (false);