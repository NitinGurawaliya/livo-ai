"use client";

import { AppHeader } from "@/components/pronunciation/app-header";
import { ScoreDisplay } from "@/components/pronunciation/score-display";
import { TranscriptView } from "@/components/pronunciation/transcript-view";
import { UploadCard } from "@/components/pronunciation/upload-card";
import { usePronunciationAnalysis } from "@/hooks/use-pronunciation-analysis";

export default function Home() {
  const {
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
  } = usePronunciationAnalysis();

  return (
    <main className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 py-10 sm:px-6 sm:py-14">
      <AppHeader />

      <UploadCard
        consent={consent}
        onConsentChange={setConsent}
        loading={loading}
        error={error}
        fileName={fileName}
        fileInputRef={fileInputRef}
        onFileChange={handleFileChange}
        onDrop={handleDrop}
        onRetry={retry}
      />

      {result && (
        <section className="mt-8 space-y-6">
          <ScoreDisplay score={result.score} flaggedCount={result.flaggedWords.length} />
          <TranscriptView result={result} />
        </section>
      )}
    </main>
  );
}
