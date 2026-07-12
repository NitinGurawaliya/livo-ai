import type { FlaggedWord } from "./types";

export function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^\w']/g, "");
}

export function inferIssueFromConfidence(
  word: string,
  confidence: number
): Pick<FlaggedWord, "issue" | "explanation"> {
  if (confidence < 0.55) {
    return {
      issue: "mispronounced",
      explanation: `"${word}" was recognized with very low confidence — it may have been mispronounced or slurred.`,
    };
  }

  if (confidence < 0.65) {
    return {
      issue: "unclear_segment",
      explanation: `Part of "${word}" sounded unclear — consonants or vowels may have been mumbled or blended together.`,
    };
  }

  if (confidence < 0.72) {
    return {
      issue: "dropped_syllable",
      explanation: `"${word}" may be missing a syllable or was spoken too quickly for the engine to capture clearly.`,
    };
  }

  return {
    issue: "low_confidence_unknown",
    explanation: `"${word}" dipped slightly below the confidence threshold — try enunciating it more clearly.`,
  };
}

export function buildFallbackFlaggedWord(
  word: string,
  start: number,
  end: number,
  confidence: number
): FlaggedWord {
  const inferred = inferIssueFromConfidence(word, confidence);
  return { word, start, end, confidence, ...inferred };
}
