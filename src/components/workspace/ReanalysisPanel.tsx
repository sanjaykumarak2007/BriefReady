"use client";

import { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  GitCompareArrows,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { MAX_REPLY_CHARS, MIN_INPUT_CHARS } from "@/lib/schemas";
import type { ReanalysisDiff, ReplyRecord } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

interface ReanalysisPanelProps {
  originalRequest: string;
  openQuestionCount: number;
  replies: ReplyRecord[];
  latestDiff?: ReanalysisDiff;
  sampleReply?: string;
  isLoading: boolean;
  error?: string | null;
  onSubmitReply: (replyText: string) => Promise<boolean>;
}

export function ReanalysisPanel({
  originalRequest,
  openQuestionCount,
  replies,
  latestDiff,
  sampleReply,
  isLoading,
  error,
  onSubmitReply,
}: ReanalysisPanelProps) {
  const [replyText, setReplyText] = useState("");
  const trimmed = replyText.trim().length;
  const isTooShort = trimmed > 0 && trimmed < MIN_INPUT_CHARS;
  const overLimit = replyText.length > MAX_REPLY_CHARS;
  const canSubmit = !isLoading && trimmed >= MIN_INPUT_CHARS && !overLimit;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const ok = await onSubmitReply(replyText);
    if (ok) {
      setReplyText("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/[0.06] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="h-4.5 w-4.5 text-indigo-300" />
            <h3 className="text-sm font-semibold text-white">
              Client Reply &amp; Re-analysis
            </h3>
          </div>
          <Badge variant="reply">
            {openQuestionCount} open question{openQuestionCount === 1 ? "" : "s"}
          </Badge>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          Paste the client&apos;s answers below. The original request stays untouched and separate; new requirements are verified strictly against the reply text.
        </p>
      </div>

      {/* Preserved Original Context */}
      <div className="rounded-xl border border-line bg-canvas-elevated/70 p-3.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <Lock className="h-3 w-3 text-sky-400" />
          Original Request (Never Modified)
        </div>
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400">
          {originalRequest}
        </p>
      </div>

      {/* Reply Input */}
      <div className="panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="client-reply-input"
            className="text-xs font-semibold text-white"
          >
            Paste Client Reply
          </label>
          {sampleReply ? (
            <button
              type="button"
              onClick={() => setReplyText(sampleReply)}
              disabled={isLoading}
              className="btn-ghost px-2 py-1 text-xs text-sky-300 hover:text-sky-200"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Load sample reply
            </button>
          ) : null}
        </div>

        <textarea
          id="client-reply-input"
          rows={5}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canSubmit) {
              e.preventDefault();
              void handleSubmit();
            }
          }}
          disabled={isLoading}
          placeholder="Paste the client's response to your questions here...&#10;&#10;Example:&#10;We need both delivery and store pickup. Let's use Razorpay for payments. Target launch date is February 15, 2027."
          className="input-field resize-y text-sm leading-relaxed"
        />

        {isTooShort ? (
          <p className="flex items-center gap-1.5 text-xs text-amber-300">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Please enter at least {MIN_INPUT_CHARS} characters of the client&apos;s reply.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`font-mono ${
                overLimit
                  ? "text-rose-400"
                  : isTooShort
                    ? "text-amber-300"
                    : "text-slate-400"
              }`}
            >
              {replyText.length.toLocaleString()} / {MAX_REPLY_CHARS.toLocaleString()} chars
            </span>
            <span className="hidden text-[11px] text-slate-500 sm:inline">
              Tip: Press <kbd className="rounded border border-line-strong px-1 font-mono text-[10px] text-slate-300">Ctrl+Enter</kbd> to re-analyze
            </span>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="btn-primary px-4 py-2 text-xs"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Re-analyzing Reply...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Re-analyze With Reply
              </>
            )}
          </button>
        </div>

        {error ? (
          <div className="flex items-start gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : null}
      </div>

      {/* Latest Diff Summary */}
      {latestDiff ? (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              What Changed in Latest Re-analysis
            </span>
            <Badge variant={latestDiff.mode === "ai" ? "confirmed" : "manual"}>
              {latestDiff.mode === "ai" ? "AI Mode" : "Manual Fallback"}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-slate-200">
            {latestDiff.summary}
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-line bg-canvas/80 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                New Confirmed
              </p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-emerald-400">
                +{latestDiff.newlyConfirmedIds.length}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/80 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                Questions Resolved
              </p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-sky-400">
                {latestDiff.resolvedQuestionIds.length}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/80 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                Still Open
              </p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-amber-400">
                {latestDiff.stillOpenQuestionIds.length}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/80 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                Sections Updated
              </p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-indigo-300">
                {latestDiff.updatedSectionKeys.length}
              </p>
            </div>
          </div>
          {latestDiff.warnings.length > 0 ? (
            <ul className="space-y-1 text-[11px] text-amber-200/90">
              {latestDiff.warnings.map((w, i) => (
                <li key={i}>• {w}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {/* Reply History */}
      {replies.length > 0 ? (
        <section className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Preserved Client Replies ({replies.length})
          </h4>
          {replies.map((rec, i) => (
            <div
              key={rec.id}
              className="rounded-xl border border-line bg-canvas-surface p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="reply">Reply #{i + 1}</Badge>
                <span className="font-mono text-[11px] text-slate-500">
                  {new Date(rec.analyzedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap rounded-lg border border-line bg-canvas/70 p-3 text-xs leading-relaxed text-slate-300">
                {rec.text}
              </p>
              <p className="mt-2 text-[11px] text-slate-400">{rec.diff.summary}</p>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
