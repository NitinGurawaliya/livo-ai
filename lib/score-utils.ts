import { SCORE_GOOD, SCORE_OK } from "./constants";

export type ScoreTier = "excellent" | "good" | "needs-work";

export function getScoreTier(score: number): ScoreTier {
  if (score >= SCORE_GOOD) return "excellent";
  if (score >= SCORE_OK) return "good";
  return "needs-work";
}

export function getScoreColor(score: number): string {
  if (score >= SCORE_GOOD) return "text-emerald-600";
  if (score >= SCORE_OK) return "text-amber-600";
  return "text-red-500";
}

export function getScoreMessage(score: number): string {
  if (score >= 90) return "Outstanding pronunciation!";
  if (score >= SCORE_GOOD) return "Great job — keep it up!";
  if (score >= SCORE_OK) return "Good effort — a few words need polish.";
  return "Keep practicing — focus on the highlighted words.";
}

export function getScoreRingColor(score: number): string {
  if (score >= SCORE_GOOD) return "stroke-emerald-500";
  if (score >= SCORE_OK) return "stroke-amber-500";
  return "stroke-red-400";
}
