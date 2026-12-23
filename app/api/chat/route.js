import { NextResponse } from "next/server";
import { getLlmResponse } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request) {
  try {
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";

    if (!question) {
      return NextResponse.json({ error: "Question is required." }, { status: 400 });
    }
    if (question.length > 4000) {
      return NextResponse.json({ error: "Message is too long (maximum 4,000 characters)." }, { status: 400 });
    }

    const answer = await getLlmResponse(question);
    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Normal chat error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate an AI response." },
      { status: 500 }
    );
  }
}
