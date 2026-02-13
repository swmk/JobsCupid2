import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { matchResumeToJobs } from '../services/matching/matcher.js';
import { getCombinedJobsForMatching } from '../services/jobs/resume-job-search.js';
import {
  MatchResponse,
  NotFoundError,
  ValidationError,
  ParsedResume,
  Job,
  MatchResult,
} from '@jobscupid/shared';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

const matchRequestSchema = z.object({
  resumeId: z.string().uuid(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { resumeId } = matchRequestSchema.parse(req.body);

    // Fetch resume with parsed data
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

    // TESTING: Database jobs disabled - only using JSearch
    const dbJobs: any[] = []; // Empty array - no database jobs

    // Combine database jobs with JSearch API jobs based on resume
    const { jobs: allJobs, sources } = await getCombinedJobsForMatching(
      parsedResume,
      dbJobs, // Empty - testing JSearch only
      {
        includeJSearch: true, // JSearch enabled for testing
        maxJSearchJobs: 20,
      }
    );

    if (allJobs.length === 0) {
      throw new ValidationError('No active jobs available for matching');
    }

    console.log(`Matching resume to ${allJobs.length} jobs (DB: ${sources.database}, JSearch: ${sources.jsearch})...`);

    // Match resume to jobs (includes both database and JSearch jobs)
    const matches = await matchResumeToJobs(parsedResume, allJobs);

    // Save JSearch jobs to database (upsert to avoid duplicates)
    for (const job of allJobs) {
      await prisma.job.upsert({
        where: { id: job.id },
        update: {}, // Don't update if exists
        create: {
          id: job.id,
          title: job.title,
          company: job.company,
          location: job.location,
          description: job.description,
          requirements: JSON.stringify(job.requirements),
          industry: job.industry || 'Unknown',
          level: job.level || 'mid',
          salary: job.salary,
          isActive: true,
        },
      });
    }

    // Create JobMatch records in database
    await prisma.jobMatch.deleteMany({
      where: { resumeId },
    });

    for (const match of matches) {
      await prisma.jobMatch.create({
        data: {
          resumeId,
          jobId: match.jobId,
          overallScore: match.overallScore,
          categoryScores: JSON.stringify(match.categoryScores),
          matchingSkills: JSON.stringify(match.matchingSkills),
          missingSkills: JSON.stringify(match.missingSkills),
          explanation: match.explanation,
        },
      });
    }

    // Sort matches by overall score (descending)
    const sortedMatches = matches.sort((a, b) => b.overallScore - a.overallScore);

    // Create match results with job details
    const matchResults: MatchResult[] = sortedMatches.map((match) => {
      const job = allJobs.find((j) => j.id === match.jobId)!;
      return {
        id: match.jobId, // Temporary ID (will be replaced by database ID)
        resumeId,
        jobId: match.jobId,
        overallScore: match.overallScore,
        categoryScores: match.categoryScores,
        matchingSkills: match.matchingSkills,
        missingSkills: match.missingSkills,
        explanation: match.explanation,
        job,
      };
    });

    const response: MatchResponse = {
      resumeId,
      matches: matchResults,
      totalMatches: matchResults.length,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
