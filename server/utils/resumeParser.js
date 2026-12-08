import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

export async function parseResume(fileBuffer) {
  try {
    if (!fileBuffer || fileBuffer.length === 0) {
      throw new Error("Received empty buffer");
    }
    
    // Buffer → Uint8Array conversion
    const uint8Array = new Uint8Array(fileBuffer.buffer, fileBuffer.byteOffset, fileBuffer.length);
    
    const loadingTask = pdfjsLib.getDocument({ data: uint8Array, verbosity: 0 });
    const pdf = await loadingTask.promise;
    
    const pagePromises = Array.from({ length: pdf.numPages }, async (_, index) => {
      const page = await pdf.getPage(index + 1);
      const content = await page.getTextContent();
      return content.items.map((item) => item.str).join(" ");
    });
    
    const pagesText = await Promise.all(pagePromises);
    const fullText = pagesText.join(" ");
    
    return fullText.trim();
  } catch (error) {
    console.error("PDF Parsing error:", error);
    throw new Error("Failed to parse PDF");
  }
}
