import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

let workerInitialized = false;

function initWorker() {
  if (workerInitialized) return;
  GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();
  workerInitialized = true;
}

export async function extractPdfTextClient(file: File): Promise<string> {
  initWorker();

  try {
    const buffer = await file.arrayBuffer();
    const pdf = await getDocument({ data: buffer }).promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .filter((item) => "str" in item)
        .map((item) => (item as { str: string }).str)
        .join(" ");
      pages.push(text);
    }

    return pages.join("\n\n");
  } catch {
    throw new Error("Could not read this PDF. The file may be corrupted or password-protected.");
  }
}
