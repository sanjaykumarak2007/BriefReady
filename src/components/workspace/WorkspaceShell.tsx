"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Download,
  FileText,
  GitCompareArrows,
  MessageSquareText,
  Printer,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  buildBriefSections,
  buildDeliverables,
  diffBriefSections,
} from "@/lib/brief-builder";
import { copyToClipboard } from "@/lib/clipboard";
import {
  formatBrief,
  formatCompleteAnalysis,
  formatQuestions,
  type ExportFormat,
} from "@/lib/formatters";
import { SAMPLE_REQUESTS, type SampleRequest } from "@/lib/samples";
import type {
  AnalysisResult,
  BriefSection,
  ClientQuestion,
  ConfirmedRequirement,
  DeliverableItem,
  MissingInformationItem,
  ReanalysisDiff,
  UnclearRequirement,
} from "@/lib/types";
import { createId } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { HelpModal } from "@/components/ui/HelpModal";
import { AnalysisLoadingSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { Badge } from "@/components/ui/Badge";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { SamplePicker } from "./SamplePicker";
import { InputEditor } from "./InputEditor";
import { OriginalRequestPanel } from "./OriginalRequestPanel";
import { AuditResultsPanel } from "./AuditResultsPanel";
import { BriefEditorPanel } from "./BriefEditorPanel";
import { DeliverablesPanel } from "./DeliverablesPanel";
import { QuestionsPanel } from "./QuestionsPanel";
import { ReanalysisPanel } from "./ReanalysisPanel";
import { CopyExportBar } from "./CopyExportBar";

type WorkspaceTab =
  | "audit"
  | "brief"
  | "deliverables"
  | "questions"
  | "reanalyze";

interface ReanalyzeApiResponse {
  summary: string;
  newlyConfirmed: ConfirmedRequirement[];
  newlyUnclear: UnclearRequirement[];
  answeredQuestions: Array<{
    questionId: string;
    evidenceQuote: string;
    explanation: string;
  }>;
  resolvedMissingKeys: string[];
  followUpQuestions: ClientQuestion[];
  diff: Omit<
    ReanalysisDiff,
    "replyId" | "newlyConfirmedIds" | "newlyUnclearIds" | "updatedSectionKeys"
  >;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function slugifyFilename(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "project-brief";
}

function triggerFileDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function WorkspaceShell() {
  const searchParams = useSearchParams();
  const { notify } = useToast();

  const [inputText, setInputText] = useState("");
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [reanalyzeError, setReanalyzeError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("audit");
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("markdown");
  const [lastCopied, setLastCopied] = useState<string | null>(null);

  const [serverMode, setServerMode] = useState<"ai" | "manual" | "checking">(
    "checking"
  );
  const [samplesOpen, setSamplesOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const loadedParamRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  // Check server AI configuration without exposing secrets
  // Warn before a refresh or tab close discards unsaved work
  useEffect(() => {
    if (!inputText.trim() && !analysis) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [inputText, analysis]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { mode?: "ai" | "manual" } | null) => {
        if (!mounted) return;
        setServerMode(data?.mode === "ai" ? "ai" : "manual");
      })
      .catch(() => {
        if (mounted) setServerMode("manual");
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Load sample from URL query parameter (?sample=bakery-ecommerce)
  useEffect(() => {
    const sampleId = searchParams.get("sample");
    if (!sampleId || loadedParamRef.current === sampleId) return;
    const found = SAMPLE_REQUESTS.find((s) => s.id === sampleId);
    if (found) {
      loadedParamRef.current = sampleId;
      setInputText(found.requestText);
      setSelectedSampleId(found.id);
      notify(`Loaded sample: ${found.title}`, {
        description: "Click \"Analyze Request\" to run the full scoping workflow.",
        variant: "info",
      });
    }
  }, [searchParams, notify]);

  const activeSample = useMemo(
    () => SAMPLE_REQUESTS.find((s) => s.id === selectedSampleId),
    [selectedSampleId]
  );

  // Push snapshot to undo history before mutations
  const commitUpdate = useCallback(
    (updater: (prev: AnalysisResult) => AnalysisResult) => {
      setAnalysis((prev) => {
        if (!prev) return prev;
        setHistory((h) => [...h.slice(-14), prev]);
        return updater(prev);
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((prevHistory) => {
      if (prevHistory.length === 0) return prevHistory;
      const last = prevHistory[prevHistory.length - 1];
      if (last) setAnalysis(last);
      notify("Undid last change", { variant: "info", durationMs: 2000 });
      return prevHistory.slice(0, -1);
    });
  }, [notify]);

  const handleSelectSample = useCallback(
    (sample: SampleRequest) => {
      setAnalysis(null);
      setHistory([]);
      setActiveQuote(null);
      setActiveTab("audit");
      setInputText(sample.requestText);
      setSelectedSampleId(sample.id);
      setAnalyzeError(null);
      setReanalyzeError(null);
      notify(`Loaded "${sample.title}"`, {
        description: "Click Analyze Request to inspect confirmed, unclear, and missing items.",
        variant: "info",
      });
    },
    [notify]
  );

  const handleAnalyze = useCallback(async () => {
    if (submittingRef.current || isAnalyzing) return;
    const trimmed = inputText.trim();
    if (!trimmed) {
      setAnalyzeError("Please paste a client project request before analyzing.");
      return;
    }

    submittingRef.current = true;
    setIsAnalyzing(true);
    setAnalyzeError(null);
    setReanalyzeError(null);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 32000);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ request: inputText }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data) {
        const message =
          (data as { error?: string } | null)?.error ??
          "Could not analyze the request. Please try again.";
        setAnalyzeError(message);
        notify("Analysis failed", { description: message, variant: "error" });
        return;
      }

      const result = data as AnalysisResult;
      setAnalysis(result);
      setHistory([]);
      setActiveTab("audit");
      setServerMode(result.meta.mode);

      notify(
        result.meta.mode === "ai"
          ? "Analysis complete (AI verified)"
          : "Analysis complete (Manual Checklist Mode)",
        {
          description: `${result.confirmed.length} confirmed, ${result.unclear.length} unclear, ${result.missing.length} missing.`,
          variant: result.meta.mode === "ai" ? "success" : "warning",
        }
      );
    } catch (err) {
      const message =
        err instanceof Error && err.name === "AbortError"
          ? "Request timed out. Please retry."
          : "Network error while analyzing request. Please check your connection and retry.";
      setAnalyzeError(message);
      notify("Unable to reach analysis service", {
        description: message,
        variant: "error",
      });
    } finally {
      window.clearTimeout(timeout);
      setIsAnalyzing(false);
      submittingRef.current = false;
    }
  }, [inputText, isAnalyzing, notify]);

  const handleReanalyze = useCallback(
    async (replyText: string): Promise<boolean> => {
      if (!analysis || isReanalyzing) return false;
      setIsReanalyzing(true);
      setReanalyzeError(null);

      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 32000);

      try {
        const res = await fetch("/api/reanalyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            originalRequest: analysis.originalRequest,
            clientReply: replyText,
            existingQuestions: analysis.questions.map((q) => ({
              id: q.id,
              question: q.question,
              category: q.category,
              answered: q.answered,
            })),
            existingMissingKeys: analysis.missing
              .filter((m) => !m.resolved)
              .map((m) => m.key),
            existingConfirmedTitles: analysis.confirmed.map((c) => c.title),
          }),
        });

        const data = await res.json().catch(() => null);
        if (!res.ok || !data) {
          setReanalyzeError(
            (data as { error?: string } | null)?.error ??
              "Could not analyze client reply."
          );
          return false;
        }

        const payload = data as ReanalyzeApiResponse;
        const replyId = createId("reply");

        commitUpdate((prev) => {
          const answeredMap = new Map(
            payload.answeredQuestions.map((a) => [a.questionId, a])
          );
          const resolvedMissingSet = new Set(payload.resolvedMissingKeys);

          const nextConfirmed = [...prev.confirmed, ...payload.newlyConfirmed];
          const nextUnclear = [...prev.unclear, ...payload.newlyUnclear];
          const nextMissing = prev.missing.map((m) =>
            resolvedMissingSet.has(m.key)
              ? {
                  ...m,
                  resolved: true,
                  resolutionNote: "Resolved from client reply",
                }
              : m
          );

          const existingQIds = new Set(prev.questions.map((q) => q.id));
          const updatedQuestions = prev.questions.map((q) => {
            const ans = answeredMap.get(q.id);
            if (!ans) return q;
            return {
              ...q,
              answered: true,
              answerQuote: ans.evidenceQuote,
            };
          });
          const mergedQuestions = [
            ...updatedQuestions,
            ...payload.followUpQuestions.filter((fq) => !existingQIds.has(fq.id)),
          ];

          const customSections = prev.briefSections.filter((s) => s.isCustom);
          const rebuiltCoreSections = buildBriefSections({
            projectTitle: prev.projectTitle,
            projectOverview: prev.projectOverview,
            confirmed: nextConfirmed,
            unclear: nextUnclear,
            missing: nextMissing,
            questions: mergedQuestions,
          });
          const rebuiltSections = [...rebuiltCoreSections, ...customSections];

          const updatedSectionKeys = diffBriefSections(
            prev.briefSections,
            rebuiltSections
          );

          // Append newly confirmed reply items as deliverables without losing existing checked state
          const newDeliverables = buildDeliverables(
            payload.newlyConfirmed,
            []
          ).filter((d) => d.kind === "confirmed");

          const diff: ReanalysisDiff = {
            ...payload.diff,
            replyId,
            newlyConfirmedIds: payload.newlyConfirmed.map((c) => c.id),
            newlyUnclearIds: payload.newlyUnclear.map((u) => u.id),
            updatedSectionKeys,
          };

          return {
            ...prev,
            confirmed: nextConfirmed,
            unclear: nextUnclear,
            missing: nextMissing,
            questions: mergedQuestions,
            briefSections: rebuiltSections,
            deliverables: [...prev.deliverables, ...newDeliverables],
            replies: [
              ...prev.replies,
              {
                id: replyId,
                text: replyText,
                analyzedAt: diff.analyzedAt,
                diff,
              },
            ],
            latestDiff: diff,
          };
        });

        notify("Re-analysis complete", {
          description: `${payload.newlyConfirmed.length} new confirmed · ${payload.answeredQuestions.length} question(s) resolved.`,
          variant: payload.diff.mode === "ai" ? "success" : "warning",
        });
        return true;
      } catch (err) {
        const message =
          err instanceof Error && err.name === "AbortError"
            ? "Reply analysis timed out. Your reply text was preserved — please retry."
            : "Network error while re-analyzing the client reply. Your reply text was preserved — please retry.";
        setReanalyzeError(message);
        return false;
      } finally {
        window.clearTimeout(timeout);
        setIsReanalyzing(false);
      }
    },
    [analysis, isReanalyzing, commitUpdate, notify]
  );

  const handleCopy = useCallback(
    async (id: string, label: string, text: string) => {
      const ok = await copyToClipboard(text);
      if (ok) {
        setLastCopied(id);
        notify(`Copied ${label}`, {
          description:
            exportFormat === "markdown"
              ? "Formatted as Markdown."
              : "Formatted as clean plain text.",
          variant: "success",
          durationMs: 2200,
        });
        window.setTimeout(() => {
          setLastCopied((curr) => (curr === id ? null : curr));
        }, 2200);
      } else {
        notify("Clipboard access blocked", {
          description: "Please allow clipboard permissions in your browser.",
          variant: "error",
        });
      }
    },
    [exportFormat, notify]
  );

  const handleResetWorkspace = useCallback(() => {
    setAnalysis(null);
    setHistory([]);
    setInputText("");
    setSelectedSampleId(null);
    setAnalyzeError(null);
    setReanalyzeError(null);
    setActiveTab("audit");
    setActiveQuote(null);
    setResetConfirmOpen(false);
    notify("Workspace cleared", {
      description: "Session data has been wiped.",
      variant: "info",
    });
  }, [notify]);

  const handleRebuildBrief = useCallback(() => {
    if (!analysis) return;
    commitUpdate((prev) => {
      const customSections = prev.briefSections.filter((s) => s.isCustom);
      const coreSections = buildBriefSections({
        projectTitle: prev.projectTitle,
        projectOverview: prev.projectOverview,
        confirmed: prev.confirmed,
        unclear: prev.unclear,
        missing: prev.missing,
        questions: prev.questions,
      });
      return {
        ...prev,
        briefSections: [...coreSections, ...customSections],
      };
    });
    notify("Rebuilt brief from current audit", { variant: "success" });
  }, [analysis, commitUpdate, notify]);

  const openMissingCount = analysis
    ? analysis.missing.filter((m) => !m.resolved).length
    : 0;
  const openQuestionsCount = analysis
    ? analysis.questions.filter((q) => !q.answered).length
    : 0;

  const tabs: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof CheckCircle2;
    badge?: number;
  }> = [
    {
      id: "audit",
      label: "Audit",
      icon: CheckCircle2,
      badge: analysis ? analysis.confirmed.length + analysis.unclear.length : undefined,
    },
    { id: "brief", label: "Brief", icon: FileText },
    {
      id: "deliverables",
      label: "Checklist",
      icon: CheckSquare,
      badge: analysis?.deliverables.length,
    },
    {
      id: "questions",
      label: "Questions",
      icon: MessageSquareText,
      badge: openQuestionsCount || undefined,
    },
    {
      id: "reanalyze",
      label: "Client Reply",
      icon: GitCompareArrows,
      badge: analysis?.replies.length || undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <WorkspaceHeader
        projectTitle={analysis?.projectTitle}
        serverMode={serverMode}
        activeMode={analysis?.meta.mode}
        canUndo={history.length > 0}
        hasAnalysis={Boolean(analysis)}
        onUndo={handleUndo}
        onOpenSamples={() => setSamplesOpen(true)}
        onNewAnalysis={() => {
          if (analysis || inputText.trim().length > 0) {
            setResetConfirmOpen(true);
          }
        }}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {/* Top welcome / input phase */}
        {!analysis && !isAnalyzing ? (
          <div className="mx-auto max-w-4xl space-y-6 py-4">
            <div className="space-y-2 text-center sm:text-left">
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Audit a client request before you build
              </h1>
              <p className="text-sm text-slate-400">
                Paste any vague message or pick a sample below. BriefReady separates what is confirmed, unclear, and missing — linking every claim to exact source quotes.
              </p>
            </div>

            <InputEditor
              value={inputText}
              onChange={(val) => {
                setInputText(val);
                if (analyzeError) setAnalyzeError(null);
              }}
              onAnalyze={handleAnalyze}
              onClear={() => {
                setInputText("");
                setSelectedSampleId(null);
                setAnalyzeError(null);
              }}
              onOpenSamples={() => setSamplesOpen(true)}
              isLoading={isAnalyzing}
              error={analyzeError}
            />

            {/* Quick sample strip */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Start Samples
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {SAMPLE_REQUESTS.slice(0, 3).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSample(s)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      selectedSampleId === s.id
                        ? "border-sky-400/50 bg-sky-500/10"
                        : "border-line bg-canvas-surface hover:border-line-strong"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {s.title}
                      </span>
                      <Badge
                        variant={
                          s.ambiguity === "High" ? "missing" : "unclear"
                        }
                      >
                        {s.ambiguity}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                      {s.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Loading state */}
        {isAnalyzing ? (
          <div className="mx-auto max-w-4xl py-6">
            <div className="mb-4 flex items-center gap-2 text-sm text-sky-300">
              <span className="h-2 w-2 animate-ping rounded-full bg-sky-400" />
              Extracting requirements, checking quotes against source text, and running scope checklist…
            </div>
            <AnalysisLoadingSkeleton />
          </div>
        ) : null}

        {/* Active Split-Pane Workspace */}
        {analysis && !isAnalyzing ? (
          <div className="space-y-5">
            {/* Mode / Fallback Banner */}
            {analysis.meta.mode === "manual" ? (
              <div
                role="status"
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-4 py-3 text-xs text-amber-100"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-semibold text-amber-200">
                      Manual Analysis Mode (Deterministic Fallback)
                    </p>
                    <p className="mt-0.5 text-amber-100/85">
                      {analysis.meta.fallbackReason} Results below are generated from the fixed scope checklist, negation guard, and vague-word lexicon — not AI.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  className="rounded-md border border-amber-400/40 px-2.5 py-1 font-medium text-amber-100 hover:bg-amber-500/20"
                >
                  Retry AI
                </button>
              </div>
            ) : null}

            {/* Warnings from quote verification / negation checker */}
            {analysis.meta.warnings.length > 0 && analysis.meta.mode === "ai" ? (
              <div className="rounded-xl border border-sky-500/25 bg-sky-500/[0.06] px-4 py-2.5 text-xs text-sky-200">
                {analysis.meta.warnings.map((w, i) => (
                  <p key={i}>• {w}</p>
                ))}
              </div>
            ) : null}

            {/* Summary KPI row */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="panel flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Confirmed
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-semibold text-emerald-400">
                    {analysis.confirmed.length}
                  </p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-emerald-500/70" />
              </div>

              <div className="panel flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Unclear Terms
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-semibold text-amber-400">
                    {analysis.unclear.length}
                  </p>
                </div>
                <AlertTriangle className="h-5 w-5 text-amber-500/70" />
              </div>

              <div className="panel flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Missing Gaps
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-semibold text-rose-400">
                    {openMissingCount}
                  </p>
                </div>
                <AlertCircle className="h-5 w-5 text-rose-500/70" />
              </div>

              <div className="panel flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Open Questions
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-semibold text-sky-400">
                    {openQuestionsCount}
                  </p>
                </div>
                <MessageSquareText className="h-5 w-5 text-sky-500/70" />
              </div>
            </div>

            {/* Copy & Export Toolbar */}
            <CopyExportBar
              format={exportFormat}
              onFormatChange={setExportFormat}
              lastCopied={lastCopied}
              onCopyBrief={() =>
                handleCopy(
                  "brief",
                  "project brief",
                  formatBrief(analysis, exportFormat)
                )
              }
              onCopyQuestions={() =>
                handleCopy(
                  "questions",
                  "client questions",
                  formatQuestions(analysis.questions, exportFormat)
                )
              }
              onCopyComplete={() =>
                handleCopy(
                  "complete",
                  "complete analysis",
                  formatCompleteAnalysis(analysis, exportFormat)
                )
              }
              onCopyOriginal={() =>
                handleCopy(
                  "original",
                  "original request",
                  analysis.originalRequest
                )
              }
            />

            {/* Quick File Download, PDF Print & Client Message Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-slate-400">
                Client-ready actions
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const ext = exportFormat === "markdown" ? "md" : "txt";
                    const name = `${slugifyFilename(analysis.projectTitle)}-brief.${ext}`;
                    triggerFileDownload(name, formatBrief(analysis, exportFormat));
                    notify(`Downloaded ${name}`, { variant: "success", durationMs: 2200 });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5 text-sky-400" />
                  Download Brief (.{exportFormat === "markdown" ? "md" : "txt"})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const printWin = window.open("", "_blank", "noopener,noreferrer");
                    if (!printWin) {
                      notify("Popup blocked — allow popups to print or save as PDF.", {
                        variant: "error",
                        durationMs: 3000,
                      });
                      return;
                    }
                    const title = escapeHtml(analysis.projectTitle || "Project Brief");
                    const body = escapeHtml(formatBrief(analysis, "plain"));
                    printWin.document.write(
                      `<!doctype html><html><head><meta charset="utf-8" /><title>${title} — BriefReady</title><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:780px;margin:32px auto;padding:0 24px;color:#111827;line-height:1.55;}h1{font-size:22px;margin:0 0 6px;}p.meta{color:#6b7280;font-size:12px;margin:0 0 20px;border-bottom:1px solid #e5e7eb;padding-bottom:12px;}pre{white-space:pre-wrap;word-wrap:break-word;font-family:inherit;font-size:14px;margin:0;}</style></head><body><h1>${title}</h1><p class="meta">Generated with BriefReady · Source-verified project brief</p><pre>${body}</pre></body></html>`
                    );
                    printWin.document.close();
                    printWin.focus();
                    printWin.print();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5 text-emerald-400" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const openQs = analysis.questions
                      .filter((q) => !q.answered)
                      .slice(0, 5);
                    if (openQs.length === 0) {
                      notify("All questions are already marked answered.", {
                        variant: "info",
                        durationMs: 2200,
                      });
                      return;
                    }
                    const lines = openQs.map((q, idx) => `${idx + 1}. ${q.question}`);
                    const msg = [
                      "Hi, thanks for sharing your project details!",
                      "Before I send an accurate timeline and quote, could you quickly clarify a few points?",
                      "",
                      ...lines,
                      "",
                      "Once you share these details, I'll finalize the project brief and next steps.",
                    ].join("\n");
                    handleCopy("ready-msg", "ready-to-send client message", msg);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 font-medium text-sky-200 transition hover:bg-sky-500/20"
                >
                  <Send className="h-3.5 w-3.5 text-sky-400" />
                  Copy Client Message
                </button>
              </div>
            </div>

            {/* Split-pane main grid */}
            <div className="grid min-w-0 gap-5 lg:grid-cols-12 lg:items-start">
              {/* Left sticky pane: Read-only Original Request + quick facts */}
              <div className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:col-span-4">
                <OriginalRequestPanel
                  originalRequest={analysis.originalRequest}
                  confirmed={analysis.confirmed}
                  unclear={analysis.unclear}
                  activeQuote={activeQuote}
                  onCopyOriginal={() =>
                    handleCopy(
                      "original",
                      "original request",
                      analysis.originalRequest
                    )
                  }
                />

                {/* Compact verification stats */}
                <div className="panel p-4 text-xs">
                  <p className="font-semibold uppercase tracking-wider text-slate-400 text-[11px]">
                    Verification Summary
                  </p>
                  <dl className="mt-3 space-y-2">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Engine</dt>
                      <dd className="font-medium text-slate-200">
                        {analysis.meta.provider}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Exact quote matches</dt>
                      <dd className="font-mono text-emerald-300">
                        {analysis.meta.exactQuotes}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Normalized matches</dt>
                      <dd className="font-mono text-sky-300">
                        {analysis.meta.normalizedQuotes}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Unverified quarantined</dt>
                      <dd className="font-mono text-slate-300">
                        {analysis.meta.unverifiedQuotes}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Negations guarded</dt>
                      <dd className="font-mono text-amber-300">
                        {analysis.meta.negationsDetected}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Right pane: tabbed workflow */}
              <div className="min-w-0 space-y-4 lg:col-span-8">
                {/* Accessible tab bar */}
                <div
                  role="tablist"
                  aria-label="Workspace views"
                  className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-canvas-elevated p-1"
                >
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                        {tab.badge !== undefined ? (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                              active
                                ? "bg-sky-400/20 text-sky-200"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {tab.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Active panel */}
                {activeTab === "audit" ? (
                  <AuditResultsPanel
                    originalRequest={analysis.originalRequest}
                    confirmed={analysis.confirmed}
                    unclear={analysis.unclear}
                    unverified={analysis.unverified}
                    missing={analysis.missing}
                    onHoverQuote={setActiveQuote}
                    onUpdateConfirmed={(items: ConfirmedRequirement[]) =>
                      commitUpdate((prev) => ({ ...prev, confirmed: items }))
                    }
                    onUpdateUnclear={(items: UnclearRequirement[]) =>
                      commitUpdate((prev) => ({ ...prev, unclear: items }))
                    }
                    onUpdateMissing={(items: MissingInformationItem[]) =>
                      commitUpdate((prev) => ({ ...prev, missing: items }))
                    }
                    onNotify={(msg) =>
                      notify(msg, { variant: "success", durationMs: 2000 })
                    }
                  />
                ) : null}

                {activeTab === "brief" ? (
                  <BriefEditorPanel
                    projectTitle={analysis.projectTitle}
                    sections={analysis.briefSections}
                    onUpdateTitle={(title) =>
                      commitUpdate((prev) => ({
                        ...prev,
                        projectTitle: title,
                        briefSections: prev.briefSections.map((s) =>
                          s.key === "project_title"
                            ? {
                                ...s,
                                content: title || "To be confirmed",
                                isTbc:
                                  !title.trim() ||
                                  title.trim().toLowerCase() === "to be confirmed",
                              }
                            : s
                        ),
                      }))
                    }
                    onUpdateSections={(sections: BriefSection[]) =>
                      commitUpdate((prev) => ({
                        ...prev,
                        briefSections: sections,
                      }))
                    }
                    onResetBrief={handleRebuildBrief}
                    onNotify={(msg) =>
                      notify(msg, { variant: "success", durationMs: 2000 })
                    }
                  />
                ) : null}

                {activeTab === "deliverables" ? (
                  <DeliverablesPanel
                    deliverables={analysis.deliverables}
                    onUpdate={(items: DeliverableItem[]) =>
                      commitUpdate((prev) => ({ ...prev, deliverables: items }))
                    }
                    onNotify={(msg) =>
                      notify(msg, { variant: "success", durationMs: 2000 })
                    }
                  />
                ) : null}

                {activeTab === "questions" ? (
                  <QuestionsPanel
                    questions={analysis.questions}
                    format={exportFormat}
                    onUpdate={(items: ClientQuestion[]) =>
                      commitUpdate((prev) => ({ ...prev, questions: items }))
                    }
                    onNotify={(msg, variant = "success") =>
                      notify(msg, { variant, durationMs: 2200 })
                    }
                  />
                ) : null}

                {activeTab === "reanalyze" ? (
                  <ReanalysisPanel
                    originalRequest={analysis.originalRequest}
                    openQuestionCount={openQuestionsCount}
                    replies={analysis.replies}
                    latestDiff={analysis.latestDiff}
                    sampleReply={activeSample?.sampleReply}
                    isLoading={isReanalyzing}
                    error={reanalyzeError}
                    onSubmitReply={handleReanalyze}
                  />
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <SamplePicker
        open={samplesOpen}
        onClose={() => setSamplesOpen(false)}
        onSelect={handleSelectSample}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Start a new analysis?"
        description="This will clear the current request, audit results, edits, and any client replies from this session. Nothing is saved on our servers."
        confirmLabel="Clear & Start Over"
        destructive
        onConfirm={handleResetWorkspace}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
