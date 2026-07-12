"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

import { SCORE_GOOD, SCORE_OK } from "@/lib/constants";
import { getScoreTier } from "@/lib/score-utils";
import { cn } from "@/lib/utils";

type ScoreReactionProps = {
  score: number;
};

function fireConfetti() {
  const duration = 2500;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.65 },
      colors: ["#10b981", "#34d399", "#6ee7b7", "#fbbf24", "#60a5fa"],
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.65 },
      colors: ["#10b981", "#34d399", "#6ee7b7", "#fbbf24", "#60a5fa"],
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };

  confetti({
    particleCount: 80,
    spread: 100,
    origin: { y: 0.55 },
    colors: ["#10b981", "#34d399", "#fbbf24", "#60a5fa", "#a78bfa"],
  });

  frame();
}

export function ScoreReaction({ score }: ScoreReactionProps) {
  const tier = getScoreTier(score);

  useEffect(() => {
    if (tier === "excellent") {
      fireConfetti();
    }
  }, [tier, score]);

  if (tier === "excellent") {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
        <span className="animate-bounce text-lg" aria-hidden>
          🎉
        </span>
        Excellent work!
      </div>
    );
  }

  if (tier === "needs-work") {
    return (
      <div
        className={cn(
          "flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
          "bg-slate-100 text-slate-600"
        )}
      >
        <span className="animate-pulse text-lg grayscale" aria-hidden>
          😔
        </span>
        Room to grow — check the highlighted words below
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
      <span aria-hidden>👍</span>
      Solid effort — a few tweaks will help
    </div>
  );
}

export function ScoreReactionOverlay({ score }: ScoreReactionProps) {
  const tier = getScoreTier(score);

  if (tier !== "needs-work") return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 rounded-xl bg-slate-200/20"
      aria-hidden
    />
  );
}

export { SCORE_GOOD, SCORE_OK };
