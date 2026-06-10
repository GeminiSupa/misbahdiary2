import type { SupabaseClient } from "@supabase/supabase-js";
import { chunkText, extractBasicEntities } from "./document-processor";
import { createEmbedding } from "./embeddings";
import {
  deleteDocumentEmbeddings,
  getDocumentForFirm,
  saveDocumentEmbeddings,
  setDocumentProcessingStatus,
} from "./supabase-helpers";
import type { IngestResult } from "./types";

export async function ingestDocumentText(
  supabase: SupabaseClient,
  params: {
    documentId: string;
    firmId: string;
    text: string;
  },
): Promise<IngestResult> {
  const doc = await getDocumentForFirm(supabase, params.documentId, params.firmId);
  if (!doc) {
    return { ok: false, error: "Document not found." };
  }

  const trimmed = params.text.trim();
  if (trimmed.length < 20) {
    return { ok: false, error: "Document text is too short to process." };
  }

  await setDocumentProcessingStatus(supabase, params.documentId, "processing");

  try {
    const chunks = chunkText(trimmed);
    if (chunks.length === 0) {
      await setDocumentProcessingStatus(supabase, params.documentId, "failed");
      return { ok: false, error: "No text chunks produced." };
    }

    const embedded: Array<{ index: number; text: string; embedding: number[] }> = [];

    for (const chunk of chunks) {
      const result = await createEmbedding(chunk.text);
      if (!result.ok) {
        await setDocumentProcessingStatus(supabase, params.documentId, "failed");
        return { ok: false, error: result.error };
      }
      embedded.push({ index: chunk.index, text: chunk.text, embedding: result.embedding });
    }

    await deleteDocumentEmbeddings(supabase, params.documentId);
    await saveDocumentEmbeddings(supabase, params.documentId, embedded);

    const entities = extractBasicEntities(trimmed);
    const summary = trimmed.slice(0, 400).replace(/\s+/g, " ");

    await setDocumentProcessingStatus(supabase, params.documentId, "completed", {
      summary,
      entities,
    });

    return { ok: true, documentId: params.documentId, chunks: embedded.length };
  } catch (error) {
    await setDocumentProcessingStatus(supabase, params.documentId, "failed");
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Ingestion failed.",
    };
  }
}
