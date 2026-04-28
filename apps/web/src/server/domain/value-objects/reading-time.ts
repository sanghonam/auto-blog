const WORDS_PER_MINUTE = 200; // Korean average reading speed

export function calculateReadingTime(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}

/**
 * Count words in text, with Korean awareness.
 * Korean characters are counted as ~2 chars per word (syllable blocks).
 * Latin words are counted by whitespace splitting.
 */
export function countWords(text: string): number {
  // Extract Korean syllable blocks
  const korean = text.replace(/[^\uAC00-\uD7AF]/g, "");
  // Extract non-Korean text and split into words
  const latin = text
    .replace(/[\uAC00-\uD7AF]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  return Math.ceil(korean.length / 2) + latin.length;
}
