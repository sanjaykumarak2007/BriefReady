import { NextResponse } from "next/server";
import { analyzeWithGemini, isGeminiConfigured } from "@/lib/gemini";
import { runManualAnalysis } from "@/lib/manual-analyzer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { AnalyzeRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many analysis requests. Please wait a moment and try again.",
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

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json(
      { error: firstIssue, issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const originalRequest = parsed.data.request;

  // If Gemini API key is not configured, return honest manual fallback mode
  if (!isGeminiConfigured()) {
    const result = runManualAnalysis(
      originalRequest,
      "GEMINI_API_KEY is not configured on this server. Running deterministic Manual Scope Checklist & vague-term analysis instead."
    );
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "X-BriefReady-Mode": "manual",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  }

  try {
    const result = await analyzeWithGemini(originalRequest);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "X-BriefReady-Mode": "ai",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  } catch (err) {
    const safeReason =
      err instanceof Error && err.message.includes("timed out")
        ? "The AI provider timed out. Showing deterministic Manual Scope Checklist results instead — you can retry anytime."
        : err instanceof Error && err.message.includes("rate limit")
          ? "The AI provider is temporarily rate-limited. Showing deterministic Manual Scope Checklist results instead."
          : err instanceof Error && err.message.includes("authentication failed")
            ? "The configured AI API key was rejected by the provider. Showing deterministic Manual Scope Checklist results instead."
            : "The AI provider returned an unexpected error. Showing deterministic Manual Scope Checklist results instead — you can edit freely or retry.";

    const fallback = runManualAnalysis(originalRequest, safeReason);
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "X-BriefReady-Mode": "manual",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  }
}
