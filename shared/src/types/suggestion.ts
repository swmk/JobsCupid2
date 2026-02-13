import { z } from 'zod';

// Zod schemas for validation
export const SuggestionCategorySchema = z.enum([
  'skills',
  'experience',
  'keywords',
  'format',
  'certifications',
  'education',
  'achievements',
]);

export const SuggestionPrioritySchema = z.enum(['high', 'medium', 'low']);

export const SuggestionSchema = z.object({
  category: SuggestionCategorySchema,
  priority: SuggestionPrioritySchema,
  title: z.string(),
  description: z.string(),
  actionableSteps: z.array(z.string()).default([]),
});

// TypeScript types
export type SuggestionCategory = z.infer<typeof SuggestionCategorySchema>;
export type SuggestionPriority = z.infer<typeof SuggestionPrioritySchema>;
export type Suggestion = z.infer<typeof SuggestionSchema>;

export interface SuggestionResponse {
  resumeId: string;
  suggestions: Suggestion[];
  basedOnMatches: number;
}
