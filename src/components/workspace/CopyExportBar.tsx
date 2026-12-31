"use client";

import { Check, ClipboardCopy, FileText, MessageSquareText, ScrollText } from "lucide-react";
import type { ExportFormat } from "@/lib/formatters";

interface CopyExportBarProps {
  format: ExportFormat;
  onFormatChange: (fmt: ExportFormat) => void;
  lastCopied?: string | null;
  onCopyBrief: () => void;
  onCopyQuestions: () => void;
  onCopyComplete: () => void;
  onCopyOriginal: () => void;
}

export function CopyExportBar({
  format,
  onFormatChange,
  lastCopied,
  onCopyBrief,
  onCopyQuestions,
  onCopyComplete,
  onCopyOriginal,
}: CopyExportBarProps) {
  const buttons = [
    {
      id: "brief",
      label: "Copy Project Brief",
      icon: FileText,
      onClick: onCopyBrief,
    },
    {
      id: "questions",
      label: "Copy Client Questions",
      icon: MessageSquareText,
      onClick: onCopyQuestions,
    },
    {
      id: "complete",
      label: "Copy Complete Analysis",
      icon: ClipboardCopy,
      onClick: onCopyComplete,
    },
    {
      id: "original",
      label: "Copy Original Request",
      icon: ScrollText,
      onClick: onCopyOriginal,
    },
  ];

  return (
    <div className="panel flex flex-col gap-3 p-3.5 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {buttons.map((b) => {
          const Icon = lastCopied === b.id ? Check : b.icon;
          const active = lastCopied === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={b.onClick}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "border-line-strong bg-canvas-subtle text-slate-200 hover:border-sky-400/40 hover:bg-canvas-hover hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {active ? "Copied!" : b.label}
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-1 self-start rounded-lg border border-line bg-canvas p-0.5 sm:self-auto">
        {(["markdown", "plain"] as const).map((fmt) => (
          <button
            key={fmt}
            type="button"
            onClick={() => onFormatChange(fmt)}
            className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              format === fmt
                ? "bg-sky-500/15 text-sky-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {fmt === "markdown" ? "Markdown" : "Plain Text"}
          </button>
        ))}
      </div>
    </div>
  );
}
