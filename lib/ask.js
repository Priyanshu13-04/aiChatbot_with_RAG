import "server-only";
import { getVectorStore } from "./pinecone";
import { getLlmResponse } from "./llm";

export async function askPdf(question, docId) {
  const vectorStore = await getVectorStore(docId);
  const matches = await vectorStore.similaritySearch(question, 4);

  if (!matches.length) {
    return "I don't know. I couldn't find relevant information in this PDF.";
  }

  const context = matches.map((item) => item.pageContent).join("\n\n");

  const prompt = `You are a careful PDF question-answering assistant.
Answer using only the context below. Do not add outside facts.
If the answer is not in the context, say: "I don't know based on the uploaded PDF."

Context:
${context}

Question: ${question}

Answer:`;

  return getLlmResponse(prompt);
}
