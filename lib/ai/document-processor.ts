import type { DocumentChunk } from "./types";

const DEFAULT_CHUNK_SIZE = 1200;
const DEFAULT_OVERLAP = 200;

export function chunkText(
  text: string,
  options?: { chunkSize?: number; overlap?: number },
): DocumentChunk[] {
  const chunkSize = options?.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const overlap = options?.overlap ?? DEFAULT_OVERLAP;
  const normalized = text.replace(/\r\n/g, "\n").trim();

  if (!normalized) return [];

  const chunks: DocumentChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < normalized.length) {
    let end = Math.min(start + chunkSize, normalized.length);

    if (end < normalized.length) {
      const slice = normalized.slice(start, end);
      const lastBreak = Math.max(slice.lastIndexOf("\n\n"), slice.lastIndexOf(". "));
      if (lastBreak > chunkSize * 0.5) {
        end = start + lastBreak + 1;
      }
    }

    const chunkTextValue = normalized.slice(start, end).trim();
    if (chunkTextValue) {
      chunks.push({ index, text: chunkTextValue });
      index += 1;
    }

    if (end >= normalized.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}

export function extractBasicEntities(text: string): string[] {
  const entities = new Set<string>();
  const patterns = [
    /\b(?:CNR|CR|CP|Crl|Civil)\s*\.?\s*No\.?\s*[\w/\-]+/gi,
    /\b\d{1,4}\s*\/\s*\d{4}\b/g,
    /\b(?:PLD|SCMR|CLC|MLD|YLR)\s+\d{4}\s+\w+\s+\d+/gi,
  ];

  for (const pattern of patterns) {
    const matches = text.match(pattern) ?? [];
    matches.forEach((m) => entities.add(m.trim()));
  }

  return [...entities];
}
