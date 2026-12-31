"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Pencil,
  Plus,
  Quote,
  Trash2,
} from "lucide-react";
import type { ClientQuestion, QuestionCategory } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { createId, formatCategoryLabel } from "@/lib/utils";
import { copyToClipboard } from "@/lib/clipboard";
import { formatQuestions, type ExportFormat } from "@/lib/formatters";

interface QuestionsPanelProps {
  questions: ClientQuestion[];
  format: ExportFormat;
  onUpdate: (items: ClientQuestion[]) => void;
  onNotify: (msg: string, variant?: "success" | "error") => void;
}

export function QuestionsPanel({
  questions,
  format,
  onUpdate,
  onNotify,
}: QuestionsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newCategory, setNewCategory] = useState<QuestionCategory>("scope");
  const [showAll, setShowAll] = useState(false);

  const sorted = [...questions].sort((a, b) => a.priority - b.priority);
  const topFive = sorted.slice(0, 5);
  const rest = sorted.slice(5);
  const answeredCount = questions.filter((q) => q.answered).length;

  const normalizePriorities = (list: ClientQuestion[]) =>
    list.map((q, idx) => ({ ...q, priority: idx + 1 }));

  const move = (id: string, dir: -1 | 1) => {
    const idx = sorted.findIndex((q) => q.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    const next = [...sorted];
    const [moved] = next.splice(idx, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    onUpdate(normalizePriorities(next));
  };

  const toggleAnswered = (id: string) => {
    onUpdate(
      sorted.map((q) => (q.id === id ? { ...q, answered: !q.answered } : q))
    );
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onUpdate(
      sorted.map((q) =>
        q.id === id ? { ...q, question: editText.trim() } : q
      )
    );
    setEditingId(null);
    onNotify("Updated question");
  };

  const addManual = () => {
    if (!newQuestion.trim()) return;
    onUpdate(
      normalizePriorities([
        ...sorted,
        {
          id: createId("q"),
          question: newQuestion.trim(),
          category: newCategory,
          priority: sorted.length + 1,
          rationale: "Added manually by reviewer.",
          answered: false,
          origin: "manual",
        },
      ])
    );
    setNewQuestion("");
    onNotify("Added client question");
  };

  const copySingle = async (q: ClientQuestion) => {
    const ok = await copyToClipboard(q.question);
    onNotify(
      ok ? "Copied question" : "Could not copy — check browser permissions",
      ok ? "success" : "error"
    );
  };

  const copyBatch = async (topFiveOnly: boolean) => {
    const text = formatQuestions(sorted, format, { topFiveOnly });
    const ok = await copyToClipboard(text);
    onNotify(
      ok
        ? topFiveOnly
          ? "Copied top 5 client questions"
          : "Copied all client questions"
        : "Could not copy — check browser permissions",
      ok ? "success" : "error"
    );
  };

  const renderCard = (q: ClientQuestion, idx: number, total: number) => {
    const isEditing = editingId === q.id;
    return (
      <div
        key={q.id}
        className={`rounded-xl border p-4 transition-colors ${
          q.answered
            ? "border-emerald-500/20 bg-emerald-500/[0.04]"
            : "border-line bg-canvas-surface hover:border-line-strong"
        }`}
      >
        {isEditing ? (
          <div className="space-y-2">
            <textarea
              rows={2}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="input-field py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="btn-ghost px-2.5 py-1 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => saveEdit(q.id)}
                className="btn-primary px-3 py-1 text-xs"
              >
                <Check className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleAnswered(q.id)}
                  aria-label={
                    q.answered ? "Mark question unanswered" : "Mark question answered"
                  }
                  className="text-slate-400 hover:text-emerald-400"
                >
                  {q.answered ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                  ) : (
                    <Circle className="h-4.5 w-4.5" />
                  )}
                </button>
                <span className="font-mono text-[10px] font-semibold text-slate-500">
                  #{q.priority}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant={
                      q.category === "critical_blocker" ? "missing" : "accent"
                    }
                  >
                    {formatCategoryLabel(q.category)}
                  </Badge>
                  {q.answered ? <Badge variant="confirmed">Answered</Badge> : null}
                  {q.origin === "reply_check" ? (
                    <Badge variant="reply">Follow-up</Badge>
                  ) : q.origin === "manual" ? (
                    <Badge variant="neutral">Manual</Badge>
                  ) : null}
                </div>

                <p
                  className={`mt-2 text-sm font-medium leading-snug break-words ${
                    q.answered ? "text-slate-400 line-through" : "text-white"
                  }`}
                >
                  {q.question}
                </p>

                <p className="mt-1 text-xs text-slate-400 break-words">{q.rationale}</p>

                {q.answerQuote ? (
                  <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1.5 font-mono text-[11px] text-emerald-200 break-words">
                    <Quote className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                    <span>Reply evidence: &ldquo;{q.answerQuote}&rdquo;</span>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-1 border-t border-line pt-2 sm:justify-start sm:border-t-0 sm:pt-0">
              <button
                type="button"
                onClick={() => move(q.id, -1)}
                disabled={idx === 0}
                aria-label="Move question up"
                className="rounded p-1.5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-30 sm:p-1"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(q.id, 1)}
                disabled={idx === total - 1}
                aria-label="Move question down"
                className="rounded p-1.5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-30 sm:p-1"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => copySingle(q)}
                aria-label="Copy question"
                className="rounded p-1.5 text-slate-400 hover:bg-white/10 hover:text-sky-300 sm:p-1"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(q.id);
                  setEditText(q.question);
                }}
                aria-label="Edit question"
                className="rounded p-1.5 text-slate-400 hover:bg-white/10 hover:text-white sm:p-1"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdate(
                    normalizePriorities(sorted.filter((x) => x.id !== q.id))
                  );
                  onNotify("Deleted question");
                }}
                aria-label="Delete question"
                className="rounded p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 sm:p-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas-elevated/80 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Prioritized Client Questions
          </h3>
          <p className="text-xs text-slate-400">
            {answeredCount} of {sorted.length} answered · Send the top 5 first to avoid overwhelming your client.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyBatch(true)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Top 5
          </button>
          <button
            type="button"
            onClick={() => copyBatch(false)}
            className="btn-primary px-3 py-1.5 text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy All
          </button>
        </div>
      </div>

      {/* Top 5 */}
      <section className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-sky-400">
          Top 5 Most Important
        </h4>
        {topFive.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line-strong p-5 text-center text-xs text-slate-400">
            No clarification questions yet.
          </p>
        ) : (
          topFive.map((q, i) => renderCard(q, i, sorted.length))
        )}
      </section>

      {/* Additional questions */}
      {rest.length > 0 ? (
        <section className="space-y-2.5">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white"
          >
            {showAll
              ? `Hide additional questions (${rest.length})`
              : `Show ${rest.length} additional question(s)`}
          </button>
          {showAll ? (
            <div className="space-y-2.5">
              {rest.map((q, i) => renderCard(q, i + 5, sorted.length))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Add manual question */}
      <div className="rounded-xl border border-line bg-canvas-elevated/80 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-slate-200">
          Add Custom Question
        </p>
        <div className="grid gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addManual();
            }}
            placeholder="Write a specific question for the client..."
            className="input-field py-2 text-xs sm:col-span-8"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as QuestionCategory)}
            className="input-field py-2 text-xs sm:col-span-4"
          >
            <option value="critical_blocker">Critical Blocker</option>
            <option value="scope">Scope Clarification</option>
            <option value="timeline">Timeline</option>
            <option value="budget">Budget</option>
            <option value="technical">Technical</option>
            <option value="content">Content &amp; Assets</option>
            <option value="design">Design Preferences</option>
            <option value="acceptance">Acceptance Criteria</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addManual}
            disabled={!newQuestion.trim()}
            className="btn-secondary px-3.5 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Question
          </button>
        </div>
      </div>
    </div>
  );
}
