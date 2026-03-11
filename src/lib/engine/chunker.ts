// ============================================================
// X15 — Message Chunker (splitAssistantResponse)
// Breaks AI responses into WhatsApp-style short messages
// ============================================================

/**
 * Splits a raw assistant response into multiple short,
 * human-like messages — mimicking a real WhatsApp conversation.
 *
 * Rules:
 * 1. Never cut a sentence in the middle
 * 2. Respect semantic boundaries
 * 3. Keep messages ≤ maxChars (200 default), except menu/order summaries
 * 4. Group naturally (don't orphan emoji or connectors)
 * 5. Clean up artifacts from GPT responses
 */
export function splitAssistantResponse(
  rawText: string,
  maxChars = 200
): string[] {
  if (!rawText || rawText.trim().length === 0) return [];

  // 1. If GPT used ---MSG--- separators, respect them
  if (rawText.includes('---MSG---')) {
    const segments = rawText
      .split('---MSG---')
      .map((s) => s.trim())
      .filter(Boolean);

    // Further split any segments that are still too long
    const result: string[] = [];
    for (const segment of segments) {
      if (segment.length <= maxChars * 2) {
        result.push(segment);
      } else {
        result.push(...splitLongText(segment, maxChars));
      }
    }
    return result;
  }

  // 2. If the text is short enough, return as-is
  if (rawText.trim().length <= maxChars) {
    return [rawText.trim()];
  }

  // 3. Split by double newlines (paragraph breaks)
  const paragraphs = rawText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length > 1) {
    const result: string[] = [];
    for (const para of paragraphs) {
      if (para.length <= maxChars * 2) {
        result.push(para);
      } else {
        result.push(...splitLongText(para, maxChars));
      }
    }
    return result;
  }

  // 4. Single paragraph but too long — split by sentences
  return splitLongText(rawText.trim(), maxChars);
}

/**
 * Split a long text block into smaller chunks,
 * respecting sentence boundaries and semantic groups.
 */
function splitLongText(text: string, maxChars: number): string[] {
  // Check for menu-style content (lines with prices)
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // If it looks like a menu listing, group by logical blocks
  const isMenuListing = lines.some(
    (l) => l.includes('R$') || l.match(/^[🍔🍟🥤📦⭐🔥-]/) || l.match(/^\*\*/)
  );

  if (isMenuListing) {
    return splitMenuContent(lines, maxChars);
  }

  // Otherwise split by sentences
  return splitBySentences(text, maxChars);
}

/**
 * Split menu-style content, keeping category headers
 * with their first items, and grouping related items.
 */
function splitMenuContent(lines: string[], maxChars: number): string[] {
  const chunks: string[] = [];
  let currentChunk = '';

  for (const line of lines) {
    const isHeader = line.match(/^[#*🍔🍟🥤📦]+/) ||
                     line.match(/^(Lanches|Complementos|Bebidas|Cardápio)/i) ||
                     line.match(/^---/);

    // If this is a category header and we have content, flush
    if (isHeader && currentChunk.trim()) {
      chunks.push(currentChunk.trim());
      currentChunk = '';
    }

    const wouldBe = currentChunk ? `${currentChunk}\n${line}` : line;
    if (wouldBe.length > maxChars * 3 && currentChunk.trim()) {
      // Only flush if the chunk would be too long
      chunks.push(currentChunk.trim());
      currentChunk = line;
    } else {
      currentChunk = wouldBe;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks.length > 0 ? chunks : [lines.join('\n')];
}

/**
 * Split text by sentence boundaries, keeping
 * chunks under maxChars when possible.
 */
function splitBySentences(text: string, maxChars: number): string[] {
  // Match sentences (period, exclamation, question mark, or emoji endings)
  const sentences = text.match(/[^.!?\n]+[.!?]?\s*|[^\n]+\n/g) || [text];

  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    const wouldBe = current ? `${current} ${trimmed}` : trimmed;

    if (wouldBe.length > maxChars && current) {
      chunks.push(current.trim());
      current = trimmed;
    } else {
      current = wouldBe;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.length > 0 ? chunks : [text];
}

/**
 * Clean up GPT response artifacts and normalize for display.
 */
export function cleanGptResponse(text: string): string {
  return text
    // Remove markdown bold ** around menu items (keep content)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    // Remove ### headers (keep content)
    .replace(/^#{1,3}\s*/gm, '')
    // Clean up excessive whitespace
    .replace(/\n{3,}/g, '\n\n')
    // Remove trailing whitespace per line
    .replace(/[ \t]+$/gm, '')
    .trim();
}

/**
 * Calculates a realistic typing delay based on message length.
 * Simulates human typing speed for WhatsApp-like delivery.
 */
export function calculateTypingDelay(messageText: string): number {
  const baseDelay = 300;     // Minimum delay (ms)
  const charDelay = 8;       // ms per character
  const maxDelay = 2500;     // Maximum delay
  const jitter = Math.random() * 400; // Random human variation

  const calculatedDelay = baseDelay + (messageText.length * charDelay) + jitter;
  return Math.min(calculatedDelay, maxDelay);
}
