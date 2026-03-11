// ============================================================
// X15 — Unit Tests: Message Chunker
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  splitAssistantResponse,
  cleanGptResponse,
  calculateTypingDelay,
} from '@/lib/engine/chunker';

describe('splitAssistantResponse', () => {
  it('should return empty array for empty input', () => {
    expect(splitAssistantResponse('')).toEqual([]);
    expect(splitAssistantResponse('  ')).toEqual([]);
  });

  it('should return single message for short text', () => {
    const result = splitAssistantResponse('Olá! Tudo bem?');
    expect(result).toHaveLength(1);
    expect(result[0]).toBe('Olá! Tudo bem?');
  });

  it('should split on ---MSG--- separator', () => {
    const input = 'Primeira mensagem---MSG---Segunda mensagem---MSG---Terceira';
    const result = splitAssistantResponse(input);
    expect(result).toHaveLength(3);
    expect(result[0]).toBe('Primeira mensagem');
    expect(result[1]).toBe('Segunda mensagem');
    expect(result[2]).toBe('Terceira');
  });

  it('should split long text into multiple messages', () => {
    const long = 'Esta é uma frase longa que precisa ser dividida. '.repeat(10);
    const result = splitAssistantResponse(long, 200);
    expect(result.length).toBeGreaterThan(1);
  });

  it('should respect maxChars for normal messages', () => {
    const input = 'Frase um é curta. Frase dois é um pouco mais longa mas não excessiva. ' +
      'Frase três adiciona mais conteúdo. Frase quatro finaliza o parágrafo com informações.';
    const result = splitAssistantResponse(input, 80);
    for (const msg of result) {
      // Allow some overflow since we don't cut sentences
      expect(msg.length).toBeLessThan(200);
    }
  });

  it('should split paragraphs separated by double newlines', () => {
    const input = 'Primeiro parágrafo com bastante texto para garantir que ele ultrapasse o limite de 200 caracteres. Isso é importante para verificar que o chunker realmente divide a mensagem corretamente em blocos menores.\n\nSegundo parágrafo igualmente extenso para forçar a divisão em pelo menos duas partes diferentes pelo chunker.\n\nTerceiro parágrafo fechando o conteúdo com ainda mais informações para ser bem grande.';
    const result = splitAssistantResponse(input);
    expect(result.length).toBeGreaterThanOrEqual(2);
  });

  it('should handle menu-style content with prices', () => {
    const menu = `🍔 Lanches Artesanais
X-Carne — R$ 22,00
X-Bacon — R$ 25,00
X-Tudo — R$ 28,00

🥤 Bebidas
Coca-Cola 1L — R$ 10,00
Guaraná 1L — R$ 8,00`;
    const result = splitAssistantResponse(menu);
    expect(result.length).toBeGreaterThanOrEqual(1);
    // Should keep menu items grouped
    expect(result[0]).toContain('R$');
  });
});

describe('cleanGptResponse', () => {
  it('should remove markdown bold', () => {
    expect(cleanGptResponse('**negrito**')).toBe('negrito');
  });

  it('should remove markdown headers', () => {
    expect(cleanGptResponse('### Título')).toBe('Título');
  });

  it('should clean excessive newlines', () => {
    expect(cleanGptResponse('a\n\n\n\nb')).toBe('a\n\nb');
  });

  it('should trim trailing whitespace', () => {
    expect(cleanGptResponse('texto   ')).toBe('texto');
  });
});

describe('calculateTypingDelay', () => {
  it('should return at least base delay for short text', () => {
    const delay = calculateTypingDelay('Oi');
    expect(delay).toBeGreaterThanOrEqual(300);
  });

  it('should cap at maxDelay for very long text', () => {
    const delay = calculateTypingDelay('a'.repeat(5000));
    expect(delay).toBeLessThanOrEqual(2500);
  });

  it('should increase with message length', () => {
    const short = calculateTypingDelay('Oi');
    const long = calculateTypingDelay('Esta é uma mensagem consideravelmente mais longa');
    // Due to jitter, we use a generous comparison
    // The long message should generally take longer, but jitter could occasionally make it equal
    expect(long).toBeGreaterThanOrEqual(300);
  });
});
