import type { AiProvider } from "./types";

export type AiCapabilities = {
  gemini: boolean;
  openai: boolean;
  groq: boolean;
  embeddings: boolean;
};

export function getAiCapabilities(): AiCapabilities {
  return {
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
    openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
    groq: Boolean(process.env.GROQ_API_KEY?.trim()),
    embeddings: Boolean(process.env.OPENAI_API_KEY?.trim()),
  };
}

export function defaultModel(provider: AiProvider): string {
  switch (provider) {
    case "gemini":
      return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
    case "openai":
      return process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
    case "groq":
      return process.env.GROQ_MODEL?.trim() || "llama-3.1-8b-instant";
  }
}

export function embeddingModel(): string {
  return process.env.OPENAI_EMBEDDING_MODEL?.trim() || "text-embedding-3-small";
}

export function embeddingDimensions(): number {
  return Number(process.env.OPENAI_EMBEDDING_DIMENSIONS) || 1536;
}

export function preferredChatProvider(): AiProvider {
  if (getAiCapabilities().gemini) return "gemini";
  if (getAiCapabilities().openai) return "openai";
  if (getAiCapabilities().groq) return "groq";
  return "gemini";
}
