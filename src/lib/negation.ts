import type { HighlightSpan } from "./types";

const NEGATION_PATTERNS: RegExp[] = [
  /\b(?:do\s+not|don't|dont)\s+(?:need|want|require|include|support|add|build|use)\b/i,
  /\b(?:no|not|never)\s+(?:need(?:ed)?|required?|necessary)\b/i,
  /\bno\s+(?:online\s+payment|payment|login|account|signup|sign-up|app|mobile\s+app|delivery|pickup|blog|chat|cart|checkout|admin|database|cms|tracking|notifications?|email)\b/i,
  /\bwithout\s+(?:any\s+)?[a-z]/i,
  /\b(?:exclude|excluding|skip|omit|drop|leave\s+out|out\s+of\s+scope)\b/i,
  /\bnot\s+(?:needed|required|included|necessary|in\s+scope|planning\s+to|looking\s+for)\b/i,
  /\bwon't\s+(?:need|require|have|use)\b/i,
  /\bwill\s+not\s+(?:need|require|have|use)\b/i,
  /\bnot\s+accepting\b/i,
  /\bno\s+need\s+(?:for|to)\b/i,
];

const CLAIM_NEGATION_AWARE_TERMS = /\b(no|not|don't|do not|without|exclude|excluded|exclusion|disable|avoid|none|skip)\b/i;

export interface NegationCheck {
  hasNegationInQuote: boolean;
  hasNegationBeforeSpan: boolean;
  suspiciousConfirmedClaim: boolean;
  matchedMarker?: string;
}

/**
 * Checks whether a confirmed requirement's quote or surrounding context
 * contains an explicit negation that the requirement title failed to reflect.
 * Example: Quote "I do not need online payments" + Title "Online payments"
 * => suspiciousConfirmedClaim = true (MUST be blocked from Confirmed!)
 */
export function checkNegation(
  sourceText: string,
  sourceQuote: string,
  requirementTitle: string,
  requirementCategory: string,
  span?: HighlightSpan
): NegationCheck {
  // Explicit exclusions are allowed to cite negations
  if (requirementCategory === "exclusion") {
    return {
      hasNegationInQuote: false,
      hasNegationBeforeSpan: false,
      suspiciousConfirmedClaim: false,
    };
  }

  let matchedMarker: string | undefined;
  let hasNegationInQuote = false;
  for (const pat of NEGATION_PATTERNS) {
    const match = sourceQuote.match(pat);
    if (match) {
      hasNegationInQuote = true;
      matchedMarker = match[0];
      break;
    }
  }

  let hasNegationBeforeSpan = false;
  if (span && span.start > 0) {
    const lookback = sourceText.slice(Math.max(0, span.start - 36), span.start);
    // Only consider text within the same clause (stop at sentence boundaries)
    const clauseBefore = lookback.split(/[.!?;,\n]/).pop() ?? "";
    for (const pat of NEGATION_PATTERNS) {
      const match = clauseBefore.match(pat);
      if (match) {
        hasNegationBeforeSpan = true;
        matchedMarker = matchedMarker ?? match[0];
        break;
      }
    }
    if (!hasNegationBeforeSpan) {
      if (
        /\b(?:no|not|without|don't need|do not need|don't want|do not want|exclude|skip)\s+$/i.test(
          clauseBefore
        )
      ) {
        hasNegationBeforeSpan = true;
        matchedMarker = matchedMarker ?? clauseBefore.trim();
      }
    }
  }

  const titleReflectsNegation = CLAIM_NEGATION_AWARE_TERMS.test(requirementTitle);

  return {
    hasNegationInQuote,
    hasNegationBeforeSpan,
    suspiciousConfirmedClaim:
      (hasNegationInQuote || hasNegationBeforeSpan) && !titleReflectsNegation,
    matchedMarker,
  };
}

/**
 * Extracts explicit negated/excluded clauses directly from text.
 * Used by manual fallback and as a safety cross-check.
 */
export function extractNegationClauses(text: string): string[] {
  const clauses = text
    .split(/(?<=[.!?\n;])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const hits: string[] = [];
  for (const clause of clauses) {
    const subParts = clause.split(/\b(?:but|however|although|except)\b/i);
    for (const part of subParts) {
      const clean = part.trim().replace(/^[,.\s]+|[,.\s]+$/g, "");
      if (clean.length < 6) continue;
      if (NEGATION_PATTERNS.some((p) => p.test(clean))) {
        hits.push(clean);
      }
    }
  }
  return Array.from(new Set(hits));
}
