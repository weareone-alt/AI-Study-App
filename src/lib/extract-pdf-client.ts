import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

const MAX_PAGES = 500;
const WORKER_CDN = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.0.227/build/pdf.worker.min.mjs";

let workerReady = false;

function ensureWorker() {
  if (workerReady) return;
  try {
    const localUrl = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();
    GlobalWorkerOptions.workerSrc = localUrl;
  } catch {
    GlobalWorkerOptions.workerSrc = WORKER_CDN;
  }
  workerReady = true;
}

function readFileAsUint8Array(file: File): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result));
      } else {
        reject(new Error("Failed to read file"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsArrayBuffer(file);
  });
}

async function extractPages(data: Uint8Array): Promise<string[]> {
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
  ensureWorker();
  const data = await readFileAsUint8Array(file);

  try {
    const pages = await extractPages(data);
    const result = pages.join("\n\n");
    if (!result.trim()) {
      throw new Error("No text found — this may be a scanned document or image-only PDF.");
    }
    return result;
  } catch (e) {
    // If local worker failed, retry with CDN worker
    if (GlobalWorkerOptions.workerSrc !== WORKER_CDN) {
      GlobalWorkerOptions.workerSrc = WORKER_CDN;
      try {
        const pages = await extractPages(data);
        const result = pages.join("\n\n");
        if (!result.trim()) {
          throw new Error("No text found — this may be a scanned document or image-only PDF.");
        }
        return result;
      } catch (retryErr) {
        e = retryErr;
      }
    }

    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("password")) {
      throw new Error("This PDF is password-protected. Please remove the password and try again.");
    }
    if (msg.includes("No text found")) {
      throw new Error(msg);
    }
    throw new Error("Could not read this PDF. The file may be corrupted or in an unsupported format.");
  }
}
