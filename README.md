# BriefReady

> **"Know what was asked. See what's missing. Ask before you build."**

Built by **Team Nothing#** for **Code of Duty Hackathon — Round 2**.

BriefReady is an evidence-grounded AI project scoping and requirements intelligence web application. It transforms vague client messages into structured, editable, source-verified project briefs **without silently inventing requirements**.

## Key Features (Round 2 MVP)

- **Premium Landing Page & Live Preview** — Interactive preview with direct entry into the working workspace (no sign-up required).
- **Immutable Original Request Panel** — Read-only source view with green (confirmed) and amber (unclear/vague) inline highlights synced to audit cards on hover.
- **Evidence-Grounded Requirement Audit** — Extracts Confirmed, Unclear, and Missing requirements using Google Gemini (`responseMimeType: "application/json"`) and Zod schema validation.
- **Programmatic Quote Verification** — Every Confirmed or Unclear item is verified against the original text (exact match or normalized case/whitespace/smart-quote match). Unmatched items are quarantined as **Unverified** and excluded from the brief.
- **Negation Safety Guardrail** — Explicit negations (e.g., *"I do not need online payments"*) are captured as exclusions and blocked from appearing as positive confirmed features.
- **Vague-Word Detection Engine** — Reusable context-aware lexicon detecting terms like *simple*, *modern*, *user-friendly*, *professional*, *fast*, *secure*, *scalable*, *affordable*, *ASAP*, *soon*, *next month*, *easy to use*, *high quality*, *attractive*, and *advanced*.
- **14-Section Editable Project Brief** — Unknown sections strictly display `"To be confirmed"`. Edit inline, add/delete custom sections, add manual requirements, rebuild, or undo edits.
- **Interactive Deliverables Checklist** — Separates confirmed deliverables from non-approved suggested items, with completion percentage and full CRUD.
- **Prioritized Client Questions** — Top 5 ranked questions surfaced first; edit, delete, reorder, mark answered, add custom questions, and copy individually or in batch.
- **Client Reply & Re-analysis** — Paste client replies separately without mutating the original request. Tracks newly confirmed facts, resolved vs. open questions, updated brief sections, and reply history.
- **Honest Manual Fallback Mode** — If `GEMINI_API_KEY` is missing or the AI service fails/times out, BriefReady clearly switches to deterministic checklist & vague-term analysis instead of faking AI results.
- **Sample Project Library** — 6 realistic project requests (including a negation edge case) with built-in sample client replies.
- **Working Clipboard Export** — Copy Project Brief, Client Questions, Complete Analysis, or Original Request in Markdown or Plain Text.

## Tech Stack

- **Next.js 15 (App Router)**, **React 19**, **TypeScript (strict)**
- **Tailwind CSS** (custom dark navy + cyan/blue design system)
- **Zod** for request and structured AI output validation
- **Google Gemini REST API** (server-side only, timeout + retry + fallback)
- **Lucide React** icons
- **Node native test runner + `tsx`** for automated QA tests
- **Vercel** deployment ready (zero database, session-only privacy)

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-2.5-flash          # optional
GEMINI_TIMEOUT_MS=25000                # optional
```

> **Note:** Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`. If left blank, the app runs transparently in **Manual Checklist Mode**.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm run test        # Automated QA suite (15+ varied test cases)
npm run lint        # ESLint
npm run build       # Production Next.js build
```

## Privacy & Security

- Zero database and zero localStorage persistence of client messages (in-memory session-only state).
- API keys remain strictly server-side.
- Rate-limited API routes (`20 req/min/IP` sliding window) with strict Zod input caps (`12,000` chars).
- Users are clearly advised to remove sensitive credentials or payment data before submitting requests.

## Round 3 Roadmap (Future Scope)

1. Project-type-specific checklists (web, mobile apps, UI design, content projects).
2. Scope readiness score with risk flags highlighting unconfirmed blockers.
3. Formatted Markdown and printable PDF brief export.
