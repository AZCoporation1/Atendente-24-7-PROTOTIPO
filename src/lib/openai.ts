import OpenAI from 'openai';
import { isOpenAIConfigured, getOpenAIModel } from '@/lib/env';

// Server-side only — never import this in client components
let _openai: OpenAI | null = null;

/**
 * Get the OpenAI client instance.
 * Returns null if OPENAI_API_KEY is not configured.
 */
export function getOpenAI(): OpenAI | null {
  if (!isOpenAIConfigured()) return null;
  if (!_openai) {
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _openai;
}

/**
 * Backward compat — throws if not configured.
 */
export const openai = new Proxy({} as OpenAI, {
  get(_, prop) {
    const client = getOpenAI();
    if (!client) {
      throw new Error('[OpenAI] OPENAI_API_KEY não configurada. Configure a variável de ambiente.');
    }
    return (client as unknown as Record<string, unknown>)[prop as string];
  },
});

export { getOpenAIModel };
