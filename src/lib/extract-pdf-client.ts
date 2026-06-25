import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

let workerInitialized = false;

const MAX_PAGES = 500;

function initWorker() {
  if (workerInitialized) return;
  try {
    GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();
  } catch {
    GlobalWorkerOptions.workerSrc = "";
  }
  workerInitialized = true;
}

async function extractPages(data: ArrayBuffer): Promise<string[]> {
  const pdf = await getDocument({ data }).promise;
  const pageCount = Math.min(pdf.numPages, MAX_PAGES);
  const pages: string[] = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .filter((item) => "str" in item)
      .map((item) => (item as { str: string }).str)
      .join(" ");
    pages.push(text);
  }

  if (pdf.numPages > MAX_PAGES) {
    pages.push(`\n[Note: Only the first ${MAX_PAGES} of ${pdf.numPages} pages were extracted.]`);
  }

  return pages;
}

export async function extractPdfTextClient(file: File): Promise<string> {
  initWorker();

  const buffer = await file.arrayBuffer();

  try {
    const pages = await extractPages(buffer);
    return pages.join("\n\n");
  } catch {
    // Worker failed (common on iOS Safari) — retry without worker
    GlobalWorkerOptions.workerSrc = "";
    try {
      const pages = await extractPages(buffer);
      return pages.join("\n\n");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("password")) {
        throw new Error("This PDF is password-protected. Please remove the password and try again.");
      }
      throw new Error("Could not read this PDF. The file may be corrupted or in an unsupported format.");
    }
  }
}
