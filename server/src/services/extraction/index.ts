import { extractTextFromPDF } from './pdf-extractor.js';
import { extractTextFromDOCX } from './docx-extractor.js';
import { AppError } from '@jobscupid/shared';

export async function extractText(filePath: string, fileType: 'pdf' | 'docx'): Promise<string> {
  switch (fileType) {
    case 'pdf':
      return extractTextFromPDF(filePath);
    case 'docx':
      return extractTextFromDOCX(filePath);
    default:
      throw new AppError(400, `Unsupported file type: ${fileType}`);
  }
}

export { extractTextFromPDF, extractTextFromDOCX };
