# Pathora

**Your path to the right role.**

Pathora is a premium, privacy-first job-search and application workspace. It analyses a user’s CV, explains what may be weakening it, ranks legitimate job listings against saved preferences, creates fact-checked application materials, and keeps the entire job search organised.

It is deliberately **not** a blind auto-apply bot. On platforms without an authorised integration, Pathora prepares the CV, cover letter, and answer pack, opens the official listing, and lets the user confirm their own submission. That distinction is stored and communicated clearly.

## What is functional now

- Supabase authentication: sign up, sign in, sign out, email confirmation callback and password reset.
- Auth-protected dashboard, CV, jobs, applications, profile and settings areas.
- Private PDF/DOCX CV upload with server-side validation, private Supabase Storage, text extraction and saved structured CV records.
- Conservative rules-based CV parser and health check without an AI key; optional Anthropic-powered analysis only when the user opts in at upload.
- CV Health Check with ATS readability, structure, skills, quantification and targeting feedback.
- Persisted career preferences, salary, location, work pattern and optional eligibility settings.
- Transparent server-side job-match scoring with explanation of requirements met, weaker areas, transferable strengths and concerns.
- Public Greenhouse and Lever job-source sync architecture, secured by a server-only secret.
- Job shortlisting.
- Role-specific CV versions, produced without inventing qualifications or achievements.
- Downloadable ATS-friendly tailored CV PDF.
- Cover letters and application-answer drafts derived only from the selected user CV and role.
- Sensitive questions — right to work, sponsorship, DBS, convictions, disability, salary and similar declarations — are never auto-answered.
- Assisted Apply flow for LinkedIn, Indeed and non-integrated sources: official listing, copy-ready application pack, saved application record and user-confirmed submission status.
- Application tracker with statuses and an immutable audit trail.
- Optional Resend email after a user marks an assisted application as submitted. The email explicitly says that the user, not Pathora, submitted the application.
- Data export, original-CV deletion and account-deletion flow.

## Deliberately not enabled

- Automated login, scraping behind authentication, CAPTCHA bypassing, or submission on LinkedIn, Indeed or similar platforms.
- Direct application submission to an ATS. Add this only after a documented authorised provider integration and verified submission response are available.
- Automated employer-status tracking. This needs authorised ATS/provider access.
- DOCX export. Pathora currently creates a tested PDF version; do not claim DOCX export until it is implemented.

## Stack

- Next.js 16, TypeScript and Tailwind CSS
- Supabase: Auth, PostgreSQL, Row Level Security and private Storage
- Anthropic API: optional CV analysis, tailoring and writing
- Resend: optional transactional email
- `pdf-parse`, `mammoth` and `pdf-lib`

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

For visual demo mode only:

```bash
NEXT_PUBLIC_DEMO_MODE=true
```

Demo mode disables real CV writes and shows seeded example data. Do **not** use demo mode to test real user data.

## Supabase setup

1. Create a new Supabase project.
2. In the Supabase SQL Editor, run `supabase/schema.sql` exactly once in a fresh project.
3. In Authentication settings, configure your Site URL and add these Redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR_DOMAIN/auth/callback`
4. Copy the project URL and publishable key into `.env.local`.
5. Add the server-only service-role key only to Vercel or your secure server environment. Never expose it to the browser.

The schema creates a private `cvs` Storage bucket and RLS policies that scope each CV file and database record to its authenticated owner.

## Job-source setup

Pathora does not scrape protected platforms. It can synchronise public job boards from Greenhouse and Lever.

Set at least one source in your deployment environment:

```bash
GREENHOUSE_BOARD_TOKENS=examplecompanycareers
LEVER_SITE_NAMES=examplecompany
JOB_SYNC_SECRET=a-long-random-value
```

Then trigger a sync manually:

```bash
curl -X POST https://YOUR_DOMAIN/api/jobs/sync \
  -H "Authorization: Bearer YOUR_JOB_SYNC_SECRET"
```

`vercel.json` schedules a daily 07:00 UTC sync. Set `CRON_SECRET` or `JOB_SYNC_SECRET` in Vercel for it to succeed.

## AI and email setup

### Anthropic

`ANTHROPIC_API_KEY` is optional. Without it, Pathora provides an honest rules-based health check and conservative profile extraction. With it, the user can explicitly opt in to AI-assisted CV parsing, health checks, tailoring, cover letters and application answers.

### Resend

Set `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`. The only implemented submission email is sent after the user confirms that they submitted an application themselves. It does not make a false direct-submission claim.

## Quality checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

All three pass in the supplied project as of this handover.

## Deployment to Vercel

```bash
npm i -g vercel
vercel
```

Add every production environment variable from `.env.example` in Vercel Project Settings. Set `NEXT_PUBLIC_APP_URL` to the final `https://` deployment URL before enabling email confirmation and password reset.

## Security notes

- CVs are uploaded to a private storage bucket, not public URLs.
- Every user-owned table uses Row Level Security.
- API routes use the authenticated Supabase session rather than a client-provided user ID.
- Service-role credentials are never used in browser code.
- AI output is schema-validated or falls back to a conservative local analysis.
- Pathora does not use protected characteristics to score jobs.
- CV information is never shared with an employer unless a user chooses to use it in their own application.
