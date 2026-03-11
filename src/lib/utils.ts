import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function generateOrderNumber(seq: number): string {
  return `X15-${String(seq).padStart(4, '0')}`;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function chunkMessage(text: string, maxLen = 200): string[] {
  // If text is short enough, return as-is
  if (text.length <= maxLen) return [text];

  // Try to split on double newlines first (paragraph breaks)
  const paragraphs = text.split(/\n\n+/).filter(Boolean);
  if (paragraphs.length > 1) {
    const result: string[] = [];
    for (const p of paragraphs) {
      if (p.length <= maxLen) {
        result.push(p.trim());
      } else {
        // Split long paragraphs on sentences
        result.push(...splitOnSentences(p, maxLen));
      }
    }
    return result;
  }

  return splitOnSentences(text, maxLen);
}

function splitOnSentences(text: string, maxLen: number): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const result: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (current.length + trimmed.length + 1 <= maxLen) {
      current = current ? `${current} ${trimmed}` : trimmed;
    } else {
      if (current) result.push(current);
      current = trimmed;
    }
  }

  if (current) result.push(current);
  return result;
}
