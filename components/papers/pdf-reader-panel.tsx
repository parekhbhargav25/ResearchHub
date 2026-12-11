"use client";

import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  Maximize,
} from "lucide-react";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface PDFReaderPanelProps {
  file: Blob;
  title: string;
}

export default function PDFReaderPanel({ file, title }: PDFReaderPanelProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setFileUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  function goToPage(value: string) {
    const page = Number(value);

    if (Number.isInteger(page) && page >= 1 && page <= numPages) {
      setPageNumber(page);
      setPageInput(String(page));
    } else {
      setPageInput(String(pageNumber));
    }
  }

  function toggleFullscreen() {
    const element = document.getElementById("pdf-reader-panel");

    if (!element) return;

    if (!document.fullscreenElement) {
      element.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  return (
    <section
      id="pdf-reader-panel"
      className="flex min-h-0 min-w-0 flex-[3] flex-col border-b border-border lg:border-b-0 lg:border-r"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">PDF Document</p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
            className="rounded-md p-2 hover:bg-muted"
            aria-label="Zoom out"
          >
            <ZoomOut size={17} />
          </button>

          <span className="min-w-12 text-center text-xs text-muted-foreground">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2, s + 0.1))}
            className="rounded-md p-2 hover:bg-muted"
            aria-label="Zoom in"
          >
            <ZoomIn size={17} />
          </button>

          {fileUrl && (
            <a
              href={fileUrl}
              download={title.endsWith(".pdf") ? title : `${title}.pdf`}
              className="rounded-md p-2 hover:bg-muted"
              aria-label="Download PDF"
            >
              <Download size={17} />
            </a>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-md p-2 hover:bg-muted"
            aria-label="Toggle fullscreen"
          >
            <Maximize size={17} />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center overflow-auto bg-muted/30 p-4">
        {fileUrl && (
          <Document
            file={fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <p className="p-8 text-sm text-muted-foreground">
                Loading PDF...
              </p>
            }
            error={
              <p className="p-8 text-sm text-destructive">
                Failed to load PDF.
              </p>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              renderTextLayer
              renderAnnotationLayer
            />
          </Document>
        )}
      </div>

      <div className="flex items-center justify-center gap-3 border-t border-border px-4 py-3">
        <button
          type="button"
          onClick={() => {
            const next = Math.max(1, pageNumber - 1);
            setPageNumber(next);
            setPageInput(String(next));
          }}
          disabled={pageNumber <= 1}
          className="rounded-md p-2 hover:bg-muted disabled:opacity-30"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="text-xs text-muted-foreground">Page</span>

        <input
          type="number"
          min={1}
          max={numPages}
          value={pageInput}
          onChange={(e) => setPageInput(e.target.value)}
          onBlur={() => goToPage(pageInput)}
          onKeyDown={(e) => {
            if (e.key === "Enter") goToPage(pageInput);
          }}
          className="w-14 rounded-md border border-border bg-background px-2 py-1 text-center text-sm"
        />

        <span className="text-xs text-muted-foreground">
          of {numPages || "..."}
        </span>

        <button
          type="button"
          onClick={() => {
            const next = Math.min(numPages, pageNumber + 1);
            setPageNumber(next);
            setPageInput(String(next));
          }}
          disabled={pageNumber >= numPages}
          className="rounded-md p-2 hover:bg-muted disabled:opacity-30"
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}
