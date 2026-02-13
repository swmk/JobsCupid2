import { ParsedResume, Suggestion, MatchResult } from '@jobscupid/shared';
import { sendClaudeMessageWithJSON } from '../ai/claude.js';
import {
  SUGGESTIONS_SYSTEM_PROMPT,
  buildSuggestionsPrompt,
} from '../ai/prompts.js';

interface SuggestionsResponse {
  suggestions: Suggestion[];
}

export async function generateSuggestions(
  resume: ParsedResume,
  topMatches: MatchResult[]
): Promise<Suggestion[]> {
  if (topMatches.length === 0) {
    return [];
  }

  try {
    // Take top 3 matches for context
    const top3 = topMatches.slice(0, 3);

    const { data } = await sendClaudeMessageWithJSON<SuggestionsResponse>(
      [
        {
          role: 'user',
          content: buildSuggestionsPrompt(
            {
              skills: resume.skills,
              experience: resume.experience,
              yearsOfExperience: resume.yearsOfExperience,
            },
            top3.map((match) => ({
              job: match.job,
              overallScore: match.overallScore,
              missingSkills: match.missingSkills,
            }))
          ),
        },
      ],
      {
        system: SUGGESTIONS_SYSTEM_PROMPT,
        temperature: 0.4,
        maxTokens: 4096,
      }
    );

    return data.suggestions;
  } catch (error) {
    console.error('Failed to generate suggestions with Claude:', error);

    // Return fallback suggestions
    return generateFallbackSuggestions(topMatches);
  }
}

function generateFallbackSuggestions(topMatches: MatchResult[]): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Collect all missing skills from top 3 matches
  const allMissingSkills = new Set<string>();
  topMatches.slice(0, 3).forEach((match) => {
    match.missingSkills.forEach((skill) => allMissingSkills.add(skill));
  });

  if (allMissingSkills.size > 0) {
    const topMissingSkills = Array.from(allMissingSkills).slice(0, 5);
    suggestions.push({
      category: 'skills',
      priority: 'high',
      title: 'Develop in-demand technical skills',
      description: `Multiple top job matches require skills you don't currently have: ${topMissingSkills.join(', ')}. Acquiring these skills would significantly improve your match scores.`,
      actionableSteps: [
        'Enroll in online courses (Coursera, Udemy, SkillsFuture)',
        'Complete hands-on projects to build practical experience',
        'Add these skills to your resume once proficient',
      ],
    });
  }

  suggestions.push({
    category: 'format',
    priority: 'medium',
    title: 'Optimize resume formatting',
    description:
      'Ensure your resume is ATS-friendly and highlights key achievements with quantifiable metrics.',
    actionableSteps: [
      'Use clear section headers (Experience, Education, Skills)',
      'Quantify achievements with numbers and percentages',
      'Keep formatting simple and avoid graphics or tables',
    ],
  });

  suggestions.push({
    category: 'keywords',
    priority: 'medium',
    title: 'Include industry-relevant keywords',
    description:
      'Incorporate keywords from job descriptions to pass ATS screening and show relevant experience.',
    actionableSteps: [
      'Mirror terminology from target job descriptions',
      'Include both acronyms and full terms (e.g., "ML" and "Machine Learning")',
      'Add industry-specific tools and technologies',
    ],
  });

  return suggestions;
}
