export type WordConfidence = {
  word: string;
  start: number;
  end: number;
  confidence: number;
};

export type FlaggedWord = {
  word: string;
  start: number;
  end: number;
  confidence: number;
  issue: "mispronounced" | "unclear_segment" | "dropped_syllable" | "low_confidence_unknown";
  explanation: string;
};

export type AnalysisResult = {
  transcript: string;
  score: number;
  flaggedWords: FlaggedWord[];
};
