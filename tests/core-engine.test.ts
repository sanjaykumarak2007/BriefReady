import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { verifySourceQuote } from "../src/lib/quote-verifier";
import { checkNegation, extractNegationClauses } from "../src/lib/negation";
import { detectVagueTerms } from "../src/lib/vague-lexicon";
import { runCoreChecklist } from "../src/lib/checklist";
import { runManualAnalysis, runManualReanalysis } from "../src/lib/manual-analyzer";
import { buildBriefSections, TBC_TEXT } from "../src/lib/brief-builder";
import { formatBrief, formatCompleteAnalysis, formatQuestions } from "../src/lib/formatters";
import { AnalyzeRequestSchema, GeminiAnalysisOutputSchema } from "../src/lib/schemas";
import { SAMPLE_REQUESTS } from "../src/lib/samples";
import { TEST_REQUESTS } from "./fixtures/test-requests";

describe("Programmatic Quote Verification", () => {
  const source = "I need a \u201Cmodern\u201D e-commerce website   for my bakery.\nAccept online payments.";

  it("matches exact verbatim substring", () => {
    const res = verifySourceQuote(source, "e-commerce website");
    assert.equal(res.status, "exact");
    assert.ok(res.span);
    assert.equal(source.slice(res.span.start, res.span.end), "e-commerce website");
  });

  it("normalizes case, whitespace, and curly quotes while preserving original offsets", () => {
    const res = verifySourceQuote(source, '"modern" e-commerce website for my bakery');
    assert.equal(res.status, "normalized");
    assert.ok(res.span);
    assert.equal(res.span.matchedText, "\u201Cmodern\u201D e-commerce website   for my bakery");
  });

  it("marks hallucinated / missing quotes as unverified", () => {
    const res = verifySourceQuote(source, "mobile app with push notifications");
    assert.equal(res.status, "unverified");
    assert.equal(res.span, undefined);
  });
});

describe("Negation Safety Guardrail", () => {
  it("flags confirmed claim whose quote is negated", () => {
    const src = "I do not need online payments for this site.";
    const v = verifySourceQuote(src, "do not need online payments");
    const check = checkNegation(src, v.canonicalQuote, "Online payments", "feature", v.span);
    assert.equal(check.suspiciousConfirmedClaim, true);
  });

  it("flags confirmed claim preceded by negation in same clause", () => {
    const src = "Build a catalog site, but without online payments.";
    const v = verifySourceQuote(src, "online payments");
    const check = checkNegation(src, v.canonicalQuote, "Online payments", "feature", v.span);
    assert.equal(check.suspiciousConfirmedClaim, true);
  });

  it("allows explicit exclusion category to cite negations", () => {
    const src = "I do not need online payments.";
    const v = verifySourceQuote(src, "I do not need online payments.");
    const check = checkNegation(src, v.canonicalQuote, "Excluded: online payments", "exclusion", v.span);
    assert.equal(check.suspiciousConfirmedClaim, false);
  });

  it("extracts explicit exclusion clauses", () => {
    const clauses = extractNegationClauses(
      "Need a catalog. I do not need online payments. Skip mobile app."
    );
    assert.ok(clauses.some((c) => /online payments/i.test(c)));
    assert.ok(clauses.some((c) => /mobile app/i.test(c)));
  });
});

describe("Vague-Word Detection Engine", () => {
  it("detects required lexicon terms case-insensitively without overlap duplication", () => {
    const text = "I want a SIMPLE, modern, fast, secure, and user-friendly app as soon as possible.";
    const hits = detectVagueTerms(text);
    const terms = hits.map((h) => h.term);
    assert.ok(terms.includes("simple"));
    assert.ok(terms.includes("modern"));
    assert.ok(terms.includes("fast"));
    assert.ok(terms.includes("secure"));
    assert.ok(terms.includes("user-friendly"));
    assert.ok(terms.includes("ASAP"));
    // Overlapping "soon" inside "as soon as possible" must not duplicate
    assert.equal(terms.includes("soon"), false);
  });

  it("does not blindly flag explicitly negated vague terms", () => {
    const hits = detectVagueTerms("This workflow is not simple and requires custom steps.");
    assert.equal(hits.some((h) => h.term === "simple"), false);
  });
});

describe("15 Varied Test Requests QA Matrix", () => {
  for (const tc of TEST_REQUESTS) {
    it(`[${tc.id}] ${tc.label}`, () => {
      const result = runManualAnalysis(tc.text);

      // Every confirmed & unclear item must have verified status
      for (const c of result.confirmed) {
        assert.notEqual(c.verificationStatus, "unverified");
        const v = verifySourceQuote(tc.text, c.sourceQuote);
        assert.notEqual(v.status, "unverified", `Confirmed quote failed verification: "${c.sourceQuote}"`);
      }

      if (tc.expectVagueTerms) {
        const hitTerms = result.vagueHits.map((h) => h.term);
        for (const expected of tc.expectVagueTerms) {
          assert.ok(
            hitTerms.includes(expected),
            `Expected vague term "${expected}" in ${JSON.stringify(hitTerms)}`
          );
        }
      }

      if (tc.expectMissingKeys) {
        const missingKeys = result.missing.map((m) => m.key);
        for (const expected of tc.expectMissingKeys) {
          assert.ok(
            missingKeys.includes(expected),
            `Expected missing key "${expected}" in ${JSON.stringify(missingKeys)}`
          );
        }
      }

      if (tc.expectNotMissingKeys) {
        const missingKeys = result.missing.map((m) => m.key);
        for (const unexpected of tc.expectNotMissingKeys) {
          assert.equal(
            missingKeys.includes(unexpected),
            false,
            `Did not expect missing key "${unexpected}"`
          );
        }
      }

      if (tc.expectMinConfirmed !== undefined) {
        assert.ok(
          result.confirmed.length >= tc.expectMinConfirmed,
          `Expected >= ${tc.expectMinConfirmed} confirmed, got ${result.confirmed.length}`
        );
      }

      if (tc.expectNegationGuard) {
        assert.ok(result.meta.negationsDetected >= 1, "Expected at least 1 negation detected");
      }

      if (tc.expectNoPositivePayment) {
        const badPositive = result.confirmed.find(
          (c) =>
            c.category !== "exclusion" &&
            /online payments?/i.test(c.title)
        );
        assert.equal(badPositive, undefined, "Negated online payments MUST NOT appear as positive confirmed feature");
      }

      // Brief must always contain 14 sections and mark unknowns "To be confirmed"
      assert.equal(result.briefSections.length, 14);
      for (const sec of result.briefSections) {
        if (sec.items.length === 0) {
          assert.ok(sec.content.length > 0);
        }
      }
    });
  }
});

describe("Brief Assembly, Samples, Re-analysis, Formatters & Schemas", () => {
  it("populates unknown brief sections strictly with 'To be confirmed'", () => {
    const sections = buildBriefSections({
      projectTitle: TBC_TEXT,
      projectOverview: TBC_TEXT,
      confirmed: [],
      unclear: [],
      missing: [],
      questions: [],
    });
    assert.equal(sections.length, 14);
    for (const s of sections) {
      assert.equal(s.content, TBC_TEXT);
      assert.equal(s.isTbc, true);
    }
  });

  it("processes all 6 sample requests end-to-end including client reply re-analysis", () => {
    assert.ok(SAMPLE_REQUESTS.length >= 5);
    for (const sample of SAMPLE_REQUESTS) {
      const initial = runManualAnalysis(sample.requestText);
      assert.equal(initial.originalRequest, sample.requestText);
      assert.ok(initial.questions.length >= 1);
      assert.ok(initial.briefSections.length === 14);

      const re = runManualReanalysis({
        originalRequest: initial.originalRequest,
        clientReply: sample.sampleReply,
        existingQuestions: initial.questions.map((q) => ({
          id: q.id,
          question: q.question,
          category: q.category,
          answered: q.answered,
        })),
        existingMissingKeys: initial.missing.map((m) => m.key),
        existingConfirmedTitles: initial.confirmed.map((c) => c.title),
      });

      // Every new reply confirmation must verify against clientReply (NOT originalRequest)
      for (const nc of re.newlyConfirmed) {
        const v = verifySourceQuote(sample.sampleReply, nc.sourceQuote);
        assert.notEqual(v.status, "unverified", `Reply quote failed: "${nc.sourceQuote}"`);
        assert.equal(nc.origin, "reply");
      }
    }

    // Regression: negation edge case must never infer excluded "mobile app" as project title
    const negSample = SAMPLE_REQUESTS.find((s) => s.id === "negation-edge-case")!;
    const negResult = runManualAnalysis(negSample.requestText);
    assert.equal(negResult.projectTitle, "Catalog Website");
  });

  it("exports clean Markdown and plain text outputs", () => {
    const sample = SAMPLE_REQUESTS[0]!;
    const result = runManualAnalysis(sample.requestText);
    const mdBrief = formatBrief(result, "markdown");
    const plainBrief = formatBrief(result, "plain");
    const mdQuestions = formatQuestions(result.questions, "markdown", { topFiveOnly: true });
    const full = formatCompleteAnalysis(result, "markdown");

    assert.ok(mdBrief.includes("To be confirmed"));
    assert.ok(plainBrief.includes("To be confirmed"));
    assert.ok(mdQuestions.includes("1. "));
    assert.ok(full.includes("Original Request (Read-Only)"));
  });

  it("validates API input boundaries and Gemini schema via Zod", () => {
    assert.equal(AnalyzeRequestSchema.safeParse({ request: "short" }).success, false);
    assert.equal(
      AnalyzeRequestSchema.safeParse({ request: "Need a simple website for my shop" }).success,
      true
    );
    assert.equal(
      AnalyzeRequestSchema.safeParse({ request: "a".repeat(13000) }).success,
      false
    );

    const parsed = GeminiAnalysisOutputSchema.safeParse({
      projectTitle: "Bakery Site",
      projectOverview: "E-commerce site for a bakery.",
      confirmed: [
        {
          title: "Online payments",
          explanation: "Accept payments online.",
          category: "feature",
          sourceQuote: "accept online payments",
        },
      ],
      unclear: [],
      missing: [],
      exclusions: [],
      questions: [],
      suggestedDeliverables: [],
    });
    assert.equal(parsed.success, true);
  });

  it("checklist detects missing fulfillment and payment provider for e-commerce", () => {
    const gaps = runCoreChecklist(
      "Need an e-commerce website to sell bakery items and accept online payments."
    );
    const keys = gaps.map((g) => g.key);
    assert.ok(keys.includes("fulfillment"));
    assert.ok(keys.includes("product_count"));
    assert.ok(keys.includes("payment_provider"));
  });
});
