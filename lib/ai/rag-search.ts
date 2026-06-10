import type { SupabaseClient } from "@supabase/supabase-js";
import { cosineSimilarity, createEmbedding } from "./embeddings";
import { fetchFirmEmbeddings } from "./supabase-helpers";
import type { RagSource } from "./types";

export async function searchDocumentChunks(
  supabase: SupabaseClient,
  params: {
    firmId: string;
    query: string;
    matterId?: string | null;
    limit?: number;
  },
): Promise<RagSource[]> {
  const embedResult = await createEmbedding(params.query);
  if (!embedResult.ok) return [];

  const stored = await fetchFirmEmbeddings(
    supabase,
    params.firmId,
    params.matterId,
    300,
  );

  const ranked = stored
    .map((row) => ({
      documentId: row.document_id,
      chunkIndex: row.chunk_index,
      chunkText: row.chunk_text,
      fileName: row.file_name,
      similarity: cosineSimilarity(embedResult.embedding, row.embedding),
    }))
    .filter((row) => row.similarity > 0.2)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, params.limit ?? 5);

  return ranked;
}

export function formatRagContext(sources: RagSource[]): string {
  if (sources.length === 0) return "";
  const blocks = sources.map(
    (s, i) =>
      `[Source ${i + 1}: ${s.fileName ?? s.documentId}, chunk ${s.chunkIndex}]\n${s.chunkText}`,
  );
  return `RELEVANT DOCUMENT EXCERPTS:\n${blocks.join("\n\n")}`;
}
