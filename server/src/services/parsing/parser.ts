import { ParsedResume, ParsedResumeSchema } from '@jobscupid/shared';
import { sendClaudeMessageWithJSON } from '../ai/claude.js';
import {
  RESUME_PARSING_SYSTEM_PROMPT,
  buildResumeParsingPrompt,
} from '../ai/prompts.js';
import { fallbackResumeParser } from './fallback-parser.js';

export async function parseResume(rawText: string): Promise<ParsedResume> {
  try {
    // Try Claude-based parsing first
    const { data } = await sendClaudeMessageWithJSON<ParsedResume>(
      [
        {
          role: 'user',
          content: buildResumeParsingPrompt(rawText),
        },
      ],
      {
        system: RESUME_PARSING_SYSTEM_PROMPT,
        temperature: 0.3,
        maxTokens: 4096,
      }
    );

    // Validate the parsed data
    const validatedData = ParsedResumeSchema.parse(data);

    console.log('✅ Successfully parsed resume with Claude');
    return validatedData;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.warn('Claude parsing failed, falling back to regex parser:', errorMessage);

    // Fallback to basic regex-based parsing
    return fallbackResumeParser(rawText);
  }
}
