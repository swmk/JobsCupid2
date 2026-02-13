import { ParsedResume, Job, JobMatch, CategoryScores } from '@jobscupid/shared';
import { sendClaudeMessageWithJSON } from '../ai/claude.js';
import {
  JOB_MATCHING_SYSTEM_PROMPT,
  buildJobMatchingPrompt,
} from '../ai/prompts.js';
import { batchArray } from '../../utils/retry.js';
import { fallbackMatcher } from './fallback-matcher.js';

interface MatchInput {
  jobId: string;
  overallScore: number;
  categoryScores: CategoryScores;
  matchingSkills: string[];
  missingSkills: string[];
  explanation: string;
}

const BATCH_SIZE = 10;

export async function matchResumeToJobs(
  resume: ParsedResume,
  jobs: Job[]
): Promise<Omit<JobMatch, 'id' | 'resumeId' | 'createdAt'>[]> {
  if (jobs.length === 0) {
    return [];
  }

  try {
    // Batch jobs into groups of 10
    const jobBatches = batchArray(jobs, BATCH_SIZE);
    const allMatches: Omit<JobMatch, 'id' | 'resumeId' | 'createdAt'>[] = [];

    for (let i = 0; i < jobBatches.length; i++) {
      const batch = jobBatches[i];
      console.log(`Processing batch ${i + 1}/${jobBatches.length} (${batch.length} jobs)`);

      try {
        const batchMatches = await matchBatch(resume, batch);
        allMatches.push(...batchMatches);
      } catch (error) {
        console.warn(`Batch ${i + 1} failed with Claude, using fallback:`, error);
        // Fallback for this batch
        const fallbackMatches = batch.map((job) => fallbackMatcher(resume, job));
        allMatches.push(...fallbackMatches);
      }
    }

    return allMatches;
  } catch (error) {
    console.error('All batches failed, using complete fallback:', error);
    return jobs.map((job) => fallbackMatcher(resume, job));
  }
}

async function matchBatch(
  resume: ParsedResume,
  jobs: Job[]
): Promise<Omit<JobMatch, 'id' | 'resumeId' | 'createdAt'>[]> {
  const jobsForMatching = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    company: job.company,
    description: job.description,
    requirements: job.requirements,
    industry: job.industry,
    level: job.level,
  }));

  const { data } = await sendClaudeMessageWithJSON<MatchInput[]>(
    [
      {
        role: 'user',
        content: buildJobMatchingPrompt(resume, jobsForMatching),
      },
    ],
    {
      system: JOB_MATCHING_SYSTEM_PROMPT,
      temperature: 0.3,
      maxTokens: 8192,
    }
  );

  // Convert to JobMatch format
  return data.map((match) => ({
    jobId: match.jobId,
    overallScore: Math.min(100, Math.max(0, match.overallScore)),
    categoryScores: match.categoryScores,
    matchingSkills: match.matchingSkills,
    missingSkills: match.missingSkills,
    explanation: match.explanation,
  }));
}
