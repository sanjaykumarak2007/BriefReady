"use client";

import { useState } from "react";
import {
  Check,
  Pencil,
  Plus,
  Quote,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import type { BriefSection } from "@/lib/types";
import { TBC_TEXT } from "@/lib/brief-builder";
import { Badge } from "@/components/ui/Badge";
import { createId } from "@/lib/utils";

interface BriefEditorPanelProps {
  projectTitle: string;
  sections: BriefSection[];
  onUpdateTitle: (title: string) => void;
  onUpdateSections: (sections: BriefSection[]) => void;
  onResetBrief: () => void;
  onNotify: (msg: string) => void;
}

export function BriefEditorPanel({
  projectTitle,
  sections,
  onUpdateTitle,
  onUpdateSections,
  onResetBrief,
  onNotify,
}: BriefEditorPanelProps) {
  const [editingSecId, setEditingSecId] = useState<string | null>(null);
  const [secDraft, setSecDraft] = useState({ title: "", content: "" });
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);
  const [itemDraftText, setItemDraftText] = useState("");
  const [addingItemSecId, setAddingItemSecId] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState("");
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newSectionContent, setNewSectionContent] = useState("");

  const confirmedCount = sections.filter((s) => !s.isTbc).length;

  const saveSectionEdit = (secId: string) => {
    const cleanTitle = secDraft.title.trim();
    if (!cleanTitle) return;
    const cleanContent = secDraft.content.trim();
    onUpdateSections(
      sections.map((s) => {
        if (s.id !== secId) return s;
        const isTbc =
          s.items.length === 0 &&
          (!cleanContent || cleanContent.toLowerCase() === TBC_TEXT.toLowerCase());
        if (s.key === "project_title") {
          onUpdateTitle(cleanContent || TBC_TEXT);
        }
        return {
          ...s,
          title: cleanTitle,
          content: s.items.length === 0 ? cleanContent || TBC_TEXT : s.content,
          isTbc,
        };
      })
    );
    setEditingSecId(null);
    onNotify("Updated brief section");
  };

  const addItemToSection = (secId: string) => {
    const clean = newItemText.trim();
    if (!clean) return;
    onUpdateSections(
      sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              items: [
                ...s.items,
                { id: createId("bi"), text: clean, origin: "manual" },
              ],
              content: "",
              isTbc: false,
            }
          : s
      )
    );
    setNewItemText("");
    setAddingItemSecId(null);
    onNotify("Added requirement to brief");
  };

  const saveItemEdit = (secId: string, itemId: string) => {
    const clean = itemDraftText.trim();
    if (!clean) return;
    onUpdateSections(
      sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              items: s.items.map((it) =>
                it.id === itemId ? { ...it, text: clean } : it
              ),
            }
          : s
      )
    );
    setEditingItemKey(null);
    onNotify("Updated brief line");
  };

  const deleteItem = (secId: string, itemId: string) => {
    onUpdateSections(
      sections.map((s) => {
        if (s.id !== secId) return s;
        const nextItems = s.items.filter((it) => it.id !== itemId);
        return {
          ...s,
          items: nextItems,
          content: nextItems.length === 0 ? TBC_TEXT : s.content,
          isTbc: nextItems.length === 0,
        };
      })
    );
    onNotify("Removed item from brief");
  };

  const addCustomSection = () => {
    const cleanTitle = newSectionTitle.trim();
    if (!cleanTitle) return;
    const cleanContent = newSectionContent.trim();
    onUpdateSections([
      ...sections,
      {
        id: createId("sec"),
        key: `custom_${Date.now()}`,
        title: `${sections.length + 1}. ${cleanTitle}`,
        content: cleanContent || TBC_TEXT,
        items: [],
        isCustom: true,
        isTbc: !cleanContent,
      },
    ]);
    setNewSectionTitle("");
    setNewSectionContent("");
    setAddingSection(false);
    onNotify("Added custom brief section");
  };

  const deleteSection = (secId: string) => {
    onUpdateSections(sections.filter((s) => s.id !== secId));
    onNotify("Deleted section");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas-elevated/80 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Editable Project Brief
          </h3>
          <p className="text-xs text-slate-400">
            {confirmedCount} of {sections.length} sections populated · Unknown sections stay{" "}
            <span className="font-mono text-amber-300">&quot;To be confirmed&quot;</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAddingSection((v) => !v)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Section
          </button>
          <button
            type="button"
            onClick={onResetBrief}
            className="btn-ghost px-2.5 py-1.5 text-xs"
            title="Rebuild brief from current audit items"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Rebuild
          </button>
        </div>
      </div>

      {/* Inline project title editor summary */}
      <div className="rounded-xl border border-line bg-canvas-surface p-4">
        <label
          htmlFor="brief-project-title"
          className="text-[11px] font-semibold uppercase tracking-wider text-sky-400"
        >
          Brief Title
        </label>
        <input
          id="brief-project-title"
          type="text"
          value={projectTitle}
          onChange={(e) => onUpdateTitle(e.target.value)}
          className="input-field mt-1.5 text-base font-semibold text-white"
        />
      </div>

      {addingSection ? (
        <div className="rounded-xl border border-sky-400/35 bg-sky-500/[0.06] p-4 space-y-2.5">
          <input
            type="text"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            placeholder="Section title (e.g., Post-Launch Support)"
            className="input-field py-2 text-xs font-medium"
          />
          <textarea
            rows={2}
            value={newSectionContent}
            onChange={(e) => setNewSectionContent(e.target.value)}
            placeholder="Section description (leave blank for 'To be confirmed')"
            className="input-field py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddingSection(false)}
              className="btn-ghost px-3 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={addCustomSection}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              Create Section
            </button>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        {sections.map((sec) => {
          const isEditingSec = editingSecId === sec.id;
          return (
            <div
              key={sec.id}
              className="rounded-xl border border-line bg-canvas-surface p-4 transition-colors hover:border-line-strong"
            >
              {isEditingSec ? (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={secDraft.title}
                    onChange={(e) =>
                      setSecDraft({ ...secDraft, title: e.target.value })
                    }
                    className="input-field py-1.5 text-sm font-semibold"
                  />
                  {sec.items.length === 0 ? (
                    <textarea
                      rows={3}
                      value={secDraft.content}
                      onChange={(e) =>
                        setSecDraft({ ...secDraft, content: e.target.value })
                      }
                      className="input-field py-1.5 text-xs"
                      placeholder={TBC_TEXT}
                    />
                  ) : null}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingSecId(null)}
                      className="btn-ghost px-2.5 py-1 text-xs"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => saveSectionEdit(sec.id)}
                      className="btn-primary px-3 py-1 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save Section
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-white">
                        {sec.title}
                      </h4>
                      {sec.isTbc ? (
                        <Badge variant="unclear">To be confirmed</Badge>
                      ) : sec.isCustom ? (
                        <Badge variant="accent">Custom</Badge>
                      ) : (
                        <Badge variant="confirmed">Populated</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingItemSecId(
                            addingItemSecId === sec.id ? null : sec.id
                          );
                          setNewItemText("");
                        }}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-sky-300"
                        aria-label={`Add item to ${sec.title}`}
                        title="Add line item"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSecId(sec.id);
                          setSecDraft({ title: sec.title, content: sec.content });
                        }}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                        aria-label={`Edit ${sec.title}`}
                        title="Edit section"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSection(sec.id)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                        aria-label={`Delete ${sec.title}`}
                        title="Delete section"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {sec.items.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {sec.items.map((item) => {
                        const itemKey = `${sec.id}:${item.id}`;
                        const isEditingItem = editingItemKey === itemKey;
                        return (
                          <li
                            key={item.id}
                            className="rounded-lg border border-line bg-canvas-elevated/75 px-3 py-2 text-xs text-slate-200"
                          >
                            {isEditingItem ? (
                              <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                  type="text"
                                  value={itemDraftText}
                                  onChange={(e) => setItemDraftText(e.target.value)}
                                  className="input-field py-1 text-xs"
                                />
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingItemKey(null)}
                                    className="btn-ghost px-2 py-1 text-xs"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveItemEdit(sec.id, item.id)}
                                    className="btn-primary px-2.5 py-1 text-xs"
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="leading-relaxed">
                                    {item.text}
                                    {item.origin === "reply" ? (
                                      <span className="ml-2 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-medium text-indigo-200">
                                        Reply
                                      </span>
                                    ) : item.origin === "manual" ? (
                                      <span className="ml-2 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                                        Manual
                                      </span>
                                    ) : null}
                                  </p>
                                  {item.sourceQuote ? (
                                    <p className="mt-1 flex items-center gap-1.5 font-mono text-[10.5px] text-slate-400">
                                      <Quote className="h-2.5 w-2.5 shrink-0 text-emerald-400/80" />
                                      <span>&ldquo;{item.sourceQuote}&rdquo;</span>
                                    </p>
                                  ) : null}
                                </div>
                                <div className="flex shrink-0 items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingItemKey(itemKey);
                                      setItemDraftText(item.text);
                                    }}
                                    aria-label="Edit line item"
                                    className="rounded p-1 text-slate-500 hover:bg-white/10 hover:text-white"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteItem(sec.id, item.id)}
                                    aria-label="Delete line item"
                                    className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        sec.isTbc
                          ? "font-mono text-amber-300/90"
                          : "text-slate-300"
                      }`}
                    >
                      {sec.content || TBC_TEXT}
                    </p>
                  )}

                  {addingItemSecId === sec.id ? (
                    <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row">
                      <input
                        type="text"
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") addItemToSection(sec.id);
                        }}
                        placeholder="Add requirement or decision..."
                        className="input-field py-1.5 text-xs"
                      />
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAddingItemSecId(null)}
                          className="btn-ghost px-2.5 py-1 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => addItemToSection(sec.id)}
                          className="btn-primary px-3 py-1 text-xs"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
