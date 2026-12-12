import { pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export interface ExtractedPDF {
  text: string;
  pageCount: number;
  pages: ExtractedPage[];
}

export async function extractPdfText(file: Blob): Promise<ExtractedPDF> {
  const data = await file.arrayBuffer();

  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;

  const pages: ExtractedPage[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    pages.push({
      pageNumber,
      text: pageText,
    });
  }

  const fullText = pages.map((page) => page.text).join("\n\n");

  return {
    text: fullText,
    pageCount: pdf.numPages,
    pages,
  };
}
