# TODO — Org Posting Intake (Prepopulation) + Analytics

> **For Claude Code / any agent working this file:**
> **ONLY CREATE NEW FILES. Do not edit, refactor, or overwrite existing files.**
> This work runs in parallel with other contributors, so to avoid merge conflicts:
> - Add all new code in new files/modules.
> - If you need to hook into an existing file (e.g. a router or nav), create the new module and leave a `// TODO: wire up <new file> here` note in this doc's checklist rather than editing shared files directly.
> - Do not modify `PLAN.md`, `package.json`, shared config, or any existing component.
> - Prefer new folders (`intake/`, `analytics/`) over touching existing ones.

Related context: see `PLAN.md` for the overall project, tech stack, and wireframes.

---

## Feature 1 — Org Posting Intake with Prepopulation

**Concept:** Nonprofits create and manage their own postings, but pasting a social/event URL or uploading a flyer image **prepopulates an editable draft** so they don't type everything from scratch. Extraction seeds a draft — it never auto-publishes. They should do this via a different URL than the primary user (ppl with disabilities wanting to join events)

**Core flow:** `paste URL → extract → prefilled DRAFT form → org reviews + confirms tags → publish → editable anytime`

### Extraction pipeline (build in tiers)

- [ ] **Tier 1 — URL extraction (build first, highest reliability).**
      Fetch the page and read Open Graph meta tags (`og:title`, `og:description`, `og:image`).
      If present, also parse `schema.org/Event` JSON-LD for date, time, location, price.
      New file suggestion: `intake/extractors/urlExtractor.ts`


### Unifying parser

- [ ] 
      one **"text-or-image → structured JSON draft"** parser with a single output contract.
      New file suggestion: `intake/parser.ts`
- [ ] Parser output contract must include per-field values **and** a confidence flag
      so low-confidence fields can be highlighted for the org to check.

### Draft form + publishing

- [ ] Draft form is **always editable**; extracted data only seeds it. Never auto-publish.
      New file suggestion: `intake/DraftPostingForm.tsx`
- [ ] Taggable fields (`activityType`, `interests`, `accessibilityFeatures`, `ageGroup`,
      `cost`, `virtualOrInPerson`) are **structured dropdowns/checkboxes**, never free text.
      LLM may *suggest* tags, but the org confirms them.
- [ ] Free text allowed only for the human-readable description.
- [ ] Graceful failure: if extraction returns little, open a mostly-blank form (no error).
      The feature is a bonus, never a dependency.

### Data model additions (new records/migrations only — do not alter existing tables)

- [ ] New fields on the posting record: `sourceUrl`, `sourceType` (`url` / `social` /
      `flyer` / `manual`), `extractionStatus`, `imageRightsConfirmed`.
- [ ] `imageRightsConfirmed` — checkbox where the org confirms it has rights to share the
      image/flyer (ties to ownership + content-responsibility disclaimers in the brief).
- [ ] Store the original `sourceUrl` on the record (useful for the "Learn More" CTA and re-sync).
- [ ] If copying a flyer/social image for display, copy it into proper storage
      (Supabase Storage / Cloudinary) — Drive links from form uploads are not reliably hot-linkable.
- [ ] Insert a review/approval status (`pending → approved`) before a posting goes live.

---

## Feature 2 — Analytics for Nonprofit Funding Reports

**Goal:** Give each nonprofit a **per-organization** report they can hand to a funder.
Funders care about reach, engagement, and outcomes attributable to *their* org — so roll up
everything by `org_id` from day one.

### First-party event logging (most important — this is yours, per-org, portable)

- [ ] New table `events_analytics` with columns:
      `event_id`, `org_id`, `action`, `timestamp`, `coarse_region`.
      New file suggestion: `analytics/schema/events_analytics.sql`
- [ ] Log these `action` types:
      - card impression (shown in browse/results)
      - card open / opportunity view
      - CTA click — Register / Learn More / Contact (closest thing to an *outcome*)
      - quiz completion + selected interests/categories
      - search + filter usage
- [ ] Lightweight logging helper. New file suggestion: `analytics/logEvent.ts`

### Privacy-friendly site analytics (secondary, site-wide picture)

- [ ] Integrate **Plausible** or **Umami** (open-source, cookie-free, PIPEDA/GDPR-friendly).
      Note: weaker at per-org breakdowns — that's why the first-party table above matters.
      New file suggestion: `analytics/plausible.ts` (or `umami.ts`)

### Funding-ready per-org reporting

- [ ] Per-org report scoped to one `org_id` + date range showing:
      total opportunities posted, total views + unique reach, CTA/registration clicks,
      top-performing opportunities, geographic + interest breakdown.
      New file suggestion: `analytics/orgReport.ts`
- [ ] **CSV/PDF export per org** — this export *is* the funding artifact grant writers need.
      New file suggestion: `analytics/exportReport.ts`

### Privacy + measurement rules (get right early)

- [ ] Log the minimum: no precise location (coarse region only), no personal identifiers,
      ideally no cookies. Aggregate everything. Serving people with developmental disabilities.
- [ ] Add a short privacy note alongside the accessibility/governance disclaimers describing
      what is tracked.
- [ ] Fix the funding metric definition now (does a "view" or a "click" count?) and keep it
      consistent per org so numbers are comparable across grant cycles.

---

## Wiring notes (leave for a maintainer — do NOT edit shared files)

- [ ] TODO: wire `intake/DraftPostingForm.tsx` into the org dashboard route.
- [ ] TODO: wire `analytics/logEvent.ts` calls into existing card view / CTA handlers.
- [ ] TODO: register any new DB migrations with the existing migration runner.