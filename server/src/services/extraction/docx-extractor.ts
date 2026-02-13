import mammoth from 'mammoth';
import { AppError } from '@jobscupid/shared';

export async function extractTextFromDOCX(filePath: string): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ path: filePath });

    if (!result.value || result.value.trim().length === 0) {
      throw new AppError(422, 'DOCX file appears to be empty or contains no extractable text');
    }

    if (result.messages && result.messages.length > 0) {
      console.warn('DOCX extraction warnings:', result.messages);
    }

    // Clean up extracted text
    const cleanedText = result.value
      .replace(/\r\n/g, '\n') // Normalize line endings
      .replace(/\n{3,}/g, '\n\n') // Remove excessive newlines
      .trim();

    return cleanedText;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('DOCX extraction error:', error);
    throw new AppError(422, 'Failed to extract text from DOCX file. The file may be corrupted or password-protected.');
  }
}
