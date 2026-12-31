import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { analyzeWithGemini, reanalyzeWithGemini } from "../src/lib/gemini";
import { POST as analyzePost } from "../src/app/api/analyze/route";
import { POST as reanalyzePost } from "../src/app/api/reanalyze/route";
import { GET as healthGet } from "../src/app/api/health/route";

const originalFetch = globalThis.fetch;
const originalApiKey = process.env.GEMINI_API_KEY;

function makeGeminiResponse(jsonBody: unknown, finishReason = "STOP") {
  return new Response(
    JSON.stringify({
      candidates: [
        {
          finishReason,
          content: {
            parts: [
              {
                text:
                  typeof jsonBody === "string"
                    ? jsonBody
                    : JSON.stringify(jsonBody),
              },
            ],
          },
        },
      ],
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

beforeEach(() => {
  process.env.GEMINI_API_KEY = "test-placeholder-key-not-real";
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalApiKey === undefined) {
    delete process.env.GEMINI_API_KEY;
  } else {
    process.env.GEMINI_API_KEY = originalApiKey;
  }
});

describe("Gemini AI Extraction Guardrails (Mocked Upstream)", () => {
  it("verifies exact quotes, quarantines hallucinated quotes, blocks negations, and merges vague terms", async () => {
    const request =
      "I need a simple bakery website by next month. I do not need online payments.";

    globalThis.fetch = async () =>
      makeGeminiResponse({
        projectTitle: "Bakery Website",
        projectOverview: "A website for a bakery.",
        confirmed: [
          {
            title: "Bakery website",
            explanation: "Explicitly requested bakery website.",
            category: "overview",
            sourceQuote: "bakery website",
          },
          {
            title: "Mobile push notifications",
            explanation: "Hallucinated feature not in source.",
            category: "feature",
            sourceQuote: "send push notifications to phones",
          },
          {
            title: "Online payments",
            explanation: "Wrongly inverted negation from model.",
            category: "feature",
            sourceQuote: "do not need online payments",
          },
        ],
        exclusions: [
          {
            title: "No online payments",
            explanation: "Client explicitly excluded online payments.",
            category: "exclusion",
            sourceQuote: "I do not need online payments.",
          },
        ],
        unclear: [
          {
            phrase: "simple",
            reason: "Scope boundary is undefined.",
            suggestedClarification: "Which exact pages do you need?",
            category: "vague_term",
            sourceQuote: "simple",
          },
        ],
        missing: [],
        questions: [
          {
            question: "Which exact date next month do you need it live?",
            category: "timeline",
            priority: 1,
            rationale: "No exact launch date provided.",
          },
        ],
        suggestedDeliverables: [
          { title: "Staging review link", details: "Optional pre-launch check." },
        ],
      });

    const result = await analyzeWithGemini(request);

    assert.equal(result.meta.mode, "ai");
    // Only the real overview and explicit exclusion may appear in confirmed
    assert.ok(result.confirmed.some((c) => c.title === "Bakery website"));
    assert.ok(result.confirmed.some((c) => c.category === "exclusion"));
    assert.equal(
      result.confirmed.some((c) => c.title === "Mobile push notifications"),
      false
    );
    assert.equal(
      result.confirmed.some(
        (c) => c.category !== "exclusion" && c.title === "Online payments"
      ),
      false
    );
    // Both hallucinated and negation-flagged claims quarantined
    assert.equal(result.unverified.length, 2);
    assert.ok(result.unverified.some((u) => u.negationFlag === true));
    // Deterministic vague-term merge caught "next month" even though AI skipped it
    assert.ok(
      result.unclear.some((u) => u.phrase.toLowerCase() === "next month")
    );
    // Suggested deliverable kept separate from confirmed
    assert.ok(
      result.deliverables.some(
        (d) => d.title === "Staging review link" && d.kind === "suggested"
      )
    );
  });

  it("retries once on invalid JSON and succeeds when retry returns valid JSON", async () => {
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      if (calls === 1) {
        return makeGeminiResponse("{not-valid-json");
      }
      return makeGeminiResponse({
        projectTitle: "Portfolio",
        projectOverview: "Simple portfolio site.",
        confirmed: [],
        exclusions: [],
        unclear: [],
        missing: [],
        questions: [],
        suggestedDeliverables: [],
      });
    };

    const result = await analyzeWithGemini("Need a portfolio site for my studio.");
    assert.equal(calls, 2);
    assert.equal(result.projectTitle, "Portfolio");
  });

  it("surfaces truncation error when Gemini returns MAX_TOKENS", async () => {
    globalThis.fetch = async () => makeGeminiResponse("{", "MAX_TOKENS");
    await assert.rejects(
      () => analyzeWithGemini("Need a portfolio site for my studio."),
      /truncated/i
    );
  });

  it("verifies reply quotes strictly against clientReply (not originalRequest) and merges vague reply terms", async () => {
    const originalRequest = "I need an e-commerce website for my bakery.";
    const clientReply = "We will use Razorpay and launch soon.";

    globalThis.fetch = async () =>
      makeGeminiResponse({
        summary: "Client named Razorpay as payment provider.",
        newlyConfirmed: [
          {
            title: "Razorpay payments",
            explanation: "Payment provider confirmed in reply.",
            category: "technical",
            sourceQuote: "use Razorpay",
          },
          {
            title: "Bakery e-commerce",
            explanation: "Quote only exists in originalRequest, must be rejected.",
            category: "overview",
            sourceQuote: "e-commerce website for my bakery",
          },
        ],
        exclusions: [],
        newlyUnclear: [],
        answeredQuestions: [
          {
            questionId: "q_pay",
            evidenceQuote: "use Razorpay",
            explanation: "Names payment gateway.",
          },
          {
            questionId: "q_pages",
            evidenceQuote: "Home, Menu, Contact", // not in reply!
            explanation: "Hallucinated evidence quote.",
          },
        ],
        resolvedMissingKeys: ["payment_provider", "nonexistent_key"],
        followUpQuestions: [],
      });

    const result = await reanalyzeWithGemini({
      originalRequest,
      clientReply,
      existingQuestions: [
        {
          id: "q_pay",
          question: "Which payment provider?",
          category: "technical",
          answered: false,
        },
        {
          id: "q_pages",
          question: "Which pages?",
          category: "scope",
          answered: false,
        },
      ],
      existingMissingKeys: ["payment_provider", "pages"],
      existingConfirmedTitles: ["Bakery e-commerce"],
    });

    assert.equal(result.newlyConfirmed.length, 1);
    assert.equal(result.newlyConfirmed[0]?.title, "Razorpay payments");
    assert.deepEqual(result.answeredQuestions.map((a) => a.questionId), ["q_pay"]);
    assert.deepEqual(result.resolvedMissingKeys, ["payment_provider"]);
    // Merged deterministic vague term from reply ("soon")
    assert.ok(result.newlyUnclear.some((u) => u.phrase.toLowerCase() === "soon"));
  });
});

describe("API Route Handlers & Honest Fallbacks", () => {
  it("/api/health reports mode without exposing GEMINI_API_KEY", async () => {
    const res = await healthGet();
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.equal(body.includes("test-placeholder-key-not-real"), false);
    const data = JSON.parse(body) as { status: string; aiConfigured: boolean; mode: string };
    assert.equal(data.status, "ok");
    assert.equal(data.aiConfigured, true);
    assert.equal(data.mode, "ai");
  });

  it("/api/analyze rejects empty and too-short requests with 400", async () => {
    const emptyReq = new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.10" },
      body: JSON.stringify({ request: "   " }),
    });
    const res1 = await analyzePost(emptyReq);
    assert.equal(res1.status, 400);

    const shortReq = new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.11" },
      body: JSON.stringify({ request: "hi" }),
    });
    const res2 = await analyzePost(shortReq);
    assert.equal(res2.status, 400);
  });

  it("/api/analyze falls back transparently to manual mode on missing API key", async () => {
    delete process.env.GEMINI_API_KEY;
    const req = new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.12" },
      body: JSON.stringify({
        request: "Need a simple modern bakery website by next month with online payments.",
      }),
    });
    const res = await analyzePost(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("X-BriefReady-Mode"), "manual");
    const data = (await res.json()) as { meta: { mode: string } };
    assert.equal(data.meta.mode, "manual");
  });

  it("/api/analyze falls back cleanly on Gemini 401 auth failure and AbortError timeout", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ error: "API key invalid" }), { status: 401 });

    const req1 = new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.13" },
      body: JSON.stringify({
        request: "Need a simple modern bakery website by next month.",
      }),
    });
    const res1 = await analyzePost(req1);
    assert.equal(res1.status, 200);
    assert.equal(res1.headers.get("X-BriefReady-Mode"), "manual");
    const d1 = (await res1.json()) as { meta: { fallbackReason: string } };
    assert.match(d1.meta.fallbackReason, /rejected/i);

    globalThis.fetch = async () => {
      const err = new Error("Aborted");
      err.name = "AbortError";
      throw err;
    };

    const req2 = new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.14" },
      body: JSON.stringify({
        request: "Need a simple modern bakery website by next month.",
      }),
    });
    const res2 = await analyzePost(req2);
    assert.equal(res2.status, 200);
    const d2 = (await res2.json()) as { meta: { fallbackReason: string } };
    assert.match(d2.meta.fallbackReason, /timed out/i);
  });

  it("/api/reanalyze falls back with specific rate-limit message on HTTP 429", async () => {
    globalThis.fetch = async () => new Response("rate limited", { status: 429 });
    const req = new Request("http://localhost:3000/api/reanalyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.15" },
      body: JSON.stringify({
        originalRequest: "Need a bakery e-commerce website.",
        clientReply: "We want Razorpay and store pickup by February 15, 2027.",
        existingQuestions: [],
        existingMissingKeys: ["payment_provider"],
        existingConfirmedTitles: [],
      }),
    });
    const res = await reanalyzePost(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("X-BriefReady-Mode"), "manual");
    const data = (await res.json()) as { diff: { fallbackReason: string } };
    assert.match(data.diff.fallbackReason, /rate-limited/i);
  });
});
