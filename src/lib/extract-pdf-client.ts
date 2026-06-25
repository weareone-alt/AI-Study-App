import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

const MAX_PAGES = 500;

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

export async function extractPdfTextClient(file: File): Promise<string> {
  GlobalWorkerOptions.workerSrc = "";

  try {
    const data = await readFileAsUint8Array(file);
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

    const result = pages.join("\n\n");
    if (!result.trim()) {
      throw new Error("No text found — this may be a scanned document or image-only PDF.");
    }
    return result;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("password")) {
      throw new Error("This PDF is password-protected. Please remove the password and try again.");
    }
    if (msg.includes("No text found")) {
      throw new Error(msg);
    }
    throw new Error("Could not read this PDF. The file may be corrupted or in an unsupported format.");
  }
}
