-- Migration: Add foreign key from postings to organizations
-- Run this after organizations.sql and postings.sql have been created

alter table public.postings
  add constraint postings_org_id_fk
  foreign key (org_id)
  references public.organizations (id)
  on delete cascade;
