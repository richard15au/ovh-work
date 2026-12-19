import { createOpenAI } from '@ai-sdk/openai';

const DEFAULT_MODEL = 'opencode-zen/deepseek-v4.1-flash';

/**
 * Returns the language model used by the chat route. Configuration is read on
 * every call so the same build works in every environment.
 */
export function getAIModel() {
  const openai = createOpenAI({
    baseURL: process.env.AI_BASE_URL,
    apiKey: process.env.AI_API_KEY,
  });

  return openai(process.env.AI_MODEL || DEFAULT_MODEL);
}
