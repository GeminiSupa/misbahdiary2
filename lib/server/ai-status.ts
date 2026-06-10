"use server";

import { getAiCapabilities } from "@/lib/ai/config";

export type AiCapabilitiesStatus = {
  gemini: boolean;
  openai: boolean;
  groq: boolean;
  embeddings: boolean;
};

export async function getAiCapabilitiesStatus(): Promise<AiCapabilitiesStatus> {
  return getAiCapabilities();
}
