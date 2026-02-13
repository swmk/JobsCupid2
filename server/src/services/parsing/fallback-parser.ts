import { ParsedResume } from '@jobscupid/shared';

export function fallbackResumeParser(rawText: string): ParsedResume {
  console.log('⚠️  Using fallback regex-based parser');

  // Basic email extraction
  const emailMatch = rawText.match(/[\w.-]+@[\w.-]+\.\w+/);
  const email = emailMatch ? emailMatch[0] : undefined;

  // Basic phone extraction (Singapore format)
  const phoneMatch = rawText.match(/(?:\+65\s?)?[689]\d{7}/);
  const phone = phoneMatch ? phoneMatch[0] : undefined;

  // Extract sections
  const sections = {
    skills: extractSkillsSection(rawText),
    experience: extractExperienceSection(rawText),
    education: extractEducationSection(rawText),
  };

  // Calculate years of experience
  const yearsOfExperience = calculateYearsOfExperience(sections.experience);

  return {
    personalInfo: {
      email,
      phone,
    },
    summary: undefined,
    skills: sections.skills.map((skill) => ({
      name: skill,
      category: 'technical',
      proficiency: 'intermediate',
    })),
    experience: sections.experience,
    education: sections.education,
    certifications: [],
    yearsOfExperience,
  };
}

function extractSkillsSection(text: string): string[] {
  const skills: string[] = [];

  // Common tech skills
  const techSkills = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'React', 'Node.js',
    'Angular', 'Vue', 'SQL', 'MongoDB', 'AWS', 'Azure', 'Docker',
    'Kubernetes', 'Git', 'HTML', 'CSS', 'REST', 'GraphQL', 'C++',
    'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
  ];

  for (const skill of techSkills) {
    // Escape special regex characters
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    if (regex.test(text)) {
      skills.push(skill);
    }
  }

  return [...new Set(skills)]; // Remove duplicates
}

function extractExperienceSection(text: string): ParsedResume['experience'] {
  const experience: ParsedResume['experience'] = [];

  // Look for common patterns like "Software Engineer at Company (2020-2023)"
  const expRegex = /([\w\s]+)\s+(?:at|@)\s+([\w\s&.,-]+)/gi;
  const matches = text.matchAll(expRegex);

  for (const match of matches) {
    const title = match[1].trim();
    const company = match[2].trim();

    if (title.length > 3 && company.length > 2) {
      experience.push({
        title,
        company,
        startDate: 'Unknown',
        current: false,
        achievements: [],
      });
    }

    if (experience.length >= 5) break; // Limit to 5 entries
  }

  return experience;
}

function extractEducationSection(text: string): ParsedResume['education'] {
  const education: ParsedResume['education'] = [];

  // Look for degree patterns
  const degreePattern = /(Bachelor|Master|PhD|Diploma|Degree)[\w\s]*(in|of)?\s*([\w\s]+)/gi;
  const matches = text.matchAll(degreePattern);

  for (const match of matches) {
    const degree = match[1];
    const field = match[3]?.trim() || 'Unknown';

    education.push({
      degree,
      field,
      institution: 'Unknown',
    });

    if (education.length >= 3) break;
  }

  return education;
}

function calculateYearsOfExperience(experience: ParsedResume['experience']): number {
  // Rough estimation - count number of positions
  return Math.min(experience.length * 2, 20); // Cap at 20 years
}
