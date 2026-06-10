import { defaultModel, getAiCapabilities, preferredChatProvider } from "./config";
import type {
  AiProvider,
  ChatMessage,
  ChatOptions,
  ChatResult,
  JsonGenerateOptions,
  JsonGenerateResult,
} from "./types";

type JsonObject = Record<string, unknown>;

function filterChatMessages(messages: ChatMessage[]): Array<{ role: string; content: string }> {
  return messages
    .filter((m) => m.id !== "welcome" && m.role !== "system" && m.content.trim())
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content,
    }));
}

async function chatGemini(
  messages: Array<{ role: string; content: string }>,
  system?: string,
  model?: string,
): Promise<ChatResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { ok: false, error: "GEMINI_API_KEY is not configured.", provider: "gemini" };

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const body: Record<string, unknown> = { contents };
  if (system) {
    body.systemInstruction = { parts: [{ text: system }] };
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model ?? defaultModel("gemini")}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );

  const data = (await res.json()) as {
    error?: { message?: string };
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  if (!res.ok) {
    return { ok: false, error: data.error?.message || "Gemini request failed.", provider: "gemini" };
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return { ok: false, error: "No content from Gemini.", provider: "gemini" };
  return { ok: true, text, provider: "gemini" };
}

async function chatOpenAiCompatible(
  provider: "openai" | "groq",
  messages: Array<{ role: string; content: string }>,
  system?: string,
  model?: string,
  temperature = 0.4,
): Promise<ChatResult> {
  const apiKey =
    provider === "openai" ? process.env.OPENAI_API_KEY?.trim() : process.env.GROQ_API_KEY?.trim();
  const baseUrl =
    provider === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1";

  if (!apiKey) {
    return {
      ok: false,
      error: `${provider === "openai" ? "OPENAI" : "GROQ"}_API_KEY is not configured.`,
      provider,
    };
  }

  const apiMessages: Array<{ role: string; content: string }> = [];
  if (system) apiMessages.push({ role: "system", content: system });
  apiMessages.push(...messages);

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model ?? defaultModel(provider),
      temperature,
      messages: apiMessages,
    }),
  });

  const data = (await res.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
  };

  if (!res.ok) {
    return { ok: false, error: data.error?.message || `${provider} request failed.`, provider };
  }

  const text = data.choices?.[0]?.message?.content;
  if (!text) return { ok: false, error: `No content from ${provider}.`, provider };
  return { ok: true, text, provider };
}

export async function aiChat(options: ChatOptions): Promise<ChatResult> {
  const provider = options.provider ?? preferredChatProvider();
  const messages = filterChatMessages(options.messages);

  if (messages.length === 0) {
    return { ok: false, error: "Please enter a message." };
  }

  switch (provider) {
    case "gemini":
      return chatGemini(messages, options.system, options.model);
    case "openai":
      return chatOpenAiCompatible("openai", messages, options.system, options.model, options.temperature);
    case "groq":
      return chatOpenAiCompatible("groq", messages, options.system, options.model, options.temperature);
    default:
      return { ok: false, error: "Unknown AI provider." };
  }
}

async function generateJsonOpenAiCompatible<T extends JsonObject>(
  provider: "openai" | "groq",
  options: JsonGenerateOptions,
): Promise<JsonGenerateResult<T>> {
  const apiKey =
    provider === "openai" ? process.env.OPENAI_API_KEY?.trim() : process.env.GROQ_API_KEY?.trim();
  const baseUrl =
    provider === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1";

  if (!apiKey) {
    return {
      ok: false,
      error: `${provider === "openai" ? "OPENAI" : "GROQ"}_API_KEY is not configured.`,
      provider,
    };
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model ?? defaultModel(provider),
      temperature: options.temperature ?? 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: options.system },
        { role: "user", content: options.user },
      ],
    }),
  });

  const raw = (await res.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
  };

  if (!res.ok) {
    return { ok: false, error: raw.error?.message || `${provider} request failed.`, provider };
  }

  const content = raw.choices?.[0]?.message?.content;
  if (!content) return { ok: false, error: "No content from model.", provider };

  try {
    const obj = JSON.parse(content) as unknown;
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
      return { ok: false, error: "Invalid JSON object returned.", provider };
    }
    return { ok: true, data: obj as T, provider };
  } catch {
    return { ok: false, error: "Could not parse model output.", provider };
  }
}

export async function aiGenerateJson<T extends JsonObject = JsonObject>(
  options: JsonGenerateOptions,
): Promise<JsonGenerateResult<T>> {
  const provider = options.provider ?? (getAiCapabilities().groq ? "groq" : "openai");
  return generateJsonOpenAiCompatible<T>(provider, options);
}

export { getAiCapabilities };
