# Pathora implementation report

## What changed

The original presentation-first project has been converted into a deployable private-beta codebase.

### Working foundations

- Supabase SSR authentication and route protection
- Private CV storage and row-level-security schema
- PDF/DOCX CV upload, extraction, parsing and health checks
- Optional AI analysis with conservative fallback
- Stored preferences and transparent match scoring
- Permitted public Greenhouse/Lever sync architecture
- Saved job shortlist
- Tailored CV versions and downloadable PDF CVs
- Truthful cover letters and application-answer drafts
- Assisted application confirmation with optional Resend email
- Persistent application tracker, data export and account deletion

## External setup still needed

The archive cannot activate third-party services without your own accounts and credentials:

1. Create a Supabase project and run `supabase/schema.sql`.
2. Configure the keys in `.env.local` or Vercel.
3. Add at least one permitted public Greenhouse or Lever job source.
4. Add an Anthropic API key for AI-assisted writing and analysis.
5. Add a Resend API key plus a verified sender domain for emails.

## Verified locally

```text
npx tsc --noEmit  PASS
npm run lint      PASS
npm run build     PASS
Demo smoke test   PASS (/, /dashboard, /api/jobs/matches)
```
