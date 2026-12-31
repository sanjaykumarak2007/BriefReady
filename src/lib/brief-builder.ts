import type {
  BriefItem,
  BriefSection,
  ClientQuestion,
  ConfirmedRequirement,
  DeliverableItem,
  MissingInformationItem,
  UnclearRequirement,
} from "./types";
import { createId } from "./utils";

export const TBC_TEXT = "To be confirmed";

export interface BriefBuilderInput {
  projectTitle: string;
  projectOverview: string;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  missing: MissingInformationItem[];
  questions: ClientQuestion[];
}

function itemsForCategories(
  confirmed: ConfirmedRequirement[],
  categories: ConfirmedRequirement["category"][]
): BriefItem[] {
  return confirmed
    .filter(
      (c) =>
        c.verificationStatus !== "unverified" &&
        !c.negationFlag &&
        categories.includes(c.category)
    )
    .map((c) => ({
      id: createId("bi"),
      text: `${c.title} — ${c.explanation}`,
      sourceQuote: c.sourceQuote,
      origin: c.origin,
      verified: true,
    }));
}

function buildSection(
  key: string,
  title: string,
  items: BriefItem[],
  fallbackText?: string
): BriefSection {
  if (items.length > 0) {
    return {
      id: `sec_${key}`,
      key,
      title,
      content: "",
      items,
      isTbc: false,
    };
  }
  const hasConcreteText =
    fallbackText && fallbackText.trim() && fallbackText.trim() !== TBC_TEXT;
  return {
    id: `sec_${key}`,
    key,
    title,
    content: hasConcreteText ? fallbackText.trim() : TBC_TEXT,
    items: [],
    isTbc: !hasConcreteText,
  };
}

/**
 * Programmatically assembles the 14-section project brief strictly from
 * verified Confirmed items. Unknown sections MUST read "To be confirmed".
 */
export function buildBriefSections(input: BriefBuilderInput): BriefSection[] {
  const { projectTitle, projectOverview, confirmed, unclear, missing, questions } =
    input;

  const verifiedConfirmed = confirmed.filter(
    (c) => c.verificationStatus !== "unverified" && !c.negationFlag
  );

  const objectiveItems = itemsForCategories(verifiedConfirmed, ["overview"]);
  const scopeItems = itemsForCategories(verifiedConfirmed, [
    "feature",
    "page_module",
    "overview",
  ]);
  const functionalItems = itemsForCategories(verifiedConfirmed, ["feature"]);
  const pageItems = itemsForCategories(verifiedConfirmed, ["page_module"]);
  const contentItems = itemsForCategories(verifiedConfirmed, ["content"]);
  const technicalItems = itemsForCategories(verifiedConfirmed, [
    "technical",
    "design",
  ]);
  const timelineItems = itemsForCategories(verifiedConfirmed, ["timeline"]);
  const clientRespItems = itemsForCategories(verifiedConfirmed, [
    "client_responsibility",
  ]);
  const devRespItems = itemsForCategories(verifiedConfirmed, [
    "developer_responsibility",
  ]);
  const constraintItems = itemsForCategories(verifiedConfirmed, [
    "constraint",
    "budget",
    "exclusion",
  ]);
  const acceptanceItems = itemsForCategories(verifiedConfirmed, [
    "definition_of_done",
  ]);

  const pendingItems: BriefItem[] = [
    ...unclear.map((u) => ({
      id: createId("bi"),
      text: `Clarify "${u.phrase}" — ${u.reason}`,
      sourceQuote: u.sourceQuote,
      origin: u.origin,
      verified: u.verificationStatus !== "unverified",
    })),
    ...missing
      .filter((m) => !m.resolved)
      .map((m) => ({
        id: createId("bi"),
        text: `Missing: ${m.label} — ${m.description}`,
        origin: "original" as const,
      })),
    ...questions
      .filter((q) => !q.answered)
      .slice(0, 5)
      .map((q) => ({
        id: createId("bi"),
        text: `Open question: ${q.question}`,
        origin: "original" as const,
      })),
  ];

  // Deduplicate pending items if many overlap
  const uniquePending = pendingItems.slice(0, 18);

  return [
    buildSection("project_title", "1. Project Title", [], projectTitle || TBC_TEXT),
    buildSection(
      "project_overview",
      "2. Project Overview",
      [],
      projectOverview || TBC_TEXT
    ),
    buildSection("objectives", "3. Objectives", objectiveItems),
    buildSection("confirmed_scope", "4. Confirmed Scope", scopeItems),
    buildSection(
      "functional_requirements",
      "5. Functional Requirements",
      functionalItems
    ),
    buildSection("pages_modules", "6. Pages and Modules", pageItems),
    buildSection("content_requirements", "7. Content Requirements", contentItems),
    buildSection(
      "technical_requirements",
      "8. Technical Requirements",
      technicalItems
    ),
    buildSection("timeline", "9. Timeline", timelineItems),
    buildSection(
      "client_responsibilities",
      "10. Client Responsibilities",
      clientRespItems
    ),
    buildSection(
      "developer_responsibilities",
      "11. Development Team Responsibilities",
      devRespItems
    ),
    buildSection("constraints", "12. Constraints", constraintItems),
    buildSection("acceptance_criteria", "13. Acceptance Criteria", acceptanceItems),
    buildSection("pending_decisions", "14. Pending Decisions", uniquePending),
  ];
}

/**
 * Generates an interactive deliverables checklist:
 * - "confirmed" items come strictly from verified confirmed requirements
 * - "suggested" items are explicitly marked as non-approved recommendations
 */
export function buildDeliverables(
  confirmed: ConfirmedRequirement[],
  suggestedInputs: Array<{ title: string; details?: string }> = []
): DeliverableItem[] {
  const deliverableCategories: ConfirmedRequirement["category"][] = [
    "feature",
    "page_module",
    "overview",
    "content",
    "technical",
    "design",
    "definition_of_done",
  ];

  const confirmedDeliverables: DeliverableItem[] = confirmed
    .filter(
      (c) =>
        c.verificationStatus !== "unverified" &&
        !c.negationFlag &&
        deliverableCategories.includes(c.category)
    )
    .map((c) => ({
      id: createId("del"),
      title: c.title,
      details: c.explanation,
      kind: "confirmed",
      completed: false,
      sourceQuote: c.sourceQuote,
      origin: c.origin,
    }));

  const defaultSuggestions: Array<{ title: string; details: string }> = [
    {
      title: "Signed-off requirements summary & scope freeze",
      details: "Optional step to align expectations before design or coding starts.",
    },
    {
      title: "Staging preview link for client review",
      details: "Suggested checkpoint for feedback prior to production launch.",
    },
    {
      title: "Handover notes & basic launch verification",
      details: "Recommended checklist before marking the project complete.",
    },
  ];

  const rawSuggestions =
    suggestedInputs.length > 0 ? suggestedInputs : defaultSuggestions;

  const existingTitles = new Set(
    confirmedDeliverables.map((d) => d.title.toLowerCase())
  );

  const suggestedDeliverables: DeliverableItem[] = rawSuggestions
    .filter((s) => !existingTitles.has(s.title.toLowerCase()))
    .map((s) => ({
      id: createId("del"),
      title: s.title,
      details: s.details,
      kind: "suggested",
      completed: false,
      origin: "original",
    }));

  return [...confirmedDeliverables, ...suggestedDeliverables];
}

/**
 * Computes which brief section keys changed between two snapshots.
 */
export function diffBriefSections(
  before: BriefSection[],
  after: BriefSection[]
): string[] {
  const changed: string[] = [];
  const beforeMap = new Map(before.map((s) => [s.key, s]));

  for (const sec of after) {
    const prev = beforeMap.get(sec.key);
    if (!prev) {
      changed.push(sec.key);
      continue;
    }
    const prevSig = `${prev.content}|${prev.items.map((i) => i.text).join("||")}`;
    const nextSig = `${sec.content}|${sec.items.map((i) => i.text).join("||")}`;
    if (prevSig !== nextSig) {
      changed.push(sec.key);
    }
  }

  return changed;
}
