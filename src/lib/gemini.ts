import { buildBriefSections, buildDeliverables, TBC_TEXT } from "./brief-builder";
import { CORE_SCOPE_CHECKLIST, runCoreChecklist } from "./checklist";
import { checkNegation } from "./negation";
import { verifySourceQuote } from "./quote-verifier";
import {
  GeminiAnalysisOutputSchema,
  GeminiReanalysisOutputSchema,
  type GeminiAnalysisOutput,
  type GeminiReanalysisOutput,
} from "./schemas";
import type {
  AnalysisResult,
  ClientQuestion,
  ConfirmedRequirement,
  MissingInformationItem,
  QuestionCategory,
  UnclearRequirement,
} from "./types";
import { createId } from "./utils";
import { detectVagueTerms } from "./vague-lexicon";

const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
];
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || "25000");

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

const ANALYSIS_SYSTEM_PROMPT = `You are BriefReady, a strict evidence-grounded requirements extraction engine.

YOUR #1 RULE: NEVER INVENT REQUIREMENTS.
Every project detail not explicitly stated in the client's message must be classified as Missing — NEVER assumed, guessed, or inferred.

STRICT CLASSIFICATION RULES:
1. "confirmed": ONLY items explicitly requested or stated as facts by the client.
   - Each item MUST include "sourceQuote": an EXACT verbatim substring copied character-for-character from the client message.
   - If a feature is NOT explicitly stated, DO NOT add it to confirmed.
   - Category must be one of: overview, feature, page_module, content, timeline, budget, client_responsibility, developer_responsibility, definition_of_done, constraint, design, technical, exclusion.
2. "exclusions": Any explicit NEGATION or exclusion (e.g. "I do not need online payments", "no mobile app", "without login").
   - NEVER put a negated requirement into "confirmed" as a positive feature!
   - Always place explicit negations inside "exclusions" with the exact verbatim sourceQuote.
3. "unclear": Subjective, vague, or unquantified phrases (e.g., "simple", "clean", "modern", "ASAP", "next month", "flexible", "user-friendly", "fast", "secure", "scalable", "affordable", "professional", "seamless", "nice", "basic", "high quality", "attractive", "advanced", "easy to use").
   - Each item MUST include "phrase", "reason" (why it is ambiguous), "suggestedClarification" (concrete question), and exact verbatim "sourceQuote".
   - If the client writes in Tamil, Hindi, Tanglish, Hinglish, or mixed languages, NEVER translate "sourceQuote" — copy the exact original wording and script from the client message so verbatim verification succeeds.
4. "missing": Important scoping gaps absent from the message.
   - Check core areas: pages (required pages/screens), deadline (exact calendar date), budget (range/cap), content (who provides copy/photos/assets), acceptance (definition of done), audience (target users), technical (stack/payment provider/integrations), responsibilities (domain/hosting/maintenance), constraints (compliance/external dependencies).
   - Also check domain-specific gaps (e.g., fulfillment delivery vs pickup, product quantity, payment provider, target iOS/Android platforms).
5. "questions": Prioritized, concise, specific clarification questions (max 10). Priority 1 is the highest blocker.
   - Tie each question directly to a missing item or unclear phrase.
   - Make questions plain and easy for a non-technical client to answer in email/WhatsApp.
6. "projectTitle": Short descriptive title ONLY from what the client said, or "To be confirmed" if completely vague.
7. "projectOverview": One concise factual sentence grounded strictly in what the client said — do NOT embellish or add unstated features.
8. "suggestedDeliverables": Up to 6 optional, clearly non-approved suggested deliverables (e.g., staging review, handover notes). Keep them clearly distinct from confirmed scope.

Return ONLY valid JSON matching the exact schema requested. No markdown fences, no commentary.`;

const REANALYSIS_SYSTEM_PROMPT = `You are BriefReady, a strict evidence-grounded client-reply analyzer.

You are given:
- The immutable ORIGINAL client request (for context only — do NOT re-extract old items).
- The EXISTING unanswered questions and missing keys.
- The NEW client reply message.

STRICT RULES:
1. Every "newlyConfirmed", "exclusions", and "newlyUnclear" item MUST carry a verbatim "sourceQuote" copied EXACTLY from the NEW client reply (NOT from the original request).
2. Handle negations properly: put explicit exclusions in "exclusions", NEVER as positive confirmed features.
3. Mark a question in "answeredQuestions" ONLY if the client reply genuinely and specifically answers that question. Include the verbatim "evidenceQuote" from the client reply. If the reply is vague or skips the question, DO NOT include it in "answeredQuestions"!
4. List keys in "resolvedMissingKeys" ONLY if the client reply explicitly provides the missing information with concrete detail.
5. Add concise "followUpQuestions" only if the reply creates a new ambiguity or blocker.
6. NEVER invent or assume unstated requirements.
7. If the client writes in Tamil, Hindi, Tanglish, Hinglish, or mixed languages, NEVER translate "sourceQuote" or "evidenceQuote" — keep the exact verbatim substring from the reply.

Return ONLY valid JSON matching the exact schema. No markdown fences, no commentary.`;

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function callGeminiJson<T>(
  systemPrompt: string,
  userPrompt: string,
  parseFn: (data: unknown) => T,
  maxRetries = 1
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const primaryModel = getGeminiModelName();
  const modelCandidates = Array.from(new Set([primaryModel, ...FALLBACK_MODELS]));

  let lastError: unknown;

  for (const model of modelCandidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    let modelNotFound = false;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        Number.isFinite(DEFAULT_TIMEOUT_MS) ? DEFAULT_TIMEOUT_MS : 25000
      );

      try {
        const promptWithRetryNote =
          attempt === 0
            ? userPrompt
            : `${userPrompt}\n\nIMPORTANT: Your previous response failed JSON schema validation. Return STRICTLY valid JSON matching every required field and type, with exact verbatim sourceQuote substrings.`;

        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: promptWithRetryNote }],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              topP: 0.85,
              responseMimeType: "application/json",
              maxOutputTokens: 8192,
            },
          }),
        });

        if (!res.ok) {
          const errBody = await res.text().catch(() => "");
          console.error("GEMINI HTTP:", res.status);
          if (res.status === 401 || res.status === 403) {
            throw new Error("Gemini API authentication failed. Check GEMINI_API_KEY.");
          }
          if (res.status === 429) {
            throw new Error("Gemini API rate limit reached. Please retry shortly.");
          }
          if (res.status === 404) {
            modelNotFound = true;
            lastError = new Error(
              `Gemini model "${model}" is not available (HTTP 404).`
            );
            break;
          }
          throw new Error(
            `Gemini API returned HTTP ${res.status}. ${errBody ? "Upstream request rejected." : ""}`.trim()
          );
        }

        const payload = (await res.json()) as {
          candidates?: Array<{
            finishReason?: string;
            content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          }>;
        };

        const candidate = payload.candidates?.[0];
        if (candidate?.finishReason === "MAX_TOKENS") {
          throw new Error("Gemini API response was truncated before finishing JSON output.");
        }

        const parts = candidate?.content?.parts ?? [];
        const rawText =
          parts.find((p) => !p.thought && typeof p.text === "string" && p.text.trim())?.text ??
          parts[0]?.text;
        if (!rawText) {
          throw new Error("Gemini API returned an empty response.");
        }

        const jsonText = extractJsonText(rawText);
        const parsed = JSON.parse(jsonText);
        return parseFn(parsed);
      } catch (err) {
        console.error("GEMINI ERROR:", model, err instanceof Error ? err.name : "UnknownError");
        lastError = err;
        if (err instanceof Error && err.name === "AbortError") {
          lastError = new Error("Gemini API request timed out.");
        }
        // Don't retry auth/rate-limit errors
        if (
          lastError instanceof Error &&
          (lastError.message.includes("authentication failed") ||
            lastError.message.includes("rate limit"))
        ) {
          throw lastError;
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (!modelNotFound) {
      break;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to parse valid structured output from Gemini.");
}

export async function analyzeWithGemini(
  originalRequest: string
): Promise<AnalysisResult> {
  const vagueHints = detectVagueTerms(originalRequest).map((h) => ({
    term: h.matchedText,
    category: h.category,
  }));

  const userPrompt = `Analyze this client project request and return structured JSON with keys:
- projectTitle (string)
- projectOverview (string)
- confirmed (array of { title, explanation, category, sourceQuote })
- exclusions (array of { title, explanation, category: "exclusion", sourceQuote })
- unclear (array of { phrase, reason, suggestedClarification, category, sourceQuote })
  - unclear.category MUST be one of: vague_term, feature, page_module, content, timeline, budget, client_responsibility, developer_responsibility, definition_of_done, constraint, design, technical, overview, exclusion
- missing (array of { key, label, category, description, impact })
  - missing.category MUST be one of: deadline, budget, pages, features, content, audience, technical, acceptance, responsibilities, constraints, other
  - missing.impact MUST be EXACTLY one of: "critical", "high", "medium"
- questions (array of { question, category, priority, rationale, linkedGapOrPhrase? })
  - questions.category MUST be one of: critical_blocker, scope, timeline, budget, technical, content, design, acceptance
- suggestedDeliverables (array of { title, details? })

Hint — detected potentially vague terms in the text (verify context before flagging):
${JSON.stringify(vagueHints)}

CLIENT REQUEST (preserve verbatim for sourceQuote):
"""
${originalRequest}
"""`;

  const output: GeminiAnalysisOutput = await callGeminiJson(
    ANALYSIS_SYSTEM_PROMPT,
    userPrompt,
    (data) => GeminiAnalysisOutputSchema.parse(data),
    1
  );

  // Programmatic Gate 2: Verify EVERY quote against originalRequest
  const confirmed: ConfirmedRequirement[] = [];
  const unverified: ConfirmedRequirement[] = [];
  const unclear: UnclearRequirement[] = [];
  let exactQuotes = 0;
  let normalizedQuotes = 0;
  let unverifiedQuotes = 0;
  let negationsDetected = 0;

  const warnings: string[] = [];

  for (const item of output.confirmed) {
    const v = verifySourceQuote(originalRequest, item.sourceQuote);
    if (v.status === "unverified") {
      unverifiedQuotes += 1;
      unverified.push({
        id: createId("uv"),
        title: item.title,
        explanation: `${item.explanation} (Source quote could not be matched verbatim in the original message.)`,
        category: item.category,
        sourceQuote: item.sourceQuote,
        verificationStatus: "unverified",
        origin: "original",
      });
      continue;
    }

    // Programmatic negation safety guardrail
    const neg = checkNegation(
      originalRequest,
      v.canonicalQuote,
      item.title,
      item.category,
      v.span
    );
    if (neg.suspiciousConfirmedClaim) {
      negationsDetected += 1;
      unverified.push({
        id: createId("uv"),
        title: item.title,
        explanation: `Flagged by negation check (${neg.matchedMarker ?? "negation"} found near quote). Moved out of Confirmed for human review.`,
        category: item.category,
        sourceQuote: v.canonicalQuote,
        verificationStatus: v.status,
        origin: "original",
        span: v.span,
        negationFlag: true,
      });
      continue;
    }

    if (v.status === "exact") exactQuotes += 1;
    else normalizedQuotes += 1;

    confirmed.push({
      id: createId("cf"),
      title: item.title,
      explanation: item.explanation,
      category: item.category,
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "original",
      span: v.span,
    });
  }

  for (const excl of output.exclusions) {
    const v = verifySourceQuote(originalRequest, excl.sourceQuote);
    if (v.status === "unverified") {
      unverifiedQuotes += 1;
      unverified.push({
        id: createId("uv"),
        title: excl.title,
        explanation: excl.explanation,
        category: "exclusion",
        sourceQuote: excl.sourceQuote,
        verificationStatus: "unverified",
        origin: "original",
      });
      continue;
    }
    negationsDetected += 1;
    if (v.status === "exact") exactQuotes += 1;
    else normalizedQuotes += 1;

    confirmed.push({
      id: createId("cf"),
      title: excl.title.toLowerCase().includes("exclud") || excl.title.toLowerCase().startsWith("no ")
        ? excl.title
        : `Excluded: ${excl.title}`,
      explanation: excl.explanation,
      category: "exclusion",
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "original",
      span: v.span,
    });
  }

  for (const item of output.unclear) {
    const v = verifySourceQuote(originalRequest, item.sourceQuote);
    if (v.status === "unverified") {
      unverifiedQuotes += 1;
      continue;
    }
    if (v.status === "exact") exactQuotes += 1;
    else normalizedQuotes += 1;

    unclear.push({
      id: createId("un"),
      phrase: item.phrase,
      reason: item.reason,
      suggestedClarification: item.suggestedClarification,
      category: item.category,
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "original",
      span: v.span,
    });
  }

  // Merge deterministic vague-term hits that AI might have skipped
  const vagueHits = detectVagueTerms(originalRequest);
  const existingUnclearPhrases = new Set(
    unclear.map((u) => u.phrase.toLowerCase())
  );
  for (const hit of vagueHits) {
    if (
      existingUnclearPhrases.has(hit.matchedText.toLowerCase()) ||
      unclear.some((u) =>
        u.sourceQuote.toLowerCase().includes(hit.matchedText.toLowerCase())
      )
    ) {
      continue;
    }
    unclear.push({
      id: createId("un"),
      phrase: hit.matchedText,
      reason: hit.explanation,
      suggestedClarification: hit.suggestedQuestion,
      category: hit.category === "timeline" ? "timeline" : hit.category === "design" ? "design" : "vague_term",
      sourceQuote: hit.matchedText,
      verificationStatus: "exact",
      origin: "original",
      span: { start: hit.start, end: hit.end, matchedText: hit.matchedText },
      lexiconTerm: hit.term,
    });
  }

  // Merge AI missing items with the deterministic core scope checklist
  const checklistMissing = runCoreChecklist(originalRequest);
  const missingMap = new Map<string, MissingInformationItem>();

  for (const m of output.missing) {
    missingMap.set(m.key.toLowerCase(), {
      id: createId("ms"),
      key: m.key.toLowerCase(),
      label: m.label,
      category: m.category,
      description: m.description,
      impact: m.impact,
      resolved: false,
    });
  }
  for (const cm of checklistMissing) {
    if (!missingMap.has(cm.key)) {
      missingMap.set(cm.key, cm);
    }
  }
  const missing = Array.from(missingMap.values());

  const questions: ClientQuestion[] = output.questions
    .sort((a, b) => a.priority - b.priority)
    .map((q, idx) => ({
      id: createId("q"),
      question: q.question,
      category: q.category,
      priority: idx + 1,
      rationale: q.rationale,
      linkedGapOrPhrase: q.linkedGapOrPhrase,
      answered: false,
      origin: "ai",
    }));

  // Ensure key critical gaps always have at least one question if AI returned too few
  if (questions.length < 3) {
    const existingText = new Set(questions.map((q) => q.question.toLowerCase()));
    for (const cm of missing.slice(0, 5)) {
      const rule = CORE_SCOPE_CHECKLIST.find((r) => r.key === cm.key);
      if (rule && !existingText.has(rule.question.toLowerCase())) {
        questions.push({
          id: createId("q"),
          question: rule.question,
          category: rule.questionCategory,
          priority: questions.length + 1,
          rationale: cm.description,
          linkedGapOrPhrase: cm.label,
          answered: false,
          origin: "ai",
        });
      }
    }
  }

  const projectTitle = output.projectTitle.trim() || TBC_TEXT;
  const projectOverview = output.projectOverview.trim() || TBC_TEXT;

  const briefSections = buildBriefSections({
    projectTitle,
    projectOverview,
    confirmed,
    unclear,
    missing,
    questions,
  });

  const deliverables = buildDeliverables(confirmed, output.suggestedDeliverables);

  if (unverifiedQuotes > 0) {
    warnings.push(
      `${unverifiedQuotes} item(s) could not be matched verbatim against the original text and were quarantined as Unverified.`
    );
  }
  if (negationsDetected > 0) {
    warnings.push(
      `${negationsDetected} negation/exclusion phrase(s) were detected and verified separately from positive features.`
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
      mode: "ai",
      provider: "Google Gemini",
      model: getGeminiModelName(),
      analyzedAt: new Date().toISOString(),
      totalQuotesChecked: exactQuotes + normalizedQuotes + unverifiedQuotes,
      exactQuotes,
      normalizedQuotes,
      unverifiedQuotes,
      negationsDetected,
      warnings,
    },
  };
}

export async function reanalyzeWithGemini(params: {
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
}) {
  const userPrompt = `Analyze this NEW client reply against the open questions and missing items.
Return STRICT JSON with keys:
- summary (string)
- newlyConfirmed (array of { title, explanation, category, sourceQuote })
- exclusions (array of { title, explanation, category: "exclusion", sourceQuote })
- newlyUnclear (array of { phrase, reason, suggestedClarification, category, sourceQuote })
- answeredQuestions (array of { questionId, evidenceQuote, explanation? })
- resolvedMissingKeys (array of strings matching existingMissingKeys)
- followUpQuestions (array of { question, category, priority, rationale, linkedGapOrPhrase? })

Remember: EVERY sourceQuote and evidenceQuote MUST appear verbatim in CLIENT REPLY (not original request).

ORIGINAL REQUEST (context only):
"""
${params.originalRequest}
"""

EXISTING CONFIRMED TITLES (do not duplicate):
${JSON.stringify(params.existingConfirmedTitles)}

EXISTING MISSING KEYS:
${JSON.stringify(params.existingMissingKeys)}

EXISTING QUESTIONS:
${JSON.stringify(params.existingQuestions)}

NEW CLIENT REPLY:
"""
${params.clientReply}
"""`;

  const output: GeminiReanalysisOutput = await callGeminiJson(
    REANALYSIS_SYSTEM_PROMPT,
    userPrompt,
    (data) => GeminiReanalysisOutputSchema.parse(data),
    1
  );

  const newlyConfirmed: ConfirmedRequirement[] = [];
  const newlyUnclear: UnclearRequirement[] = [];
  const answeredQuestions: Array<{
    questionId: string;
    evidenceQuote: string;
    explanation: string;
  }> = [];
  const warnings: string[] = [];

  for (const item of output.newlyConfirmed) {
    const v = verifySourceQuote(params.clientReply, item.sourceQuote);
    if (v.status === "unverified") {
      warnings.push(
        `Ignored unverified reply claim "${item.title}" because its quote was not found verbatim in the client reply.`
      );
      continue;
    }
    const neg = checkNegation(
      params.clientReply,
      v.canonicalQuote,
      item.title,
      item.category,
      v.span
    );
    if (neg.suspiciousConfirmedClaim) {
      warnings.push(
        `Blocked potentially negated reply claim "${item.title}" for manual review.`
      );
      continue;
    }
    newlyConfirmed.push({
      id: createId("cf"),
      title: item.title,
      explanation: item.explanation,
      category: item.category,
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "reply",
      span: v.span,
    });
  }

  for (const excl of output.exclusions) {
    const v = verifySourceQuote(params.clientReply, excl.sourceQuote);
    if (v.status === "unverified") continue;
    newlyConfirmed.push({
      id: createId("cf"),
      title: excl.title.toLowerCase().includes("exclud")
        ? excl.title
        : `Excluded: ${excl.title}`,
      explanation: excl.explanation,
      category: "exclusion",
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "reply",
      span: v.span,
    });
  }

  for (const u of output.newlyUnclear) {
    const v = verifySourceQuote(params.clientReply, u.sourceQuote);
    if (v.status === "unverified") continue;
    newlyUnclear.push({
      id: createId("un"),
      phrase: u.phrase,
      reason: u.reason,
      suggestedClarification: u.suggestedClarification,
      category: u.category,
      sourceQuote: v.canonicalQuote,
      verificationStatus: v.status,
      origin: "reply",
      span: v.span,
    });
  }

  // Merge deterministic vague-term hits inside the reply that AI might have missed
  const replyVagueHits = detectVagueTerms(params.clientReply);
  const existingReplyPhrases = new Set(
    newlyUnclear.map((u) => u.phrase.toLowerCase())
  );
  for (const hit of replyVagueHits) {
    if (
      existingReplyPhrases.has(hit.matchedText.toLowerCase()) ||
      newlyUnclear.some((u) =>
        u.sourceQuote.toLowerCase().includes(hit.matchedText.toLowerCase())
      )
    ) {
      continue;
    }
    newlyUnclear.push({
      id: createId("un"),
      phrase: hit.matchedText,
      reason: `From client reply: ${hit.explanation}`,
      suggestedClarification: hit.suggestedQuestion,
      category:
        hit.category === "timeline"
          ? "timeline"
          : hit.category === "design"
            ? "design"
            : "vague_term",
      sourceQuote: hit.matchedText,
      verificationStatus: "exact",
      origin: "reply",
      span: { start: hit.start, end: hit.end, matchedText: hit.matchedText },
      lexiconTerm: hit.term,
    });
  }

  const validQuestionIds = new Set(params.existingQuestions.map((q) => q.id));
  for (const ans of output.answeredQuestions) {
    if (!validQuestionIds.has(ans.questionId)) continue;
    const v = verifySourceQuote(params.clientReply, ans.evidenceQuote);
    if (v.status === "unverified") {
      warnings.push(
        "Skipped marking a question answered because its evidence quote did not match the client reply verbatim."
      );
      continue;
    }
    answeredQuestions.push({
      questionId: ans.questionId,
      evidenceQuote: v.canonicalQuote,
      explanation: ans.explanation ?? "Addressed in client reply.",
    });
  }

  const validMissing = new Set(params.existingMissingKeys);
  const resolvedMissingKeys = output.resolvedMissingKeys.filter((k) =>
    validMissing.has(k)
  );

  const followUpQuestions: ClientQuestion[] = output.followUpQuestions.map(
    (q, idx) => ({
      id: createId("q"),
      question: q.question,
      category: q.category,
      priority: idx + 1,
      rationale: q.rationale,
      linkedGapOrPhrase: q.linkedGapOrPhrase,
      answered: false,
      origin: "reply_check",
    })
  );

  const answeredSet = new Set(answeredQuestions.map((a) => a.questionId));
  const stillOpenQuestionIds = params.existingQuestions
    .filter((q) => !q.answered && !answeredSet.has(q.id))
    .map((q) => q.id);

  return {
    summary: output.summary,
    newlyConfirmed,
    newlyUnclear,
    answeredQuestions,
    resolvedMissingKeys,
    followUpQuestions,
    diff: {
      analyzedAt: new Date().toISOString(),
      mode: "ai" as const,
      provider: "Google Gemini",
      resolvedQuestionIds: Array.from(answeredSet),
      stillOpenQuestionIds,
      resolvedMissingKeys,
      summary: output.summary,
      warnings,
    },
  };
}
