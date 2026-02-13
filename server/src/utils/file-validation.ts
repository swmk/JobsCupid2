import { ValidationError } from '@jobscupid/shared';

// Magic numbers for file type detection
const FILE_SIGNATURES = {
  PDF: [0x25, 0x50, 0x44, 0x46], // %PDF
  DOCX: [0x50, 0x4b, 0x03, 0x04], // PK.. (ZIP format)
};

export function validateFileByMagicNumber(buffer: Buffer, expectedType: 'pdf' | 'docx'): void {
  const signature = expectedType === 'pdf' ? FILE_SIGNATURES.PDF : FILE_SIGNATURES.DOCX;

  for (let i = 0; i < signature.length; i++) {
    if (buffer[i] !== signature[i]) {
      throw new ValidationError(
        `Invalid file type. Expected ${expectedType.toUpperCase()} but file signature doesn't match.`
      );
    }
  }
}

export function sanitizeFilename(filename: string): string {
  // Remove path traversal attempts and special characters
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.+/g, '.')
    .substring(0, 255);
}

export function validateFileSize(size: number, maxSize: number): void {
  if (size > maxSize) {
    throw new ValidationError(
      `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`
    );
  }
}

export function getFileExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (!ext || !['pdf', 'docx'].includes(ext)) {
    throw new ValidationError('Invalid file extension. Only PDF and DOCX files are allowed.');
  }
  return ext;
}
