"use client";

import React, { useMemo } from "react";
import { Copy, Lock, Quote } from "lucide-react";
import type { ConfirmedRequirement, UnclearRequirement } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

interface OriginalRequestPanelProps {
  originalRequest: string;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  activeQuote?: string | null;
  onCopyOriginal: () => void;
}

interface TextSegment {
  text: string;
  kind: "plain" | "confirmed" | "unclear";
  label?: string;
  isFocused?: boolean;
}

/**
 * Splits originalRequest into non-overlapping highlighted segments
 * without ever altering a single character of the client's original words.
 */
function buildHighlightedSegments(
  source: string,
  confirmed: ConfirmedRequirement[],
  unclear: UnclearRequirement[],
  activeQuote?: string | null
): TextSegment[] {
  if (!source) return [];

  interface SpanEntry {
    start: number;
    end: number;
    kind: "confirmed" | "unclear";
    label: string;
    quote: string;
  }

  const spans: SpanEntry[] = [];

  for (const c of confirmed) {
    if (c.origin !== "original" || !c.span || c.verificationStatus === "unverified") {
      continue;
    }
    if (c.span.start >= 0 && c.span.end <= source.length && c.span.end > c.span.start) {
      spans.push({
        start: c.span.start,
        end: c.span.end,
        kind: "confirmed",
        label: `Confirmed: ${c.title}`,
        quote: c.sourceQuote,
      });
    }
  }

  for (const u of unclear) {
    if (u.origin !== "original" || !u.span || u.verificationStatus === "unverified") {
      continue;
    }
    if (u.span.start >= 0 && u.span.end <= source.length && u.span.end > u.span.start) {
      spans.push({
        start: u.span.start,
        end: u.span.end,
        kind: "unclear",
        label: `Unclear: "${u.phrase}"`,
        quote: u.sourceQuote,
      });
    }
  }

  if (spans.length === 0) {
    return [{ text: source, kind: "plain" }];
  }

  // Build character-level priority map so overlapping spans (e.g. "simple" inside "simple e-commerce website")
  // highlight clearly — vague/unclear phrases win over broad confirmed wrappers for maximum visibility!
  const charKind = new Array<"plain" | "confirmed" | "unclear">(source.length).fill("plain");
  const charLabel = new Array<string | undefined>(source.length).fill(undefined);
  const charFocus = new Array<boolean>(source.length).fill(false);

  const activeLower = activeQuote?.trim().toLowerCase() ?? "";

  // Paint confirmed first
  for (const s of spans) {
    if (s.kind !== "confirmed") continue;
    const isFocused = Boolean(activeLower && s.quote.toLowerCase() === activeLower);
    for (let i = s.start; i < s.end; i++) {
      charKind[i] = "confirmed";
      charLabel[i] = s.label;
      if (isFocused) charFocus[i] = true;
    }
  }

  // Paint unclear on top so ambiguous words inside longer confirmed phrases still pop amber
  for (const s of spans) {
    if (s.kind !== "unclear") continue;
    const isFocused = Boolean(activeLower && s.quote.toLowerCase() === activeLower);
    for (let i = s.start; i < s.end; i++) {
      charKind[i] = "unclear";
      charLabel[i] = s.label;
      if (isFocused) charFocus[i] = true;
    }
  }

  const segments: TextSegment[] = [];
  let runStart = 0;

  for (let i = 1; i <= source.length; i++) {
    const same =
      i < source.length &&
      charKind[i] === charKind[runStart] &&
      charLabel[i] === charLabel[runStart] &&
      charFocus[i] === charFocus[runStart];

    if (!same) {
      segments.push({
        text: source.slice(runStart, i),
        kind: charKind[runStart] ?? "plain",
        label: charLabel[runStart],
        isFocused: charFocus[runStart],
      });
      runStart = i;
    }
  }

  return segments;
}

export function OriginalRequestPanel({
  originalRequest,
  confirmed,
  unclear,
  activeQuote,
  onCopyOriginal,
}: OriginalRequestPanelProps) {
  const segments = useMemo(
    () =>
      buildHighlightedSegments(originalRequest, confirmed, unclear, activeQuote),
    [originalRequest, confirmed, unclear, activeQuote]
  );

  const confirmedCount = confirmed.filter(
    (c) => c.origin === "original" && c.span && c.verificationStatus !== "unverified"
  ).length;
  const unclearCount = unclear.filter(
    (u) => u.origin === "original" && u.span && u.verificationStatus !== "unverified"
  ).length;

  return (
    <div className="panel flex min-w-0 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas-elevated/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 text-sky-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Original Request
          </h3>
          <Badge variant="neutral">Read-Only</Badge>
        </div>

        <button
          type="button"
          onClick={onCopyOriginal}
          className="btn-ghost px-2 py-1 text-[11px]"
          aria-label="Copy original request"
        >
          <Copy className="h-3 w-3" />
          Copy
        </button>
      </div>

      <div className="min-w-0 p-4">
        <div
          className="whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas/85 p-4 text-[13.5px] leading-7 text-slate-200"
          aria-label="Immutable original client request with highlighted citations"
        >
          {segments.map((seg, idx) => {
            if (seg.kind === "confirmed") {
              return (
                <mark
                  key={idx}
                  title={seg.label}
                  className={`rounded px-1 py-0.5 transition-all ${
                    seg.isFocused
                      ? "bg-emerald-500/40 text-white ring-2 ring-emerald-300"
                      : "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-500/35"
                  }`}
                >
                  {seg.text}
                </mark>
              );
            }
            if (seg.kind === "unclear") {
              return (
                <mark
                  key={idx}
                  title={seg.label}
                  className={`rounded px-1 py-0.5 transition-all ${
                    seg.isFocused
                      ? "bg-amber-500/45 text-white ring-2 ring-amber-300"
                      : "bg-amber-500/20 text-amber-100 ring-1 ring-amber-500/40"
                  }`}
                >
                  {seg.text}
                </mark>
              );
            }
            return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-emerald-400/50 bg-emerald-500/30" />
              Confirmed ({confirmedCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-amber-400/50 bg-amber-500/30" />
              Unclear / Vague ({unclearCount})
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Quote className="h-3 w-3" />
            Hover a quote to highlight
          </span>
        </div>
      </div>
    </div>
  );
}
