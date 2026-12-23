import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { ingestPdf } from "@/lib/ingest";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request) {
  let tempDir;

  try {
    const formData = await request.formData();
    const file = formData.get("pdf");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Please attach a PDF using the field name 'pdf'." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "PDF size must be 10 MB or less." }, { status: 413 });
    }

    const name = file.name || "document.pdf";
    if (!name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    // Basic signature check. This is not a complete malware/content validation.
    if (bytes.subarray(0, 5).toString() !== "%PDF-") {
      return NextResponse.json({ error: "The uploaded file does not appear to be a valid PDF." }, { status: 400 });
    }

    tempDir = await mkdtemp(path.join(os.tmpdir(), "pdf-rag-"));
    const filePath = path.join(tempDir, "upload.pdf");
    await writeFile(filePath, bytes);

    const docId = randomUUID();
    const totalChunks = await ingestPdf(filePath, docId);

    return NextResponse.json({
      message: "PDF uploaded and indexed successfully.",
      docId,
      fileName: name,
      totalChunks,
    });
  } catch (error) {
    console.error("PDF upload error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to upload and process the PDF." },
      { status: 500 }
    );
  } finally {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true }).catch((error) =>
        console.error("Temporary upload cleanup failed:", error)
      );
    }
  }
}
