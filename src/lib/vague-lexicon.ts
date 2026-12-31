import type { VagueTermHit } from "./types";

export interface LexiconEntry {
  term: string;
  category: VagueTermHit["category"];
  explanation: string;
  suggestedQuestion: string;
  patterns: RegExp[];
}

export const VAGUE_LEXICON: LexiconEntry[] = [
  {
    term: "simple",
    category: "scope",
    explanation:
      "\"Simple\" does not define the exact number of pages, features, or workflows included in scope.",
    suggestedQuestion:
      "Which specific features and pages must be included for the first launch, and what can be left out?",
    patterns: [/\bsimple\b/gi],
  },
  {
    term: "modern",
    category: "design",
    explanation:
      "\"Modern\" is subjective and can mean minimal, bold, glassmorphic, or editorial depending on preference.",
    suggestedQuestion:
      "What does \"modern\" look like to you? Could you share 1–2 reference websites or apps whose style you like?",
    patterns: [/\bmodern\b/gi],
  },
  {
    term: "user-friendly",
    category: "usability",
    explanation:
      "\"User-friendly\" lacks measurable usability criteria, target user profile, or accessibility standards.",
    suggestedQuestion:
      "Who are your primary users (e.g., mobile shoppers, seniors, internal staff), and are there specific ease-of-use or accessibility goals?",
    patterns: [/\buser[\s-]friendly\b/gi],
  },
  {
    term: "professional",
    category: "design",
    explanation:
      "\"Professional\" does not specify branding guidelines, tone, typography, or layout expectations.",
    suggestedQuestion:
      "Do you have existing brand guidelines, a logo, or color palette that define the professional look you want?",
    patterns: [/\bprofessional\b/gi],
  },
  {
    term: "fast",
    category: "technical",
    explanation:
      "\"Fast\" is unmeasured — it could mean page load speed targets, API latency, or rapid project delivery.",
    suggestedQuestion:
      "By \"fast\", do you mean page load performance targets (e.g., under 2 seconds on mobile) or a shorter delivery schedule?",
    patterns: [/\bfast\b/gi, /\bquick(?:ly)?\b/gi],
  },
  {
    term: "secure",
    category: "technical",
    explanation:
      "\"Secure\" does not name required controls such as authentication, encryption, compliance, or audit logs.",
    suggestedQuestion:
      "What specific security or compliance requirements apply (e.g., user login, 2FA, role-based access, GDPR, or HIPAA)?",
    patterns: [/\bsecure(?:ly)?\b/gi],
  },
  {
    term: "scalable",
    category: "technical",
    explanation:
      "\"Scalable\" leaves expected user volume, data growth, and infrastructure budget undefined.",
    suggestedQuestion:
      "What expected user traffic, order volume, or data growth should the system support at launch and in 12 months?",
    patterns: [/\bscalabl[ey]\b/gi],
  },
  {
    term: "affordable",
    category: "budget",
    explanation:
      "\"Affordable\" gives no numerical budget range or ceiling to scope features against.",
    suggestedQuestion:
      "What is your target budget range or maximum cap for this project?",
    patterns: [/\baffordable\b/gi, /\bbudget[\s-]friendly\b/gi, /\bcheap(?:er)?\b/gi],
  },
  {
    term: "ASAP",
    category: "timeline",
    explanation:
      "\"ASAP\" does not establish a firm target date, hard launch event, or milestone schedule.",
    suggestedQuestion:
      "What exact calendar date do you need this launched, and is it tied to a fixed event or deadline?",
    patterns: [/\basap\b/gi, /\bas soon as possible\b/gi, /\burgent(?:ly)?\b/gi],
  },
  {
    term: "soon",
    category: "timeline",
    explanation:
      "\"Soon\" is relative and can mean days, weeks, or months to different stakeholders.",
    suggestedQuestion:
      "Could you share a specific target launch date or week instead of \"soon\"?",
    patterns: [/\bsoon\b/gi],
  },
  {
    term: "next month",
    category: "timeline",
    explanation:
      "\"Next month\" covers a ~30-day window without a fixed launch date, review window, or handoff cutoff.",
    suggestedQuestion:
      "Which exact date next month do you need the final delivery ready for launch?",
    patterns: [/\bnext month\b/gi, /\bnext week\b/gi, /\bthis month\b/gi],
  },
  {
    term: "easy to use",
    category: "usability",
    explanation:
      "\"Easy to use\" does not identify which workflows must be simplified or who will operate the system.",
    suggestedQuestion:
      "Which key tasks should users or admins complete most easily (e.g., checkout in 2 steps, adding a product without coding)?",
    patterns: [/\beasy[\s-]to[\s-]use\b/gi, /\beasy to manage\b/gi],
  },
  {
    term: "high quality",
    category: "quality",
    explanation:
      "\"High quality\" lacks concrete acceptance criteria, QA expectations, or browser/device targets.",
    suggestedQuestion:
      "What concrete criteria must be met for you to consider the final delivery complete and high quality?",
    patterns: [/\bhigh[\s-]quality\b/gi, /\btop[\s-]notch\b/gi, /\bclean look\b/gi],
  },
  {
    term: "attractive",
    category: "design",
    explanation:
      "\"Attractive\" is purely subjective without examples, visual direction, or audience context.",
    suggestedQuestion:
      "What visual style appeals to your audience, and do you have example sites or inspiration links to share?",
    patterns: [/\battractive\b/gi, /\bnice(?:\s+looking)?\b/gi, /\bbeautiful\b/gi],
  },
  {
    term: "advanced",
    category: "scope",
    explanation:
      "\"Advanced\" can imply complex features such as analytics, automation, integrations, or AI without naming them.",
    suggestedQuestion:
      "Which specific advanced capabilities do you require at launch (e.g., custom analytics, automations, third-party APIs)?",
    patterns: [/\badvanced\b/gi, /\bpowerful\b/gi, /\brobust\b/gi],
  },
  {
    term: "seamless",
    category: "usability",
    explanation:
      "\"Seamless\" does not specify which user journeys or integrations must connect together.",
    suggestedQuestion:
      "Which specific steps or third-party tools need to work seamlessly together?",
    patterns: [/\bseamless(?:ly)?\b/gi],
  },
  {
    term: "responsive",
    category: "technical",
    explanation:
      "\"Responsive\" should clarify priority devices, browsers, and whether tablet/mobile parity is required.",
    suggestedQuestion:
      "Should we design mobile-first or desktop-first, and are there specific devices or browsers we must support?",
    patterns: [/\bresponsive\b/gi],
  },
];

function buildContextSnippet(text: string, start: number, end: number): string {
  const windowStart = Math.max(0, start - 32);
  const windowEnd = Math.min(text.length, end + 32);
  const prefix = windowStart > 0 ? "…" : "";
  const suffix = windowEnd < text.length ? "…" : "";
  return `${prefix}${text.slice(windowStart, windowEnd).replace(/\s+/g, " ").trim()}${suffix}`;
}

function isNegatedContext(text: string, start: number): boolean {
  const before = text.slice(Math.max(0, start - 22), start).toLowerCase();
  return /\b(not|no|never|without|doesn't need to be|don't need|avoid)\s*$/.test(before);
}

/**
 * Context-aware, case-insensitive vague-term detector.
 * Deduplicates overlapping phrases (e.g. "as soon as possible" wins over "soon").
 */
export function detectVagueTerms(text: string): VagueTermHit[] {
  const rawHits: VagueTermHit[] = [];

  for (const entry of VAGUE_LEXICON) {
    let bestForEntry = 0;
    for (const pattern of entry.patterns) {
      const regex = new RegExp(pattern.source, pattern.flags);
      let match: RegExpExecArray | null;
      while ((match = regex.exec(text)) !== null) {
        const start = match.index;
        const matchedText = match[0];
        const end = start + matchedText.length;

        // Avoid blindly flagging negated occurrences like "not simple"
        if (isNegatedContext(text, start)) continue;

        // Cap repeated identical lexicon terms to keep signal high
        if (bestForEntry >= 2) break;
        bestForEntry += 1;

        rawHits.push({
          term: entry.term,
          matchedText,
          category: entry.category,
          explanation: entry.explanation,
          suggestedQuestion: entry.suggestedQuestion,
          start,
          end,
          contextSnippet: buildContextSnippet(text, start, end),
        });
      }
    }
  }

  // Sort by longest span first to resolve overlaps ("as soon as possible" > "soon")
  rawHits.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);

  const selected: VagueTermHit[] = [];
  for (const hit of rawHits) {
    const overlaps = selected.some(
      (existing) => hit.start < existing.end && hit.end > existing.start
    );
    if (!overlaps) {
      selected.push(hit);
    }
  }

  return selected.sort((a, b) => a.start - b.start);
}

export function getLexiconEntry(term: string): LexiconEntry | undefined {
  const lower = term.toLowerCase();
  return VAGUE_LEXICON.find((e) => e.term.toLowerCase() === lower);
}
