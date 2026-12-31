# Vercel Deployment Guide — BriefReady

BriefReady is configured for zero-database, one-click deployment on **Vercel**.

## Option 1: Deploy via Vercel Dashboard (Recommended)

1. Push the `briefready/` folder to a GitHub/GitLab/Bitbucket repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. If the project sits inside a subfolder (`briefready`), set **Root Directory** to `briefready`.
4. Framework Preset is auto-detected as **Next.js**.
5. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` — Your Google AI Studio API key (Production, Preview, and Development).
   - *(Optional)* `GEMINI_MODEL` — Defaults to `gemini-2.5-flash`.
   - *(Optional)* `GEMINI_TIMEOUT_MS` — Defaults to `25000`.
6. Click **Deploy**.

> Never add `NEXT_PUBLIC_GEMINI_API_KEY`. All Gemini API calls run exclusively inside Next.js server-side route handlers (`/api/analyze` and `/api/reanalyze`).

## Option 2: Deploy via Vercel CLI

```bash
cd briefready
npm install -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel --prod
```

## Post-Deployment Verification Checklist

1. Open the public URL (verify **no login wall** blocks access).
2. Visit `/api/health` and confirm:
   - `"status": "ok"`
   - `"aiConfigured": true` (if you added `GEMINI_API_KEY`) or `"mode": "manual"` (if intentionally testing fallback).
3. Click **Explore Example** on the landing page → verify Bakery sample loads in `/workspace`.
4. Click **Analyze Request** → verify Confirmed, Unclear, and Missing sections render with source quotes.
5. Hover a quote card → verify inline highlighting focuses inside the Original Request panel.
6. Edit a brief section, toggle a deliverable checkbox, reorder/copy client questions.
7. Open **Client Reply**, click **Load sample reply**, and click **Re-analyze With Reply** → verify the diff card and reply history render cleanly.
8. Confirm clipboard copy works over HTTPS.
9. Test on mobile viewport width (~390px) to verify responsive layout.

## Function Timeout Configuration

`vercel.json` sets `maxDuration: 30` seconds for `/api/analyze` and `/api/reanalyze`. On Vercel Hobby plans this runs cleanly within the allowed serverless execution limit.
