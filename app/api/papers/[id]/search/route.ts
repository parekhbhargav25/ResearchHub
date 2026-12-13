import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateEmbeddings } from "@/lib/embeddings";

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

    // Validate the user's question.
    const body = await request.json();
    const { question } = body;

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 4000
    ) {
      return NextResponse.json(
        { error: "Provide a valid question (maximum 4000 characters)." },
        { status: 400 },
      );
    }

    // 1. Convert the question into an embedding.
    const [queryEmbedding] = await generateEmbeddings([question.trim()]);

    // 2. Connect to Supabase.
    const supabase = createAdminClient();

    // 3. Search for the most relevant chunks.
    const { data, error } = await supabase.rpc("match_paper_chunks", {
      query_embedding: queryEmbedding,
      match_paper_id: paperId,
      match_count: 5,
    });

    if (error) {
      console.error("Semantic search failed:", error);

      return NextResponse.json(
        { error: "Unable to search paper content." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      question,
      results: data ?? [],
      resultCount: data?.length ?? 0,
    });
  } catch (error) {
    console.error("Paper search API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while searching the paper." },
      { status: 500 },
    );
  }
}
