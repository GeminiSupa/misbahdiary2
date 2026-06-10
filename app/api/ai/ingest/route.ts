import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireFirmUser } from "@/lib/ai/auth";
import { ingestDocumentText } from "@/lib/ai/document-ingestion";

const bodySchema = z.object({
  documentId: z.string().uuid(),
  text: z.string().min(20, "Document text must be at least 20 characters."),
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
    const msg = parsed.error.flatten().fieldErrors.text?.[0] ?? "Invalid input.";
    return NextResponse.json({ message: msg }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const result = await ingestDocumentText(supabase, {
    documentId: parsed.data.documentId,
    firmId: auth.user.firmId,
    text: parsed.data.text,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.error }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    documentId: result.documentId,
    chunks: result.chunks,
  });
}
