import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createOpenAI } = vi.hoisted(() => ({ createOpenAI: vi.fn() }));

vi.mock('@ai-sdk/openai', () => ({ createOpenAI }));

import { getAIModel } from './ai';

describe('getAIModel', () => {
  beforeEach(() => {
    createOpenAI.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('passes AI_BASE_URL and AI_API_KEY to createOpenAI', () => {
    const provider = vi.fn().mockReturnValue('model');
    createOpenAI.mockReturnValue(provider);
    vi.stubEnv('AI_BASE_URL', 'https://ai.example.com/v1');
    vi.stubEnv('AI_API_KEY', 'test-key');
    vi.stubEnv('AI_MODEL', 'custom/model');

    expect(getAIModel()).toBe('model');
    expect(createOpenAI).toHaveBeenCalledWith({
      baseURL: 'https://ai.example.com/v1',
      apiKey: 'test-key',
    });
    expect(provider).toHaveBeenCalledWith('custom/model');
  });

  it('falls back to the default model when AI_MODEL is unset', () => {
    const provider = vi.fn().mockReturnValue('model');
    createOpenAI.mockReturnValue(provider);
    vi.stubEnv('AI_MODEL', '');

    expect(getAIModel()).toBe('model');
    expect(provider).toHaveBeenCalledWith('opencode-zen/deepseek-v4.1-flash');
  });
});
