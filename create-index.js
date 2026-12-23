import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { Pinecone } from "@pinecone-database/pinecone";

console.log(
    "Pinecone API key loaded:",
    Boolean(process.env.PINECONE_API_KEY)
);

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
});

const createIndex = async () => {
    const indexName = "rag-chatbot-legacy";

    try {
        await pc.createIndex({
            name: indexName,
            dimension: 1024,
            metric: "cosine",
            spec: {
                serverless: {
                    cloud: "aws",
                    region: "us-east-1",
                },
            },
        });

        console.log("Index creation requested successfully!");
    } catch (error) {
        console.error("Index creation failed:", error.message);
    }
};

createIndex();