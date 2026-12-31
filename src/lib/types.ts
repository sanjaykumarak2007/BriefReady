export type AnalysisMode = "ai" | "manual";

export type VerificationStatus = "exact" | "normalized" | "unverified";

export type RequirementOrigin = "original" | "reply" | "manual";

export type RequirementCategory =
  | "overview"
  | "feature"
  | "page_module"
  | "content"
  | "timeline"
  | "budget"
  | "client_responsibility"
  | "developer_responsibility"
  | "definition_of_done"
  | "constraint"
  | "design"
  | "technical"
  | "exclusion";

export interface HighlightSpan {
  start: number;
  end: number;
  matchedText: string;
}

export interface ConfirmedRequirement {
  id: string;
  title: string;
  explanation: string;
  category: RequirementCategory;
  sourceQuote: string;
  verificationStatus: VerificationStatus;
  origin: RequirementOrigin;
  span?: HighlightSpan;
  negationFlag?: boolean;
  isEdited?: boolean;
}

export interface UnclearRequirement {
  id: string;
  phrase: string;
  reason: string;
  suggestedClarification: string;
  category: RequirementCategory | "vague_term";
  sourceQuote: string;
  verificationStatus: VerificationStatus;
  origin: RequirementOrigin;
  span?: HighlightSpan;
  lexiconTerm?: string;
  isEdited?: boolean;
}

export interface MissingInformationItem {
  id: string;
  key: string;
  label: string;
  category:
    | "deadline"
    | "budget"
    | "pages"
    | "features"
    | "content"
    | "audience"
    | "technical"
    | "acceptance"
    | "responsibilities"
    | "constraints"
    | "other";
  description: string;
  impact: "critical" | "high" | "medium";
  resolved: boolean;
  resolutionNote?: string;
}

export type QuestionCategory =
  | "critical_blocker"
  | "scope"
  | "timeline"
  | "budget"
  | "technical"
  | "content"
  | "design"
  | "acceptance";

export interface ClientQuestion {
  id: string;
  question: string;
  category: QuestionCategory;
  priority: number; // 1 = highest
  rationale: string;
  linkedGapOrPhrase?: string;
  answered: boolean;
  answerQuote?: string;
  origin: "ai" | "manual" | "reply_check";
}

export interface BriefSection {
  id: string;
  key: string;
  title: string;
  content: string; // "To be confirmed" when unknown
  items: BriefItem[];
  isCustom?: boolean;
  isTbc: boolean;
}

export interface BriefItem {
  id: string;
  text: string;
  sourceQuote?: string;
  origin: RequirementOrigin;
  verified?: boolean;
}

export interface DeliverableItem {
  id: string;
  title: string;
  details?: string;
  kind: "confirmed" | "suggested";
  completed: boolean;
  sourceQuote?: string;
  origin: RequirementOrigin;
}

export interface VagueTermHit {
  term: string;
  matchedText: string;
  category:
    | "scope"
    | "timeline"
    | "design"
    | "quality"
    | "technical"
    | "budget"
    | "usability";
  explanation: string;
  suggestedQuestion: string;
  start: number;
  end: number;
  contextSnippet: string;
}

export interface AnalysisMeta {
  mode: AnalysisMode;
  provider: string;
  model?: string;
  fallbackReason?: string;
  analyzedAt: string;
  totalQuotesChecked: number;
  exactQuotes: number;
  normalizedQuotes: number;
  unverifiedQuotes: number;
  negationsDetected: number;
  warnings: string[];
}

export interface ReanalysisDiff {
  replyId: string;
  analyzedAt: string;
  mode: AnalysisMode;
  provider: string;
  fallbackReason?: string;
  newlyConfirmedIds: string[];
  newlyUnclearIds: string[];
  resolvedQuestionIds: string[];
  stillOpenQuestionIds: string[];
  updatedSectionKeys: string[];
  resolvedMissingKeys: string[];
  summary: string;
  warnings: string[];
}

export interface ReplyRecord {
  id: string;
  text: string;
  analyzedAt: string;
  diff: ReanalysisDiff;
}

export interface AnalysisResult {
  projectTitle: string;
  projectOverview: string;
  originalRequest: string;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  unverified: ConfirmedRequirement[]; // Never included in confirmed or brief!
  missing: MissingInformationItem[];
  questions: ClientQuestion[];
  briefSections: BriefSection[];
  deliverables: DeliverableItem[];
  vagueHits: VagueTermHit[];
  meta: AnalysisMeta;
  replies: ReplyRecord[];
  latestDiff?: ReanalysisDiff;
}
