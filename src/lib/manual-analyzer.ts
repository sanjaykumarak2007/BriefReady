import { buildBriefSections, buildDeliverables, TBC_TEXT } from "./brief-builder";
import { CORE_SCOPE_CHECKLIST, runCoreChecklist } from "./checklist";
import { checkNegation, extractNegationClauses } from "./negation";
import { verifySourceQuote } from "./quote-verifier";
import type {
  AnalysisResult,
  ClientQuestion,
  ConfirmedRequirement,
  QuestionCategory,
  ReanalysisDiff,
  RequirementCategory,
  UnclearRequirement,
} from "./types";
import { createId, getFirstSentence, truncate } from "./utils";
import { detectVagueTerms } from "./vague-lexicon";

interface FeaturePattern {
  title: string;
  explanation: string;
  category: RequirementCategory;
  regex: RegExp;
}

const FEATURE_PATTERNS: FeaturePattern[] = [
  {
    title: "Online payments",
    explanation: "Explicitly requests accepting online payments.",
    category: "feature",
    regex: /\b(accept(?:ing)?\s+online\s+payments?|take\s+online\s+payments?|online\s+payments?|pay\s+online|payment\s+integration|stripe|razorpay|paypal|upi)\b/i,
  },
  {
    title: "Customer ordering & checkout",
    explanation: "Explicitly allows users to place orders or check out.",
    category: "feature",
    regex: /\b(place\s+orders?|take\s+orders?|online\s+orders?|ordering\s+system|shopping\s+cart|checkout)\b/i,
  },
  {
    title: "Product catalog / listing",
    explanation: "Explicitly asks to display or browse products or menu items.",
    category: "feature",
    regex: /\b(view\s+products?|browse\s+products?|product\s+catalog|product\s+listings?|show(?:case)?\s+products?|menu\s+items?|food\s+menu)\b/i,
  },
  {
    title: "Appointment booking & scheduling",
    explanation: "Explicitly requests scheduling or booking appointments.",
    category: "feature",
    regex: /\b(book\s+appointments?|appointment\s+booking|schedule\s+appointments?|slot\s+booking|table\s+booking|online\s+booking|booking\s+(?:page|form|system))\b/i,
  },
  {
    title: "User accounts / authentication",
    explanation: "Explicitly requires user login, registration, or profiles.",
    category: "feature",
    regex: /\b(user\s+login|sign[\s-]?up|registration|user\s+accounts?|student\s+login|role[\s-]based\s+login|auth(?:entication)?)\b/i,
  },
  {
    title: "Admin dashboard / management",
    explanation: "Explicitly asks for an admin view or management interface.",
    category: "page_module",
    regex: /\b(admin\s+dashboard|admin\s+panel|management\s+dashboard|cms|organizer\s+dashboard|manage\s+(?:orders|events|bookings|products|users))\b/i,
  },
  {
    title: "Event registration & listings",
    explanation: "Explicitly mentions listing events and allowing registrations.",
    category: "feature",
    regex: /\b(event\s+registration|register\s+for\s+events?|list\s+events?|college\s+events?|event\s+management|ticketing|qr\s+code\s+check[\s-]?in)\b/i,
  },
  {
    title: "Delivery tracking",
    explanation: "Explicitly requests tracking delivery status or driver location.",
    category: "feature",
    regex: /\b(track\s+orders?|live\s+tracking|delivery\s+tracking|order\s+status|gps\s+tracking)\b/i,
  },
  {
    title: "Notifications / reminders",
    explanation: "Explicitly mentions sending reminders, SMS, email, or push alerts.",
    category: "feature",
    regex: /\b(sms\s+reminders?|email\s+notifications?|push\s+notifications?|reminders?|alerts?|whatsapp\s+notifications?)\b/i,
  },
  {
    title: "Search & filtering",
    explanation: "Explicitly requests search or filter functionality.",
    category: "feature",
    regex: /\b(search\s+and\s+filter|search\s+bar|filters?|filter\s+by)\b/i,
  },
  {
    title: "Portfolio / case study showcase",
    explanation: "Explicitly asks to display past work, projects, or case studies.",
    category: "page_module",
    regex: /\b(portfolio|case\s+studies|past\s+work|project\s+gallery|showcase\s+(?:our|my)\s+work)\b/i,
  },
  {
    title: "Contact / inquiry form",
    explanation: "Explicitly mentions a contact, lead, or inquiry form.",
    category: "page_module",
    regex: /\b(contact\s+form|inquiry\s+form|lead\s+form|get\s+in\s+touch\s+form|quote\s+request\s+form)\b/i,
  },
  {
    title: "Delivery / pickup option",
    explanation: "Explicitly specifies delivery and/or pickup fulfillment.",
    category: "feature",
    regex: /\b(delivery\s+and\s+pickup|home\s+delivery|store\s+pickup|pickup\s+only|delivery\s+only|curbside\s+pickup)\b/i,
  },
  {
    title: "Explicit budget stated",
    explanation: "Explicit numerical budget or ceiling extracted directly from the message.",
    category: "budget",
    regex: /\b(?:budget\s*(?:is|of|:)?\s*)?(?:\$|₹|€|£|usd|inr|rs\.?)\s*\d[\d,]*(?:\s*(?:-|to)\s*(?:\$|₹|€|£)?\s*\d[\d,]*)?/i,
  },
  {
    title: "Explicit calendar deadline",
    explanation: "Explicit calendar date or fixed numeric timeframe stated.",
    category: "timeline",
    regex: /\b(?:by|before|launch(?:ing)?\s+on|deadline\s*(?:is|:)?)\s+(?:\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?|\d{4}-\d{2}-\d{2}|(?:jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+\d{1,2}(?:st|nd|rd|th)?(?:\s*,?\s*\d{4})?|within\s+\d+\s+(?:days?|weeks?|months?))/i,
  },
  {
    title: "Client-provided content/assets",
    explanation: "Explicit statement about who supplies text, images, or brand assets.",
    category: "client_responsibility",
    regex: /\b(?:i|we|client|our\s+team|our\s+marketing\s+lead|marketing\s+team|owner)\s+(?:will\s+)?(?:provide|supply|have|already\s+have)\s+(?:all\s+)?(?:the\s+)?(?:product\s+)?(?:photos?|images?|copy|text|content|logo|brand(?:ing)?\s+(?:assets?|guidelines?)|descriptions?|menu|catalog)\b/i,
  },
  {
    title: "Developer-managed hosting/deployment",
    explanation: "Explicitly assigns hosting, domain, or deployment tasks.",
    category: "developer_responsibility",
    regex: /\b(?:you|developer|team)\s+(?:will\s+)?(?:handle|manage|set\s*up|deploy)\s+(?:the\s+)?(?:hosting|domain|deployment|ssl|launch|maintenance)\b/i,
  },
  {
    title: "Acceptance criteria stated",
    explanation: "Explicit condition for sign-off or completion stated in the message.",
    category: "definition_of_done",
    regex: /\b(?:done\s+when|complete\s+when|acceptance\s+criteria[:\s]+[^.!\n]+|ready\s+for\s+sign[\s-]?off\s+when[^.!\n]+|lighthouse\s+score\s*(?:of|>=|>)?\s*\d+)/i,
  },
  {
    title: "Specific pages listed",
    explanation: "Explicitly enumerates required website pages or screens.",
    category: "page_module",
    regex: /\b(?:pages?|screens?)\s*:\s*[^.\n]+|\b(?:home|about|menu|services|contact|pricing|checkout|cart|booking|login)\s*(?:,\s*(?:home|about|menu|services|contact|pricing|checkout|cart|booking|login|faq|gallery|blog)){1,}/i,
  },
  {
    title: "Platform / tech stack constraint",
    explanation: "Explicit technology, platform, or third-party service mentioned.",
    category: "technical",
    regex: /\b(?:built\s+(?:with|in|on)\s+[a-z0-9.\s+#-]+|using\s+(?:stripe|razorpay|paypal|shopify|wordpress|next\.?js|react|flutter|react\s+native|firebase|supabase|aws|vercel|postgresql|mongodb)|for\s+(?:ios|android)(?:\s+and\s+(?:ios|android))?)/i,
  },
  {
    title: "Compliance / security standard",
    explanation: "Explicit regulatory or accessibility requirement stated.",
    category: "constraint",
    regex: /\b(gdpr|hipaa|wcag\s*[\d.]*\s*[a]{0,3}|pci[\s-]?dss|iso\s*27001)\b/i,
  },
];

function inferProjectTitle(text: string): string {
  // Strip negated/excluded clauses so "skip building a mobile app" never titles the project "Mobile Application"
  const exclusions = extractNegationClauses(text);
  let positiveText = text;
  for (const excl of exclusions) {
    positiveText = positiveText.replace(excl, " ");
  }
  const source = positiveText.trim() || text;

  const patterns: Array<[RegExp, string]> = [
    [/\bbakery\b.*\b(e[\s-]?commerce|website|site|store)\b|\b(e[\s-]?commerce|website|site)\b.*\bbakery\b/i, "Bakery E-Commerce Website"],
    [/\bcollege\b.*\bevent\b|\bevent\b.*\bportal\b/i, "College Event Management Portal"],
    [/\bfood\s+delivery\b/i, "Mobile Food Delivery Application"],
    [/\bhospital\b|\bclinic\b.*\bappointment\b|\bappointment\b.*\bbooking\b/i, "Appointment Booking System"],
    [/\bportfolio\b/i, "Business Portfolio Website"],
    [/\be[\s-]?commerce\b|\bonline\s+store\b/i, "E-Commerce Website"],
    [/\bcatalog\s+website\b/i, "Catalog Website"],
    [/\bmobile\s+app\b|\bios\b.*\bandroid\b/i, "Mobile Application"],
    [/\bbooking\s+system\b/i, "Booking System"],
    [/\bdashboard\b/i, "Web Dashboard"],
    [/\bwebsite\b|\bweb\s+app\b|\bportal\b/i, "Website / Web Application"],
  ];

  for (const [re, title] of patterns) {
    if (re.test(source)) return title;
  }
  return TBC_TEXT;
}

function buildPriorityQuestions(
  missing: ReturnType<typeof runCoreChecklist>,
  unclear: UnclearRequirement[]
): ClientQuestion[] {
  const questions: ClientQuestion[] = [];
  const seen = new Set<string>();

  const pushUnique = (
    question: string,
    category: QuestionCategory,
    priority: number,
    rationale: string,
    linkedGapOrPhrase?: string
  ) => {
    const key = question.toLowerCase().trim();
    if (seen.has(key)) return;
    seen.add(key);
    questions.push({
      id: createId("q"),
      question,
      category,
      priority,
      rationale,
      linkedGapOrPhrase,
      answered: false,
      origin: "ai", // overridden to manual labeling by meta.mode
    });
  };

  // Critical domain-specific & core missing items first
  const sortedMissing = [...missing].sort((a, b) => {
    const rank = { critical: 0, high: 1, medium: 2 };
    return rank[a.impact] - rank[b.impact];
  });

  const specificGapQuestions: Record<string, { q: string; cat: QuestionCategory; pri: number }> = {
    fulfillment: {
      q: "Do customers need delivery, in-store pickup, or both?",
      cat: "critical_blocker",
      pri: 1,
    },
    payment_provider: {
      q: "Which payment provider should we integrate (e.g., Razorpay, Stripe, PayPal, or UPI)?",
      cat: "technical",
      pri: 2,
    },
    product_count: {
      q: "How many products or menu items will launch initially, and who provides photos and descriptions?",
      cat: "content",
      pri: 3,
    },
    booking_rules: {
      q: "What are the slot durations, cancellation/rescheduling rules, and reminder channels (SMS/email)?",
      cat: "scope",
      pri: 2,
    },
    target_platforms: {
      q: "Which platforms must be supported at launch: iOS, Android, cross-platform, or web?",
      cat: "critical_blocker",
      pri: 1,
    },
    event_roles: {
      q: "What roles do you need (students, organizers, admins), and do you need QR check-in or certificates?",
      cat: "scope",
      pri: 2,
    },
  };

  let priority = 1;
  for (const gap of sortedMissing) {
    const specific = specificGapQuestions[gap.key];
    if (specific) {
      pushUnique(
        specific.q,
        specific.cat,
        specific.pri,
        gap.description,
        gap.label
      );
      priority = Math.max(priority, specific.pri + 1);
      continue;
    }

    const coreRule = CORE_SCOPE_CHECKLIST.find((r) => r.key === gap.key);
    if (coreRule) {
      pushUnique(
        coreRule.question,
        coreRule.questionCategory,
        priority++,
        gap.description,
        gap.label
      );
    }
  }

  // Then add unclear vague-term clarification questions
  for (const item of unclear) {
    pushUnique(
      item.suggestedClarification,
      item.category === "timeline" ? "timeline" : item.category === "design" ? "design" : "scope",
      priority++,
      item.reason,
      item.phrase
    );
  }

  return questions
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 12)
    .map((q, idx) => ({ ...q, priority: idx + 1 }));
}

function extractCoreProjectType(text: string): ConfirmedRequirement | null {
  const match = text.match(
    /\b((?:simple\s+|modern\s+|new\s+|custom\s+|small\s+)?(?:e[\s-]?commerce\s+(?:web)?site|bakery\s+(?:web)?site|business\s+portfolio\s+(?:web)?site|portfolio\s+(?:web)?site|event\s+management\s+portal|food\s+delivery\s+(?:mobile\s+)?app(?:lication)?|appointment\s+booking\s+system|hospital\s+appointment\s+booking\s+system|mobile\s+app(?:lication)?|web\s+portal|website|web\s+app)(?:\s+for\s+(?:my|our|a)\s+[a-z][a-z\s]{2,24})?)/i
  );
  if (!match) return null;
  const rawQuote = match[0].trim();
  const v = verifySourceQuote(text, rawQuote);
  if (v.status === "unverified") return null;

  const title = inferProjectTitle(text);
  return {
    id: createId("cf"),
    title: title !== TBC_TEXT ? title : "Project type requested",
    explanation: `Client explicitly requests: "${truncate(v.canonicalQuote, 80)}".`,
    category: "overview",
    sourceQuote: v.canonicalQuote,
    verificationStatus: v.status,
    origin: "original",
    span: v.span,
  };
}

/**
 * Deterministic, honest manual fallback analyzer.
 * Uses only exact source-verified pattern matching, negation detection,
 * vague-term lexicon, and the fixed core scope checklist.
 * Never claims to be AI-generated.
 */
export function runManualAnalysis(
  rawInput: string,
  fallbackReason?: string
): AnalysisResult {
  const originalRequest = rawInput;
  const confirmed: ConfirmedRequirement[] = [];
  const unclear: UnclearRequirement[] = [];
  const unverified: ConfirmedRequirement[] = [];
  let negationsDetected = 0;

  // 1. Extract core project overview type if present
  const coreType = extractCoreProjectType(originalRequest);
  if (coreType) {
    confirmed.push(coreType);
  }

  // 2. Extract explicit negations / exclusions FIRST so we respect them
  const negationClauses = extractNegationClauses(originalRequest);
  for (const clause of negationClauses) {
    const v = verifySourceQuote(originalRequest, clause);
    if (v.status !== "unverified") {
      negationsDetected += 1;
      confirmed.push({
        id: createId("cf"),
        title: `Excluded: ${truncate(clause, 70)}`,
        explanation:
          "Explicit exclusion / negation stated by the client. Do not include this feature in scope.",
        category: "exclusion",
        sourceQuote: v.canonicalQuote,
        verificationStatus: v.status,
        origin: "original",
        span: v.span,
      });
    }
  }

  // 3. Extract explicit feature / requirement matches with negation guard
  const seenTitles = new Set(confirmed.map((c) => c.title.toLowerCase()));
  for (const pattern of FEATURE_PATTERNS) {
    const match = originalRequest.match(pattern.regex);
    if (!match) continue;
    const rawQuote = match[0].trim();
    const v = verifySourceQuote(originalRequest, rawQuote);
    if (v.status === "unverified") continue;

    // Guard against negations like "I do not need online payments"
    const negCheck = checkNegation(
      originalRequest,
      v.canonicalQuote,
      pattern.title,
      pattern.category,
      v.span
    );
    if (negCheck.suspiciousConfirmedClaim) {
      negationsDetected += 1;
      // Already captured as an exclusion or flagged explicitly
      continue;
    }

    if (seenTitles.has(pattern.title.toLowerCase())) continue;
    seenTitles.add(pattern.title.toLowerCase());

    confirmed.push({
      id: createId("cf"),
      title: pattern.title,
      explanation: pattern.explanation,
      category: pattern.category,
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "original",
      span: v.span,
    });
  }

  // 4. Vague-term detection engine -> Unclear requirements
  const vagueHits = detectVagueTerms(originalRequest);
  for (const hit of vagueHits) {
    const v = verifySourceQuote(originalRequest, hit.contextSnippet.replace(/^[…]+|[…]+$/g, ""));
    const span = {
      start: hit.start,
      end: hit.end,
      matchedText: hit.matchedText,
    };
    unclear.push({
      id: createId("un"),
      phrase: hit.matchedText,
      reason: hit.explanation,
      suggestedClarification: hit.suggestedQuestion,
      category:
        hit.category === "timeline"
          ? "timeline"
          : hit.category === "design"
            ? "design"
            : hit.category === "budget"
              ? "budget"
              : "vague_term",
      sourceQuote: hit.matchedText,
      verificationStatus: "exact",
      origin: "original",
      span: v.status === "unverified" ? span : span,
      lexiconTerm: hit.term,
    });
  }

  // 5. Core scope checklist -> Missing information
  const missing = runCoreChecklist(originalRequest);

  // 6. Prioritized questions
  const questions = buildPriorityQuestions(missing, unclear).map((q) => ({
    ...q,
    origin: "manual" as const,
  }));

  const projectTitle = inferProjectTitle(originalRequest);
  const projectOverview =
    coreType !== null
      ? getFirstSentence(originalRequest, 240)
      : TBC_TEXT;

  const briefSections = buildBriefSections({
    projectTitle,
    projectOverview,
    confirmed,
    unclear,
    missing,
    questions,
  });

  const deliverables = buildDeliverables(confirmed);

  const exactQuotes =
    confirmed.filter((c) => c.verificationStatus === "exact").length +
    unclear.filter((u) => u.verificationStatus === "exact").length;
  const normalizedQuotes =
    confirmed.filter((c) => c.verificationStatus === "normalized").length +
    unclear.filter((u) => u.verificationStatus === "normalized").length;

  const warnings: string[] = [];
  if (fallbackReason) {
    warnings.push(fallbackReason);
  }
  if (negationsDetected > 0) {
    warnings.push(
      `${negationsDetected} negation/exclusion phrase(s) detected and kept out of positive Confirmed requirements.`
    );
  }
  if (confirmed.length === 0) {
    warnings.push(
      "No explicit concrete requirements matched deterministic patterns. Review the original text and add items manually or enable Gemini API for deeper extraction."
    );
  }

  return {
    projectTitle,
    projectOverview,
    originalRequest,
    confirmed,
    unclear,
    unverified,
    missing,
    questions,
    briefSections,
    deliverables,
    vagueHits,
    replies: [],
    meta: {
      mode: "manual",
      provider: "Manual Scope Checklist (Offline Fallback)",
      fallbackReason:
        fallbackReason ??
        "GEMINI_API_KEY is not configured on the server. Running deterministic checklist and vague-term analysis instead.",
      analyzedAt: new Date().toISOString(),
      totalQuotesChecked: exactQuotes + normalizedQuotes,
      exactQuotes,
      normalizedQuotes,
      unverifiedQuotes: 0,
      negationsDetected,
      warnings,
    },
  };
}

/**
 * Deterministic manual fallback for Client Reply Re-analysis.
 * Never alters originalRequest; only quotes text verified inside clientReply.
 */
export function runManualReanalysis(params: {
  originalRequest: string;
  clientReply: string;
  existingQuestions: Array<{
    id: string;
    question: string;
    category: QuestionCategory;
    answered: boolean;
  }>;
  existingMissingKeys: string[];
  existingConfirmedTitles: string[];
  fallbackReason?: string;
}): {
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
} {
  const {
    clientReply,
    existingQuestions,
    existingMissingKeys,
    existingConfirmedTitles,
    fallbackReason,
  } = params;

  const existingTitleSet = new Set(
    existingConfirmedTitles.map((t) => t.toLowerCase())
  );
  const newlyConfirmed: ConfirmedRequirement[] = [];
  const newlyUnclear: UnclearRequirement[] = [];
  const resolvedMissingKeys: string[] = [];

  // Extract explicit negations from reply
  for (const clause of extractNegationClauses(clientReply)) {
    const v = verifySourceQuote(clientReply, clause);
    if (v.status !== "unverified") {
      newlyConfirmed.push({
        id: createId("cf"),
        title: `Excluded (from reply): ${truncate(clause, 65)}`,
        explanation: "Explicit exclusion stated in the client's reply.",
        category: "exclusion",
        sourceQuote: v.canonicalQuote,
        verificationStatus: v.status,
        origin: "reply",
        span: v.span,
      });
    }
  }

  // Extract concrete details from reply using patterns
  for (const pattern of FEATURE_PATTERNS) {
    const match = clientReply.match(pattern.regex);
    if (!match) continue;
    const rawQuote = match[0].trim();
    const v = verifySourceQuote(clientReply, rawQuote);
    if (v.status === "unverified") continue;

    const negCheck = checkNegation(
      clientReply,
      v.canonicalQuote,
      pattern.title,
      pattern.category,
      v.span
    );
    if (negCheck.suspiciousConfirmedClaim) continue;
    if (existingTitleSet.has(pattern.title.toLowerCase())) continue;
    existingTitleSet.add(pattern.title.toLowerCase());

    newlyConfirmed.push({
      id: createId("cf"),
      title: pattern.title,
      explanation: `${pattern.explanation} (Confirmed via client reply.)`,
      category: pattern.category,
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "reply",
      span: v.span,
    });
  }

  // Check if reply introduced new vague terms
  const replyVague = detectVagueTerms(clientReply);
  for (const hit of replyVague) {
    newlyUnclear.push({
      id: createId("un"),
      phrase: hit.matchedText,
      reason: `From client reply: ${hit.explanation}`,
      suggestedClarification: hit.suggestedQuestion,
      category: hit.category === "timeline" ? "timeline" : "vague_term",
      sourceQuote: hit.matchedText,
      verificationStatus: "exact",
      origin: "reply",
      span: { start: hit.start, end: hit.end, matchedText: hit.matchedText },
      lexiconTerm: hit.term,
    });
  }

  // Check which missing checklist keys are now satisfied by the reply
  for (const rule of CORE_SCOPE_CHECKLIST) {
    if (!existingMissingKeys.includes(rule.key)) continue;
    if (rule.presencePatterns.some((p) => p.test(clientReply))) {
      resolvedMissingKeys.push(rule.key);
    }
  }
  if (
    existingMissingKeys.includes("fulfillment") &&
    /\b(delivery|pickup|pick[\s-]?up|shipping|both)\b/i.test(clientReply)
  ) {
    resolvedMissingKeys.push("fulfillment");
  }
  if (
    existingMissingKeys.includes("payment_provider") &&
    /\b(stripe|razorpay|paypal|square|upi|paytm|cash\s+on\s+delivery)\b/i.test(clientReply)
  ) {
    resolvedMissingKeys.push("payment_provider");
  }
  if (
    existingMissingKeys.includes("product_count") &&
    /\b\d+\s*(?:products?|items?|skus?|cakes?|dishes?)\b/i.test(clientReply)
  ) {
    resolvedMissingKeys.push("product_count");
  }

  // Match unanswered questions conservatively — only mark answered if concrete evidence matches
  const answeredQuestions: Array<{
    questionId: string;
    evidenceQuote: string;
    explanation: string;
  }> = [];

  const questionTopicMatchers: Array<{ testQ: RegExp; testReply: RegExp; label: string }> = [
    {
      testQ: /\b(delivery|pickup|fulfillment)\b/i,
      testReply: /\b(delivery(?:\s+and\s+pickup)?|pickup|pick[\s-]?up|shipping)\b/i,
      label: "Reply states fulfillment method.",
    },
    {
      testQ: /\b(payment\s+provider|gateway|stripe|razorpay|paypal)\b/i,
      testReply: /\b(stripe|razorpay|paypal|square|upi|paytm|cash\s+on\s+delivery|no\s+online\s+payments?)\b/i,
      label: "Reply names payment provider or option.",
    },
    {
      testQ: /\b(date|deadline|when\s+do\s+you\s+need|launch\s+date)\b/i,
      testReply: /\b(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?|\d{4}-\d{2}-\d{2}|(?:jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+\d{1,2}|within\s+\d+\s+(?:days?|weeks?|months?))\b/i,
      label: "Reply gives a concrete date or duration.",
    },
    {
      testQ: /\b(budget|cost|price|cap)\b/i,
      testReply: /(\$|₹|€|£|usd|inr|eur|gbp|rs\.?)\s*\d[\d,]*|\b\d[\d,]*\s*(usd|inr|dollars?|k\b|lakh)/i,
      label: "Reply gives a budget figure.",
    },
    {
      testQ: /\b(how\s+many\s+products?|catalog|photos|descriptions|content|assets)\b/i,
      testReply: /\b(\d+\s*(?:products?|items?|cakes?|dishes?|skus?)|(?:i|we)\s+will\s+provide\s+[^.!?\n]+)\b/i,
      label: "Reply clarifies catalog count or content owner.",
    },
    {
      testQ: /\b(pages?|screens?)\b/i,
      testReply: /\b(pages?|screens?)\s*:\s*[^.\n]+|\b(home|about|menu|contact|checkout|cart|booking|dashboard|admin)\b.*\b(home|about|menu|contact|checkout|cart|booking|dashboard|admin)\b/i,
      label: "Reply specifies required pages or screens.",
    },
    {
      testQ: /\b(done|acceptance|sign[\s-]?off|approve)\b/i,
      testReply: /\b(done\s+when|complete\s+when|acceptance\s+criteria|sign[\s-]?off|approved?\s+when|tested\s+on)\b/i,
      label: "Reply states completion criteria.",
    },
    {
      testQ: /\b(platforms?|ios|android|web)\b/i,
      testReply: /\b(ios\s+and\s+android|android\s+and\s+ios|ios\s+only|android\s+only|flutter|react\s+native|web\s+app)\b/i,
      label: "Reply identifies target platforms.",
    },
    {
      testQ: /\b(modern|style|design|reference)\b/i,
      testReply: /\b(https?:\/\/\S+|minimal(?:ist)?|reference|like\s+[a-z0-9.-]+\.com|brand\s+colors?|palette)\b/i,
      label: "Reply shares visual style direction or references.",
    },
  ];

  for (const q of existingQuestions) {
    if (q.answered) continue;
    for (const matcher of questionTopicMatchers) {
      if (!matcher.testQ.test(q.question)) continue;
      const m = clientReply.match(matcher.testReply);
      if (!m) continue;
      const v = verifySourceQuote(clientReply, m[0]);
      if (v.status !== "unverified") {
        answeredQuestions.push({
          questionId: q.id,
          evidenceQuote: v.canonicalQuote,
          explanation: matcher.label,
        });
        break;
      }
    }
  }

  const answeredIds = new Set(answeredQuestions.map((a) => a.questionId));
  const stillOpenQuestionIds = existingQuestions
    .filter((q) => !q.answered && !answeredIds.has(q.id))
    .map((q) => q.id);

  const followUpQuestions: ClientQuestion[] = newlyUnclear.map((u, idx) => ({
    id: createId("q"),
    question: u.suggestedClarification,
    category: u.category === "timeline" ? "timeline" : "scope",
    priority: idx + 1,
    rationale: u.reason,
    linkedGapOrPhrase: u.phrase,
    answered: false,
    origin: "reply_check",
  }));

  const warnings: string[] = [];
  if (fallbackReason) warnings.push(fallbackReason);

  const summary = `Manual reply review found ${newlyConfirmed.length} new confirmed/excluded detail(s), resolved ${answeredQuestions.length} question(s), flagged ${newlyUnclear.length} new vague term(s), and left ${stillOpenQuestionIds.length} question(s) open.`;

  return {
    summary,
    newlyConfirmed,
    newlyUnclear,
    answeredQuestions,
    resolvedMissingKeys: Array.from(new Set(resolvedMissingKeys)),
    followUpQuestions,
    diff: {
      analyzedAt: new Date().toISOString(),
      mode: "manual",
      provider: "Manual Scope Checklist (Offline Fallback)",
      fallbackReason:
        fallbackReason ??
        "GEMINI_API_KEY is not configured. Reply checked deterministically.",
      resolvedQuestionIds: Array.from(answeredIds),
      stillOpenQuestionIds,
      resolvedMissingKeys: Array.from(new Set(resolvedMissingKeys)),
      summary,
      warnings,
    },
  };
}
