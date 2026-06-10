import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireFirmUser } from "@/lib/ai/auth";
import { aiChat } from "@/lib/ai/service";
import { formatRagContext, searchDocumentChunks } from "@/lib/ai/rag-search";
import type { RagSource } from "@/lib/ai/types";
import { saveQueryHistory } from "@/lib/ai/supabase-helpers";
import { buildDashboardAiContext } from "@/lib/server/dashboard-context";

const bodySchema = z.object({
  messages: z.array(
    z.object({
      id: z.string().optional(),
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    }),
  ),
  matterId: z.string().uuid().optional().nullable(),
  useRag: z.boolean().optional().default(true),
  useDashboardContext: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  const auth = await requireFirmUser();
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { messages, matterId, useRag, useDashboardContext } = parsed.data;

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser?.content.trim()) {
    return NextResponse.json({ message: "Message is required." }, { status: 400 });
  }

  const systemParts: string[] = [];

  if (useDashboardContext) {
    const dashboardContext = await buildDashboardAiContext();
    if (dashboardContext) {
      const kpiLines = dashboardContext.kpis
        .map((k) => `- ${k.label}: ${k.value} (${k.hint})`)
        .join("\n");
      const hearingLines =
        dashboardContext.hearingsToday.length > 0
          ? dashboardContext.hearingsToday
              .map((h) => `- ${h.time}: ${h.matter} at ${h.court}`)
              .join("\n")
          : "- No hearings scheduled for today.";

      systemParts.push(
        `You are a practice assistant for ${dashboardContext.firmName}, helping ${dashboardContext.userName}.`,
        `CURRENT PRACTICE METRICS:\n${kpiLines}`,
        `TODAY'S HEARINGS:\n${hearingLines}`,
      );
    }
  }

  let sources: RagSource[] = [];
  if (useRag) {
    sources = await searchDocumentChunks(supabase, {
      firmId: auth.user.firmId,
      query: lastUser.content,
      matterId: matterId ?? undefined,
      limit: 5,
    });
    const ragBlock = formatRagContext(sources);
    if (ragBlock) systemParts.push(ragBlock);
  }

  systemParts.push(
    "Answer using only the provided practice data and document excerpts. If information is missing, say so clearly. Do not invent case numbers, amounts, or client names.",
  );

  const result = await aiChat({
    messages,
    system: systemParts.join("\n\n"),
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.error }, { status: 502 });
  }

  await saveQueryHistory(supabase, {
    firmId: auth.user.firmId,
    userId: auth.user.userId,
    query: lastUser.content,
    response: result.text,
    sources,
    matterId,
    queryType: "chat",
  });

  return NextResponse.json({
    text: result.text,
    provider: result.provider,
    sources: sources.map((s) => ({
      documentId: s.documentId,
      chunkIndex: s.chunkIndex,
      fileName: s.fileName,
      excerpt: s.chunkText.slice(0, 200),
      similarity: s.similarity,
    })),
  });
}
