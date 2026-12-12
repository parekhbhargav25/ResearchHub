import "server-only";

import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const EMBEDDING_MODEL = "text-embedding-3-small";
const BATCH_SIZE = 100;

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  if (texts.some((text) => !text.trim())) {
    throw new Error("Embedding input cannot contain empty text.");
  }

  const allEmbeddings: number[][] = [];

  // Process chunks in batches to avoid oversized requests.
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: batch,
      encoding_format: "float",
    });

    // Preserve the original input order.
    const sortedData = [...response.data].sort((a, b) => a.index - b.index);

    allEmbeddings.push(...sortedData.map((item) => item.embedding));
  }

  return allEmbeddings;
}
