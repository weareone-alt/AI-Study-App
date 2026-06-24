export async function extractPdfText(buffer: Buffer): Promise<string> {
  // Use direct lib import to bypass pdf-parse's debug-mode bug
  // (main index.js tries to read a test PDF when module.parent is null)
  const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
  const result = await pdfParse(buffer);
  return result.text;
}
