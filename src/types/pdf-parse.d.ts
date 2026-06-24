declare module "pdf-parse/lib/pdf-parse.js" {
  interface PdfResult {
    text: string;
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
  }

  function pdfParse(buffer: Buffer): Promise<PdfResult>;
  export default pdfParse;
}
