import { getAiCapabilities } from "@/lib/ai/config";
import { aiGenerateJson } from "@/lib/ai/service";

type JsonObject = Record<string, unknown>;

export type GenerateJsonOptions = {
  system: string;
  user: string;
  model?: string;
  temperature?: number;
};

export function isGroqConfigured(): boolean {
  return getAiCapabilities().groq;
}

export async function generateJson<T extends JsonObject = JsonObject>(
  options: GenerateJsonOptions,
): Promise<{ ok: true; data: T } | { ok: false; message: string; status?: number }> {
  const result = await aiGenerateJson<T>({
    provider: "groq",
    system: options.system,
    user: options.user,
    model: options.model,
    temperature: options.temperature,
  });

  if (!result.ok) {
    return { ok: false, message: result.error };
  }

  return { ok: true, data: result.data };
}
