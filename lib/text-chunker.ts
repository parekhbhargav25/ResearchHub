import type { ExtractedPage } from "@/lib/pdf-extractor";

export interface PaperChunk {
  chunkIndex: number;
  pageNumber: number;
  content: string;
}

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 150;
const MIN_CHUNK_SIZE = 100;

function findSplitPoint(text: string, target: number): number {
  // Prefer paragraph boundaries.
  const paragraphBreak = text.lastIndexOf("\n\n", target);

  if (paragraphBreak > target * 0.6) {
    return paragraphBreak;
  }

  // Otherwise, prefer sentence boundaries.
  const sentenceBreak = Math.max(
    text.lastIndexOf(". ", target),
    text.lastIndexOf("? ", target),
    text.lastIndexOf("! ", target),
  );

  if (sentenceBreak > target * 0.6) {
    return sentenceBreak + 1;
  }

  // Fall back to a word boundary.
  const wordBreak = text.lastIndexOf(" ", target);

  if (wordBreak > target * 0.6) {
    return wordBreak;
  }

  return target;
}

export function chunkPages(pages: ExtractedPage[]): PaperChunk[] {
  const chunks: PaperChunk[] = [];

  for (const page of pages) {
    const text = page.text.trim();

    if (!text) continue;

    let start = 0;

    while (start < text.length) {
      const remaining = text.length - start;

      // Keep the final short section rather than discarding it.
      if (remaining <= CHUNK_SIZE) {
        const content = text.slice(start).trim();

        if (content.length >= MIN_CHUNK_SIZE || chunks.length === 0) {
          chunks.push({
            chunkIndex: chunks.length,
            pageNumber: page.pageNumber,
            content,
          });
        }

        break;
      }

      const target = start + CHUNK_SIZE;

      const splitAt = findSplitPoint(text, target);

      const content = text.slice(start, splitAt).trim();

      if (content.length > 0) {
        chunks.push({
          chunkIndex: chunks.length,
          pageNumber: page.pageNumber,
          content,
        });
      }

      // Move forward while retaining some previous context.
      start = Math.max(splitAt - CHUNK_OVERLAP, start + 1);
    }
  }

  return chunks;
}
