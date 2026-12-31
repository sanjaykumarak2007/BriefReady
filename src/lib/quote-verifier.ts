import type { HighlightSpan, VerificationStatus } from "./types";

export interface QuoteVerificationResult {
  status: VerificationStatus;
  span?: HighlightSpan;
  canonicalQuote: string;
}

interface NormalizedMap {
  normalized: string;
  // Map from each normalized character index to [origStart, origEnd] in source text
  origStarts: number[];
  origEnds: number[];
}

function normalizeChar(ch: string): string {
  switch (ch) {
    case "\u2018":
    case "\u2019":
    case "\u2032":
      return "'";
    case "\u201C":
    case "\u201D":
    case "\u2033":
      return '"';
    case "\u2013":
    case "\u2014":
    case "\u2212":
      return "-";
    case "\u00A0":
      return " ";
    default:
      return ch.toLowerCase();
  }
}

function buildNormalizedMap(source: string): NormalizedMap {
  let normalized = "";
  const origStarts: number[] = [];
  const origEnds: number[] = [];
  let prevWasSpace = false;

  for (let i = 0; i < source.length; i++) {
    const raw = source[i] ?? "";
    const ch = normalizeChar(raw);

    if (/\s/.test(ch)) {
      if (!prevWasSpace && normalized.length > 0) {
        normalized += " ";
        origStarts.push(i);
        origEnds.push(i + 1);
        prevWasSpace = true;
      } else if (prevWasSpace && origEnds.length > 0) {
        origEnds[origEnds.length - 1] = i + 1;
      }
      continue;
    }

    normalized += ch;
    origStarts.push(i);
    origEnds.push(i + 1);
    prevWasSpace = false;
  }

  return { normalized, origStarts, origEnds };
}

const WORD_CHAR = /[\p{L}\p{M}\p{N}_]/u;

// First occurrence that does not start or end in the middle of a word
function indexOfWhole(text: string, part: string): number {
  for (let i = text.indexOf(part); i !== -1; i = text.indexOf(part, i + 1)) {
    const cutsStart = WORD_CHAR.test(part.charAt(0)) && WORD_CHAR.test(text.charAt(i - 1));
    const end = i + part.length;
    const cutsEnd = WORD_CHAR.test(part.charAt(part.length - 1)) && WORD_CHAR.test(text.charAt(end));
    if (!cutsStart && !cutsEnd) return i;
  }
  return -1;
}

function normalizePlain(text: string): string {
  let out = "";
  let prevSpace = false;
  for (let i = 0; i < text.length; i++) {
    const ch = normalizeChar(text[i] ?? "");
    if (/\s/.test(ch)) {
      if (!prevSpace && out.length > 0) {
        out += " ";
        prevSpace = true;
      }
      continue;
    }
    out += ch;
    prevSpace = false;
  }
  return out.trim();
}

function stripOuterQuotes(quote: string): string {
  let q = quote.trim();
  if (
    (q.startsWith('"') && q.endsWith('"')) ||
    (q.startsWith("'") && q.endsWith("'")) ||
    (q.startsWith("\u201C") && q.endsWith("\u201D")) ||
    (q.startsWith("\u2018") && q.endsWith("\u2019"))
  ) {
    q = q.slice(1, -1).trim();
  }
  return q;
}

/**
 * Verifies that `rawQuote` genuinely exists in `sourceText`.
 * 1. Exact substring match -> "exact"
 * 2. Case/whitespace/smart-quote normalized match -> "normalized"
 *    (maps offsets back to the untouched original source text!)
 * 3. Otherwise -> "unverified" (never promoted to confirmed!)
 */
export function verifySourceQuote(
  sourceText: string,
  rawQuote: string
): QuoteVerificationResult {
  const cleaned = stripOuterQuotes(rawQuote);
  if (!cleaned || cleaned.length < 2 || !sourceText) {
    return { status: "unverified", canonicalQuote: rawQuote.trim() };
  }

  // Pass 1: exact substring match
  const exactIdx = indexOfWhole(sourceText, cleaned);
  if (exactIdx !== -1) {
    return {
      status: "exact",
      span: {
        start: exactIdx,
        end: exactIdx + cleaned.length,
        matchedText: sourceText.slice(exactIdx, exactIdx + cleaned.length),
      },
      canonicalQuote: cleaned,
    };
  }

  // Pass 2: normalized match with exact source offset recovery
  const srcMap = buildNormalizedMap(sourceText);
  const normQuote = normalizePlain(cleaned);

  if (normQuote.length < 2) {
    return { status: "unverified", canonicalQuote: rawQuote.trim() };
  }

  const normIdx = indexOfWhole(srcMap.normalized, normQuote);
  if (normIdx !== -1) {
    const startIdx = srcMap.origStarts[normIdx];
    const endIdx = srcMap.origEnds[normIdx + normQuote.length - 1];
    if (startIdx !== undefined && endIdx !== undefined && endIdx > startIdx) {
      const matchedText = sourceText.slice(startIdx, endIdx);
      return {
        status: "normalized",
        span: {
          start: startIdx,
          end: endIdx,
          matchedText,
        },
        canonicalQuote: matchedText,
      };
    }
  }

  // Pass 3: trailing punctuation tolerance (e.g. model omitted or added a period)
  const strippedPunct = normQuote.replace(/[.!?,;:]+$/, "").trim();
  if (strippedPunct.length >= 6) {
    const punctIdx = indexOfWhole(srcMap.normalized, strippedPunct);
    if (punctIdx !== -1) {
      const startIdx = srcMap.origStarts[punctIdx];
      const endIdx = srcMap.origEnds[punctIdx + strippedPunct.length - 1];
      if (startIdx !== undefined && endIdx !== undefined && endIdx > startIdx) {
        const matchedText = sourceText.slice(startIdx, endIdx);
        return {
          status: "normalized",
          span: {
            start: startIdx,
            end: endIdx,
            matchedText,
          },
          canonicalQuote: matchedText,
        };
      }
    }
  }

  return {
    status: "unverified",
    canonicalQuote: rawQuote.trim(),
  };
}
