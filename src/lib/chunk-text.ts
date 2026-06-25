import { CHUNK_OVERLAP, CHUNK_SIZE, type TextChunk } from "./document-types";

export function chunkText(
  text: string,
  chunkSize: number = CHUNK_SIZE,
  overlap: number = CHUNK_OVERLAP
): TextChunk[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (overlap >= chunkSize) overlap = Math.floor(chunkSize / 4);

  const words = trimmed.split(/\s+/);

  if (words.length <= chunkSize) {
    return [
      {
        index: 0,
        text: trimmed,
        wordCount: words.length,
      },
    ];
  }

  const chunks: TextChunk[] = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSize, words.length);
    const chunkWords = words.slice(start, end);
    const chunkText = chunkWords.join(" ");

    chunks.push({
      index: chunks.length,
      text: chunkText,
      wordCount: chunkWords.length,
    });

    if (end >= words.length) break;

    start = end - overlap;
  }

  return chunks;
}
