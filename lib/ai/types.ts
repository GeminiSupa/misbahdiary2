export type AiProvider = "gemini" | "openai" | "groq";

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
  id?: string;
};

export type ChatOptions = {
  messages: ChatMessage[];
  system?: string;
  provider?: AiProvider;
  model?: string;
  temperature?: number;
};

export type ChatResult =
  | { ok: true; text: string; provider: AiProvider }
  | { ok: false; error: string; provider?: AiProvider };

export type JsonGenerateOptions = {
  system: string;
  user: string;
  provider?: "openai" | "groq";
  model?: string;
  temperature?: number;
};

export type JsonGenerateResult<T> =
  | { ok: true; data: T; provider: "openai" | "groq" }
  | { ok: false; error: string; provider?: "openai" | "groq" };

export type DocumentChunk = {
  index: number;
  text: string;
  metadata?: Record<string, unknown>;
};

export type RagSource = {
  documentId: string;
  chunkIndex: number;
  chunkText: string;
  fileName?: string;
  similarity: number;
};

export type IngestResult =
  | { ok: true; documentId: string; chunks: number }
  | { ok: false; error: string };
