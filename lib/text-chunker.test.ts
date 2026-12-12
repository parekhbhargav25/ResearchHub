import { chunkPages } from "./text-chunker";
import type { ExtractedPage } from "./pdf-extractor";

const samplePages: ExtractedPage[] = [
  {
    pageNumber: 1,
    text: `
      Attention mechanisms have become an integral part of
      sequence modeling and transduction models.

      These mechanisms allow models to focus on relevant
      parts of the input when generating outputs.
    `.repeat(20),
  },
  {
    pageNumber: 2,
    text: `
      The Transformer architecture relies entirely on
      attention mechanisms, without using recurrence.
    `.repeat(20),
  },
];

const chunks = chunkPages(samplePages);

console.log("Total chunks:", chunks.length);
console.log("First chunk:", chunks[0]);
console.log("Last chunk:", chunks[chunks.length - 1]);

console.log(
  "All chunks have valid content:",
  chunks.every((chunk) => chunk.content.length > 0),
);

console.log(
  "All chunks have page numbers:",
  chunks.every((chunk) => chunk.pageNumber > 0),
);
