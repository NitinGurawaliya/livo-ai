"use client";

import { useCallback, useRef, useState } from "react";

import { playResultSound, playSubmitTick } from "@/lib/audio-feedback";
import { MAX_DURATION, MIN_DURATION } from "@/lib/constants";
import { getAudioDuration, isAudioFile } from "@/lib/transcript-utils";
import type { AnalysisResult } from "@/lib/types";

export function usePronunciationAnalysis() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const reset = useCallback(() => {
    setError(null);
    setResult(null);
    setFileName(null);
  }, []);

  const analyzeFile = useCallback(async (file: File) => {
    reset();

    if (!isAudioFile(file)) {
      setError("Please upload a valid audio file (MP3, WAV, M4A, etc.).");
      return;
    }

    try {
      const duration = await getAudioDuration(file);

      if (duration < MIN_DURATION) {
        setError(
          `Recording too short — must be at least ${MIN_DURATION}s (yours is ${Math.round(duration)}s).`
        );
        return;
      }

      if (duration > MAX_DURATION) {
        setError(
          `Recording too long — must be at most ${MAX_DURATION}s (yours is ${Math.round(duration)}s).`
        );
        return;
      }

      setFileName(file.name);
      setLoading(true);
      playSubmitTick();

      const formData = new FormData();
      formData.append("audio", file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Analysis failed. Please try again.");
      }

      const analysis = data as AnalysisResult;
      setResult(analysis);
      playResultSound(analysis.score);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [reset]);

  const handleFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) await analyzeFile(file);
    },
    [analyzeFile]
  );

  const handleDrop = useCallback(
    async (file: File) => {
      if (!consent || loading) return;
      await analyzeFile(file);
    },
    [analyzeFile, consent, loading]
  );

  const retry = useCallback(() => {
    setError(null);
    fileInputRef.current?.click();
  }, []);

  const tryAgain = useCallback(() => {
    setError(null);
    setResult(null);
    setFileName(null);
  }, []);

  return {
    fileInputRef,
    consent,
    setConsent,
    loading,
    error,
    result,
    fileName,
    handleFileChange,
    handleDrop,
    retry,
    tryAgain,
    reset,
  };
}
