"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ZoomIn, ZoomOut, Download, Maximize } from "lucide-react";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface PDFReaderPanelProps {
  file: Blob;
  title: string;
  onNavigateToPageReady: (navigateToPage: (pageNumber: number) => void) => void;
}

export default function PDFReaderPanel({
  file,
  title,
  onNavigateToPageReady,
}: PDFReaderPanelProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setFileUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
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

  function updateCurrentPage() {
    const container = scrollContainerRef.current;

    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const viewportCenter = containerRect.top + container.clientHeight / 2;

    const pages = container.querySelectorAll<HTMLElement>("[data-page-number]");

    let closestPage = 1;
    let smallestDistance = Infinity;

    pages.forEach((page) => {
      const rect = page.getBoundingClientRect();
      const pageCenter = rect.top + rect.height / 2;
      const distance = Math.abs(pageCenter - viewportCenter);

      if (distance < smallestDistance) {
        smallestDistance = distance;
        closestPage = Number(page.dataset.pageNumber);
      }
    });

    setCurrentPage(closestPage);
  }

  const navigateToPage = useCallback(
    (pageNumber: number) => {
      const container = scrollContainerRef.current;

      if (!container || pageNumber < 1 || pageNumber > numPages) {
        return;
      }

      const targetPage = container.querySelector<HTMLElement>(
        `[data-page-number="${pageNumber}"]`,
      );

      targetPage?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [numPages],
  );

  useEffect(() => {
    onNavigateToPageReady(navigateToPage);
  }, [onNavigateToPageReady, navigateToPage]);

  useEffect(() => {
    const container = scrollContainerRef.current;

    if (!container || numPages === 0) return;

    container.addEventListener("scroll", updateCurrentPage, {
      passive: true,
    });

    updateCurrentPage();

    return () => {
      container.removeEventListener("scroll", updateCurrentPage);
    };
  }, [numPages]);

  return (
    <section
      id="pdf-reader-panel"
      className="flex min-h-0 min-w-0 flex-[3] flex-col border-b border-border lg:border-b-0 lg:border-r"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">
            Page {currentPage} of {numPages || "..."}
          </p>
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

      {/* Continuous PDF scrolling */}
      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-auto bg-muted/30 p-4"
      >
        {fileUrl && (
          <Document
            file={fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <p className="p-8 text-center text-sm text-muted-foreground">
                Loading PDF...
              </p>
            }
            error={
              <p className="p-8 text-center text-sm text-destructive">
                Failed to load PDF.
              </p>
            }
          >
            <div className="flex flex-col items-center gap-5">
              {Array.from(new Array(numPages), (_, index) => (
                <div
                  key={`page_${index + 1}`}
                  data-page-number={index + 1}
                  className="bg-white shadow-md"
                >
                  <Page
                    pageNumber={index + 1}
                    scale={scale}
                    renderTextLayer
                    renderAnnotationLayer
                  />
                </div>
              ))}
            </div>
          </Document>
        )}
      </div>

      {/* Page count */}
      <div className="flex items-center justify-center border-t border-border px-4 py-3">
        <span className="text-xs text-muted-foreground">
          {numPages > 0
            ? `${numPages} pages · Scroll to navigate`
            : "Loading pages..."}
        </span>
      </div>
    </section>
  );
}
