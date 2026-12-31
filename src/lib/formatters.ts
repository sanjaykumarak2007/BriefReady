import type { AnalysisResult, BriefSection, ClientQuestion } from "./types";

export type ExportFormat = "markdown" | "plain";

export function formatBrief(
  result: AnalysisResult,
  format: ExportFormat = "markdown"
): string {
  const lines: string[] = [];
  const header =
    result.meta.mode === "manual"
      ? "[Generated in Manual Checklist Mode — Verify with Client]"
      : "[Evidence-Grounded Draft — Every confirmed item cites client text]";

  if (format === "markdown") {
    lines.push(`# ${result.projectTitle}`);
    lines.push("");
    lines.push(`> ${header}`);
    lines.push("");
    for (const sec of result.briefSections) {
      lines.push(formatSectionMarkdown(sec));
      lines.push("");
    }
    if (result.deliverables.length > 0) {
      lines.push("## Deliverables Checklist");
      lines.push("");
      const confirmed = result.deliverables.filter((d) => d.kind === "confirmed");
      const suggested = result.deliverables.filter((d) => d.kind === "suggested");
      if (confirmed.length > 0) {
        lines.push("### Confirmed Deliverables");
        for (const d of confirmed) {
          lines.push(`- [${d.completed ? "x" : " "}] **${d.title}**${d.details ? ` — ${d.details}` : ""}`);
        }
        lines.push("");
      }
      if (suggested.length > 0) {
        lines.push("### Suggested (Not Yet Client-Approved)");
        for (const d of suggested) {
          lines.push(`- [${d.completed ? "x" : " "}] ${d.title}${d.details ? ` — ${d.details}` : ""}`);
        }
        lines.push("");
      }
    }
  } else {
    lines.push(`${result.projectTitle.toUpperCase()}`);
    lines.push("=".repeat(Math.min(60, Math.max(20, result.projectTitle.length))));
    lines.push(header);
    lines.push("");
    for (const sec of result.briefSections) {
      lines.push(`${sec.title}`);
      lines.push("-".repeat(Math.min(48, sec.title.length)));
      if (sec.items.length > 0) {
        for (const item of sec.items) {
          lines.push(`  - ${item.text}`);
          if (item.sourceQuote) {
            lines.push(`    Source: "${item.sourceQuote}"`);
          }
        }
      } else {
        lines.push(`  ${sec.content || "To be confirmed"}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n").trim();
}

function formatSectionMarkdown(sec: BriefSection): string {
  const lines: string[] = [`## ${sec.title}`, ""];
  if (sec.items.length > 0) {
    for (const item of sec.items) {
      const originTag = item.origin === "reply" ? " *(from reply)*" : item.origin === "manual" ? " *(manual)*" : "";
      lines.push(`- ${item.text}${originTag}`);
      if (item.sourceQuote) {
        lines.push(`  - Source: "${item.sourceQuote}"`);
      }
    }
  } else {
    lines.push(sec.content || "To be confirmed");
  }
  return lines.join("\n");
}

export function formatQuestions(
  questions: ClientQuestion[],
  format: ExportFormat = "markdown",
  options?: { onlyUnanswered?: boolean; topFiveOnly?: boolean }
): string {
  let list = [...questions].sort((a, b) => a.priority - b.priority);
  if (options?.onlyUnanswered) {
    list = list.filter((q) => !q.answered);
  }
  if (options?.topFiveOnly) {
    list = list.slice(0, 5);
  }

  if (list.length === 0) {
    return "No open clarification questions.";
  }

  if (format === "markdown") {
    const lines = [
      "## Client Clarification Questions",
      "",
      "Hi! Thanks for sharing your project idea. Before we finalize scope, timeline, and pricing, could you clarify a few quick details?",
      "",
    ];
    list.forEach((q, idx) => {
      const status = q.answered ? " *(Answered)*" : "";
      lines.push(`${idx + 1}. ${q.question}${status}`);
    });
    return lines.join("\n");
  }

  const lines = [
    "Hi! Thanks for sharing your project idea. Before we finalize scope, timeline, and pricing, could you clarify a few quick details?",
    "",
  ];
  list.forEach((q, idx) => {
    const status = q.answered ? " [Answered]" : "";
    lines.push(`${idx + 1}. ${q.question}${status}`);
  });
  return lines.join("\n");
}

export function formatCompleteAnalysis(
  result: AnalysisResult,
  format: ExportFormat = "markdown"
): string {
  const sections: string[] = [];

  sections.push(formatBrief(result, format));

  if (format === "markdown") {
    sections.push("## Requirement Audit Summary");
    sections.push("");
    sections.push(`### Confirmed Requirements (${result.confirmed.length})`);
    if (result.confirmed.length === 0) {
      sections.push("- None verified yet.");
    } else {
      for (const c of result.confirmed) {
        sections.push(
          `- **${c.title}** [${c.verificationStatus.toUpperCase()}${c.origin === "reply" ? " · REPLY" : ""}]: ${c.explanation}\n  - Quote: "${c.sourceQuote}"`
        );
      }
    }
    sections.push("");
    sections.push(`### Unclear Requirements (${result.unclear.length})`);
    if (result.unclear.length === 0) {
      sections.push("- None flagged.");
    } else {
      for (const u of result.unclear) {
        sections.push(
          `- **"${u.phrase}"**: ${u.reason}\n  - Quote: "${u.sourceQuote}"\n  - Suggested clarification: ${u.suggestedClarification}`
        );
      }
    }
    sections.push("");
    sections.push(`### Missing Information (${result.missing.filter((m) => !m.resolved).length} open)`);
    for (const m of result.missing) {
      sections.push(
        `- [${m.resolved ? "x" : " "}] **${m.label}** (${m.impact}): ${m.description}`
      );
    }
    if (result.unverified.length > 0) {
      sections.push("");
      sections.push(`### Quarantined / Unverified Items (${result.unverified.length})`);
      for (const uv of result.unverified) {
        sections.push(`- ${uv.title} — Quote not matched verbatim: "${uv.sourceQuote}"`);
      }
    }
  } else {
    sections.push("REQUIREMENT AUDIT");
    sections.push("=================");
    sections.push(`Confirmed (${result.confirmed.length}):`);
    for (const c of result.confirmed) {
      sections.push(`  - ${c.title} [${c.verificationStatus}] — "${c.sourceQuote}"`);
    }
    sections.push("");
    sections.push(`Unclear (${result.unclear.length}):`);
    for (const u of result.unclear) {
      sections.push(`  - "${u.phrase}": ${u.reason}`);
    }
    sections.push("");
    sections.push(`Missing (${result.missing.filter((m) => !m.resolved).length} open):`);
    for (const m of result.missing) {
      sections.push(`  - [${m.resolved ? "Resolved" : "Open"}] ${m.label}: ${m.description}`);
    }
  }

  sections.push(formatQuestions(result.questions, format));

  if (result.replies.length > 0) {
    sections.push(
      format === "markdown"
        ? "## Client Replies Log\n\n" +
            result.replies
              .map((r, i) => `### Reply ${i + 1}\n> ${r.text.replace(/\n/g, "\n> ")}\n\n${r.diff.summary}`)
              .join("\n\n")
        : "CLIENT REPLIES LOG\n==================\n" +
            result.replies
              .map((r, i) => `Reply ${i + 1}: ${r.text}\nSummary: ${r.diff.summary}`)
              .join("\n\n")
    );
  }

  sections.push(
    format === "markdown"
      ? `## Original Request (Read-Only)\n\n> ${result.originalRequest.replace(/\n/g, "\n> ")}`
      : `ORIGINAL REQUEST (READ-ONLY)\n============================\n${result.originalRequest}`
  );

  return sections.join("\n\n").trim();
}
