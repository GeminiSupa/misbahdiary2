import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireFirmUser } from "@/lib/ai/auth";
import { aiGenerateJson } from "@/lib/ai/service";
import { MATTER_SUGGEST_SYSTEM } from "@/lib/ai/prompts";

const bodySchema = z.object({
  notes: z.string().min(12, "Add a bit more detail for useful suggestions."),
});

const suggestionKeys = [
  "clientBrief",
  "againstParties",
  "caseNumber",
  "suggestedCourtName",
  "suggestedDistrict",
] as const;

type Suggestions = Partial<Record<(typeof suggestionKeys)[number], string>>;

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
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors.notes?.[0] ?? "Invalid input." },
      { status: 400 },
    );
  }

  const result = await aiGenerateJson<Record<string, unknown>>({
    provider: "openai",
    system: MATTER_SUGGEST_SYSTEM,
    user: parsed.data.notes,
    temperature: 0.3,
  });

  if (!result.ok) {
    return NextResponse.json(
      { configured: false, message: result.error },
      { status: result.error.includes("not configured") ? 200 : 502 },
    );
  }

  const suggestions: Suggestions = {};
  for (const key of suggestionKeys) {
    const v = result.data[key];
    if (typeof v === "string" && v.trim()) {
      suggestions[key] = v.trim();
    }
  }

  return NextResponse.json({ configured: true, suggestions });
}
