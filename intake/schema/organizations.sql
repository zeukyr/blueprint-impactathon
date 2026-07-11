-- Organizations table: each org posting their opportunities

create table if not exists public.organizations (
  id bigserial primary key,

  -- org metadata
  name text not null unique,
  slug text not null unique, -- URL-safe identifier (e.g. "demo-org")
  description text,
  logo_url text,
  website_url text,

  -- tracking
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for fast lookups by slug
create index if not exists organizations_slug_idx on public.organizations (slug);

-- Enable RLS and allow all authenticated users to view orgs
alter table public.organizations enable row level security;

create policy "Anyone can view organizations"
on public.organizations for select
using (true);

create policy "Authenticated users can create organizations"
on public.organizations for insert
with check (true);

create policy "Authenticated users can update organizations"
on public.organizations for update
using (true);
