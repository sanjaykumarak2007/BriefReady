"use client";

import {
  BookOpen,
  Cpu,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Undo2,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Tooltip } from "@/components/ui/Tooltip";

interface WorkspaceHeaderProps {
  projectTitle?: string;
  serverMode: "ai" | "manual" | "checking";
  activeMode?: "ai" | "manual";
  canUndo: boolean;
  hasAnalysis: boolean;
  onUndo: () => void;
  onOpenSamples: () => void;
  onNewAnalysis: () => void;
  onOpenHelp: () => void;
}

export function WorkspaceHeader({
  projectTitle,
  serverMode,
  activeMode,
  canUndo,
  hasAnalysis,
  onUndo,
  onOpenSamples,
  onNewAnalysis,
  onOpenHelp,
}: WorkspaceHeaderProps) {
  const effectiveMode = activeMode ?? (serverMode === "checking" ? undefined : serverMode);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-14 max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Logo href="/" size="sm" />
          <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true" />
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-medium text-white">
              {projectTitle && projectTitle !== "To be confirmed"
                ? projectTitle
                : "Project Scoping Workspace"}
            </p>
            <p className="text-[11px] text-slate-400">
              Session-only · No login required
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {effectiveMode === "ai" ? (
            <Tooltip label="Server-side Gemini API configured">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                <Cpu className="h-3 w-3" />
                AI Mode
              </span>
            </Tooltip>
          ) : effectiveMode === "manual" ? (
            <Tooltip label="Deterministic checklist & vague-word fallback">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                <span className="hidden sm:inline">Manual Checklist Mode</span>
                <span className="sm:hidden">Manual Mode</span>
              </span>
            </Tooltip>
          ) : null}

          {hasAnalysis && canUndo ? (
            <Tooltip label="Undo last edit">
              <button
                type="button"
                onClick={onUndo}
                className="btn-ghost px-2.5 py-1.5 text-xs"
                aria-label="Undo last edit"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Undo</span>
              </button>
            </Tooltip>
          ) : null}

          <button
            type="button"
            onClick={onOpenSamples}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">Sample Requests</span>
            <span className="sm:hidden">Samples</span>
          </button>

          <button
            type="button"
            onClick={onNewAnalysis}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Analysis</span>
            <span className="sm:hidden">New</span>
          </button>

          <Tooltip label="Help & privacy details">
            <button
              type="button"
              onClick={onOpenHelp}
              className="btn-ghost p-2"
              aria-label="Open help and instructions"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
