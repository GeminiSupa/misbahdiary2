"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { aiChat } from "@/lib/ai/service";
import { buildDashboardAiContext } from "@/lib/server/dashboard-context";
import { formatRagContext, searchDocumentChunks } from "@/lib/ai/rag-search";
import { saveQueryHistory } from "@/lib/ai/supabase-helpers";

type ChatMessage = { role: string; content: string; id?: string };

function formatContextPrompt(
  context: NonNullable<Awaited<ReturnType<typeof buildDashboardAiContext>>>,
): string {
  const kpiLines = context.kpis.map((k) => `- ${k.label}: ${k.value} (${k.hint})`).join("\n");
  const hearingLines =
    context.hearingsToday.length > 0
      ? context.hearingsToday
          .map((h) => `- ${h.time}: ${h.matter} at ${h.court}`)
          .join("\n")
      : "- No hearings scheduled for today.";

  return `You are a practice assistant for ${context.firmName}, helping ${context.userName}.

Use ONLY the following live practice data when answering questions about the firm, dashboard, cases, clients, billing, or schedule. If the user asks for data you do not have below, say clearly that you do not have that information.

CURRENT PRACTICE METRICS:
${kpiLines}

TODAY'S HEARINGS:
${hearingLines}

For general legal strategy questions (not firm-specific data), you may provide helpful legal information but remind the user to verify with local counsel. Do not invent case numbers, client names, or financial figures.`;
}

export async function generateGeminiResponse(messages: ChatMessage[]) {
  const context = await buildDashboardAiContext();
  if (!context) {
    return {
      success: false,
      error: "You must be signed in to use the AI assistant.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const lastUser = [...messages].reverse().find((m) => m.role === "user" && m.id !== "welcome");
  let system = formatContextPrompt(context);

  if (lastUser?.content.trim()) {
    const sources = await searchDocumentChunks(supabase, {
      firmId: context.firmId,
      query: lastUser.content,
      limit: 3,
    });
    const ragBlock = formatRagContext(sources);
    if (ragBlock) system = `${system}\n\n${ragBlock}`;
  }

  const result = await aiChat({
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    system,
    provider: "gemini",
  });

  if (!result.ok) {
    return { success: false, error: result.error };
  }

  if (lastUser) {
    await saveQueryHistory(supabase, {
      firmId: context.firmId,
      userId: context.userId,
      query: lastUser.content,
      response: result.text,
      sources: [],
      queryType: "dashboard_chat",
    });
  }

  return { success: true, text: result.text };
}
