import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckSquare,
  ClipboardCopy,
  FileSearch,
  GitCompareArrows,
  Lock,
  MessageSquareText,
  Quote,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { LandingFooter } from "@/components/landing/LandingFooter";

const STEPS = [
  {
    step: "01",
    title: "Paste the raw message",
    desc: "Drop in a client email, WhatsApp note, or chat thread. BriefReady locks an immutable read-only original.",
    icon: FileSearch,
  },
  {
    step: "02",
    title: "Audit with exact citations",
    desc: "Every Confirmed or Unclear item must carry a verbatim source quote verified programmatically against the message.",
    icon: Quote,
  },
  {
    step: "03",
    title: "Catch vague words & gaps",
    desc: "Flags ambiguous phrases like \"modern\" or \"ASAP\" alongside missing deadlines, budgets, pages, and acceptance criteria.",
    icon: TriangleAlert,
  },
  {
    step: "04",
    title: "Edit brief & checklist",
    desc: "Unknown sections stay \"To be confirmed\". Edit inline, add custom sections, and separate confirmed deliverables from suggestions.",
    icon: CheckSquare,
  },
  {
    step: "05",
    title: "Copy questions & re-check",
    desc: "Send the top 5 ranked questions, then paste the client's reply separately to track what resolved and what stayed open.",
    icon: GitCompareArrows,
  },
];

const COMPARISON = [
  {
    aspect: "Who writes the brief?",
    typical: "Model generates free-form text",
    briefready: "Code assembles structured, verified items",
  },
  {
    aspect: "Where did a claim come from?",
    typical: "Usually unattributed",
    briefready: "Exact verbatim quote linked to source",
  },
  {
    aspect: "How are gaps handled?",
    typical: "Filled with plausible guesses",
    briefready: "Marked Missing & \"To be confirmed\"",
  },
  {
    aspect: "What if a quote is wrong?",
    typical: "Silently passes through",
    briefready: "Quarantined as Unverified, kept out of brief",
  },
  {
    aspect: "What about negations?",
    typical: "Can invert \"no payments\" into a feature",
    briefready: "Explicit exclusion guard + human review",
  },
  {
    aspect: "When the client replies?",
    typical: "Start over in a fresh prompt",
    briefready: "Separate reply re-analysis with clear diff",
  },
];

const FEATURES = [
  {
    title: "Programmatic Quote Verification",
    desc: "Exact and whitespace/smart-quote normalized matching checks that quotes appear in the client’s message. Review each item to confirm the interpretation.",
    icon: ShieldCheck,
  },
  {
    title: "Vague-Word Detection Engine",
    desc: "Reusable lexicon detects subjective terms like simple, modern, fast, secure, ASAP, and scalable in context.",
    icon: TriangleAlert,
  },
  {
    title: "14-Section Editable Brief",
    desc: "Structured brief covers title, scope, features, pages, content, timeline, ownership, constraints, and pending decisions.",
    icon: FileSearch,
  },
  {
    title: "Confirmed vs. Suggested Checklist",
    desc: "Interactive deliverables list separates client-confirmed items from optional recommendations with live progress.",
    icon: CheckSquare,
  },
  {
    title: "Prioritized Client Questions",
    desc: "Top 5 blockers ranked first. Edit, reorder, add, mark answered, and copy individually or all at once.",
    icon: MessageSquareText,
  },
  {
    title: "Client Reply Re-Analysis",
    desc: "Preserves original request separately, checks which questions are genuinely answered, and highlights every change.",
    icon: GitCompareArrows,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-line bg-grid-subtle">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.14),transparent_65%)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Turn vague requests into crystal-clear project briefs.
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Know what was asked. See what&apos;s missing. Ask before you build.
                BriefReady transforms incomplete client messages into source-verified,
                editable project briefs — without silently inventing requirements.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/workspace"
                  className="btn-primary w-full px-6 py-3 text-sm sm:w-auto"
                >
                  Start Building Your Brief
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/workspace?sample=bakery-ecommerce"
                  className="btn-secondary w-full px-6 py-3 text-sm sm:w-auto"
                >
                  Explore Example
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  No sign-up required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  No database storage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  6 interactive sample requests
                </span>
              </div>
            </div>

            <HeroPreview />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-b border-line py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                How It Works
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                From raw chat message to defensible scope in five steps.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Designed for the critical moment between receiving a client request and quoting it — when silent assumptions create scope creep.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="panel flex flex-col p-5 transition-colors hover:border-line-strong"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/25 bg-sky-500/10 text-sky-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {s.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why BriefReady is different */}
        <section className="border-b border-line bg-canvas-elevated/40 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                Built for Trust
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                Trust comes from checking every line, not fluent guesswork.
              </h2>
            </div>

            <div className="mt-10 overflow-hidden rounded-xl border border-line bg-canvas-surface">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-canvas-elevated">
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Design Decision
                      </th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Typical AI Summarizer
                      </th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
                        BriefReady
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {COMPARISON.map((row) => (
                      <tr key={row.aspect} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5 font-medium text-white">
                          {row.aspect}
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">
                          {row.typical}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-emerald-300">
                          {row.briefready}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-b border-line py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                  Core Capabilities
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                  Everything a freelancer or small team needs before quoting.
                </h2>
              </div>
              <Link
                href="/workspace"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-sky-400 hover:text-sky-300"
              >
                Launch workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="panel p-5 transition-colors hover:border-line-strong"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong bg-canvas-subtle text-sky-300">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy & Trust */}
        <section id="trust" className="border-b border-line bg-canvas-elevated/40 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  Privacy &amp; Responsible AI
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                  Zero database. Humans stay in control.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  Your message is sent to our server and may be processed by Google Gemini for analysis. We don’t store it in a database, and nothing is sent to your client automatically.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    icon: Lock,
                    title: "Server-Side API Keys",
                    desc: "Gemini credentials stay on the server inside environment variables and are never exposed to the browser.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "No Hidden Storage",
                    desc: "No database or browser storage, with a one-click reset button to wipe your active workspace instantly.",
                  },
                  {
                    icon: ClipboardCopy,
                    title: "Human Review First",
                    desc: "Nothing is emailed or messaged automatically. You inspect, edit, and copy clean text or Markdown when ready.",
                  },
                  {
                    icon: TriangleAlert,
                    title: "Transparent Fallback Mode",
                    desc: "If the AI service is unavailable, BriefReady clearly switches to deterministic checklist analysis instead of faking AI output.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="panel p-4">
                      <Icon className="h-4.5 w-4.5 text-emerald-400" />
                      <h3 className="mt-3 text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Stop guessing what clients meant.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
              Open the workspace, load a sample or paste your next vague inquiry, and build a source-verified brief in minutes.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/workspace" className="btn-primary px-6 py-3">
                Start Building Your Brief
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/workspace?sample=negation-edge-case"
                className="btn-secondary px-6 py-3"
              >
                Test Negation Edge Case
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
