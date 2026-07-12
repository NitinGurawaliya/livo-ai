"use client";

import { useEffect, useState } from "react";
import { Brain, Mic, Sparkles, Upload } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { startLoadingAmbience, stopLoadingAmbience } from "@/lib/audio-feedback";
import { cn } from "@/lib/utils";

const LOADING_TIPS = [
  "Did you know? Clear consonants boost your score the most.",
  "Tip: Speak at a natural pace — rushing drops syllables.",
  "We're listening to every word you said…",
  "Checking for unclear segments and dropped syllables…",
  "Almost there — crafting explanations for flagged words…",
  "Pro tip: Pausing briefly between sentences helps clarity.",
];

const STAGES = [
  { id: "upload", label: "Uploading", icon: Upload, atMs: 0 },
  { id: "transcribe", label: "Transcribing", icon: Mic, atMs: 1500 },
  { id: "score", label: "Scoring", icon: Brain, atMs: 5000 },
  { id: "explain", label: "Explaining", icon: Sparkles, atMs: 9000 },
] as const;

const BAR_COUNT = 12;

type AnalysisLoadingProps = {
  fileName?: string | null;
};

export function AnalysisLoading({ fileName }: AnalysisLoadingProps) {
  const [tipIndex, setTipIndex] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [progress, setProgress] = useState(8);
  const [tipVisible, setTipVisible] = useState(true);

  useEffect(() => {
    startLoadingAmbience();
    return () => stopLoadingAmbience();
  }, []);

  useEffect(() => {
    const start = Date.now();

    const tick = setInterval(() => {
      const elapsed = Date.now() - start;

      let stage = 0;
      for (let i = STAGES.length - 1; i >= 0; i--) {
        if (elapsed >= STAGES[i].atMs) {
          stage = i;
          break;
        }
      }
      setActiveStage(stage);

      const target = Math.min(92, 8 + elapsed / 180);
      setProgress(target);
    }, 120);

    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipVisible(false);
      setTimeout(() => {
        setTipIndex((i) => (i + 1) % LOADING_TIPS.length);
        setTipVisible(true);
      }, 280);
    }, 3200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex flex-col items-center py-10 text-center">
      <div className="absolute inset-0 overflow-hidden rounded-3xl" aria-hidden>
        <div className="absolute -top-16 left-1/2 size-64 -translate-x-1/2 rounded-full bg-emerald-100/50 blur-3xl animate-[pulse_3s_ease-in-out_infinite]" />
        <div className="absolute top-24 -left-10 size-40 rounded-full bg-sky-100/40 blur-2xl animate-[pulse_4s_ease-in-out_infinite_0.5s]" />
        <div className="absolute top-32 -right-10 size-40 rounded-full bg-amber-100/40 blur-2xl animate-[pulse_4s_ease-in-out_infinite_1s]" />
      </div>

      <div className="relative mb-8">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="size-28 animate-ping rounded-full bg-emerald-200/30" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="size-20 animate-pulse rounded-full bg-emerald-100/60" />
        </div>
        <div className="relative flex size-16 items-center justify-center rounded-2xl bg-white shadow-md ring-1 ring-emerald-100">
          <Mic className="size-7 text-emerald-600" />
        </div>
      </div>

      <div className="relative mb-6 flex h-14 items-end justify-center gap-1">
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <span
            key={i}
            className="w-1.5 rounded-full bg-emerald-500/80 animate-[waveform_1s_ease-in-out_infinite]"
            style={{
              animationDelay: `${i * 0.08}s`,
              height: `${28 + (i % 4) * 12}%`,
            }}
          />
        ))}
      </div>

      <h2 className="relative text-xl font-semibold text-zinc-900">
        Analyzing your recording…
      </h2>

      {fileName && (
        <p className="relative mt-1 max-w-xs truncate text-xs text-zinc-400">{fileName}</p>
      )}

      <div className="relative mt-6 w-full max-w-md px-4">
        <Progress value={progress} className="h-2 bg-zinc-100" />
        <p className="mt-2 text-[11px] text-zinc-400">
          {Math.round(progress)}% — hang tight, magic happening
        </p>
      </div>

      <div className="relative mt-8 flex w-full max-w-lg flex-wrap justify-center gap-2 px-2">
        {STAGES.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = index === activeStage;
          const isDone = index < activeStage;

          return (
            <div
              key={stage.id}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-500",
                isActive && "border-emerald-300 bg-emerald-50 text-emerald-800 shadow-sm scale-105",
                isDone && "border-emerald-200 bg-emerald-50/60 text-emerald-700",
                !isActive && !isDone && "border-zinc-200 bg-white text-zinc-400"
              )}
            >
              <Icon className={cn("size-3.5", isActive && "animate-pulse")} />
              {stage.label}
              {isDone && <span className="text-emerald-600">✓</span>}
            </div>
          );
        })}
      </div>

      <p
        className={cn(
          "relative mt-8 max-w-sm text-sm leading-relaxed text-zinc-500 transition-all duration-300",
          tipVisible ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
        )}
      >
        {LOADING_TIPS[tipIndex]}
      </p>

      <div className="relative mt-6 flex gap-2" aria-hidden>
        {["the", "quick", "brown", "fox"].map((word, i) => (
          <span
            key={word}
            className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-zinc-400 shadow-sm ring-1 ring-zinc-100 animate-[float_2.5s_ease-in-out_infinite]"
            style={{ animationDelay: `${i * 0.35}s` }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
