import "server-only";
import { ChatGroq } from "@langchain/groq";

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) throw new Error("GROQ_API_KEY is missing from .env.local");

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  apiKey,
});

export async function getLlmResponse(prompt) {
  const result = await llm.invoke(prompt);
  if (typeof result.content === "string") return result.content;
  return JSON.stringify(result.content);
}
