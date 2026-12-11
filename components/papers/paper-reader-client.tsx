"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getPapers, type Paper } from "@/lib/db";
import { extractPdfText } from "@/lib/pdf-extractor";

// IMPORTANT: Keep this outside PaperReaderClient.
const PDFReader = dynamic(() => import("@/components/papers/pdf-reader"), {
  ssr: false,
  loading: () => (
    <p className="p-8 text-sm text-muted-foreground">Loading PDF reader...</p>
  ),
});

export default function PaperReaderClient({ id }: { id: string }) {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPaper() {
      try {
        const papers = await getPapers();
        const foundPaper = papers.find((item) => item.id === id);
        setPaper(foundPaper ?? null);
      } catch {
        setError("Unable to load this paper.");
      } finally {
        setLoading(false);
      }
    }

    loadPaper();
  }, [id]);

  async function testPdfExtraction() {
    if (!paper) return;

    try {
      console.log("Extracting PDF text...");

      const result = await extractPdfText(paper.file);

      console.log("Total pages:", result.pageCount);
      console.log("Extracted text:", result.text);
      console.log("Text length:", result.text.length);
    } catch (error) {
      console.error("PDF extraction failed:", error);
    }
  }

  if (loading) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Loading paper...</p>
    );
  }

  if (error) {
    return <p className="p-8 text-sm text-destructive">{error}</p>;
  }

  if (!paper) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Paper not found.</p>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={testPdfExtraction}
        className="m-4 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
      >
        Test PDF Extraction
      </button>

      <PDFReader id={id} file={paper.file} title={paper.title} />
    </>
  );
}
