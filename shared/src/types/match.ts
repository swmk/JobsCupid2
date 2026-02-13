import { z } from 'zod';
import { Job } from './job';

// Zod schemas for validation
export const CategoryScoresSchema = z.object({
  skills: z.number().min(0).max(100),
  experience: z.number().min(0).max(100),
  level: z.number().min(0).max(100),
  education: z.number().min(0).max(100),
  domain: z.number().min(0).max(100),
});

export const JobMatchSchema = z.object({
  id: z.string(),
  resumeId: z.string(),
  jobId: z.string(),
  overallScore: z.number().min(0).max(100),
  categoryScores: CategoryScoresSchema,
  matchingSkills: z.array(z.string()).default([]),
  missingSkills: z.array(z.string()).default([]),
  explanation: z.string(),
  createdAt: z.date().optional(),
});

// TypeScript types
export type CategoryScores = z.infer<typeof CategoryScoresSchema>;
export type JobMatch = z.infer<typeof JobMatchSchema>;

// Match result with job details
export interface MatchResult extends JobMatch {
  job: Job;
}

export interface MatchResponse {
  resumeId: string;
  matches: MatchResult[];
  totalMatches: number;
}

// Match request filters
export interface MatchFilters {
  minScore?: number;
  maxScore?: number;
  industries?: string[];
  levels?: string[];
  sortBy?: 'score' | 'date';
  sortOrder?: 'asc' | 'desc';
}
