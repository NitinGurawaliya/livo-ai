"use client";

import { useCallback, useState } from "react";
import { Loader2, Mic, Upload } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CONSENT_TEXT, MAX_DURATION, MIN_DURATION } from "@/lib/constants";
import { cn } from "@/lib/utils";

type UploadCardProps = {
  consent: boolean;
  onConsentChange: (checked: boolean) => void;
  loading: boolean;
  error: string | null;
  fileName: string | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDrop: (file: File) => void;
  onRetry: () => void;
};

export function UploadCard({
  consent,
  onConsentChange,
  loading,
  error,
  fileName,
  fileInputRef,
  onFileChange,
  onDrop,
  onRetry,
}: UploadCardProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      if (consent && !loading) setDragOver(true);
    },
    [consent, loading]
  );

  const handleDragLeave = useCallback(() => setDragOver(false), []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragOver(false);
      const file = event.dataTransfer.files[0];
      if (file) onDrop(file);
    },
    [onDrop]
  );

  return (
    <Card className="border-zinc-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg text-zinc-900">Upload recording</CardTitle>
        <CardDescription>
          Record yourself speaking English for {MIN_DURATION}–{MAX_DURATION} seconds, then
          upload the file here.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-100 bg-zinc-50/80 p-4">
          <Checkbox
            checked={consent}
            onCheckedChange={(checked) => onConsentChange(checked === true)}
            className="mt-0.5"
          />
          <span className="text-sm leading-relaxed text-zinc-600">{CONSENT_TEXT}</span>
        </label>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition-colors",
            dragOver
              ? "border-emerald-400 bg-emerald-50/60"
              : "border-zinc-200 bg-zinc-50/40",
            (!consent || loading) && "pointer-events-none opacity-60"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            disabled={!consent || loading}
            onChange={onFileChange}
            className="sr-only"
            id="audio-upload"
          />

          <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-zinc-200">
            {loading ? (
              <Loader2 className="size-5 animate-spin text-emerald-600" />
            ) : (
              <Mic className="size-5 text-emerald-600" />
            )}
          </div>

          <p className="text-sm font-medium text-zinc-800">
            {loading ? "Analyzing your pronunciation…" : "Drag & drop your audio here"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">MP3, WAV, M4A, WebM — {MIN_DURATION}–{MAX_DURATION}s</p>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-5 gap-2 bg-white"
            disabled={!consent || loading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-4" />
            Choose file
          </Button>

          {fileName && loading && (
            <p className="mt-3 truncate text-xs text-zinc-400">{fileName}</p>
          )}
        </div>

        {loading && (
          <div className="flex items-center gap-3 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <Loader2 className="size-4 shrink-0 animate-spin" />
            Transcribing speech and analyzing pronunciation…
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="border-red-200 bg-red-50">
            <AlertTitle className="text-red-800">Upload failed</AlertTitle>
            <AlertDescription className="text-red-700">
              {error}{" "}
              <button
                type="button"
                onClick={onRetry}
                className="font-medium underline underline-offset-2"
              >
                Try again
              </button>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
