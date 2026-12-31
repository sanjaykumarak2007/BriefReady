"use client";

import React, { useEffect } from "react";
import {
  CheckCircle2,
  HelpCircle,
  Lock,
  MessageSquareQuote,
  ShieldAlert,
  X,
} from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line-strong bg-canvas-surface p-4 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-sky-400" />
            <div>
              <h2
                id="help-modal-title"
                className="text-lg font-semibold text-white"
              >
                How BriefReady Works
              </h2>
              <p className="text-xs text-slate-400">
                Evidence-grounded scoping without invented requirements
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm text-slate-300">
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              End-to-End Workflow
            </h3>
            <ol className="space-y-2 pl-4 text-slate-300 list-decimal">
              <li>
                <strong className="text-white">Paste or pick a sample:</strong>{" "}
                Paste a raw client email, WhatsApp note, or chat message — BriefReady locks an immutable read-only copy.
              </li>
              <li>
                <strong className="text-white">Audit every requirement:</strong>{" "}
                Confirmed items (green) and Unclear phrases (amber) must carry an exact verified source quote. Missing gaps (red) are caught by the fixed core scope checklist.
              </li>
              <li>
                <strong className="text-white">Edit the brief &amp; checklist:</strong>{" "}
                Every unknown brief section stays <span className="font-mono text-xs text-amber-300">&quot;To be confirmed&quot;</span>. Edit inline, add custom sections, and track confirmed vs. suggested deliverables.
              </li>
              <li>
                <strong className="text-white">Copy client questions:</strong>{" "}
                Send the top 5 ranked clarification questions via email, Slack, or WhatsApp in plain text or Markdown.
              </li>
              <li>
                <strong className="text-white">Re-analyze the client reply:</strong>{" "}
                Paste their response separately to see newly confirmed facts, resolved questions, and what changed.
              </li>
            </ol>
          </section>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Quote Verification
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Every claimed quote is programmatically checked against the original text. Unmatched items are quarantined as Unverified and never enter the brief.
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5">
              <div className="flex items-center gap-2 text-amber-300">
                <ShieldAlert className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Honest Limit
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Matching a quote proves the words exist, not that nuance is always perfect (e.g., complex negations). BriefReady flags likely negations so you always make the final call.
              </p>
            </div>
          </div>

          <section className="rounded-xl border border-line bg-canvas-elevated p-3.5">
            <div className="flex items-center gap-2 text-sky-300">
              <Lock className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Privacy &amp; Session-Only Handling
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              BriefReady stores no client messages in a database or local storage. Requests exist only in your current browser tab session and are sent to the configured AI provider solely to extract structured fields. Remove sensitive credentials, phone numbers, or payment data before submitting.
            </p>
          </section>

          <section className="rounded-xl border border-line bg-canvas-elevated p-3.5">
            <div className="flex items-center gap-2 text-slate-200">
              <MessageSquareQuote className="h-4 w-4 text-sky-400" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Keyboard Shortcut &amp; Offline Mode
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Press <kbd className="rounded border border-line-strong bg-canvas-surface px-1.5 py-0.5 font-mono text-[11px] text-slate-200">Ctrl</kbd> + <kbd className="rounded border border-line-strong bg-canvas-surface px-1.5 py-0.5 font-mono text-[11px] text-slate-200">Enter</kbd> in the input box to analyze immediately. If Gemini is unavailable, BriefReady transparently switches to Manual Scope Checklist mode so editing, checklists, and copying always keep working.
            </p>
          </section>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
