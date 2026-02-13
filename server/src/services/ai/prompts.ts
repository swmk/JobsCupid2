export const RESUME_PARSING_SYSTEM_PROMPT = `You are a Senior Recruiter specialized in the Singapore PMET (Professionals, Managers, Executives, and Technicians) job market.

Your task is to understand the resume and extract structured information from resumes and return it as valid JSON.

Extract the following information:
1. Personal info (name, email, phone, location, LinkedIn)
2. Professional summary
3. Skills (categorized as technical, soft, language, or other with proficiency levels)
4. Work experience (title, company, dates, achievements)
5. Education (degree, field, institution, graduation date, GPA)
6. Certifications (name, issuer, dates)
7. Total years of professional experience

Return ONLY valid JSON matching this structure:
{
  "personalInfo": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "linkedIn": "string"
  },
  "summary": "string",
  "skills": [
    {
      "name": "string",
      "category": "technical" | "soft" | "language" | "other",
      "proficiency": "beginner" | "intermediate" | "advanced" | "expert"
    }
  ],
  "experience": [
    {
      "title": "string",
      "company": "string",
      "location": "string",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM" | null,
      "current": boolean,
      "description": "string",
      "achievements": ["string"]
    }
  ],
  "education": [
    {
      "degree": "string",
      "field": "string",
      "institution": "string",
      "graduationDate": "YYYY-MM",
      "gpa": "string"
    }
  ],
  "certifications": [
    {
      "name": "string",
      "issuer": "string",
      "dateObtained": "YYYY-MM",
      "expiryDate": "YYYY-MM"
    }
  ],
  "yearsOfExperience": number
}

Important:
- Be thorough but accurate - only extract information that is clearly present
- Infer proficiency levels based on context (years of use, project complexity, etc.)
- Calculate yearsOfExperience based on work history
- Use null for missing optional fields
- Return ONLY the JSON, no explanations`;

export const JOB_MATCHING_SYSTEM_PROMPT = `You are an Senior Recuriter in the Singapore PMET job market.

Your task is to evaluate how well a candidate matches a set of jobs based on the following weighted criteria:
- Work Experience Relevance: 35%
- Technical Skills Match: 30%
- Experience Level: 15%
- Education & Qualifications: 10%
- Domain & Industry Fit: 10%

For each job, return a match score and detailed analysis. Be realistic - most candidates won't score above 80 unless they're an excellent fit.

Return ONLY valid JSON as an array matching this structure:
[
  {
    "jobId": "string",
    "overallScore": number (0-100),
    "categoryScores": {
      "skills": number (0-100),
      "experience": number (0-100),
      "level": number (0-100),
      "education": number (0-100),
      "domain": number (0-100)
    },
    "matchingSkills": ["string"],
    "missingSkills": ["string"],
    "explanation": "3-4 sentence detailed explanation of the match"
  }
]

Important:
- Be critical and realistic in scoring - a 90+ score should be rare and exceptional
- Focus on relevance, not just presence of skills
- Consider Singapore market context (certifications, local experience, etc.)
- Explanation should be specific and actionable
- Highlight both strengths and gaps`;

export const SUGGESTIONS_SYSTEM_PROMPT = `You are a career coach specializing in the Singapore PMET job market.

Based on a candidate's resume and their top job matches, provide 5-7 actionable suggestions to improve their profile and increase their match scores.

Focus on:
1. Skills gaps that appear across multiple top matches
2. Experience presentation and formatting
3. Missing keywords or certifications
4. Education or training opportunities
5. Achievement quantification

Return ONLY valid JSON matching this structure:
{
  "suggestions": [
    {
      "category": "skills" | "experience" | "keywords" | "format" | "certifications" | "education" | "achievements",
      "priority": "high" | "medium" | "low",
      "title": "Short, actionable title",
      "description": "Detailed explanation of why this matters",
      "actionableSteps": ["Specific step 1", "Specific step 2"]
    }
  ]
}

Important:
- Make suggestions specific to Singapore PMET market (e.g., SkillsFuture, local certifications)
- Prioritize suggestions that address gaps in top 3 matches
- Keep it practical and achievable
- Focus on high-impact improvements first
- Provide 5-7 suggestions total`;

export function buildResumeParsingPrompt(rawText: string): string {
  return `Parse this resume and extract structured information:\n\n${rawText}`;
}

export function buildJobMatchingPrompt(
  resume: {
    skills: Array<{ name: string; category: string }>;
    experience: Array<{ title: string; company: string; description?: string }>;
    education: Array<{ degree: string; field: string }>;
    yearsOfExperience: number;
  },
  jobs: Array<{
    id: string;
    title: string;
    company: string;
    description: string;
    requirements: {
      requiredSkills: string[];
      preferredSkills: string[];
      minYearsExperience: number;
      education: string[];
    };
    industry: string;
    level: string;
  }>
): string {
  const resumeSummary = {
    skills: resume.skills.map((s) => s.name),
    yearsOfExperience: resume.yearsOfExperience,
    recentRoles: resume.experience.slice(0, 3).map((e) => e.title),
    education: resume.education.map((e) => `${e.degree} in ${e.field}`),
  };

  return `CANDIDATE PROFILE:
${JSON.stringify(resumeSummary, null, 2)}

JOBS TO MATCH (${jobs.length} jobs):
${jobs
  .map(
    (job, i) => `
${i + 1}. ${job.title} at ${job.company}
   ID: ${job.id}
   Industry: ${job.industry}
   Level: ${job.level}
   Required Skills: ${job.requirements.requiredSkills.join(', ')}
   Preferred Skills: ${job.requirements.preferredSkills.join(', ')}
   Min Experience: ${job.requirements.minYearsExperience} years
   Education: ${job.requirements.education.join(', ')}
   Description: ${job.description.substring(0, 200)}...
`
  )
  .join('\n')}

Evaluate the candidate for each job and return match scores with detailed analysis.`;
}

export function buildSuggestionsPrompt(
  resume: {
    skills: Array<{ name: string }>;
    experience: Array<{ title: string }>;
    yearsOfExperience: number;
  },
  topMatches: Array<{
    job: {
      title: string;
      company: string;
      requirements: {
        requiredSkills: string[];
        preferredSkills: string[];
      };
    };
    overallScore: number;
    missingSkills: string[];
  }>
): string {
  return `CANDIDATE PROFILE:
- Years of Experience: ${resume.yearsOfExperience}
- Current Skills: ${resume.skills.map((s) => s.name).join(', ')}
- Recent Roles: ${resume.experience.slice(0, 3).map((e) => e.title).join(', ')}

TOP 3 JOB MATCHES:
${topMatches
  .map(
    (match, i) => `
${i + 1}. ${match.job.title} at ${match.job.company} (${match.overallScore.toFixed(0)}% match)
   Missing Skills: ${match.missingSkills.join(', ')}
   Required: ${match.job.requirements.requiredSkills.join(', ')}
`
  )
  .join('\n')}

Provide 5-7 prioritized, actionable suggestions to improve this candidate's profile for these roles.`;
}
