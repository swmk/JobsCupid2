import pdfParse from 'pdf-parse';
import fs from 'fs/promises';
import { AppError } from '@jobscupid/shared';

export async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const pdfData = await pdfParse(dataBuffer);

    if (!pdfData.text || pdfData.text.trim().length === 0) {
      throw new AppError(422, 'PDF file appears to be empty or contains no extractable text');
    }

    // Clean up extracted text
    const cleanedText = pdfData.text
      .replace(/\r\n/g, '\n') // Normalize line endings
      .replace(/\n{3,}/g, '\n\n') // Remove excessive newlines
      .trim();

    return cleanedText;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('PDF extraction error:', error);
    throw new AppError(422, 'Failed to extract text from PDF file. The file may be corrupted or password-protected.');
  }
}
