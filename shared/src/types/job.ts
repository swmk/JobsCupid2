import { z } from 'zod';

// Zod schemas for validation
export const JobRequirementsSchema = z.object({
  requiredSkills: z.array(z.string()).default([]),
  preferredSkills: z.array(z.string()).default([]),
  minYearsExperience: z.number().default(0),
  maxYearsExperience: z.number().optional(),
  education: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
});

export const JobSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  description: z.string(),
  requirements: JobRequirementsSchema,
  industry: z.string(),
  level: z.enum(['entry', 'mid', 'senior', 'lead', 'executive']),
  salary: z.string().optional(),
  isActive: z.boolean().default(true),
  postedAt: z.date().optional(),
});

// TypeScript types
export type JobRequirements = z.infer<typeof JobRequirementsSchema>;
export type Job = z.infer<typeof JobSchema>;

export interface JobListResponse {
  jobs: Job[];
  total: number;
}
