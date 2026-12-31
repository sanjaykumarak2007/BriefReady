import { NextResponse } from "next/server";
import { isGeminiConfigured, reanalyzeWithGemini } from "@/lib/gemini";
import { runManualReanalysis } from "@/lib/manual-analyzer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ReanalyzeRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please wait a moment and try again.",
        retryAfterSeconds: limit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = ReanalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json(
      { error: firstIssue, issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const payload = parsed.data;

  if (!isGeminiConfigured()) {
    const manual = runManualReanalysis({
      ...payload,
      fallbackReason:
        "GEMINI_API_KEY is not configured. Reply analyzed using deterministic manual checklist matching.",
    });
    return NextResponse.json(manual, {
      status: 200,
      headers: { "X-BriefReady-Mode": "manual" },
    });
  }

  try {
    const aiResult = await reanalyzeWithGemini(payload);
    return NextResponse.json(aiResult, {
      status: 200,
      headers: { "X-BriefReady-Mode": "ai" },
    });
  } catch (err) {
    const safeReason =
      err instanceof Error && err.message.includes("timed out")
        ? "AI reply analysis timed out. Falling back to deterministic manual matching — you can retry anytime."
        : err instanceof Error && err.message.includes("rate limit")
          ? "The AI provider is temporarily rate-limited. Falling back to deterministic manual matching."
          : err instanceof Error && err.message.includes("authentication failed")
            ? "The configured AI API key was rejected by the provider. Falling back to deterministic manual matching."
            : "AI reply analysis is temporarily unavailable. Falling back to deterministic manual matching.";
    const manual = runManualReanalysis({
      ...payload,
      fallbackReason: safeReason,
    });
    return NextResponse.json(manual, {
      status: 200,
      headers: { "X-BriefReady-Mode": "manual" },
    });
  }
}
