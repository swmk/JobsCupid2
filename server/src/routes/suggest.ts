import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateSuggestions } from '../services/suggestions/suggester.js';
import {
  SuggestionResponse,
  NotFoundError,
  ValidationError,
  ParsedResume,
  Job,
  MatchResult,
  CategoryScores,
} from '@jobscupid/shared';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

const suggestRequestSchema = z.object({
  resumeId: z.string().uuid(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { resumeId } = suggestRequestSchema.parse(req.body);

    // Fetch resume
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }

    if (!resume.parsedData) {
      throw new ValidationError('Resume has not been parsed yet');
    }

    const parsedResume = JSON.parse(resume.parsedData) as ParsedResume;

    // Fetch top 3 job matches
    const matches = await prisma.jobMatch.findMany({
      where: { resumeId },
      orderBy: { overallScore: 'desc' },
      take: 3,
      include: { job: true },
    });

    if (matches.length === 0) {
      throw new ValidationError('No job matches found. Please run matching first.');
    }

    console.log(`Generating suggestions based on ${matches.length} top matches...`);

    // Convert to MatchResult format
    const topMatches: MatchResult[] = matches.map((match) => ({
      id: match.id,
      resumeId: match.resumeId,
      jobId: match.jobId,
      overallScore: match.overallScore,
      categoryScores: JSON.parse(match.categoryScores) as CategoryScores,
      matchingSkills: JSON.parse(match.matchingSkills) as string[],
      missingSkills: JSON.parse(match.missingSkills) as string[],
      explanation: match.explanation,
      job: {
        id: match.job.id,
        title: match.job.title,
        company: match.job.company,
        location: match.job.location,
        description: match.job.description,
        requirements: JSON.parse(match.job.requirements),
        industry: match.job.industry,
        level: match.job.level as 'entry' | 'mid' | 'senior' | 'lead' | 'executive',
        salary: match.job.salary || undefined,
        isActive: match.job.isActive,
        postedAt: match.job.postedAt,
      },
    }));

    // Generate suggestions
    const suggestions = await generateSuggestions(parsedResume, topMatches);

    const response: SuggestionResponse = {
      resumeId,
      suggestions,
      basedOnMatches: matches.length,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
