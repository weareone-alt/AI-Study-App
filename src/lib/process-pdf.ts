export async function extractPdfText(buffer: Buffer): Promise<string> {
  // pdf-parse is a CJS module; dynamic import avoids Turbopack ESM resolution issues
  const pdfParse = (await import("pdf-parse")).default;
  const result = await pdfParse(buffer);
  return result.text;
}
