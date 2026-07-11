# Belonging Collective Community Calendar — Project Plan

## 1. Background

This is a submission for the **Impact-A-Thon Challenge**.

**Problem Statement:**
> How might we design a collaborative digital platform that allows organizations to share community opportunities in one accessible place while helping people find activities that match their interests and needs?

**Project Vision:**
Create a shared, accessible community opportunities platform that brings together inclusive events, programs, and services from multiple organizations, making it easier for people with disabilities, families, caregivers, and community members to discover opportunities for connection and participation.

**Guiding Principle:**
> The platform should not feel like an organizational calendar. It should feel like a simple, welcoming way for people to discover opportunities to connect, participate, and belong in their community.

Reference: https://kwhab.ca/the-belonging-collective/

---

## 2. Project Must-Haves (from brief)

### Accessibility
- Meets WCAG 2.1 AA standards or higher
- Compatible with screen readers and assistive technology
- Mobile responsive
- Plain language content
- Visual-first design using images and icons
- Large text and buttons
- Supports low literacy and cognitive accessibility
- Simple navigation with minimal clicks
- High-contrast options
- Easy-to-understand categories and filters

### User Experience
- Designed for people with developmental disabilities, not just support professionals
- More visual than a traditional calendar
- Easy browsing and searching
- Opportunity cards rather than dense calendar views
- Clear calls to action (Register, Learn More, Contact)

### Search and Filtering
Users should be able to filter by:
- Date
- Location
- Organization
- Age group
- Cost
- Activity type
- Interests
- Accessibility features
- Virtual or in-person opportunities

Organizations should be able to create custom filters for their own websites.

### Multi-Organization Collaboration
- Multiple organizations can contribute content
- Organizations manage their own postings
- Different permission levels
- Easy onboarding for new organizations
- Organization profiles and branding
- No reliance on one administrator to maintain all content

### Future Proofing & Sustainability

**Easy Administration**
- Easy to train new staff
- Minimal technical knowledge required
- Documentation and training materials
- Self-service administration

**Scalable Architecture**
- Able to support additional organizations over time
- Modular design
- Cloud-based
- Secure and maintainable
- Ability to add new features without rebuilding the platform

**Data Management**
- Backup and recovery
- Export and import capabilities
- Ability to archive historical information
- API capability for future integrations

**Website Integration** *(major requirement)*
The platform should:
- Be embeddable into participating organizations' websites
- Allow organizations to display: all opportunities / only their own opportunities / customized filtered views

Examples:
- KW Habilitation website displays only KW Hab opportunities
- Belonging Collective website displays all opportunities
- Family Network website displays opportunities for families and children

### Content Management
Organizations should be able to:
- Create, edit, and remove opportunities
- Add photos and flyers
- Include registration links
- Schedule postings
- Duplicate recurring events
- Automatically archive expired opportunities

### Analytics (Nice to Have)
- Most viewed opportunities
- Popular searches
- Engagement by organization
- Usage trends
- Geographic trends

### Governance & Legal Requirements
Disclaimers to include:
- Ownership disclaimer
- Content responsibility disclaimer
- Errors and omissions
- Third-party activities disclaimer
- Accessibility disclaimer

---

## 3. This Feature: Personality Quiz → Event Recommendations

### Wireframe reference

![Quiz + results wireframe](images/wireframe1.jpg)

> **Note:** This is one of five wireframe/brief photos originally shared in chat. Only this one was retained as a distinct file on disk (the others were uploaded under the same filename and were overwritten before they could be saved separately). If you want all five embedded in this file, please re-upload the remaining four images with distinct filenames and I'll drop them in.

### Flow (as sketched)

**Screen 1 — Intro**
- "Do you want text or audio?" — two large buttons: **Text** / **Audio**
- "Skip Quiz" link in the corner → jumps straight to browsing all events

**Screen 2 — Question**
- One question at a time
- 2×2 grid of large, tappable **Option** cards (visual-first, plain language)
- If "Audio" was selected: question + options are read aloud (Web Speech API)
- **Prev Q** / **Next Q** navigation at the bottom

**Screen 3 — Results**
- Simple event card: **Event Name** header, **Details** text
- `<< SELECT >>` style paging to move between recommended events
- Clear CTA per card (Register / Learn More / Contact)

### Recommendation logic (no ML needed)

Keep it simple and transparent:

1. Every **event** is tagged at creation time by the posting org:
   `interests[]`, `ageGroup`, `cost`, `activityType`, `accessibilityFeatures[]`, `virtualOrInPerson`
2. Every **quiz answer** maps to one or more of those same tags
   (e.g. "I like being outside" → `activityType: outdoor`)
3. After the quiz: sum tag matches per event, sort descending, show top 5–8 as cards
4. This reuses the exact same tag schema needed for the "Search and Filtering" requirement — no separate system to maintain

---

## 4. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js (React) + Tailwind CSS** | Strong accessibility primitives, fast, SSR, easy path to an embeddable widget |
| Content/data | **Supabase** (Postgres + auto API + auth) — *or* **Airtable** for a zero-backend MVP | Row-level permissions per org (fits "different permission levels," "no reliance on one administrator"); Airtable lets non-technical staff edit records directly, matching "self-service administration" |
| Hosting | **Vercel** | One-click deploy from GitHub, free tier, good fit for the embeddable-widget use case |
| Audio | **Web Speech API** | Built into browsers, free, reads quiz content aloud client-side |
| Embedding | `<script>` embed snippet or `<iframe>` | Lets each org site show "all," "only ours," or a filtered view |

---

## 5. Repo Structure

```
belonging-collective/
  app/
    page.tsx              → landing / event browse
    quiz/page.tsx          → intro (text/audio choice)
    quiz/[step]/page.tsx   → individual question screens
    results/page.tsx       → recommended event cards
  components/
    QuestionCard.tsx
    EventCard.tsx
    AudioToggle.tsx
  lib/
    scoring.ts             → tag-matching logic
    supabase.ts            → DB client
  data/
    questions.json         → quiz question + tag mappings (MVP before DB)
  public/
  tailwind.config.ts
```

---

## 6. GitHub Setup

```bash
# 1. Create the project locally
npx create-next-app@latest belonging-collective --typescript --tailwind --app
cd belonging-collective

# 2. Initialize git (create-next-app usually does this)
git init
git add .
git commit -m "Initial commit: Next.js + Tailwind scaffold"

# 3. Create the GitHub repo
gh repo create belonging-collective --public --source=. --remote=origin

# 4. Push
git branch -M main
git push -u origin main
```

If you don't have GitHub CLI, create an empty repo on github.com first, then:

```bash
git remote add origin https://github.com/<your-org>/belonging-collective.git
git branch -M main
git push -u origin main
```

**Repo hygiene:**
- Branch protection on `main` (require PR review)
- `dev` branch for ongoing work, PR into `main` for releases
- Connect repo to Vercel immediately for auto-deploy previews on every push

---

## 7. Next Steps

- [ ] Finalize full quiz question set + tag mappings
- [ ] Finalize event tag schema (used by both quiz scoring and filters)
- [ ] Scaffold Next.js app per structure above
- [ ] Build `QuestionCard`, `EventCard`, `AudioToggle` components
- [ ] Wire up Supabase/Airtable data source
- [ ] Implement scoring logic in `lib/scoring.ts`
- [ ] Accessibility pass (WCAG 2.1 AA audit)
- [ ] Build embeddable widget/iframe version