"use client";
import Link from "next/link";

import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Search,
  FileText,
  Trash2,
  Clock,
  FilePlus2,
  X,
} from "lucide-react";

import { Paper, savePaper, getPapers, deletePaper } from "@/lib/db";

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function PaperLibrary() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadPapers() {
    try {
      const data = await getPapers();

      data.sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
      );

      setPapers(data);
    } catch {
      setError("Unable to load your papers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPapers();
  }, []);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    setError("");

    try {
      setUploading(true);

      for (const file of files) {
        if (file.type !== "application/pdf") {
          setError(`${file.name} is not a valid PDF.`);
          continue;
        }

        if (file.size > 50 * 1024 * 1024) {
          setError(`${file.name} exceeds the 50 MB limit.`);
          continue;
        }

        const paper: Paper = {
          id: crypto.randomUUID(),
          title: file.name.replace(/\.pdf$/i, ""),
          fileName: file.name,
          size: file.size,
          uploadedAt: new Date().toISOString(),
          file,
        };

        try {
          // 1. Save the original PDF in IndexedDB.
          await savePaper(paper);

          // 2. Save paper metadata in Supabase.
          const metadataResponse = await fetch("/api/papers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: paper.id,
              title: paper.title,
              fileName: paper.fileName,
              uploadedAt: paper.uploadedAt,
            }),
          });

          const metadataResult = await metadataResponse.json();

          if (!metadataResponse.ok) {
            throw new Error(
              metadataResult.error || "Unable to save paper metadata.",
            );
          }

          // 3. Extract text from the PDF.
          // Dynamic imports avoid loading PDF.js until needed.
          const { extractPdfText } = await import("@/lib/pdf-extractor");
          const { chunkPages } = await import("@/lib/text-chunker");

          const extracted = await extractPdfText(file);

          // 4. Split extracted text into smaller chunks.
          const chunks = chunkPages(extracted.pages);

          // Scanned PDFs may not contain selectable text.
          // Keep the original PDF, even if it cannot be indexed yet.
          if (chunks.length === 0) {
            setError(
              `${file.name} was uploaded, but no selectable text was found. OCR support will be added later.`,
            );
            continue;
          }

          // 5. Generate embeddings and store chunks in Supabase.
          const BATCH_SIZE = 50;

          for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
            const batch = chunks.slice(i, i + BATCH_SIZE);

            const chunksResponse = await fetch(
              `/api/papers/${paper.id}/chunks`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ chunks: batch }),
              },
            );

            const chunksResult = await chunksResponse.json();

            if (!chunksResponse.ok) {
              throw new Error(
                chunksResult.error || "Unable to process paper chunks.",
              );
            }
          }

          console.log(
            `Successfully processed ${paper.title}: ${chunks.length} chunks.`,
          );
        } catch (error) {
          // Remove the incomplete upload if processing fails.
          console.error("Paper processing failed:", error);

          await deletePaper(paper.id);

          try {
            await fetch("/api/papers", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: paper.id }),
            });
          } catch {
            console.error("Supabase cleanup failed:", paper.id);
          }

          throw error;
        }
      }

      await loadPapers();
    } catch (error) {
      console.error("Paper upload failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while uploading your papers.",
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this paper?",
    );

    if (!confirmed) return;

    try {
      // 1. Delete the paper metadata from Supabase.
      const response = await fetch("/api/papers", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete paper metadata.");
      }

      // 2. Delete the actual PDF from IndexedDB.
      await deletePaper(id);

      // 3. Refresh the library.
      await loadPapers();
    } catch (error) {
      console.error("Paper deletion failed:", error);

      setError(
        error instanceof Error ? error.message : "Unable to delete this paper.",
      );
    }
  }

  const filteredPapers = papers.filter((paper) =>
    paper.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            YOUR WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            My Papers
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage and organize your research papers.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Upload size={17} />
          {uploading ? "Uploading..." : "Upload PDF"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={handleUpload}
        />
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2">
              <FileText size={20} />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Total Papers</p>
              <p className="text-2xl font-semibold">{papers.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2">
              <FilePlus2 size={20} />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Total Storage</p>
              <p className="text-2xl font-semibold">
                {formatSize(
                  papers.reduce((total, paper) => total + paper.size, 0),
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mt-8 flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <Search size={18} className="text-muted-foreground" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your papers..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Paper List */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">All Papers</h2>
          <span className="text-sm text-muted-foreground">
            {filteredPapers.length} papers
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Loading your papers...
          </div>
        ) : filteredPapers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
              <FilePlus2 size={23} />
            </div>

            <h3 className="mt-4 font-semibold">
              {search ? "No papers found" : "Your library is empty"}
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              {search
                ? "Try searching with another title."
                : "Upload your first research paper to get started."}
            </p>

            {!search && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Upload your first PDF
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {filteredPapers.map((paper, index) => (
              <div
                key={paper.id}
                className={`flex items-center gap-4 p-5 transition-colors hover:bg-muted/50 ${
                  index !== filteredPapers.length - 1
                    ? "border-b border-border"
                    : ""
                }`}
              >
                <Link
                  href={`/papers/${paper.id}`}
                  className="flex min-w-0 flex-1 items-center gap-4 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <FileText size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-medium text-foreground">
                      {paper.title}
                    </h3>

                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {paper.fileName}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatSize(paper.size)}</span>

                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(paper.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Link>

                <button
                  onClick={() => handleDelete(paper.id)}
                  aria-label={`Delete ${paper.title}`}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
