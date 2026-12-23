import "server-only";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeEmbeddings, PineconeStore } from "@langchain/pinecone";

const apiKey = process.env.PINECONE_API_KEY;
const indexName = process.env.PINECONE_INDEX_NAME;

if (!apiKey) throw new Error("PINECONE_API_KEY is missing from .env.local");
if (!indexName) throw new Error("PINECONE_INDEX_NAME is missing from .env.local");

const pinecone = new Pinecone({ apiKey });

export const pineconeIndex = pinecone.Index(indexName);

export const embeddings = new PineconeEmbeddings({
  model: "multilingual-e5-large",
});

export async function getVectorStore(namespace) {
  if (!namespace) throw new Error("A document namespace is required.");
  return PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex,
    namespace,
  });
}
