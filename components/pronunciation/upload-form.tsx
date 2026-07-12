"use client";

import { useCallback, useState } from "react";
import { Loader2, Mic, Upload } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CONSENT_TEXT, MAX_DURATION, MIN_DURATION } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type UploadFormProps = {
  compact?: boolean;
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

export function UploadForm({
  compact = false,
  consent,
  onConsentChange,
  loading,
  error,
  fileName,
  fileInputRef,
  onFileChange,
  onDrop,
  onRetry,
}: UploadFormProps) {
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
    <div className={cn("space-y-3", compact ? "p-1" : "space-y-5")}>
      <label
        className={cn(
          "flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/80",
          compact ? "p-2.5" : "p-4"
        )}
      >
        <Checkbox
          checked={consent}
          onCheckedChange={(checked) => onConsentChange(checked === true)}
          className="mt-0.5"
        />
        <span className={cn("leading-relaxed text-zinc-600", compact ? "text-xs" : "text-sm")}>
          {CONSENT_TEXT}
        </span>
      </label>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors",
          compact ? "px-4 py-6" : "px-6 py-10",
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

        <div
          className={cn(
            "mb-3 flex items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-zinc-200",
            compact ? "size-9" : "size-12"
          )}
        >
          {loading ? (
            <Loader2 className={cn("animate-spin text-emerald-600", compact ? "size-4" : "size-5")} />
          ) : (
            <Mic className={cn("text-emerald-600", compact ? "size-4" : "size-5")} />
          )}
        </div>

        <p className={cn("font-medium text-zinc-800", compact ? "text-xs" : "text-sm")}>
          {loading ? "Analyzing…" : "Drop audio here"}
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-500">
          {MIN_DURATION}–{MAX_DURATION}s · MP3, WAV, M4A
        </p>

        <Button
          type="button"
          variant="outline"
          size={compact ? "sm" : "lg"}
          className="mt-3 gap-1.5 bg-white"
          disabled={!consent || loading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="size-3.5" />
          Choose file
        </Button>

        {fileName && loading && (
          <p className="mt-2 max-w-full truncate text-[10px] text-zinc-400">{fileName}</p>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <Loader2 className="size-3.5 shrink-0 animate-spin" />
          Transcribing & analyzing…
        </div>
      )}

      {error && (
        <Alert variant="destructive" className="border-red-200 bg-red-50 py-2">
          <AlertTitle className="text-xs text-red-800">Upload failed</AlertTitle>
          <AlertDescription className="text-xs text-red-700">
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
    </div>
  );
}
