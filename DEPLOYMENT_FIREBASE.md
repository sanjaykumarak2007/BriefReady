# Firebase App Hosting Deployment — BriefReady

BriefReady uses **Next.js App Router with server-side API routes** (`/api/analyze`, `/api/reanalyze`, `/api/health`) and a server-only `GEMINI_API_KEY`, so use **Firebase App Hosting** (not static Firebase Hosting).

`apphosting.yaml` is already configured in the project root.

## Steps to Deploy

1. **Create a dedicated Firebase project**
   - Open [Firebase Console](https://console.firebase.google.com) and create a new project (do **not** reuse `CampusConnect`).
   - Upgrade the project to the **Blaze (pay-as-you-go)** plan (required for App Hosting; small hackathon demos stay inside the free monthly quotas).

2. **Push `briefready/` to GitHub**
   ```powershell
   cd c:\Users\FA2316TX\Downloads\briefready
   git init
   git add .
   git commit -m "Initial BriefReady Round 2 release"
   # Create an empty GitHub repo, then:
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
   *(Verify `.env.local` is ignored by `.gitignore` and never committed.)*

3. **Set the `GEMINI_API_KEY` secret**
   ```powershell
   firebase.cmd use <your-new-firebase-project-id>
   firebase.cmd apphosting:secrets:set GEMINI_API_KEY
   ```
   Paste your Google AI Studio key when prompted.

4. **Create the App Hosting backend**
   - In Firebase Console → **Build → App Hosting → Get started**.
   - Connect your GitHub repository (`main` branch, root directory `/`).
   - Firebase will detect Next.js and read `apphosting.yaml` automatically.
   - Click **Finish and deploy**.

5. **Verify the live URL**
   - Open `https://<your-backend>.hosted.app/api/health` → confirm `"status": "ok"`, `"aiConfigured": true`, `"mode": "ai"`.
   - Open `/` and `/workspace?sample=bakery-ecommerce` and test analysis, editing, copy, and reply re-analysis.
