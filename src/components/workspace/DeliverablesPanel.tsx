"use client";

import { useState } from "react";
import {
  Check,
  CheckSquare,
  Lightbulb,
  Pencil,
  Plus,
  Square,
  Trash2,
} from "lucide-react";
import type { DeliverableItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { createId } from "@/lib/utils";

interface DeliverablesPanelProps {
  deliverables: DeliverableItem[];
  onUpdate: (items: DeliverableItem[]) => void;
  onNotify: (msg: string) => void;
}

export function DeliverablesPanel({
  deliverables,
  onUpdate,
  onNotify,
}: DeliverablesPanelProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newDetails, setNewDetails] = useState("");
  const [newKind, setNewKind] = useState<"confirmed" | "suggested">("confirmed");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ title: "", details: "" });

  const confirmed = deliverables.filter((d) => d.kind === "confirmed");
  const suggested = deliverables.filter((d) => d.kind === "suggested");
  const totalCount = deliverables.length;
  const doneCount = deliverables.filter((d) => d.completed).length;
  const pct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const toggle = (id: string) => {
    onUpdate(
      deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      )
    );
  };

  const addDeliverable = () => {
    if (!newTitle.trim()) return;
    onUpdate([
      ...deliverables,
      {
        id: createId("del"),
        title: newTitle.trim(),
        details: newDetails.trim() || undefined,
        kind: newKind,
        completed: false,
        origin: "manual",
      },
    ]);
    setNewTitle("");
    setNewDetails("");
    onNotify("Added deliverable");
  };

  const saveEdit = (id: string) => {
    if (!editDraft.title.trim()) return;
    onUpdate(
      deliverables.map((d) =>
        d.id === id
          ? {
              ...d,
              title: editDraft.title.trim(),
              details: editDraft.details.trim() || undefined,
            }
          : d
      )
    );
    setEditingId(null);
    onNotify("Updated deliverable");
  };

  const remove = (id: string) => {
    onUpdate(deliverables.filter((d) => d.id !== id));
    onNotify("Deleted deliverable");
  };

  const renderList = (items: DeliverableItem[]) => (
    <div className="space-y-2">
      {items.map((d) => {
        const isEditing = editingId === d.id;
        return (
          <div
            key={d.id}
            className={`rounded-xl border p-3.5 transition-colors ${
              d.completed
                ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                : "border-line bg-canvas-surface hover:border-line-strong"
            }`}
          >
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editDraft.title}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, title: e.target.value })
                  }
                  className="input-field py-1.5 text-xs font-medium"
                />
                <input
                  type="text"
                  value={editDraft.details}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, details: e.target.value })
                  }
                  placeholder="Optional details"
                  className="input-field py-1.5 text-xs"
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
                    onClick={() => saveEdit(d.id)}
                    className="btn-primary px-3 py-1 text-xs"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggle(d.id)}
                  aria-label={
                    d.completed
                      ? `Mark ${d.title} incomplete`
                      : `Mark ${d.title} complete`
                  }
                  className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-emerald-400"
                >
                  {d.completed ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
                  ) : (
                    <Square className="h-4.5 w-4.5" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-sm font-medium ${
                        d.completed
                          ? "text-slate-400 line-through"
                          : "text-white"
                      }`}
                    >
                      {d.title}
                    </span>
                    {d.origin === "reply" ? (
                      <Badge variant="reply">Reply</Badge>
                    ) : d.origin === "manual" ? (
                      <Badge variant="accent">Manual</Badge>
                    ) : null}
                  </div>
                  {d.details ? (
                    <p className="mt-1 text-xs text-slate-400">{d.details}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(d.id);
                      setEditDraft({
                        title: d.title,
                        details: d.details ?? "",
                      });
                    }}
                    aria-label={`Edit ${d.title}`}
                    className="rounded p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(d.id)}
                    aria-label={`Delete ${d.title}`}
                    className="rounded p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Progress card */}
      <div className="panel p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Deliverables Progress
            </h3>
            <p className="text-xs text-slate-400">
              {doneCount} of {totalCount} items completed
            </p>
          </div>
          <span className="font-mono text-2xl font-semibold text-sky-400">
            {pct}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Add Deliverable form */}
      <div className="rounded-xl border border-line bg-canvas-elevated/80 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-slate-200">
          Add Deliverable
        </p>
        <div className="grid gap-2 md:grid-cols-12">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addDeliverable();
            }}
            placeholder="Deliverable name..."
            className="input-field py-2 text-xs md:col-span-5"
          />
          <input
            type="text"
            value={newDetails}
            onChange={(e) => setNewDetails(e.target.value)}
            placeholder="Details (optional)"
            className="input-field py-2 text-xs md:col-span-4"
          />
          <select
            value={newKind}
            onChange={(e) =>
              setNewKind(e.target.value as "confirmed" | "suggested")
            }
            className="input-field py-2 text-xs md:col-span-3"
          >
            <option value="confirmed">Confirmed</option>
            <option value="suggested">Suggested</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addDeliverable}
            disabled={!newTitle.trim()}
            className="btn-primary px-3.5 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add to Checklist
          </button>
        </div>
      </div>

      {/* Confirmed deliverables */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Confirmed Deliverables ({confirmed.length})
          </h4>
          <Badge variant="confirmed">Client-stated</Badge>
        </div>
        {confirmed.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line-strong p-4 text-center text-xs text-slate-400">
            No confirmed deliverables yet.
          </p>
        ) : (
          renderList(confirmed)
        )}
      </section>

      {/* Suggested deliverables */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            Suggested Items ({suggested.length})
          </h4>
          <Badge variant="unclear">Not client-approved</Badge>
        </div>
        <p className="text-xs text-slate-400">
          Recommended scoping steps kept separate from confirmed client scope.
        </p>
        {suggested.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line-strong p-4 text-center text-xs text-slate-400">
            No suggested deliverables.
          </p>
        ) : (
          renderList(suggested)
        )}
      </section>
    </div>
  );
}
