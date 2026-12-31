import { z } from "zod";

export const MIN_INPUT_CHARS = 10;
export const MAX_INPUT_CHARS = 12000;
export const MAX_REPLY_CHARS = 8000;

export const AnalyzeRequestSchema = z.object({
  request: z
    .string()
    .trim()
    .min(
      MIN_INPUT_CHARS,
      `Please enter at least ${MIN_INPUT_CHARS} characters describing the project request.`
    )
    .max(
      MAX_INPUT_CHARS,
      `Request is too long. Please keep it under ${MAX_INPUT_CHARS.toLocaleString()} characters.`
    ),
});

const REQUIREMENT_CATEGORIES = [
  "overview",
  "feature",
  "page_module",
  "content",
  "timeline",
  "budget",
  "client_responsibility",
  "developer_responsibility",
  "definition_of_done",
  "constraint",
  "design",
  "technical",
  "exclusion",
] as const;

const QUESTION_CATEGORIES = [
  "critical_blocker",
  "scope",
  "timeline",
  "budget",
  "technical",
  "content",
  "design",
  "acceptance",
] as const;

const MISSING_CATEGORIES = [
  "deadline",
  "budget",
  "pages",
  "features",
  "content",
  "audience",
  "technical",
  "acceptance",
  "responsibilities",
  "constraints",
  "other",
] as const;

const IMPACT_VALUES = ["critical", "high", "medium"] as const;

function coerceEnum<T extends readonly string[]>(
  allowed: T,
  fallback: T[number],
  aliases: Record<string, T[number]> = {}
) {
  return (val: unknown): T[number] => {
    if (typeof val !== "string") return fallback;
    const norm = val.trim().toLowerCase().replace(/[\s-]+/g, "_");
    if ((allowed as readonly string[]).includes(norm)) return norm as T[number];
    if (aliases[norm]) return aliases[norm];
    return fallback;
  };
}

export const RequirementCategorySchema = z.preprocess(
  coerceEnum(REQUIREMENT_CATEGORIES, "feature", {
    scope: "feature",
    features: "feature",
    pages: "page_module",
    page: "page_module",
    module: "page_module",
    deadline: "timeline",
    acceptance: "definition_of_done",
    responsibilities: "client_responsibility",
    constraints: "constraint",
  }),
  z.enum(REQUIREMENT_CATEGORIES)
);

export const QuestionCategorySchema = z.preprocess(
  coerceEnum(QUESTION_CATEGORIES, "scope", {
    feature: "scope",
    features: "scope",
    pages: "scope",
    page_module: "scope",
    deadline: "timeline",
    definition_of_done: "acceptance",
    client_responsibility: "content",
    developer_responsibility: "technical",
    responsibilities: "content",
    blocker: "critical_blocker",
    critical: "critical_blocker",
    constraint: "technical",
  }),
  z.enum(QUESTION_CATEGORIES)
);

export const MissingCategorySchema = z.preprocess(
  coerceEnum(MISSING_CATEGORIES, "other", {
    feature: "features",
    page: "pages",
    page_module: "pages",
    timeline: "deadline",
    definition_of_done: "acceptance",
    client_responsibility: "responsibilities",
    developer_responsibility: "responsibilities",
    constraint: "constraints",
    scope: "features",
    design: "other",
    users: "audience",
    target_audience: "audience",
  }),
  z.enum(MISSING_CATEGORIES)
);

const ImpactSchema = z.preprocess((val) => {
  if (typeof val !== "string") return "high";
  const lower = val.trim().toLowerCase();
  if ((IMPACT_VALUES as readonly string[]).includes(lower)) return lower;
  if (/\b(critical|blocker|cannot|must)\b/.test(lower)) return "critical";
  if (/\b(low|minor|nice to have|optional)\b/.test(lower)) return "medium";
  return "high";
}, z.enum(IMPACT_VALUES));

const UnclearCategorySchema = z.preprocess((val) => {
  if (typeof val !== "string") return "vague_term";
  const norm = val.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (norm === "vague_term" || norm === "vague" || norm === "ambiguity") {
    return "vague_term";
  }
  if ((REQUIREMENT_CATEGORIES as readonly string[]).includes(norm)) return norm;
  if (norm === "scope" || norm === "features") return "feature";
  if (norm === "deadline") return "timeline";
  if (norm === "pages") return "page_module";
  return "vague_term";
}, z.enum([...REQUIREMENT_CATEGORIES, "vague_term"]));

export const GeminiConfirmedItemSchema = z.object({
  title: z.string().min(2).max(160),
  explanation: z.string().min(2).max(500),
  category: RequirementCategorySchema.default("feature"),
  sourceQuote: z.string().min(2).max(600),
});

export const GeminiUnclearItemSchema = z.object({
  phrase: z.string().min(1).max(160),
  reason: z.string().min(2).max(400),
  suggestedClarification: z.string().min(2).max(400),
  category: UnclearCategorySchema.default("vague_term"),
  sourceQuote: z.string().min(1).max(600),
});

export const GeminiMissingItemSchema = z.object({
  key: z.string().min(2).max(64),
  label: z.string().min(2).max(120),
  category: MissingCategorySchema.default("other"),
  description: z.string().min(2).max(400),
  impact: ImpactSchema.default("high"),
});

export const GeminiQuestionSchema = z.object({
  question: z.string().min(5).max(320),
  category: QuestionCategorySchema.default("scope"),
  priority: z.number().int().min(1).max(20).default(5),
  rationale: z.string().min(2).max(320),
  linkedGapOrPhrase: z.string().max(160).optional(),
});

export const GeminiAnalysisOutputSchema = z.object({
  projectTitle: z.string().min(2).max(120),
  projectOverview: z.string().min(2).max(700),
  confirmed: z.array(GeminiConfirmedItemSchema).max(40).default([]),
  unclear: z.array(GeminiUnclearItemSchema).max(40).default([]),
  missing: z.array(GeminiMissingItemSchema).max(25).default([]),
  exclusions: z.array(GeminiConfirmedItemSchema).max(20).default([]),
  questions: z.array(GeminiQuestionSchema).max(16).default([]),
  suggestedDeliverables: z
    .array(
      z.object({
        title: z.string().min(2).max(160),
        details: z.string().max(320).optional(),
      })
    )
    .max(12)
    .default([]),
});

export type GeminiAnalysisOutput = z.infer<typeof GeminiAnalysisOutputSchema>;

export const ReanalyzeRequestSchema = z.object({
  originalRequest: z.string().trim().min(MIN_INPUT_CHARS).max(MAX_INPUT_CHARS),
  clientReply: z
    .string()
    .trim()
    .min(
      MIN_INPUT_CHARS,
      `Please enter at least ${MIN_INPUT_CHARS} characters of the client's reply.`
    )
    .max(
      MAX_REPLY_CHARS,
      `Reply is too long. Please keep it under ${MAX_REPLY_CHARS.toLocaleString()} characters.`
    ),
  existingQuestions: z
    .array(
      z.object({
        id: z.string().min(1).max(100),
        question: z.string().min(2).max(350),
        category: QuestionCategorySchema.default("scope"),
        answered: z.boolean().default(false),
      })
    )
    .max(40)
    .default([]),
  existingMissingKeys: z.array(z.string().max(64)).max(30).default([]),
  existingConfirmedTitles: z.array(z.string().max(160)).max(60).default([]),
});

export const GeminiReanalysisOutputSchema = z.object({
  summary: z.string().min(2).max(600),
  newlyConfirmed: z.array(GeminiConfirmedItemSchema).max(30).default([]),
  newlyUnclear: z.array(GeminiUnclearItemSchema).max(20).default([]),
  exclusions: z.array(GeminiConfirmedItemSchema).max(15).default([]),
  answeredQuestions: z
    .array(
      z.object({
        questionId: z.string().min(1).max(100),
        evidenceQuote: z.string().min(2).max(600),
        explanation: z.string().max(300).optional(),
      })
    )
    .max(30)
    .default([]),
  resolvedMissingKeys: z.array(z.string().max(64)).max(25).default([]),
  followUpQuestions: z.array(GeminiQuestionSchema).max(8).default([]),
});

export type GeminiReanalysisOutput = z.infer<typeof GeminiReanalysisOutputSchema>;
