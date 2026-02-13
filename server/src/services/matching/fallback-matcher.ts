import { ParsedResume, Job, JobMatch, CategoryScores } from '@jobscupid/shared';

export function fallbackMatcher(
  resume: ParsedResume,
  job: Job
): Omit<JobMatch, 'id' | 'resumeId' | 'createdAt'> {
  console.log(`⚠️  Using fallback matcher for job: ${job.title}`);

  const candidateSkills = resume.skills.map((s) => s.name.toLowerCase());
  const requiredSkills = job.requirements.requiredSkills.map((s) => s.toLowerCase());
  const preferredSkills = job.requirements.preferredSkills.map((s) => s.toLowerCase());

  // Calculate skill match
  const matchingRequired = requiredSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.includes(skill) || skill.includes(cs))
  );
  const matchingPreferred = preferredSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.includes(skill) || skill.includes(cs))
  );

  const skillScore = calculateSkillScore(
    matchingRequired.length,
    requiredSkills.length,
    matchingPreferred.length,
    preferredSkills.length
  );

  // Calculate experience score
  const experienceScore = calculateExperienceScore(
    resume.yearsOfExperience,
    job.requirements.minYearsExperience,
    job.requirements.maxYearsExperience
  );

  // Calculate level match score
  const levelScore = calculateLevelScore(resume.yearsOfExperience, job.level);

  // Calculate education score
  const educationScore = calculateEducationScore(resume.education, job.requirements.education);

  // Domain score (simplified)
  const domainScore = 50; // Neutral score as we can't accurately determine domain fit

  // Calculate weighted overall score
  const categoryScores: CategoryScores = {
    skills: skillScore,
    experience: experienceScore,
    level: levelScore,
    education: educationScore,
    domain: domainScore,
  };

  const overallScore =
    skillScore * 0.3 +
    experienceScore * 0.35 +
    levelScore * 0.15 +
    educationScore * 0.1 +
    domainScore * 0.1;

  // Identify matching and missing skills
  const matchingSkills = job.requirements.requiredSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.toLowerCase().includes(skill.toLowerCase()))
  );

  const missingSkills = job.requirements.requiredSkills.filter(
    (skill) => !candidateSkills.some((cs) => cs.toLowerCase().includes(skill.toLowerCase()))
  );

  // Generate basic explanation
  const explanation = generateExplanation(
    job,
    overallScore,
    matchingSkills.length,
    requiredSkills.length,
    resume.yearsOfExperience
  );

  return {
    jobId: job.id,
    overallScore: Math.round(overallScore),
    categoryScores,
    matchingSkills,
    missingSkills,
    explanation,
  };
}

function calculateSkillScore(
  matchingRequired: number,
  totalRequired: number,
  matchingPreferred: number,
  totalPreferred: number
): number {
  if (totalRequired === 0) return 50;

  const requiredScore = (matchingRequired / totalRequired) * 80; // 80% weight
  const preferredScore =
    totalPreferred > 0 ? (matchingPreferred / totalPreferred) * 20 : 0; // 20% weight

  return Math.round(requiredScore + preferredScore);
}

function calculateExperienceScore(
  candidateYears: number,
  minRequired: number,
  maxRequired?: number
): number {
  if (candidateYears < minRequired) {
    return Math.round((candidateYears / minRequired) * 50); // Penalty for under-qualified
  }

  if (maxRequired && candidateYears > maxRequired) {
    const excess = candidateYears - maxRequired;
    return Math.max(60, 100 - excess * 5); // Slight penalty for over-qualified
  }

  return 90; // Perfect fit
}

function calculateLevelScore(candidateYears: number, jobLevel: string): number {
  const levelYears: Record<string, [number, number]> = {
    entry: [0, 2],
    mid: [2, 5],
    senior: [5, 10],
    lead: [8, 15],
    executive: [12, 30],
  };

  const [min, max] = levelYears[jobLevel] || [0, 30];

  if (candidateYears >= min && candidateYears <= max) {
    return 90;
  }

  if (candidateYears < min) {
    return Math.round((candidateYears / min) * 50);
  }

  return 70; // Slightly over-qualified
}

function calculateEducationScore(
  candidateEducation: ParsedResume['education'],
  requiredEducation: string[]
): number {
  if (requiredEducation.length === 0) return 80;
  if (candidateEducation.length === 0) return 30;

  // Simple keyword matching
  const candidateDegrees = candidateEducation
    .map((e) => `${e.degree} ${e.field}`.toLowerCase())
    .join(' ');

  const matches = requiredEducation.filter((req) =>
    candidateDegrees.includes(req.toLowerCase())
  );

  return Math.round((matches.length / requiredEducation.length) * 100);
}

function generateExplanation(
  job: Job,
  score: number,
  matchingSkills: number,
  totalSkills: number,
  yearsExp: number
): string {
  const skillPercentage = Math.round((matchingSkills / totalSkills) * 100);

  if (score >= 75) {
    return `Strong candidate for this ${job.level}-level ${job.title} role. Matches ${matchingSkills}/${totalSkills} (${skillPercentage}%) required skills with ${yearsExp} years of relevant experience. Well-aligned with job requirements.`;
  } else if (score >= 50) {
    return `Moderate fit for this ${job.title} position at ${job.company}. Has ${matchingSkills}/${totalSkills} (${skillPercentage}%) of required skills. Some skill gaps exist that could be addressed through training or experience.`;
  } else {
    return `Limited match for this ${job.level} ${job.title} role. Currently has ${matchingSkills}/${totalSkills} (${skillPercentage}%) of required skills. Significant skill development needed to meet job requirements.`;
  }
}
