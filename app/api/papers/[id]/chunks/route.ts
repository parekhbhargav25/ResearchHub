import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateEmbeddings } from "@/lib/embeddings";
import type { PaperChunk } from "@/lib/text-chunker";

const BATCH_SIZE = 50;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: paperId } = await params;

    // Validate the paper ID.
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(paperId)) {
      return NextResponse.json({ error: "Invalid paper ID." }, { status: 400 });
    }

    const body = await request.json();
    const chunks = body.chunks as PaperChunk[];

    if (
      !Array.isArray(chunks) ||
      chunks.length === 0 ||
      chunks.length > BATCH_SIZE
    ) {
      return NextResponse.json(
        { error: `Provide between 1 and ${BATCH_SIZE} chunks.` },
        { status: 400 },
      );
    }

    // Validate every chunk before generating embeddings.
    const validChunks = chunks.every(
      (chunk) =>
        Number.isInteger(chunk.chunkIndex) &&
        chunk.chunkIndex >= 0 &&
        Number.isInteger(chunk.pageNumber) &&
        chunk.pageNumber >= 1 &&
        typeof chunk.content === "string" &&
        chunk.content.trim().length > 0 &&
        chunk.content.length <= 10000,
    );

    if (!validChunks) {
      return NextResponse.json(
        { error: "One or more chunks contain invalid data." },
        { status: 400 },
      );
    }

    const indexes = chunks.map((chunk) => chunk.chunkIndex);

    if (new Set(indexes).size !== indexes.length) {
      return NextResponse.json(
        { error: "Chunk indexes must be unique within a batch." },
        { status: 400 },
      );
    }

    // 1. Generate an embedding for each chunk.
    const embeddings = await generateEmbeddings(
      chunks.map((chunk) => chunk.content),
    );

    // 2. Combine chunk information with its embedding.
    const rows = chunks.map((chunk, index) => ({
      paper_id: paperId,
      chunk_index: chunk.chunkIndex,
      page_number: chunk.pageNumber,
      content: chunk.content,
      embedding: embeddings[index],
    }));

    // 3. Store the chunks and vectors in Supabase.
    const supabase = createAdminClient();

    const { error } = await supabase.from("paper_chunks").upsert(rows, {
      onConflict: "paper_id,chunk_index",
    });

    if (error) {
      console.error("Chunk storage failed:", error);

      return NextResponse.json(
        { error: "Unable to store paper chunks." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      savedChunks: rows.length,
    });
  } catch (error) {
    console.error("Chunk processing failed:", error);

    return NextResponse.json(
      { error: "Failed to generate and store paper embeddings." },
      { status: 500 },
    );
  }
}
