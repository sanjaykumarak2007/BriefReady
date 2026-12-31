import { test } from "node:test";
import assert from "node:assert/strict";
import { extractNegationClauses } from "../src/lib/negation";
import { verifySourceQuote } from "../src/lib/quote-verifier";
import { runManualAnalysis } from "../src/lib/manual-analyzer";

test("plural exclusions are detected", () => {
  assert.equal(extractNegationClauses("No payments for now.").length, 1);
});

test("quotes cannot match part of a word", () => {
  assert.equal(verifySourceQuote("We want happy users.", "app").status, "unverified");
  assert.equal(verifySourceQuote("A happy team needs an app.", "app").span?.start, 22);
});

test("booking page is confirmed beside an exclusion", () => {
  const r = runManualAnalysis("We don't need online payments, but we do need a booking page.");
  assert.ok(r.confirmed.some((c) => /booking/i.test(c.title)));
});
