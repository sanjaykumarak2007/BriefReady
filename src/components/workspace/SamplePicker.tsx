"use client";

import { useEffect } from "react";
import { ArrowRight, BookOpen, X } from "lucide-react";
import { SAMPLE_REQUESTS, type SampleRequest } from "@/lib/samples";
import { Badge } from "@/components/ui/Badge";

interface SamplePickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (sample: SampleRequest) => void;
}

export function SamplePicker({ open, onClose, onSelect }: SamplePickerProps) {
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
      aria-labelledby="sample-picker-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line-strong bg-canvas-surface p-4 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-sky-400" />
            <div>
              <h2
                id="sample-picker-title"
                className="text-lg font-semibold text-white"
              >
                Sample Project Library
              </h2>
              <p className="text-xs text-slate-400">
                Choose a realistic client message with built-in sample replies for testing re-analysis.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sample library"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                onSelect(sample);
                onClose();
              }}
              className="group flex flex-col justify-between rounded-xl border border-line bg-canvas-elevated p-4 text-left transition-all hover:border-sky-400/45 hover:bg-canvas-subtle"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="neutral">{sample.domain}</Badge>
                  <Badge
                    variant={
                      sample.ambiguity === "High"
                        ? "missing"
                        : sample.ambiguity === "Medium"
                          ? "unclear"
                          : "confirmed"
                    }
                  >
                    {sample.ambiguity} ambiguity
                  </Badge>
                </div>

                <h3 className="mt-3 text-sm font-semibold text-white group-hover:text-sky-300">
                  {sample.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {sample.summary}
                </p>

                <p className="mt-3 line-clamp-3 rounded-lg border border-line bg-canvas/70 p-2.5 font-mono text-[11px] leading-relaxed text-slate-300">
                  &ldquo;{sample.requestText}&rdquo;
                </p>
              </div>

              <div className="mt-3 flex items-center justify-end gap-1 text-xs font-medium text-sky-400">
                Load sample
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
