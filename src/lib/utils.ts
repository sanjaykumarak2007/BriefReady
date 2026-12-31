let counter = 0;

export function createId(prefix: string): string {
  counter += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${counter}_${rand}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function truncate(text: string, max = 120): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function formatCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    overview: "Overview",
    feature: "Feature",
    page_module: "Page / Module",
    content: "Content",
    timeline: "Timeline",
    budget: "Budget",
    client_responsibility: "Client Resp.",
    developer_responsibility: "Dev Resp.",
    definition_of_done: "Acceptance",
    constraint: "Constraint",
    design: "Design",
    technical: "Technical",
    exclusion: "Excluded",
    vague_term: "Vague Term",
    critical_blocker: "Critical Blocker",
    scope: "Scope Clarification",
    acceptance: "Acceptance Criteria",
    pages: "Pages / Modules",
    features: "Features",
    audience: "Target Audience",
    deadline: "Deadline",
    responsibilities: "Responsibilities",
    constraints: "Constraints",
    other: "General",
  };
  return labels[category] ?? category.replace(/_/g, " ");
}

export function getFirstSentence(text: string, max = 180): string {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^[^.!?]+[.!?]?/);
  const first = match ? match[0] : trimmed;
  return truncate(first, max);
}
