import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env.js';
import { withRetry } from '../../utils/retry.js';

const client = new Anthropic({
  apiKey: env.ANTHROPIC_API_KEY,
});

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeResponse {
  content: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
}

export async function sendClaudeMessage(
  messages: ClaudeMessage[],
  options: {
    system?: string;
    temperature?: number;
    maxTokens?: number;
  } = {}
): Promise<ClaudeResponse> {
  const { system, temperature = 0.3, maxTokens = 4096 } = options;

  return withRetry(
    async () => {
      const response = await client.messages.create({
        model: env.CLAUDE_MODEL,
        max_tokens: maxTokens,
        temperature,
        system,
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
      });

      const textContent = response.content.find((block) => block.type === 'text');
      if (!textContent || textContent.type !== 'text') {
        throw new Error('No text content in Claude response');
      }

      return {
        content: textContent.text,
        usage: {
          input_tokens: response.usage.input_tokens,
          output_tokens: response.usage.output_tokens,
        },
      };
    },
    {
      maxAttempts: 3,
      initialDelayMs: 1000,
      maxDelayMs: 10000,
    }
  );
}

export async function sendClaudeMessageWithJSON<T>(
  messages: ClaudeMessage[],
  options: {
    system?: string;
    temperature?: number;
    maxTokens?: number;
  } = {}
): Promise<{ data: T; usage?: { input_tokens: number; output_tokens: number } }> {
  const response = await sendClaudeMessage(messages, options);

  try {
    // Extract JSON from markdown code blocks if present
    let jsonText = response.content.trim();
    const jsonMatch = jsonText.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    }

    const data = JSON.parse(jsonText) as T;
    return { data, usage: response.usage };
  } catch (error) {
    console.error('Failed to parse Claude JSON response:', response.content);
    throw new Error('Claude returned invalid JSON');
  }
}
