import { Job, JobRequirements } from '@jobscupid/shared';
import { JSearchJob } from './jsearch.js';

/**
 * Converts a JSearch job to the internal Job format
 */
export function convertJSearchJobToJob(jsearchJob: JSearchJob): Job & { source: string; sourceUrl?: string } {
  // Determine job level based on title and experience requirements
  const jobLevel = determineJobLevel(
    jsearchJob.job_title,
    jsearchJob.job_required_experience?.required_experience_in_months
  );

  // Extract required and preferred skills
  const requiredSkills = jsearchJob.job_required_skills || [];
  const preferredSkills = extractPreferredSkills(jsearchJob.job_highlights?.Qualifications);

  // Extract education requirements
  const education = extractEducationRequirements(jsearchJob.job_required_education);

  // Determine experience requirements
  const experienceMonths = jsearchJob.job_required_experience?.required_experience_in_months || 0;
  const minYearsExperience = Math.floor(experienceMonths / 12);

  // Build requirements object
  const requirements: JobRequirements = {
    requiredSkills,
    preferredSkills,
    minYearsExperience,
    education,
    certifications: [],
  };

  // Format location
  const location = formatLocation(jsearchJob);

  // Format salary
  const salary = formatSalary(jsearchJob);

  return {
    id: jsearchJob.job_id,
    title: jsearchJob.job_title,
    company: jsearchJob.employer_name,
    location,
    description: jsearchJob.job_description,
    requirements,
    industry: jsearchJob.employer_company_type || 'Not specified',
    level: jobLevel,
    salary,
    isActive: true,
    postedAt: new Date(jsearchJob.job_posted_at_datetime_utc),
    source: jsearchJob.job_publisher, // e.g., "LinkedIn", "JobStreet", "Indeed"
    sourceUrl: jsearchJob.job_apply_link, // Direct link to job posting
  };
}

/**
 * Determines job level based on title and experience
 */
function determineJobLevel(
  title: string,
  experienceMonths?: number
): 'entry' | 'mid' | 'senior' | 'lead' | 'executive' {
  const lowerTitle = title.toLowerCase();

  // Check for explicit level indicators in title
  if (
    lowerTitle.includes('ceo') ||
    lowerTitle.includes('cto') ||
    lowerTitle.includes('cfo') ||
    lowerTitle.includes('vp') ||
    lowerTitle.includes('vice president') ||
    lowerTitle.includes('director')
  ) {
    return 'executive';
  }

  if (
    lowerTitle.includes('lead') ||
    lowerTitle.includes('principal') ||
    lowerTitle.includes('staff') ||
    lowerTitle.includes('architect')
  ) {
    return 'lead';
  }

  if (
    lowerTitle.includes('senior') ||
    lowerTitle.includes('sr.') ||
    lowerTitle.includes('sr ')
  ) {
    return 'senior';
  }

  if (
    lowerTitle.includes('junior') ||
    lowerTitle.includes('jr.') ||
    lowerTitle.includes('jr ') ||
    lowerTitle.includes('entry') ||
    lowerTitle.includes('intern') ||
    lowerTitle.includes('graduate')
  ) {
    return 'entry';
  }

  // Use experience requirements as fallback
  if (experienceMonths !== undefined) {
    const years = experienceMonths / 12;
    if (years === 0) return 'entry';
    if (years <= 3) return 'mid';
    if (years <= 7) return 'senior';
    return 'lead';
  }

  // Default to mid-level if no clear indicators
  return 'mid';
}

/**
 * Extracts preferred skills from qualifications highlights
 */
function extractPreferredSkills(qualifications?: string[]): string[] {
  if (!qualifications) return [];

  const preferredKeywords = ['preferred', 'nice to have', 'plus', 'bonus'];
  const skills: string[] = [];

  for (const qual of qualifications) {
    const lowerQual = qual.toLowerCase();
    if (preferredKeywords.some((keyword) => lowerQual.includes(keyword))) {
      // Extract potential skill names (simple heuristic)
      const words = qual.split(/[,;:]/).map((w) => w.trim());
      skills.push(...words.filter((w) => w.length > 2 && w.length < 50));
    }
  }

  return skills;
}

/**
 * Extracts education requirements
 */
function extractEducationRequirements(education?: {
  postgraduate_degree: boolean;
  professional_certification: boolean;
  high_school: boolean;
  associates_degree: boolean;
  bachelors_degree: boolean;
  degree_mentioned: boolean;
  degree_preferred: boolean;
  professional_certification_mentioned: boolean;
}): string[] {
  if (!education) return [];

  const requirements: string[] = [];

  if (education.postgraduate_degree) {
    requirements.push("Master's Degree", "PhD");
  } else if (education.bachelors_degree) {
    requirements.push("Bachelor's Degree");
  } else if (education.associates_degree) {
    requirements.push("Associate's Degree");
  } else if (education.high_school) {
    requirements.push('High School Diploma');
  }

  if (education.professional_certification) {
    requirements.push('Professional Certification');
  }

  return requirements;
}

/**
 * Formats location string
 */
function formatLocation(job: JSearchJob): string {
  if (job.job_is_remote) {
    return 'Remote';
  }

  const parts: string[] = [];
  if (job.job_city) parts.push(job.job_city);
  if (job.job_state) parts.push(job.job_state);
  if (parts.length === 0 && job.job_country) parts.push(job.job_country);

  return parts.join(', ') || 'Not specified';
}

/**
 * Formats salary string
 */
function formatSalary(job: JSearchJob): string | undefined {
  if (!job.job_min_salary && !job.job_max_salary) {
    return undefined;
  }

  const currency = job.job_salary_currency || 'USD';
  const period = job.job_salary_period || 'YEAR';

  if (job.job_min_salary && job.job_max_salary) {
    return `${currency} ${job.job_min_salary.toLocaleString()}-${job.job_max_salary.toLocaleString()} per ${period.toLowerCase()}`;
  } else if (job.job_min_salary) {
    return `${currency} ${job.job_min_salary.toLocaleString()}+ per ${period.toLowerCase()}`;
  } else if (job.job_max_salary) {
    return `Up to ${currency} ${job.job_max_salary.toLocaleString()} per ${period.toLowerCase()}`;
  }

  return undefined;
}
