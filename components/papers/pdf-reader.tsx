"use client";

import { useCallback, useEffect, useState } from "react";
import PDFReaderPanel from "./pdf-reader-panel";
import AIAssistantPanel from "./ai-assistant-panel";
import { extractPdfText } from "@/lib/pdf-extractor";

interface PDFReaderProps {
  id: string;
  file: Blob;
  title: string;
}

export default function PDFReader({ id, file, title }: PDFReaderProps) {
  const [extractedText, setExtractedText] = useState("");
  const [extracting, setExtracting] = useState(true);
  const [extractionError, setExtractionError] = useState("");
  const [navigateToSource, setNavigateToSource] = useState<
    ((pageNumber: number, content: string) => void) | null
  >(null);

  useEffect(() => {
    let cancelled = false;

    async function extractText() {
      try {
        setExtracting(true);
        setExtractionError("");

        const result = await extractPdfText(file);

        if (!cancelled) {
          setExtractedText(result.text);
        }
      } catch (error) {
        console.error("PDF extraction failed:", error);

        if (!cancelled) {
          setExtractionError("Unable to extract PDF text.");
        }
      } finally {
        if (!cancelled) {
          setExtracting(false);
        }
      }
    }

    extractText();

    return () => {
      cancelled = true;
    };
  }, [file]);

  return (
    <div className="flex h-[calc(100vh-2rem)] min-h-[600px] flex-col overflow-hidden rounded-xl border border-border bg-background lg:flex-row">
      <PDFReaderPanel
        file={file}
        title={title}
        onNavigateToSourceReady={(navigateFn) => {
          setNavigateToSource(() => navigateFn);
        }}
      />

      <AIAssistantPanel
        paperId={id}
        paperTitle={title}
        paperText={extractedText}
        loading={extracting}
        error={extractionError}
        onNavigateToPage={navigateToSource}
      />
    </div>
  );
}
