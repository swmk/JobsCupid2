import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { sendClaudeMessage } from '../services/ai/claude.js';
import { ParsedResume, Job, NotFoundError } from '@jobscupid/shared';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

const reviseResumeSchema = z.object({
  resumeId: z.string().uuid(),
  jobId: z.string(),
});

const RESUME_REVISION_SYSTEM_PROMPT = `You are an expert resume writer and career coach. Your task is to REVISE an existing resume to better match a specific job posting.

CRITICAL RULES - YOU MUST FOLLOW THESE:
1. BUILD ON TOP of the candidate's actual resume - DO NOT create a new resume from scratch
2. PRESERVE ALL FACTS: Keep exact job titles, company names, dates, degrees, and institutions
3. DO NOT fabricate, invent, or add experiences, skills, or qualifications the candidate doesn't have
4. DO NOT change employment dates, company names, or educational credentials
5. ONLY rephrase, restructure, and reorder existing information to highlight job-relevant experience

What You CAN Do:
- Rewrite the professional summary to align with the target role
- Rephrase bullet points to emphasize relevant achievements and skills
- Reorder work experience descriptions to put relevant items first
- Reorder skills list to prioritize job-relevant skills
- Add relevant keywords from the job description where they naturally fit
- Quantify achievements using the candidate's actual experience
- Reorganize sections to highlight the most relevant information first

What You CANNOT Do:
- Add jobs, companies, or experience the candidate never had
- Change dates, company names, job titles, or educational institutions
- Invent skills, certifications, or qualifications
- Add projects the candidate didn't work on

Output Format:
Return a complete, professionally formatted resume in markdown that is clearly based on the candidate's actual background, just optimized for this specific job.`;

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { resumeId, jobId } = reviseResumeSchema.parse(req.body);

    // Fetch resume
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || !resume.parsedData) {
      throw new NotFoundError('Resume not found or not parsed');
    }

    // Fetch job match to get job details
    const jobMatch = await prisma.jobMatch.findFirst({
      where: {
        resumeId,
        jobId,
      },
    });

    if (!jobMatch) {
      throw new NotFoundError('Job match not found');
    }

    const parsedResume = JSON.parse(resume.parsedData) as ParsedResume;

    // Get job details from database
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundError('Job not found');
    }

    const jobData = {
      title: job.title,
      company: job.company,
      description: job.description,
      requirements: JSON.parse(job.requirements),
    };

    console.log(`Generating revised resume for ${parsedResume.personalInfo?.name} → ${job.title} at ${job.company}`);

    // Build prompt for Claude
    const prompt = buildResumeRevisionPrompt(parsedResume, jobData, jobMatch);

    // Call Claude to generate revised resume
    const response = await sendClaudeMessage(
      [{ role: 'user', content: prompt }],
      {
        system: RESUME_REVISION_SYSTEM_PROMPT,
        temperature: 0.4,
        maxTokens: 4096,
      }
    );

    res.status(200).json({
      resumeId,
      jobId,
      revisedResume: response.content,
      suggestions: extractSuggestions(jobMatch),
    });
  } catch (error) {
    next(error);
  }
});

function buildResumeRevisionPrompt(
  resume: ParsedResume,
  job: { title: string; company: string; description: string; requirements: any },
  jobMatch: any
): string {
  const matchingSkills = JSON.parse(jobMatch.matchingSkills);
  const missingSkills = JSON.parse(jobMatch.missingSkills);

  return `# Task: Revise Resume for Job Application

## Target Job
**Position:** ${job.title}
**Company:** ${job.company}
**Description:** ${job.description}

**Required Skills:** ${job.requirements.requiredSkills?.join(', ')}
**Preferred Skills:** ${job.requirements.preferredSkills?.join(', ')}
**Required Experience:** ${job.requirements.minYearsExperience}+ years
**Education:** ${job.requirements.education?.join(', ')}

## Current Resume

**Name:** ${resume.personalInfo?.name || 'Not provided'}
**Email:** ${resume.personalInfo?.email || 'Not provided'}
**Phone:** ${resume.personalInfo?.phone || 'Not provided'}
**Location:** ${resume.personalInfo?.location || 'Not provided'}

**Summary:** ${resume.summary || 'Not provided'}

**Experience:**
${resume.experience?.map((exp, idx) => `
${idx + 1}. ${exp.title} at ${exp.company}
   ${exp.startDate} - ${exp.endDate || 'Present'}
   ${exp.description || ''}
   Technologies: ${exp.technologies?.join(', ') || 'None listed'}
`).join('\n') || 'No experience listed'}

**Education:**
${resume.education?.map((edu, idx) => `
${idx + 1}. ${edu.degree} in ${edu.field}
   ${edu.institution}, ${edu.graduationDate || 'In progress'}
`).join('\n') || 'No education listed'}

**Skills:**
- Technical: ${resume.skills?.technical?.join(', ') || 'None listed'}
- Soft: ${resume.skills?.soft?.join(', ') || 'None listed'}

**Certifications:** ${resume.certifications?.join(', ') || 'None'}

**Projects:**
${resume.projects?.map((proj, idx) => `
${idx + 1}. ${proj.name}
   ${proj.description || ''}
   Technologies: ${proj.technologies?.join(', ') || 'None listed'}
`).join('\n') || 'No projects listed'}

## Match Analysis
**Matching Skills (Highlight these!):** ${matchingSkills.join(', ')}
**Missing Skills (Note: DO NOT add these if candidate doesn't have them):** ${missingSkills.join(', ')}
**Overall Match Score:** ${Math.round(jobMatch.overallScore)}%

## Your Task
REVISE the above resume to maximize fit for this ${job.title} position at ${job.company}.

**Requirements:**
1. Use ONLY the information provided in the "Current Resume" section above
2. Keep ALL factual information accurate (dates, companies, titles, degrees)
3. DO NOT invent or fabricate any experience, skills, or qualifications
4. Tailor the resume by:
   - Rewriting the summary to align with the ${job.title} role
   - Rephrasing experience bullet points to emphasize relevant achievements
   - Reordering skills to prioritize the ${matchingSkills.length} matching skills
   - Incorporating relevant keywords from the job description naturally
   - Highlighting relevant projects and technologies

**Output:**
A complete, professional resume in clean markdown format that is clearly the candidate's actual resume, optimized for this specific job application.`;
}

function extractSuggestions(jobMatch: any): string[] {
  const suggestions: string[] = [];
  const matchingSkills = JSON.parse(jobMatch.matchingSkills);
  const missingSkills = JSON.parse(jobMatch.missingSkills);

  if (matchingSkills.length > 0) {
    suggestions.push(`Emphasize your ${matchingSkills.slice(0, 3).join(', ')} skills prominently`);
  }

  if (missingSkills.length > 0) {
    suggestions.push(`Consider learning: ${missingSkills.slice(0, 3).join(', ')}`);
  }

  suggestions.push('Tailor your summary to mention specific job requirements');
  suggestions.push('Use metrics and numbers to quantify achievements');
  suggestions.push('Include relevant keywords from the job description');

  return suggestions;
}

export default router;
