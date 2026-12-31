# BriefReady — Project Handover Document

> **STATUS: UNFINISHED — READY FOR CONTINUATION**  
> This project is being transferred to another Antigravity account before final completion. Read **both** `HANDOVER.md` and [`MASTER_PROMPT.md`](./MASTER_PROMPT.md) completely before making any changes.

---

## 1. Project Overview

- **Product Name:** BriefReady
- **Team:** Nothing#
- **Event:** Code of Duty Hackathon — Round 2
- **Tagline:** *"Know what was asked. See what's missing. Ask before you build."*
- **Purpose:** Transform vague client project messages into structured, evidence-grounded, editable project briefs without silently inventing requirements.
- **Location:** `c:\Users\FA2316TX\Downloads\briefready`
- **Round 1 Reference Deck (outside repo):** `c:\Users\FA2316TX\Downloads\BriefReady_Final_Nothing.pdf`
- **Authoritative Spec:** [`MASTER_PROMPT.md`](./MASTER_PROMPT.md) (preserved verbatim from the original Round 2 Master Development Prompt)

---

## 2. Current Development Status

**The project is NOT finished yet.**

- The full Round 2 MVP codebase (landing page, split-pane workspace, server-side API routes, Gemini client, deterministic fallback engine, quote verifier, negation guardrail, vague-term lexicon, 14-section editable brief, deliverables checklist, prioritized questions, client reply re-analysis, 6 sample requests, Markdown/Plain Text clipboard export, and 29 automated tests) has been implemented and passes `typecheck`, `test`, `lint`, and `build`.
- The production server is running healthy locally at `http://localhost:3000` in **Manual Checklist Mode**.
- **What is still unfinished / unverified:**
  1. **Live Google Gemini API verification:** `.env.local` does not exist and `GEMINI_API_KEY` is not configured, so AI-mode responses (`/api/analyze` and `/api/reanalyze` calling Gemini) have **not** been tested live against Google Gemini yet.
  2. **Security upgrade:** `next@15.3.4` emitted a security vulnerability advisory (`CVE-2025-66478`) during `npm install`. Upgrading `next` and `eslint-config-next` to a patched `15.x` version is still pending.
  3. **Git repository & Vercel deployment:** The folder is **not** initialized as a Git repo (`Has .git: False`) and has **not** been deployed to a live public Vercel URL yet.
  4. **Full AI-mode QA matrix & edge-case checks:** The 15 varied test requests have only been verified against the deterministic manual engine, not against live Gemini responses.

---

## 3. Technologies, Versions & Architecture

### Runtime & Tooling (verified on this machine)
- **Node.js:** `v26.13.1`
- **npm:** `11.20.0` (Windows PowerShell execution policy blocks `npm.ps1` — always use `npm.cmd`)
- **OS:** Windows

### Package Versions (`package.json`)
| Package | Version | Role |
|---|---|---|
| `next` | `15.3.4` | App Router framework + API route handlers *(flagged CVE-2025-66478 — upgrade pending)* |
| `react` / `react-dom` | `^19.1.0` | UI rendering |
| `zod` | `^3.24.4` | Input and structured Gemini output validation |
| `lucide-react` | `^0.511.0` | Icons |
| `tailwindcss` | `^3.4.17` | Styling (dark navy + cyan/blue design tokens) |
| `postcss` | `^8.5.3` | CSS processing |
| `autoprefixer` | `^10.4.21` | CSS vendor prefixes |
| `typescript` | `^5.8.3` | Strict type checking (`noUncheckedIndexedAccess: true`) |
| `tsx` | `^4.19.4` | Runs TypeScript unit tests via Node native test runner |
| `eslint` | `^9.28.0` | Linting *(deprecation warning noted for ESLint 9.39.5)* |
| `eslint-config-next` | `15.3.4` | Next.js ESLint preset |
| `@types/node` | `^22.15.29` | Node types |
| `@types/react` / `@types/react-dom` | `^19.1.6` | React types |

### Three-Layer Architecture
1. **Frontend (Next.js App Router, Session-Only React State):**
   - No database, no login/auth wall, no `localStorage` persistence of client messages.
   - Landing page (`/`) links directly into the working workspace (`/workspace` or `/workspace?sample=<id>`).
2. **Server API Layer (`src/app/api/**`):**
   - Validates input with Zod, enforces per-IP in-memory sliding-window rate limiting (`20 req/min`), calls Gemini REST API server-side if `GEMINI_API_KEY` is configured, and gracefully falls back to deterministic manual checklist mode if missing or failing.
3. **Verification & Assembly Pipeline (`src/lib/**`):**
   - Programmatic quote verifier (`quote-verifier.ts`) checks every claimed quote against the immutable source text (exact match → normalized case/whitespace/curly-quote match with offset recovery → quarantine as `unverified`).
   - Negation safety guardrail (`negation.ts`) blocks negated statements from appearing as positive confirmed requirements.
   - Vague-word lexicon (`vague-lexicon.ts`) flags ambiguous phrasing in context without overlapping duplicates.
   - Core scope checklist (`checklist.ts`) enforces gap detection across fixed and domain-specific categories.
   - Brief builder (`brief-builder.ts`) programmatically assembles the 14-section brief with `"To be confirmed"` for unknown sections.

---

## 4. Complete Project Structure

```text
briefready/
├── .env.example                           # Env var template (no secrets)
├── .gitignore                             # Ignores node_modules, .next, .env*
├── DEPLOYMENT.md                          # Vercel deployment checklist
├── HANDOVER.md                            # This document
├── MASTER_PROMPT.md                       # Original Round 2 Master Prompt (verbatim)
├── README.md                              # Project overview & setup
├── eslint.config.mjs                      # ESLint flat config
├── next.config.ts                         # Security headers & Next config
├── next-env.d.ts                          # Next.js TypeScript declarations
├── package.json                           # Scripts & dependencies
├── package-lock.json                      # Lockfile
├── postcss.config.mjs                     # PostCSS config
├── tailwind.config.ts                     # Custom colors, fonts, shadows
├── tsconfig.json                          # Strict TypeScript config
├── tsconfig.tsbuildinfo                   # TypeScript incremental cache
├── vercel.json                            # maxDuration: 30 for analyze/reanalyze
├── src/
│   ├── app/
│   │   ├── globals.css                    # Theme tokens, button/input classes, mark reset
│   │   ├── layout.tsx                     # Root layout, Inter/JetBrains Mono, ToastProvider
│   │   ├── page.tsx                       # Landing page
│   │   ├── workspace/
│   │   │   └── page.tsx                   # Workspace route (Suspense wrapper)
│   │   └── api/
│   │       ├── analyze/route.ts           # POST: initial analysis (AI or manual fallback)
│   │       ├── reanalyze/route.ts         # POST: client reply re-analysis (AI or manual fallback)
│   │       └── health/route.ts            # GET: server health & mode (no secrets exposed)
│   ├── components/
│   │   ├── brand/
│   │   │   └── Logo.tsx                   # BriefReady SVG logo mark
│   │   ├── landing/
│   │   │   ├── HeroPreview.tsx            # Interactive bakery preview (Audit/Brief/Questions)
│   │   │   ├── LandingFooter.tsx          # Footer
│   │   │   └── Navbar.tsx                 # Responsive navbar (hamburger below lg)
│   │   ├── ui/
│   │   │   ├── Badge.tsx                  # Semantic status badges
│   │   │   ├── ConfirmDialog.tsx          # Destructive reset confirmation modal
│   │   │   ├── HelpModal.tsx              # Workflow instructions & honest limits modal
│   │   │   ├── Skeleton.tsx               # Loading skeletons
│   │   │   ├── Toast.tsx                  # Top-right toast notification provider
│   │   │   └── Tooltip.tsx                # Hover/focus tooltip
│   │   └── workspace/
│   │       ├── AuditResultsPanel.tsx      # Confirmed / Unclear / Missing / Unverified CRUD
│   │       ├── BriefEditorPanel.tsx       # 14-section editable brief + custom sections
│   │       ├── CopyExportBar.tsx          # 4 copy buttons + Markdown/Plain Text toggle
│   │       ├── DeliverablesPanel.tsx      # Confirmed vs Suggested checklist + progress %
│   │       ├── InputEditor.tsx            # Request textarea, char count, validation, privacy notice
│   │       ├── OriginalRequestPanel.tsx   # Read-only source view with green/amber highlights
│   │       ├── QuestionsPanel.tsx         # Top 5 prioritized + CRUD + reorder + copy
│   │       ├── ReanalysisPanel.tsx        # Client reply input, diff card, reply history
│   │       ├── SamplePicker.tsx           # Modal picker for 6 sample requests
│   │       ├── WorkspaceHeader.tsx        # Title, AI/Manual badge, Undo, Samples, New, Help
│   │       └── WorkspaceShell.tsx         # Main client state container & split-pane layout
│   └── lib/
│       ├── brief-builder.ts               # Programmatic 14-section brief & deliverables builder
│       ├── checklist.ts                   # Fixed core + domain-specific gap checklist
│       ├── clipboard.ts                   # HTTPS Clipboard API + textarea fallback
│       ├── formatters.ts                  # Markdown & Plain Text export formatters
│       ├── gemini.ts                      # Server-only Gemini REST client + prompts + verification
│       ├── manual-analyzer.ts             # Deterministic manual fallback (initial + reply)
│       ├── negation.ts                    # Negation guardrail & exclusion extractor
│       ├── quote-verifier.ts              # Exact/normalized quote matching & offset mapping
│       ├── rate-limit.ts                  # In-memory per-IP rate limiter (20 req/min)
│       ├── samples.ts                     # 6 realistic sample requests + sample replies
│       ├── schemas.ts                     # Zod request/response schemas & char limits
│       ├── types.ts                       # Shared TypeScript interfaces
│       ├── utils.ts                       # ID generator, cn helper, category labels
│       └── vague-lexicon.ts               # Static vague-term lexicon & context-aware detector
└── tests/
    ├── core-engine.test.ts                # 29 automated tests (5 suites)
    └── fixtures/
        └── test-requests.ts               # 15 varied QA test requests
```

*(Excluded above: `node_modules/` and `.next/`.)*

---

## 5. Feature Status Table

| Feature | Status | Notes |
|---|---|---|
| Landing page | **Verified** | Verified in browser at `1280x800` and `862x698`; navbar switches cleanly to hamburger menu below `lg`, `HeroPreview` tabs work, CTAs link into `/workspace`. |
| Workspace | **Verified** | Verified in browser (`/workspace` and `/workspace?sample=bakery-ecommerce`), split-pane desktop layout, undo, New Analysis confirmation, Help modal, top-right toasts, 0 console/network errors. |
| Client request input | **Verified** | Verified char count (`173 / 12,000`), `?sample=` prefill, min/max validation via Zod tests, duplicate-submit guard, privacy notice, clear button. |
| AI requirement analysis | **Partial** | Prompting, REST fetch, timeout (`25s`), retry once, Zod validation, and quote-verification pipeline are implemented in `src/lib/gemini.ts`, **but NOT yet tested live** because `GEMINI_API_KEY` is not configured. Currently runs Manual Checklist Mode. |
| Confirmed requirements | **Verified (Manual) / Partial (AI)** | Verified in browser (4 items on Bakery sample) and 29 automated tests; inline edit/delete/add implemented. Needs live AI test once key is added. |
| Unclear requirements | **Verified (Manual) / Partial (AI)** | Vague-word lexicon detects 17 term entries (including all 15 required terms) with overlap deduplication and negation skipping; inline edit/delete verified. |
| Missing information | **Verified** | Core scope checklist + contextual domain gaps (fulfillment, product count, payment provider, booking rules, platforms, event roles); resolve notes and add custom gaps implemented. |
| Source quote verification | **Verified (Unit) / Partial (Live AI)** | Exact + normalized matching with original offset recovery verified in unit tests; quarantines unmatched items as `unverified` and keeps them out of brief. Needs live Gemini verification against real LLM output. |
| Original request highlighting | **Verified** | Read-only immutable source view with green (`bg-emerald-500/20`) and amber (`bg-amber-500/20`) `<mark>` highlights and hover sync. Fixed contrast bug caught in first QA pass. |
| Editable project brief | **Verified** | All 14 sections render; unknown sections show `"To be confirmed"`; title edit, section edit (`6. Pages and Modules`), populate counter (`6→7 of 14`), undo, rebuild, and custom sections work. |
| Deliverables checklist | **Verified** | Confirmed vs. Suggested sections separated; checkbox toggle updated progress (`0%` → `14%`, `1 of 7`). Add/edit/delete implemented. |
| Client clarification questions | **Verified** | Top 5 displayed first, 7 additional collapsible; reorder down/up, mark answered (`1 of 12`), add/edit/delete, and Copy Top 5 toast verified. |
| Client reply and re-analysis | **Verified (Manual) / Partial (AI)** | Verified in browser with Bakery sample reply (`POST /api/reanalyze` 200 OK): diff showed `+3` confirmed, `8` resolved, `3` still open, `5` sections updated; Reply #1 stored separately from immutable original. Live Gemini path untested. |
| Sample requests | **Verified (Automated) / Bakery Verified (UI)** | 6 samples in `src/lib/samples.ts` all pass automated end-to-end tests including reply re-analysis; Bakery sample verified in browser UI. Other 5 samples not yet clicked through manually in browser. |
| Copy/export functionality | **Verified** | All 4 copy buttons (`Project Brief`, `Client Questions`, `Complete Analysis`, `Original Request`) + `Markdown` / `Plain Text` toggle wired with Clipboard API + fallback. Toast verified on `Copy Top 5`; `Plain Text` single-line alignment fixed. |
| Error handling | **Partial** | Zod 400 validation, rate-limit 429, timeout/auth/rate-limit fallback to manual mode, client abort timeout, Retry button, and friendly messages implemented. Real upstream Gemini failure/429/timeout scenarios not yet simulated live. |
| Responsive design | **Verified** | Verified in browser at `1280x800`, `862x698`, and `390x844` mobile (`scrollWidth <= innerWidth`, no horizontal overflow after `min-w-0` fix). |
| Gemini API integration | **Pending (Live Verification)** | Code complete in `src/lib/gemini.ts`; `.env.local` absent and `GEMINI_API_KEY` unset. Needs real key + live QA pass. |
| Vercel deployment | **Pending** | `vercel.json` and `DEPLOYMENT.md` created, production build passes; folder is not yet a Git repo and no public Vercel URL exists. |

---

## 6. Completed, Partially Completed & Pending Features

### Completed & Verified
- Complete UI design system, dark navy + cyan/blue theme, reusable UI primitives.
- Landing page + interactive `HeroPreview`.
- Workspace layout, sample loader, read-only highlighted original request panel, audit CRUD, 14-section editable brief, deliverables checklist, prioritized questions, manual fallback analyzer, client reply re-analysis flow (manual mode), Markdown/Plain Text formatters, clipboard helper with fallback, security headers, rate limiter, privacy notices, Help & Confirm modals.
- 29/29 automated unit & integration tests (including 15 varied test requests).
- Clean production build, TypeScript strict check, and ESLint pass.

### Partially Completed
- **Gemini AI mode:** Implemented in `src/lib/gemini.ts` and wired in `/api/analyze` and `/api/reanalyze`, awaiting live `GEMINI_API_KEY` testing and prompt tuning if needed.
- **Full browser QA on all 6 samples:** Bakery sample thoroughly checked in browser; the remaining 5 samples (College Event, Food Delivery, Hospital Booking, Business Portfolio, Negation Edge Case) passed automated tests but deserve a quick browser walkthrough.
- **Error-path integration tests:** Automated tests verify Zod input bounds and schema parsing; automated tests for mocked HTTP failure/timeout/invalid-JSON fallback in `/api/analyze` and `/api/reanalyze` have not been written yet.

### Pending
- Create `.env.local` with `GEMINI_API_KEY` and test live Gemini extraction + re-analysis against the 15 test requests.
- Upgrade `next` and `eslint-config-next` from `15.3.4` to a patched `15.x` version to address `CVE-2025-66478`.
- Initialize Git repository, push to GitHub, deploy to Vercel with `GEMINI_API_KEY`, and verify public HTTPS URL (including clipboard copy on HTTPS and mobile view).
- Verify whether any Round 1/Round 2 copy, screenshots, or submission links need updating in `README.md`.

---

## 7. Known Bugs, Warnings & Limitations

1. **No active `GEMINI_API_KEY`:** App currently runs in **Manual Checklist Mode**. Do not report AI mode as verified until tested with a real key.
2. **Security advisory (`CVE-2025-66478`):** `npm install` warned that `next@15.3.4` has a known security vulnerability. Upgrade to the latest patched `15.x` release and re-verify `typecheck`, `lint`, `test`, and `build`.
3. **ESLint deprecation warning:** `eslint@9.39.5` printed a deprecation notice during install (still passes `npm.cmd run lint` with 0 warnings/errors).
4. **In-memory rate limiter:** `src/lib/rate-limit.ts` stores buckets per Node/serverless instance (`20 req/min/IP`), so it is suitable for a hackathon MVP rather than globally distributed enforcement.
5. **Session-only state:** Refreshing the browser tab clears the active analysis by design (no database or `localStorage`).
6. **Negation nuance limit:** Programmatic matching confirms exact quotes and catches common negation phrases, but nuanced/multi-sentence negations still rely on human review (disclosed in `HelpModal.tsx`).
7. **Offline Google Fonts build error:** `next/font/google` (`Inter`, `JetBrains Mono`) fails in offline sandboxes without access to `fonts.googleapis.com`; builds cleanly with internet access and on Vercel.
8. **Not yet git-initialized:** `Has .git: False` inside `briefready/`. Initialize Git carefully before pushing to Vercel.
9. **Install script notice:** npm noted `sharp@0.34.5` and `esbuild@0.28.2` install scripts were skipped by `allowScripts` policy; tests and builds still succeeded.

---

## 8. Environment Configuration

- **`.env.local` exists?** `No`
- **`.env` exists?** `No`
- **Template file:** `.env.example`

Required/optional server-side variables (never commit secrets, never prefix with `NEXT_PUBLIC_`):

```bash
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-2.5-flash          # optional (default: gemini-2.5-flash)
GEMINI_TIMEOUT_MS=25000                # optional (default: 25000)
```

---

## 9. Installation, Run & Test Commands

Run inside `c:\Users\FA2316TX\Downloads\briefready`. On Windows PowerShell, use **`npm.cmd`** if script execution policy blocks `npm.ps1`.

```powershell
# Install dependencies (already installed in node_modules)
npm.cmd install

# Development server
npm.cmd run dev

# Verification checks
npm.cmd run typecheck   # tsc --noEmit
npm.cmd test        # node --import tsx --test tests/core-engine.test.ts
npm.cmd run lint        # next lint

# Production build & start
npm.cmd run build
npm.cmd run start -- -p 3000
```

---

## 10. API Routes & Integrations

| Endpoint | Method | Purpose | Current Behavior (No API Key) |
|---|---|---|---|
| `/api/health` | `GET` | Returns server status, `aiConfigured`, `mode`, `model`, `storage` (never exposes secrets) | `{"status":"ok","aiConfigured":false,"mode":"manual","model":null,"storage":"session-only"}` |
| `/api/analyze` | `POST` | Body: `{ request: string }` (`10`–`12,000` chars). Validates via Zod, rate-limits, calls Gemini if configured, verifies quotes, checks negations, merges vague lexicon & core checklist | Returns `200 OK` with `X-BriefReady-Mode: manual` using `runManualAnalysis()` |
| `/api/reanalyze` | `POST` | Body: `{ originalRequest, clientReply, existingQuestions, existingMissingKeys, existingConfirmedTitles }`. Verifies reply quotes strictly against `clientReply` | Returns `200 OK` with `X-BriefReady-Mode: manual` using `runManualReanalysis()` |

- **External Integration:** Google Gemini REST endpoint `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` using `x-goog-api-key` header (server-side only, `responseMimeType: "application/json"`, `temperature: 0.1`).
- **Vercel Config (`vercel.json`):** `maxDuration: 30` seconds on `/api/analyze` and `/api/reanalyze`.

---

## 11. Current Production Server Status

- **Status:** **RUNNING and healthy** (do not interrupt unnecessarily).
- **Task ID:** `5941ac83-0fa1-4a17-a130-70e8619fd4fd/task-148` (daemon)
- **Framework:** Next.js `15.3.4`
- **Command:** `npm.cmd run start -- -p 3000`
- **Local URL:** `http://localhost:3000`
- **Workspace URL:** `http://localhost:3000/workspace`
- **Network URL:** `http://10.185.18.145:3000`
- **Health Check:** `GET http://localhost:3000/api/health` → `200 OK`, `{"status":"ok","aiConfigured":false,"mode":"manual","model":null,"storage":"session-only"}`
- **Current Mode:** Manual Checklist Mode (`GEMINI_API_KEY` not set).

---

## 12. Testing Instructions & Recorded Results

Last verified run on current disk files (before handover documentation creation):
- `npm.cmd run typecheck` → **0 errors**
- `npm.cmd test` → **29 / 29 passed** (5 suites, `237ms`):
  - Programmatic Quote Verification (3 tests)
  - Negation Safety Guardrail (4 tests)
  - Vague-Word Detection Engine (2 tests)
  - 15 Varied Test Requests QA Matrix (15 tests)
  - Brief Assembly, Samples, Re-analysis, Formatters & Schemas (5 tests)
- `npm.cmd run lint` → **No ESLint warnings or errors**
- `npm.cmd run build` → **Succeeded** (`/` 4.33 kB, `/workspace` 41.1 kB, 3 dynamic API routes)
- **Browser QA (verified on live `http://localhost:3000`):**
  - Full flow tested: landing page (`1280x800`, `862x698`), `/workspace?sample=bakery-ecommerce`, `Analyze Request`, Audit quotes, Brief editing, Checklist toggle, Questions reorder/answer/copy, Client Reply & Re-analysis diff, mobile `390x844` (no horizontal overflow), **0 console errors**, **0 failed network requests**.

*(Note: After upgrading Next.js or configuring `GEMINI_API_KEY`, re-run all checks above AND live-test AI mode.)*

---

## 13. Prioritized Remaining Tasks

### Critical (Required for full Round 2 readiness & security)
1. **Configure `GEMINI_API_KEY` in `.env.local` and verify live AI mode** — Test `/api/health` returns `"aiConfigured": true`, run `/api/analyze` and `/api/reanalyze` against live Gemini across the 15 test cases (especially negations, vague phrases, and quote verification accuracy), and tune prompts in `src/lib/gemini.ts` if any hallucinations or missed exclusions appear.
2. **Upgrade `next` and `eslint-config-next`** — Move off `15.3.4` (`CVE-2025-66478`) to the latest patched `15.x` version, then re-run `typecheck`, `lint`, `test`, and `build`.

### High Priority (Required for hackathon submission & judge walkthrough)
3. **Initialize Git & deploy to Vercel** — `git init`, verify `.gitignore` excludes `.env.local`, push to GitHub, deploy to Vercel with `GEMINI_API_KEY` configured, and verify the live public HTTPS URL end-to-end without login.
4. **Live browser test of remaining 5 sample requests** — Walk through College Event Portal, Food Delivery App, Hospital Appointment Booking, Business Portfolio, and Negation Edge Case in the browser on both AI mode and HTTPS (including real clipboard copy).
5. **Verify API error/fallback behavior** — Confirm invalid key / timeout / malformed JSON cleanly falls back to Manual Checklist Mode with clear messaging and working retry.

### Medium Priority (Important UX improvements)
6. **Add automated API-route / fallback tests** — Mock fetch failures, timeouts, and invalid JSON for `src/lib/gemini.ts` and route handlers to prevent regressions.
7. **Inspect & verify all 4 copy outputs on deployed HTTPS** — Double-check formatted Markdown & Plain Text output for readability when pasted into email, Slack, and WhatsApp.
8. **Polish mobile & keyboard UX** — Re-verify tab scrolling hints on narrow phones and keyboard focus order across modals (`SamplePicker`, `HelpModal`, `ConfirmDialog`).

### Low Priority (Optional polish & Round 3 roadmap — do NOT block submission)
9. **Add project-type-specific checklists** (Round 3 roadmap #1).
10. **Add scope readiness score & risk flags** (Round 3 roadmap #2).
11. **Add printable PDF / enhanced structured export** (Round 3 roadmap #3).
12. **Clean up ESLint 9 deprecation warning** when ready.

---

## 14. Exact Next Development Step

**First task for the next developer / Antigravity account:**

> Create `c:\Users\FA2316TX\Downloads\briefready\.env.local` with a valid Google AI Studio `GEMINI_API_KEY` (never commit it), restart the server so `/api/health` reports `"aiConfigured": true` / `"mode": "ai"`, and test `/api/analyze` + `/api/reanalyze` end-to-end across the Bakery and Negation Edge Case samples to verify live Gemini JSON extraction, exact source quotes, and negation handling.

*(Do not start implementing Round 3 features before completing live Gemini verification, the Next.js security patch, and Vercel deployment.)*

---

## 15. Rules for the Next Developer / Antigravity Account

1. Read `HANDOVER.md` completely.
2. Read [`MASTER_PROMPT.md`](./MASTER_PROMPT.md) completely.
3. Inspect the actual codebase before making changes.
4. Verify the current implementation instead of blindly trusting documentation.
5. Continue from the existing project.
6. Do not rebuild the application from scratch.
7. Preserve working features and existing design.
8. Reuse existing components, dependencies, and architecture wherever possible.
9. Fix critical bugs and security advisories before adding new functionality.
10. Implement remaining requirements in manageable phases.
11. Test every important change (`typecheck`, `test`, `lint`, `build`, and browser check).
12. Configure Gemini securely using environment variables.
13. Never expose API keys in frontend code or commit `.env.local`.
14. Complete the main application workflow before optional polish.
15. Prepare and verify the final Vercel deployment.

---

## 16. Reference to Original Specification

The complete, unmodified original prompt (**MASTER DEVELOPMENT PROMPT — BRIEFREADY ROUND 2**) is saved alongside this file at:
- **`./MASTER_PROMPT.md`**

Use **both** `HANDOVER.md` (current factual state) and `MASTER_PROMPT.md` (authoritative product specification) when continuing development.
