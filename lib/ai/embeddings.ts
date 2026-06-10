import { embeddingDimensions, embeddingModel, getAiCapabilities } from "./config";

export async function createEmbedding(
  text: string,
): Promise<{ ok: true; embedding: number[] } | { ok: false; error: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || !getAiCapabilities().embeddings) {
    return { ok: false, error: "OPENAI_API_KEY is required for embeddings." };
  }

  try {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: embeddingModel(),
        input: text.slice(0, 8000),
        dimensions: embeddingDimensions(),
      }),
    });

    const data = (await res.json()) as {
      error?: { message?: string };
      data?: Array<{ embedding?: number[] }>;
    };

    if (!res.ok) {
      return { ok: false, error: data.error?.message || "Embedding request failed." };
    }

    const embedding = data.data?.[0]?.embedding;
    if (!embedding?.length) {
      return { ok: false, error: "No embedding returned." };
    }

    return { ok: true, embedding };
  } catch (error) {
    console.error("createEmbedding:", error);
    return { ok: false, error: "Embedding request failed." };
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
