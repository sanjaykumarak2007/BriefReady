"use client";

import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  Quote,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import type {
  ConfirmedRequirement,
  MissingInformationItem,
  RequirementCategory,
  UnclearRequirement,
} from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { verifySourceQuote } from "@/lib/quote-verifier";
import { createId, formatCategoryLabel } from "@/lib/utils";

interface AuditResultsPanelProps {
  originalRequest: string;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  unverified: ConfirmedRequirement[];
  missing: MissingInformationItem[];
  onHoverQuote: (quote: string | null) => void;
  onUpdateConfirmed: (items: ConfirmedRequirement[]) => void;
  onUpdateUnclear: (items: UnclearRequirement[]) => void;
  onUpdateMissing: (items: MissingInformationItem[]) => void;
  onNotify: (msg: string) => void;
}

export function AuditResultsPanel({
  originalRequest,
  confirmed,
  unclear,
  unverified,
  missing,
  onHoverQuote,
  onUpdateConfirmed,
  onUpdateUnclear,
  onUpdateMissing,
  onNotify,
}: AuditResultsPanelProps) {
  // Confirmed edit/add state
  const [editingConfirmedId, setEditingConfirmedId] = useState<string | null>(null);
  const [editConfirmedDraft, setEditConfirmedDraft] = useState({
    title: "",
    explanation: "",
  });
  const [addingConfirmed, setAddingConfirmed] = useState(false);
  const [newConfirmed, setNewConfirmed] = useState<{
    title: string;
    explanation: string;
    sourceQuote: string;
    category: RequirementCategory;
  }>({
    title: "",
    explanation: "",
    sourceQuote: "",
    category: "feature",
  });

  // Unclear edit state
  const [editingUnclearId, setEditingUnclearId] = useState<string | null>(null);
  const [editUnclearDraft, setEditUnclearDraft] = useState({
    phrase: "",
    reason: "",
    suggestedClarification: "",
  });

  // Missing resolution/add state
  const [editingMissingId, setEditingMissingId] = useState<string | null>(null);
  const [missingNoteDraft, setMissingNoteDraft] = useState("");
  const [addingMissing, setAddingMissing] = useState(false);
  const [newMissing, setNewMissing] = useState({
    label: "",
    description: "",
    impact: "high" as MissingInformationItem["impact"],
  });

  const openMissingCount = missing.filter((m) => !m.resolved).length;

  const saveConfirmedEdit = (id: string) => {
    if (!editConfirmedDraft.title.trim()) return;
    onUpdateConfirmed(
      confirmed.map((c) =>
        c.id === id
          ? {
              ...c,
              title: editConfirmedDraft.title.trim(),
              explanation: editConfirmedDraft.explanation.trim(),
              isEdited: true,
            }
          : c
      )
    );
    setEditingConfirmedId(null);
    onNotify("Updated confirmed requirement");
  };

  const addManualConfirmed = () => {
    if (!newConfirmed.title.trim()) return;
    const rawQuote = newConfirmed.sourceQuote.trim();
    const verified = rawQuote
      ? verifySourceQuote(originalRequest, rawQuote)
      : null;

    const item: ConfirmedRequirement = {
      id: createId("cf"),
      title: newConfirmed.title.trim(),
      explanation:
        newConfirmed.explanation.trim() || "Manually added during review.",
      category: newConfirmed.category,
      sourceQuote: verified
        ? verified.canonicalQuote
        : "Added manually by reviewer (no verbatim quote provided)",
      verificationStatus: verified ? verified.status : "unverified",
      span: verified?.span,
      origin: "manual",
    };
    onUpdateConfirmed([...confirmed, item]);
    setNewConfirmed({
      title: "",
      explanation: "",
      sourceQuote: "",
      category: "feature",
    });
    setAddingConfirmed(false);
    onNotify(
      verified && verified.status !== "unverified"
        ? "Added requirement (quote verified)"
        : "Added manual requirement (marked unverified)"
    );
  };

  const saveUnclearEdit = (id: string) => {
    if (!editUnclearDraft.phrase.trim()) return;
    onUpdateUnclear(
      unclear.map((u) =>
        u.id === id
          ? {
              ...u,
              phrase: editUnclearDraft.phrase.trim(),
              reason: editUnclearDraft.reason.trim(),
              suggestedClarification:
                editUnclearDraft.suggestedClarification.trim(),
              isEdited: true,
            }
          : u
      )
    );
    setEditingUnclearId(null);
    onNotify("Updated unclear requirement");
  };

  const saveMissingResolution = (id: string, resolved: boolean) => {
    onUpdateMissing(
      missing.map((m) =>
        m.id === id
          ? {
              ...m,
              resolved,
              resolutionNote: missingNoteDraft.trim() || m.resolutionNote,
            }
          : m
      )
    );
    setEditingMissingId(null);
    setMissingNoteDraft("");
    onNotify(resolved ? "Marked gap as resolved" : "Updated gap note");
  };

  const addManualMissing = () => {
    if (!newMissing.label.trim()) return;
    onUpdateMissing([
      ...missing,
      {
        id: createId("ms"),
        key: `custom_${Date.now()}`,
        label: newMissing.label.trim(),
        category: "other",
        description:
          newMissing.description.trim() || "Added manually for client follow-up.",
        impact: newMissing.impact,
        resolved: false,
      },
    ]);
    setNewMissing({ label: "", description: "", impact: "high" });
    setAddingMissing(false);
    onNotify("Added missing information item");
  };

  return (
    <div className="space-y-6">
      {/* A. Confirmed Requirements */}
      <section aria-labelledby="audit-confirmed-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
            <h3
              id="audit-confirmed-heading"
              className="text-sm font-semibold text-white"
            >
              Confirmed Requirements
            </h3>
            <Badge variant="confirmed">{confirmed.length}</Badge>
          </div>
          <button
            type="button"
            onClick={() => setAddingConfirmed((v) => !v)}
            className="btn-ghost px-2 py-1 text-xs text-emerald-300 hover:text-emerald-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Add item
          </button>
        </div>

        {addingConfirmed ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.05] p-4 space-y-2.5">
            <input
              type="text"
              value={newConfirmed.title}
              onChange={(e) =>
                setNewConfirmed({ ...newConfirmed, title: e.target.value })
              }
              placeholder="Requirement title (e.g., Store pickup option)"
              className="input-field py-2 text-xs"
            />
            <input
              type="text"
              value={newConfirmed.explanation}
              onChange={(e) =>
                setNewConfirmed({ ...newConfirmed, explanation: e.target.value })
              }
              placeholder="Brief explanation"
              className="input-field py-2 text-xs"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={newConfirmed.sourceQuote}
                onChange={(e) =>
                  setNewConfirmed({ ...newConfirmed, sourceQuote: e.target.value })
                }
                placeholder="Supporting quote (optional)"
                className="input-field py-2 text-xs"
              />
              <select
                value={newConfirmed.category}
                onChange={(e) =>
                  setNewConfirmed({
                    ...newConfirmed,
                    category: e.target.value as RequirementCategory,
                  })
                }
                className="input-field py-2 text-xs"
              >
                <option value="feature">Feature</option>
                <option value="page_module">Page / Module</option>
                <option value="content">Content</option>
                <option value="timeline">Timeline</option>
                <option value="budget">Budget</option>
                <option value="technical">Technical</option>
                <option value="design">Design</option>
                <option value="client_responsibility">Client Responsibility</option>
                <option value="developer_responsibility">Dev Responsibility</option>
                <option value="definition_of_done">Acceptance Criteria</option>
                <option value="constraint">Constraint</option>
                <option value="exclusion">Exclusion</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingConfirmed(false)}
                className="btn-ghost px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={addManualConfirmed}
                className="btn-primary px-3 py-1.5 text-xs"
              >
                Add Requirement
              </button>
            </div>
          </div>
        ) : null}

        {confirmed.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong bg-canvas-elevated/50 p-5 text-center text-xs text-slate-400">
            No confirmed requirements verified yet. Review the original request or add items manually.
          </div>
        ) : (
          <div className="space-y-2.5">
            {confirmed.map((item) => {
              const isEditing = editingConfirmedId === item.id;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => onHoverQuote(item.sourceQuote)}
                  onMouseLeave={() => onHoverQuote(null)}
                  className="rounded-xl border border-emerald-500/20 border-l-2 border-l-emerald-400 bg-canvas-surface p-4 transition-colors hover:border-emerald-500/40"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editConfirmedDraft.title}
                        onChange={(e) =>
                          setEditConfirmedDraft({
                            ...editConfirmedDraft,
                            title: e.target.value,
                          })
                        }
                        className="input-field py-1.5 text-xs font-medium"
                      />
                      <textarea
                        rows={2}
                        value={editConfirmedDraft.explanation}
                        onChange={(e) =>
                          setEditConfirmedDraft({
                            ...editConfirmedDraft,
                            explanation: e.target.value,
                          })
                        }
                        className="input-field py-1.5 text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingConfirmedId(null)}
                          className="btn-ghost px-2.5 py-1 text-xs"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveConfirmedEdit(item.id)}
                          className="btn-primary px-3 py-1 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold text-white">
                              {item.title}
                            </span>
                            <Badge variant="neutral">
                              {formatCategoryLabel(item.category)}
                            </Badge>
                            {item.origin === "reply" ? (
                              <Badge variant="reply">From Reply</Badge>
                            ) : item.origin === "manual" ? (
                              <Badge variant="accent">Manual</Badge>
                            ) : null}
                            <Badge
                              variant={
                                item.verificationStatus === "unverified"
                                  ? "unverified"
                                  : "confirmed"
                              }
                            >
                              {item.verificationStatus === "exact"
                                ? "Exact Quote"
                                : item.verificationStatus === "normalized"
                                  ? "Verified Match"
                                  : "Unverified"}
                            </Badge>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                            {item.explanation}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingConfirmedId(item.id);
                              setEditConfirmedDraft({
                                title: item.title,
                                explanation: item.explanation,
                              });
                            }}
                            aria-label={`Edit ${item.title}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateConfirmed(
                                confirmed.filter((c) => c.id !== item.id)
                              );
                              onNotify("Removed confirmed requirement");
                            }}
                            aria-label={`Delete ${item.title}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-emerald-500/15 bg-emerald-500/[0.05] px-3 py-2 font-mono text-[11px] leading-relaxed text-emerald-200/95">
                        <Quote className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                        <span>&ldquo;{item.sourceQuote}&rdquo;</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* B. Unclear Requirements */}
      <section aria-labelledby="audit-unclear-heading" className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/15 text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" />
          </span>
          <h3
            id="audit-unclear-heading"
            className="text-sm font-semibold text-white"
          >
            Unclear &amp; Vague Requirements
          </h3>
          <Badge variant="unclear">{unclear.length}</Badge>
        </div>

        {unclear.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong bg-canvas-elevated/50 p-5 text-center text-xs text-slate-400">
            No ambiguous phrases flagged.
          </div>
        ) : (
          <div className="space-y-2.5">
            {unclear.map((item) => {
              const isEditing = editingUnclearId === item.id;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => onHoverQuote(item.sourceQuote)}
                  onMouseLeave={() => onHoverQuote(null)}
                  className="rounded-xl border border-amber-500/20 border-l-2 border-l-amber-400 bg-canvas-surface p-4 transition-colors hover:border-amber-500/40"
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editUnclearDraft.phrase}
                        onChange={(e) =>
                          setEditUnclearDraft({
                            ...editUnclearDraft,
                            phrase: e.target.value,
                          })
                        }
                        className="input-field py-1.5 text-xs font-medium"
                      />
                      <textarea
                        rows={2}
                        value={editUnclearDraft.reason}
                        onChange={(e) =>
                          setEditUnclearDraft({
                            ...editUnclearDraft,
                            reason: e.target.value,
                          })
                        }
                        placeholder="Why is this unclear?"
                        className="input-field py-1.5 text-xs"
                      />
                      <textarea
                        rows={2}
                        value={editUnclearDraft.suggestedClarification}
                        onChange={(e) =>
                          setEditUnclearDraft({
                            ...editUnclearDraft,
                            suggestedClarification: e.target.value,
                          })
                        }
                        placeholder="Suggested clarification question"
                        className="input-field py-1.5 text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingUnclearId(null)}
                          className="btn-ghost px-2.5 py-1 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveUnclearEdit(item.id)}
                          className="btn-primary px-3 py-1 text-xs"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold text-amber-200">
                              &ldquo;{item.phrase}&rdquo;
                            </span>
                            <Badge variant="unclear">
                              {formatCategoryLabel(item.category)}
                            </Badge>
                            {item.origin === "reply" ? (
                              <Badge variant="reply">From Reply</Badge>
                            ) : null}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                            {item.reason}
                          </p>
                          <p className="mt-2 text-xs text-sky-300/95">
                            <span className="font-semibold text-sky-400">
                              Ask client:{" "}
                            </span>
                            {item.suggestedClarification}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUnclearId(item.id);
                              setEditUnclearDraft({
                                phrase: item.phrase,
                                reason: item.reason,
                                suggestedClarification:
                                  item.suggestedClarification,
                              });
                            }}
                            aria-label={`Edit unclear item ${item.phrase}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateUnclear(
                                unclear.filter((u) => u.id !== item.id)
                              );
                              onNotify("Removed unclear requirement");
                            }}
                            aria-label={`Delete unclear item ${item.phrase}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-500/15 bg-amber-500/[0.05] px-3 py-2 font-mono text-[11px] text-amber-200/95">
                        <Quote className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                        <span>&ldquo;{item.sourceQuote}&rdquo;</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* C. Missing Information */}
      <section aria-labelledby="audit-missing-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-500/15 text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
            </span>
            <h3
              id="audit-missing-heading"
              className="text-sm font-semibold text-white"
            >
              Missing Information
            </h3>
            <Badge variant="missing">{openMissingCount} open</Badge>
          </div>
          <button
            type="button"
            onClick={() => setAddingMissing((v) => !v)}
            className="btn-ghost px-2 py-1 text-xs text-rose-300 hover:text-rose-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Add gap
          </button>
        </div>

        {addingMissing ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.05] p-4 space-y-2.5">
            <input
              type="text"
              value={newMissing.label}
              onChange={(e) =>
                setNewMissing({ ...newMissing, label: e.target.value })
              }
              placeholder="Missing detail (e.g., Hosting credentials)"
              className="input-field py-2 text-xs"
            />
            <input
              type="text"
              value={newMissing.description}
              onChange={(e) =>
                setNewMissing({ ...newMissing, description: e.target.value })
              }
              placeholder="Why this matters before building"
              className="input-field py-2 text-xs"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={newMissing.impact}
                onChange={(e) =>
                  setNewMissing({
                    ...newMissing,
                    impact: e.target.value as MissingInformationItem["impact"],
                  })
                }
                className="input-field w-36 py-1.5 text-xs"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAddingMissing(false)}
                  className="btn-ghost px-3 py-1.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addManualMissing}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  Add Gap
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {missing.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong bg-canvas-elevated/50 p-5 text-center text-xs text-slate-400">
            All core scope checklist items appear covered!
          </div>
        ) : (
          <div className="space-y-2">
            {missing.map((m) => {
              const isEditing = editingMissingId === m.id;
              return (
                <div
                  key={m.id}
                  className={`rounded-xl border border-l-2 p-3.5 transition-colors ${
                    m.resolved
                      ? "border-emerald-500/20 border-l-emerald-400 bg-emerald-500/[0.04]"
                      : "border-rose-500/20 border-l-rose-400 bg-canvas-surface"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-sm font-semibold ${
                            m.resolved
                              ? "text-emerald-200 line-through decoration-emerald-500/50"
                              : "text-white"
                          }`}
                        >
                          {m.label}
                        </span>
                        <Badge
                          variant={
                            m.resolved
                              ? "confirmed"
                              : m.impact === "critical"
                                ? "missing"
                                : "neutral"
                          }
                        >
                          {m.resolved ? "Resolved" : m.impact}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {m.description}
                      </p>
                      {m.resolutionNote ? (
                        <p className="mt-1.5 text-xs text-emerald-300">
                          Note: {m.resolutionNote}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditing) {
                            setEditingMissingId(null);
                          } else {
                            setEditingMissingId(m.id);
                            setMissingNoteDraft(m.resolutionNote ?? "");
                          }
                        }}
                        className="rounded-md border border-line-strong px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                      >
                        {m.resolved ? "Edit note" : "Resolve"}
                      </button>
                      {m.resolved ? (
                        <button
                          type="button"
                          onClick={() => saveMissingResolution(m.id, false)}
                          className="rounded-md px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                        >
                          Reopen
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row">
                      <input
                        type="text"
                        value={missingNoteDraft}
                        onChange={(e) => setMissingNoteDraft(e.target.value)}
                        placeholder="Add resolution note (e.g., Client confirmed Feb 15)"
                        className="input-field py-1.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingMissingId(null)}
                          className="btn-ghost px-2.5 py-1 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveMissingResolution(m.id, true)}
                          className="btn-primary px-3 py-1 text-xs"
                        >
                          Mark Resolved
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* D. Quarantined / Unverified (Anti-hallucination gate output) */}
      {unverified.length > 0 ? (
        <section
          aria-labelledby="audit-unverified-heading"
          className="space-y-2.5 rounded-xl border border-dashed border-slate-600/70 bg-slate-900/50 p-4"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-slate-300" />
            <h3
              id="audit-unverified-heading"
              className="text-xs font-semibold uppercase tracking-wider text-slate-200"
            >
              Quarantined / Unverified ({unverified.length})
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            These items were excluded from Confirmed requirements and the Project Brief because their source quote could not be verified verbatim or triggered a negation warning.
          </p>
          <div className="space-y-2">
            {unverified.map((uv) => (
              <div
                key={uv.id}
                className="rounded-lg border border-slate-700/80 bg-canvas/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200">{uv.title}</span>
                  <Badge variant="unverified">
                    {uv.negationFlag ? "Negation Flag" : "Unverified Quote"}
                  </Badge>
                </div>
                <p className="mt-1 text-slate-400">{uv.explanation}</p>
                <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                  &ldquo;{uv.sourceQuote}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
