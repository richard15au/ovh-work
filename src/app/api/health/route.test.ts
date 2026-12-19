import { afterEach, describe, expect, it, vi } from 'vitest';

import { GET } from './route';

describe('GET /api/health', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reports ok with nothing configured', async () => {
    vi.stubEnv('AI_API_KEY', '');
    vi.stubEnv('SUPABASE_URL', '');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

    const response = GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      service: 'ovh-work',
      aiConfigured: false,
      supabaseConfigured: false,
    });
  });

  it('reports configured integrations without leaking secrets', async () => {
    vi.stubEnv('AI_API_KEY', 'ai-secret-value');
    vi.stubEnv('SUPABASE_URL', 'https://project.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-secret-value');

    const body = await GET().json();

    expect(body).toEqual({
      ok: true,
      service: 'ovh-work',
      aiConfigured: true,
      supabaseConfigured: true,
    });

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain('ai-secret-value');
    expect(serialized).not.toContain('service-role-secret-value');
    expect(serialized).not.toContain('project.supabase.co');
  });

  it('requires both Supabase values to report supabaseConfigured', async () => {
    vi.stubEnv('AI_API_KEY', '');
    vi.stubEnv('SUPABASE_URL', 'https://project.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

    const body = await GET().json();

    expect(body.supabaseConfigured).toBe(false);
  });
});
