"use client";

import {
  AlertCircle,
  BookOpen,
  Eraser,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MAX_INPUT_CHARS, MIN_INPUT_CHARS } from "@/lib/schemas";

interface InputEditorProps {
  value: string;
  onChange: (next: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onOpenSamples: () => void;
  isLoading: boolean;
  error?: string | null;
  compact?: boolean;
}

export function InputEditor({
  value,
  onChange,
  onAnalyze,
  onClear,
  onOpenSamples,
  isLoading,
  error,
  compact = false,
}: InputEditorProps) {
  const trimmedLen = value.trim().length;
  const charCount = value.length;
  const isOverLimit = charCount > MAX_INPUT_CHARS;
  const isTooShort = trimmedLen > 0 && trimmedLen < MIN_INPUT_CHARS;
  const canSubmit = !isLoading && trimmedLen >= MIN_INPUT_CHARS && !isOverLimit;

  const pct = Math.min(100, Math.round((charCount / MAX_INPUT_CHARS) * 100));

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas-elevated/80 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Client Project Request
          </h2>
          <p className="text-xs text-slate-400">
            Paste an email, WhatsApp chat, or note — an immutable copy will be locked during audit.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSamples}
            disabled={isLoading}
            className="btn-ghost text-xs text-sky-300 hover:text-sky-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Load sample
          </button>
          {value.length > 0 ? (
            <button
              type="button"
              onClick={onClear}
              disabled={isLoading}
              className="btn-ghost text-xs"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <div className="p-5">
        <label htmlFor="client-request-input" className="sr-only">
          Paste your client&apos;s project request
        </label>
        <textarea
          id="client-request-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canSubmit) {
              e.preventDefault();
              onAnalyze();
            }
          }}
          disabled={isLoading}
          rows={compact ? 5 : 9}
          maxLength={MAX_INPUT_CHARS + 200}
          placeholder={`Paste your client's project request here...\n\nExample:\nI need a modern website for my bakery. It should allow customers to view products and place orders. I want it completed as soon as possible.`}
          className="input-field min-h-[160px] resize-y font-sans text-[14px] leading-relaxed"
        />

        {/* Character count + progress bar */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <span
              className={
                isOverLimit
                  ? "font-mono font-medium text-rose-400"
                  : isTooShort
                    ? "font-mono text-amber-300"
                    : "font-mono text-slate-400"
              }
            >
              {charCount.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()} chars
            </span>
            <span className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-slate-800 sm:inline-block">
              <span
                className={`block h-full transition-all ${
                  isOverLimit
                    ? "bg-rose-500"
                    : pct > 85
                      ? "bg-amber-400"
                      : "bg-sky-400"
                }`}
                style={{ width: `${pct}%` }}
              />
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            Tip: Press <kbd className="rounded border border-line-strong px-1 font-mono text-[10px] text-slate-300">Ctrl+Enter</kbd> to analyze
          </span>
        </div>

        {/* Validation / API Error Banner */}
        {isTooShort ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Please enter at least {MIN_INPUT_CHARS} characters so BriefReady can extract requirements.
          </p>
        ) : null}

        {isOverLimit ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-rose-300">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Message exceeds the {MAX_INPUT_CHARS.toLocaleString()}-character limit. Please trim it before submitting.
          </p>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <span className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </span>
            <button
              type="button"
              onClick={onAnalyze}
              disabled={!canSubmit}
              className="shrink-0 rounded-md border border-rose-400/35 px-2 py-1 font-medium text-rose-100 hover:bg-rose-500/20 disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        ) : null}

        {/* Privacy notice + CTA */}
        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400 sm:max-w-md">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>
              Requests are processed by the configured AI provider and never saved to a database. Remove passwords, card data, or confidential info before submitting.
            </span>
          </p>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={!canSubmit}
            className="btn-primary w-full shrink-0 px-5 py-2.5 sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Request...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze Request
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
