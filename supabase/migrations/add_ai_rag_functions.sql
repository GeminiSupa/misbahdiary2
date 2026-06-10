-- RAG helper policies and vector search function

-- Allow firm members to insert/update/delete embeddings for their documents
CREATE POLICY "Users can insert document embeddings for their firm"
  ON document_embeddings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents d
      JOIN matters m ON d.matter_id = m.id
      JOIN profiles p ON p.firm_id = m.firm_id
      WHERE d.id = document_embeddings.document_id
      AND p.id = auth.uid()
    )
  );

CREATE POLICY "Users can delete document embeddings for their firm"
  ON document_embeddings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM documents d
      JOIN matters m ON d.matter_id = m.id
      JOIN profiles p ON p.firm_id = m.firm_id
      WHERE d.id = document_embeddings.document_id
      AND p.id = auth.uid()
    )
  );

CREATE POLICY "Users can update documents ai fields for their firm"
  ON documents FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.firm_id = documents.firm_id
      AND p.id = auth.uid()
    )
  );

-- Optional RPC for pgvector search (used when embedding column is native vector type)
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(1536),
  match_firm_id uuid,
  match_matter_id uuid DEFAULT NULL,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  document_id uuid,
  chunk_index int,
  chunk_text text,
  file_name text,
  similarity float
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    de.document_id,
    de.chunk_index,
    de.chunk_text,
    d.file_name,
    1 - (de.embedding <=> query_embedding) AS similarity
  FROM document_embeddings de
  JOIN documents d ON d.id = de.document_id
  WHERE d.firm_id = match_firm_id
    AND (match_matter_id IS NULL OR d.matter_id = match_matter_id)
    AND de.embedding IS NOT NULL
  ORDER BY de.embedding <=> query_embedding
  LIMIT match_count;
$$;
