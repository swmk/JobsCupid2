import { z } from 'zod';

// Zod schemas for validation
export const SkillSchema = z.object({
  name: z.string(),
  category: z.enum(['technical', 'soft', 'language', 'other']),
  proficiency: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
});

export const ExperienceSchema = z.object({
  title: z.string(),
  company: z.string(),
  location: z.string().optional(),
  startDate: z.string(),
  endDate: z.string().optional(),
  current: z.boolean().default(false),
  description: z.string().optional(),
  achievements: z.array(z.string()).default([]),
});

export const EducationSchema = z.object({
  degree: z.string(),
  field: z.string(),
  institution: z.string(),
  graduationDate: z.string().optional(),
  gpa: z.string().optional(),
});

export const CertificationSchema = z.object({
  name: z.string(),
  issuer: z.string(),
  dateObtained: z.string().optional(),
  expiryDate: z.string().optional(),
});

export const ParsedResumeSchema = z.object({
  personalInfo: z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    linkedIn: z.string().optional(),
  }).optional(),
  summary: z.string().optional(),
  skills: z.array(SkillSchema).default([]),
  experience: z.array(ExperienceSchema).default([]),
  education: z.array(EducationSchema).default([]),
  certifications: z.array(CertificationSchema).default([]),
  yearsOfExperience: z.number().default(0),
});

// TypeScript types derived from schemas
export type Skill = z.infer<typeof SkillSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type ParsedResume = z.infer<typeof ParsedResumeSchema>;

// Resume API types
export interface Resume {
  id: string;
  fileName: string;
  filePath: string;
  rawText: string | null;
  parsedData: ParsedResume | null;
  uploadedAt: Date;
}

export interface UploadResponse {
  resumeId: string;
  fileName: string;
  rawText: string;
}

export interface ParseResponse {
  resumeId: string;
  parsedData: ParsedResume;
}
