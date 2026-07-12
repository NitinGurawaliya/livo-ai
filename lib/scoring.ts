import type { WordConfidence } from "./types";

export function computeScore(words: WordConfidence[]): number {
  const confidences = words.map((w) => w.confidence);
  const mean = confidences.reduce((a, b) => a + b, 0) / confidences.length;
  const variance =
    confidences.reduce((sum, c) => sum + (c - mean) ** 2, 0) / confidences.length;
  const stddev = Math.sqrt(variance);
  return Math.round(100 * (mean * 0.7 + (1 - stddev) * 0.3));
}

export function getFlaggedWords(
  words: WordConfidence[],
  threshold = 0.75
): WordConfidence[] {
  return words.filter((w) => w.confidence < threshold);
}
