export async function extractPdfText(buffer: Buffer): Promise<string> {
  // Import the core lib directly — the main index.js has a debug-mode bug
  // that tries to read a test PDF file when module.parent is null (ESM/Turbopack)
  const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
  const result = await pdfParse(buffer);
  return result.text;
}
