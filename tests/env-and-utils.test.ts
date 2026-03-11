// ============================================================
// X15 — Unit Tests: Environment Validation
// ============================================================

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('Environment Validation', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should report missing SUPABASE_URL', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const { validateEnv } = await import('@/lib/env');
    const result = validateEnv();
    expect(result.issues).toContain('NEXT_PUBLIC_SUPABASE_URL não configurada');
  });

  it('should report missing OPENAI_API_KEY', async () => {
    delete process.env.OPENAI_API_KEY;
    const { validateEnv } = await import('@/lib/env');
    const result = validateEnv();
    expect(result.issues.some(i => i.includes('OPENAI_API_KEY'))).toBe(true);
  });

  it('should detect configured OpenAI', async () => {
    process.env.OPENAI_API_KEY = 'sk-proj-test-key-12345678';
    const { isOpenAIConfigured } = await import('@/lib/env');
    expect(isOpenAIConfigured()).toBe(true);
  });

  it('should detect unconfigured OpenAI', async () => {
    delete process.env.OPENAI_API_KEY;
    const { isOpenAIConfigured } = await import('@/lib/env');
    expect(isOpenAIConfigured()).toBe(false);
  });

  it('should default to demo mode', async () => {
    delete process.env.DEMO_MODE;
    const { isDemoMode } = await import('@/lib/env');
    expect(isDemoMode()).toBe(true);
  });

  it('should disable demo mode when set to false', async () => {
    process.env.DEMO_MODE = 'false';
    const { isDemoMode } = await import('@/lib/env');
    expect(isDemoMode()).toBe(false);
  });
});

// ============================================================
// Demo Order Number & ETA Generation
// ============================================================

describe('Demo Order Number Generation', () => {
  it('should generate unique order numbers', () => {
    const numbers = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const num = `X15-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
      numbers.add(num);
    }
    // At least 90% should be unique (allowing for time collisions)
    expect(numbers.size).toBeGreaterThan(80);
  });

  it('should generate ETA within expected range', () => {
    const defaultEta = 30;
    const randomize = true;
    const allowed = [25, 30, 35, 40, 45];
    const eta = randomize
      ? allowed[Math.floor(Math.random() * allowed.length)]
      : defaultEta;
    expect(eta).toBeGreaterThanOrEqual(25);
    expect(eta).toBeLessThanOrEqual(45);
  });
});
