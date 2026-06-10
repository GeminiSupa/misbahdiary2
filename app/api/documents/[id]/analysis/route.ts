import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireFirmUser } from "@/lib/ai/auth";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const auth = await requireFirmUser();
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: document } = await supabase
    .from("documents")
    .select(
      "id, file_name, ai_processed, ai_processing_status, ai_processed_at, ai_summary, ai_extracted_entities",
    )
    .eq("id", id)
    .eq("firm_id", auth.user.firmId)
    .maybeSingle();

  if (!document) {
    return NextResponse.json({ message: "Document not found." }, { status: 404 });
  }

  const { count } = await supabase
    .from("document_embeddings")
    .select("id", { count: "exact", head: true })
    .eq("document_id", id);

  return NextResponse.json({
    documentId: document.id,
    fileName: document.file_name,
    processed: document.ai_processed ?? false,
    status: document.ai_processing_status ?? "pending",
    processedAt: document.ai_processed_at,
    summary: document.ai_summary,
    entities: document.ai_extracted_entities ?? [],
    chunkCount: count ?? 0,
  });
}
