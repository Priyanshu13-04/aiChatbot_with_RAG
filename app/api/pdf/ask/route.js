import { NextResponse } from "next/server";
import { askPdf } from "@/lib/ask";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request) {
  try {
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const docId = typeof body.docId === "string" ? body.docId.trim() : "";

    if (!question) {
      return NextResponse.json({ error: "Question is required." }, { status: 400 });
    }
    if (!docId) {
      return NextResponse.json({ error: "Document ID is required. Upload a PDF first." }, { status: 400 });
    }
    if (question.length > 2000) {
      return NextResponse.json({ error: "Question is too long (maximum 2,000 characters)." }, { status: 400 });
    }

    const answer = await askPdf(question, docId);
    return NextResponse.json({ docId, question, answer });
  } catch (error) {
    console.error("PDF question error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to answer the PDF question." },
      { status: 500 }
    );
  }
}
