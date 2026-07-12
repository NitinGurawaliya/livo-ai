"use client";

import { AppHeader } from "@/components/pronunciation/app-header";
import { ProductIntro } from "@/components/pronunciation/product-intro";
import { ScoreDisplay } from "@/components/pronunciation/score-display";
import { TranscriptView } from "@/components/pronunciation/transcript-view";
import { UploadFloatingButton } from "@/components/pronunciation/upload-floating-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
    tryAgain,
  } = usePronunciationAnalysis();

  const uploadProps = {
    consent,
    onConsentChange: setConsent,
    loading,
    error,
    fileName,
    fileInputRef,
    onFileChange: handleFileChange,
    onDrop: handleDrop,
    onRetry: retry,
  };

  return (
    <>
      <UploadFloatingButton
        hasResult={!!result}
        onTryAgain={tryAgain}
        {...uploadProps}
      />

      <main className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-10 sm:px-6 sm:py-14">
        <AppHeader />

        <div className="mt-10">
          {result ? (
            <section className="space-y-6">
              <ScoreDisplay score={result.score} flaggedCount={result.flaggedWords.length} />
              <TranscriptView result={result} />
            </section>
          ) : (
            <>
              {error && !loading && (
                <Alert variant="destructive" className="mb-6 border-red-200 bg-red-50">
                  <AlertTitle className="text-red-800">Something went wrong</AlertTitle>
                  <AlertDescription className="text-red-700">
                    {error}{" "}
                    <button
                      type="button"
                      onClick={retry}
                      className="font-medium underline underline-offset-2"
                    >
                      Try again
                    </button>
                  </AlertDescription>
                </Alert>
              )}
              <ProductIntro loading={loading} fileName={fileName} />
            </>
          )}
        </div>
      </main>
    </>
  );
}
