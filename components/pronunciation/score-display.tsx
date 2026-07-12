"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getScoreColor,
  getScoreMessage,
  getScoreRingColor,
  getScoreTier,
} from "@/lib/score-utils";
import { cn } from "@/lib/utils";

import { ScoreReaction, ScoreReactionOverlay } from "./score-reaction";

type ScoreDisplayProps = {
  score: number;
  flaggedCount: number;
};

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg className="size-36 -rotate-90" viewBox="0 0 120 120" aria-hidden>
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        className="stroke-zinc-100"
        strokeWidth="8"
      />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        className={cn(getScoreRingColor(score), "transition-all duration-700")}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

export function ScoreDisplay({ score, flaggedCount }: ScoreDisplayProps) {
  const tier = getScoreTier(score);

  return (
    <Card
      className={cn(
        "relative overflow-hidden border-zinc-200 bg-white shadow-sm transition-transform",
        tier === "needs-work" && "animate-[wiggle_0.5s_ease-in-out]"
      )}
    >
      <ScoreReactionOverlay score={score} />

      <CardHeader className="text-center">
        <CardTitle className="text-sm font-medium uppercase tracking-widest text-zinc-400">
          Pronunciation Score
        </CardTitle>
        <CardDescription>{getScoreMessage(score)}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col items-center pb-8">
        <div className="relative flex items-center justify-center">
          <ScoreRing score={score} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn("text-5xl font-bold tabular-nums", getScoreColor(score))}>
              {score}
            </span>
            <span className="text-xs text-zinc-400">out of 100</span>
          </div>
        </div>

        <div className="mt-6 w-full max-w-xs">
          <ScoreReaction score={score} />
        </div>

        <p className="mt-4 text-sm text-zinc-500">
          {flaggedCount === 0
            ? "No words flagged — clean recording!"
            : `${flaggedCount} word${flaggedCount === 1 ? "" : "s"} flagged for review`}
        </p>
      </CardContent>
    </Card>
  );
}
