-- Migration: Add foreign key from events_analytics to organizations
-- Run this after organizations.sql and events_analytics.sql have been created

alter table public.events_analytics
  add constraint events_analytics_org_id_fk
  foreign key (org_id)
  references public.organizations (id)
  on delete cascade;
