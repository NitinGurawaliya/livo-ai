import type { FlaggedWord } from "./types";

export const MIN_DURATION = 30;
export const MAX_DURATION = 45;

export const SCORE_GOOD = 80;
export const SCORE_OK = 60;

export const ISSUE_LABELS: Record<FlaggedWord["issue"], string> = {
  mispronounced: "Mispronounced",
  unclear_segment: "Unclear segment",
  dropped_syllable: "Dropped syllable",
  low_confidence_unknown: "Needs review",
};

export const ISSUE_COLORS: Record<FlaggedWord["issue"], string> = {
  mispronounced: "bg-red-100 text-red-900 decoration-red-400",
  unclear_segment: "bg-amber-100 text-amber-900 decoration-amber-400",
  dropped_syllable: "bg-orange-100 text-orange-900 decoration-orange-400",
  low_confidence_unknown: "bg-yellow-100 text-yellow-900 decoration-yellow-400",
};

export const ISSUE_BADGE_COLORS: Record<FlaggedWord["issue"], string> = {
  mispronounced: "border-red-200 bg-red-50 text-red-800",
  unclear_segment: "border-amber-200 bg-amber-50 text-amber-800",
  dropped_syllable: "border-orange-200 bg-orange-50 text-orange-800",
  low_confidence_unknown: "border-yellow-200 bg-yellow-50 text-yellow-800",
};

export const CONSENT_TEXT =
  "I consent to my audio being processed for pronunciation analysis. Audio is not stored.";
