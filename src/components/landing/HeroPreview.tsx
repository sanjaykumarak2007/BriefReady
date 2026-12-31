"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  MessageSquareText,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";

type PreviewTab = "audit" | "questions" | "brief";

export function HeroPreview() {
  const [tab, setTab] = useState<PreviewTab>("audit");

  return (
    <div className="relative mx-auto mt-14 max-w-5xl">
      <div
        className="pointer-events-none absolute -inset-x-6 -top-6 h-48 rounded-full bg-gradient-to-r from-sky-500/15 via-blue-500/15 to-emerald-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-canvas-elevated/95 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)]">
        {/* Top window chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas-surface/90 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-700" />
            <span className="ml-2 truncate font-mono text-[11px] text-slate-400">
              briefready / workspace — bakery-ecommerce
            </span>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-line bg-canvas p-0.5">
            {(
              [
                { id: "audit", label: "Audit" },
                { id: "brief", label: "Brief" },
                { id: "questions", label: "Questions" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  tab === item.id
                    ? "bg-sky-500/15 text-sky-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Split pane preview */}
        <div className="grid divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: immutable source */}
          <div className="flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                  <Lock className="h-3 w-3" />
                  Client Message (Read-Only)
                </span>
                <Badge variant="neutral">Immutable</Badge>
              </div>

              <div className="mt-4 rounded-xl border border-line bg-canvas/80 p-4 text-[13px] leading-7 text-slate-200">
                &ldquo;I need a{" "}
                <mark className="rounded bg-amber-500/20 px-1 py-0.5 text-amber-200 ring-1 ring-amber-500/35">
                  simple
                </mark>{" "}
                <mark className="rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-200 ring-1 ring-emerald-500/35">
                  e-commerce website for my bakery
                </mark>{" "}
                <mark className="rounded bg-amber-500/20 px-1 py-0.5 text-amber-200 ring-1 ring-amber-500/35">
                  by next month
                </mark>
                . It should look{" "}
                <mark className="rounded bg-amber-500/20 px-1 py-0.5 text-amber-200 ring-1 ring-amber-500/35">
                  modern
                </mark>{" "}
                and{" "}
                <mark className="rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-200 ring-1 ring-emerald-500/35">
                  accept online payments
                </mark>
                . Customers should be able to{" "}
                <mark className="rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-200 ring-1 ring-emerald-500/35">
                  view products and place orders
                </mark>
                .&rdquo;
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px] text-slate-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-emerald-400" />
                  Verified fact
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-amber-400" />
                  Vague phrase
                </span>
              </div>
              <Link
                href="/workspace?sample=bakery-ecommerce"
                className="inline-flex items-center gap-1 font-medium text-sky-400 hover:text-sky-300"
              >
                Try interactively
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: tab output */}
          <div className="p-5 lg:col-span-7">
            {tab === "audit" ? (
              <div className="space-y-2.5">
                <div className="rounded-lg border border-emerald-500/25 border-l-2 border-l-emerald-400 bg-emerald-500/[0.06] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirmed · Online payments
                    </span>
                    <Badge variant="confirmed">Exact quote</Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-300">
                    &ldquo;accept online payments&rdquo;
                  </p>
                </div>

                <div className="rounded-lg border border-amber-500/25 border-l-2 border-l-amber-400 bg-amber-500/[0.06] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Unclear · &ldquo;by next month&rdquo;
                    </span>
                    <Badge variant="unclear">Timeline</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    No exact calendar delivery date, review window, or launch cutoff.
                  </p>
                </div>

                <div className="rounded-lg border border-amber-500/25 border-l-2 border-l-amber-400 bg-amber-500/[0.06] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Unclear · &ldquo;modern&rdquo;
                    </span>
                    <Badge variant="unclear">Design</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Subjective aesthetic term with no reference links or brand guide.
                  </p>
                </div>

                <div className="rounded-lg border border-rose-500/25 border-l-2 border-l-rose-400 bg-rose-500/[0.06] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Missing · Delivery or pickup, payment provider, content owner
                    </span>
                    <Badge variant="missing">Critical</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Left out of brief as <span className="font-mono text-rose-200">&quot;To be confirmed&quot;</span> and turned into ranked questions.
                  </p>
                </div>
              </div>
            ) : null}

            {tab === "brief" ? (
              <div className="space-y-2.5 text-xs">
                {[
                  {
                    label: "4. Confirmed Scope",
                    value: "Bakery e-commerce website, product catalog, ordering, online payments",
                    tbc: false,
                  },
                  {
                    label: "6. Pages and Modules",
                    value: "To be confirmed",
                    tbc: true,
                  },
                  {
                    label: "7. Content Requirements",
                    value: "To be confirmed",
                    tbc: true,
                  },
                  {
                    label: "9. Timeline",
                    value: "To be confirmed",
                    tbc: true,
                  },
                  {
                    label: "13. Acceptance Criteria",
                    value: "To be confirmed",
                    tbc: true,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col justify-between gap-1 rounded-lg border border-line bg-canvas/70 px-3.5 py-2.5 sm:flex-row sm:items-center"
                  >
                    <span className="font-semibold text-slate-200">
                      {row.label}
                    </span>
                    <span
                      className={
                        row.tbc
                          ? "font-mono text-[11px] text-amber-300"
                          : "text-slate-300 sm:text-right"
                      }
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {tab === "questions" ? (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                  <MessageSquareText className="h-3.5 w-3.5" />
                  Top 5 Client Questions (Ready to Copy)
                </div>
                {[
                  "Do customers need delivery, in-store pickup, or both?",
                  "Which exact date next month do you need the site live?",
                  "Which payment provider should we integrate (e.g., Razorpay or Stripe)?",
                  "How many products will launch, and who provides photos and descriptions?",
                  "What does \"modern\" mean to you? Could you share 1–2 sites you like?",
                ].map((q, idx) => (
                  <div
                    key={q}
                    className="flex items-start gap-2.5 rounded-lg border border-line bg-canvas/70 px-3 py-2 text-xs text-slate-200"
                  >
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded bg-sky-500/15 font-mono text-[10px] font-semibold text-sky-300">
                      {idx + 1}
                    </span>
                    <span>{q}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
