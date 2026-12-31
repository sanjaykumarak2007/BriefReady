import { NextResponse } from "next/server";
import { getGeminiModelName, isGeminiConfigured } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const aiConfigured = isGeminiConfigured();
  return NextResponse.json({
    status: "ok",
    aiConfigured,
    mode: aiConfigured ? "ai" : "manual",
    model: aiConfigured ? getGeminiModelName() : null,
    storage: "session-only",
  });
}
