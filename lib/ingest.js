import "server-only";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PineconeStore } from "@langchain/pinecone";
import { embeddings, pineconeIndex } from "./pinecone";

export async function ingestPdf(filePath, docId) {
  const loader = new PDFLoader(filePath);
  const documents = await loader.load();

  if (!documents.length) {
    throw new Error("No readable text was found in this PDF.");
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 700,
    chunkOverlap: 120,
  });

  const chunks = await splitter.splitDocuments(documents);
  if (!chunks.length) throw new Error("The PDF did not produce any text chunks.");

  await PineconeStore.fromDocuments(chunks, embeddings, {
    pineconeIndex,
    namespace: docId,
  });

  return chunks.length;
}
