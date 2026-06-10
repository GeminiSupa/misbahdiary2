# AI Implementation Status

> **Last updated:** Reflects the actual codebase.

## Implemented

### Unified AI layer (`lib/ai/`)
| Module | Purpose |
|--------|---------|
| `service.ts` | Chat + JSON generation (Gemini, OpenAI, Groq) |
| `config.ts` | Provider detection, default models |
| `embeddings.ts` | OpenAI embeddings + cosine similarity |
| `document-processor.ts` | Text chunking, entity extraction |
| `document-ingestion.ts` | Index document text into embeddings |
| `rag-search.ts` | Semantic search over firm documents |
| `supabase-helpers.ts` | Embeddings CRUD, query history |
| `prompts.ts` | Shared prompts for matter suggest & legal draft |
| `auth.ts` | Firm-scoped auth helper |

### API routes
| Route | Purpose |
|-------|---------|
| `POST /api/ai/chat` | Full chat with dashboard context + RAG |
| `POST /api/ai/ingest` | Index pasted document text |
| `POST /api/ai/matter-suggest` | Case form field suggestions (OpenAI) |
| `POST /api/ai/legal-draft` | Legal document drafts (Groq) |
| `GET /api/documents/[id]/analysis` | Document AI processing status |

### UI
| Component / Page | Purpose |
|------------------|---------|
| `/ai-assistant` | Full-screen AI chat |
| `components/ai/ai-assistant-chat.tsx` | Chat with source citations |
| `components/ai/document-analysis-card.tsx` | Index & view document AI status |
| Dashboard widget | Inline chat via `ai-actions.ts` |
| Case form | AI suggest + draft with key status badges |
| Matter documents | Per-document analysis card |

### Database
- `supabase/migrations/add_ai_rag_schema.sql` — embeddings, KG, query history
- `supabase/migrations/add_ai_rag_functions.sql` — RLS insert policies, vector search RPC

## Environment variables

| Variable | Feature |
|----------|---------|
| `GEMINI_API_KEY` | Dashboard + chat (preferred) |
| `OPENAI_API_KEY` | Embeddings, matter suggest, chat fallback |
| `GROQ_API_KEY` | Legal document drafts |
| `OPENAI_EMBEDDING_MODEL` | Optional (default: text-embedding-3-small) |

## Not yet implemented
- Automatic PDF/binary text extraction on upload
- Apache AGE graph traversal (schema uses relational KG tables)
- Legal resources corpus seeding
