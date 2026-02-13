import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import { upload } from '../middleware/upload.js';
import { extractText } from '../services/extraction/index.js';
import { validateFileByMagicNumber, getFileExtension } from '../utils/file-validation.js';
import { UploadResponse, ValidationError } from '@jobscupid/shared';

const router = Router();
const prisma = new PrismaClient();

router.post(
  '/',
  upload.single('resume'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new ValidationError('No file uploaded');
      }

      const file = req.file;
      const fileExtension = getFileExtension(file.originalname) as 'pdf' | 'docx';

      // Validate file by magic number
      const buffer = await fs.readFile(file.path);
      validateFileByMagicNumber(buffer, fileExtension);

      // Set restrictive file permissions
      await fs.chmod(file.path, 0o600);

      // Extract text from file
      console.log(`Extracting text from ${fileExtension.toUpperCase()} file...`);
      const rawText = await extractText(file.path, fileExtension);

      if (!rawText || rawText.length < 50) {
        throw new ValidationError(
          'Extracted text is too short. Please ensure the resume contains readable text.'
        );
      }

      // Create resume record in database
      const resume = await prisma.resume.create({
        data: {
          fileName: file.originalname,
          filePath: file.path,
          rawText,
          parsedData: null,
        },
      });

      const response: UploadResponse = {
        resumeId: resume.id,
        fileName: resume.fileName,
        rawText: resume.rawText || '',
      };

      res.status(201).json(response);
    } catch (error) {
      // Clean up uploaded file on error
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => {});
      }
      next(error);
    }
  }
);

export default router;
