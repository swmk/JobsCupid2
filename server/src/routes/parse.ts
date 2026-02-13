import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { parseResume } from '../services/parsing/parser.js';
import { ParseResponse, NotFoundError, ValidationError } from '@jobscupid/shared';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

const parseRequestSchema = z.object({
  resumeId: z.string().uuid(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { resumeId } = parseRequestSchema.parse(req.body);

    // Fetch resume
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }

    if (!resume.rawText) {
      throw new ValidationError('Resume has no extracted text');
    }

    // Parse resume
    console.log(`Parsing resume ${resumeId}...`);
    const parsedData = await parseResume(resume.rawText);

    // Update resume with parsed data
    await prisma.resume.update({
      where: { id: resumeId },
      data: {
        parsedData: JSON.stringify(parsedData),
      },
    });

    const response: ParseResponse = {
      resumeId,
      parsedData,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
