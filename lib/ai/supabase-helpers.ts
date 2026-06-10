import type { SupabaseClient } from "@supabase/supabase-js";
import type { RagSource } from "./types";

type DocumentRow = {
  id: string;
  file_name: string;
  firm_id: string;
  matter_id: string | null;
  ai_processing_status: string | null;
};

export async function getDocumentForFirm(
  supabase: SupabaseClient,
  documentId: string,
  firmId: string,
): Promise<DocumentRow | null> {
  const { data } = await supabase
    .from("documents")
    .select("id, file_name, firm_id, matter_id, ai_processing_status")
    .eq("id", documentId)
    .eq("firm_id", firmId)
    .maybeSingle();

  return data;
}

export async function setDocumentProcessingStatus(
  supabase: SupabaseClient,
  documentId: string,
  status: "pending" | "processing" | "completed" | "failed",
  extras?: { summary?: string; entities?: string[] },
): Promise<void> {
  const update: Record<string, unknown> = {
    ai_processing_status: status,
    ai_processed: status === "completed",
    ai_processed_at: status === "completed" ? new Date().toISOString() : null,
  };
  if (extras?.summary) update.ai_summary = extras.summary;
  if (extras?.entities) update.ai_extracted_entities = extras.entities;

  await supabase.from("documents").update(update).eq("id", documentId);
}

export async function deleteDocumentEmbeddings(
  supabase: SupabaseClient,
  documentId: string,
): Promise<void> {
  await supabase.from("document_embeddings").delete().eq("document_id", documentId);
}

export async function saveDocumentEmbeddings(
  supabase: SupabaseClient,
  documentId: string,
  chunks: Array<{ index: number; text: string; embedding: number[] }>,
): Promise<void> {
  if (chunks.length === 0) return;

  const rows = chunks.map((chunk) => ({
    document_id: documentId,
    chunk_index: chunk.index,
    chunk_text: chunk.text,
    embedding: chunk.embedding,
    metadata: {},
  }));

  const { error } = await supabase.from("document_embeddings").insert(rows);
  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchFirmEmbeddings(
  supabase: SupabaseClient,
  firmId: string,
  matterId?: string | null,
  limit = 200,
): Promise<
  Array<{
    document_id: string;
    chunk_index: number;
    chunk_text: string;
    embedding: number[];
    file_name: string;
  }>
> {
  let query = supabase
    .from("document_embeddings")
    .select(
      `
      document_id,
      chunk_index,
      chunk_text,
      embedding,
      documents!inner (
        file_name,
        firm_id,
        matter_id
      )
    `,
    )
    .eq("documents.firm_id", firmId)
    .limit(limit);

  if (matterId) {
    query = query.eq("documents.matter_id", matterId);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data
    .map((row) => {
      const doc = row.documents as { file_name?: string } | null;
      let embedding: number[] = [];
      if (typeof row.embedding === "string") {
        try {
          embedding = JSON.parse(row.embedding) as number[];
        } catch {
          embedding = [];
        }
      } else if (Array.isArray(row.embedding)) {
        embedding = row.embedding as number[];
      }

      return {
        document_id: row.document_id as string,
        chunk_index: row.chunk_index as number,
        chunk_text: row.chunk_text as string,
        embedding,
        file_name: doc?.file_name ?? "Document",
      };
    })
    .filter((row) => row.embedding.length > 0);
}

export async function saveQueryHistory(
  supabase: SupabaseClient,
  params: {
    firmId: string;
    userId: string;
    query: string;
    response: string;
    sources: RagSource[];
    matterId?: string | null;
    queryType?: string;
  },
): Promise<void> {
  await supabase.from("ai_query_history").insert({
    firm_id: params.firmId,
    user_id: params.userId,
    matter_id: params.matterId ?? null,
    query: params.query,
    response: params.response,
    sources: params.sources,
    query_type: params.queryType ?? "chat",
  });
}
