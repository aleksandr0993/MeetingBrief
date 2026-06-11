# MeetingBrief

Turn uploaded meeting audio into a useful meeting handoff: summary, decisions, action items, follow-up email, and Notion-ready meeting notes.

## Stack

- Next.js App Router + TypeScript + Tailwind CSS
- Supabase Auth, Postgres, and Storage
- OpenAI Whisper for transcription
- Claude for structured brief generation
- Notion API for export

## Features (MVP)

- Email/password auth with protected `/app` area
- Public SaaS landing page at `/`
- Manual audio upload (mp3, m4a, wav, webm)
- Processing pipeline: transcribe → generate brief → store results
- Meeting result page with copy buttons and Notion export
- Mock mode when API keys are missing

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and fill in your keys:

```bash
cp .env.example .env.local
```

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (needed for background processing)
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `NOTION_API_VERSION` (defaults to `2022-06-28`)

### 3. Apply Supabase migrations

Using the Supabase CLI:

```bash
supabase db push
```

Or run the SQL in `supabase/migrations/001_initial_schema.sql` in the Supabase SQL editor.

This creates:

- `profiles`, `meetings`, `transcripts`, `briefs`, `integrations`, `exports`
- Row Level Security policies
- `meeting-audio` storage bucket

### 4. Enable Supabase Auth

In the Supabase dashboard:

1. Enable Email provider under Authentication → Providers
2. Disable email confirmation for local dev (optional)

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Mock mode

If `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is missing, the app runs in mock mode and uses the sample transcript/brief in `src/lib/mock/sample-data.ts`.

You can also force mock mode:

```bash
MOCK_MODE=true npm run dev
```

## Notion export setup

1. Go to [Notion integrations](https://www.notion.so/my-integrations) and create an internal integration
2. Copy the integration token
3. Open the parent page in Notion and copy its page ID from the URL
4. Share the parent page with your integration
5. Save token + page ID at `/app/settings/integrations`
6. Use **Export to Notion** on a completed meeting

**Security note:** tokens are stored with base64 encoding only (dev/MVP). Add proper encryption before production.

## Project structure

```
src/
  app/                 # Routes (landing, auth, dashboard, meetings, settings)
  components/          # UI and app components
  lib/
    processing/        # Transcription + brief generation pipeline
    notion/            # Notion export helper
    mock/              # Sample data for mock mode
    schemas/           # Zod MeetingBrief schema
    supabase/          # Supabase clients + middleware
supabase/migrations/   # Database schema
```

## Processing flow

1. User uploads audio from `/app`
2. File is stored in Supabase Storage (`meeting-audio` bucket)
3. A `meetings` row is created with `status = uploaded`
4. Background job (`after()`):
   - Transcribe with OpenAI Whisper → `transcripts` table, `status = transcribed`
   - Generate structured JSON with Claude → `briefs` table, `status = completed`
5. Result page polls until complete and shows handoff cards

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint
```

## Out of scope (MVP)

- Zoom/Google Meet bots
- Calendar sync
- Team workspaces
- Billing
- CRM / Slack integrations
- Mobile app
