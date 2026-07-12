"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, RotateCcw, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { UploadForm, type UploadFormProps } from "./upload-form";

type UploadFloatingButtonProps = UploadFormProps & {
  hasResult: boolean;
  onTryAgain: () => void;
};

export function UploadFloatingButton({
  hasResult,
  onTryAgain,
  loading,
  onFileChange,
  onDrop,
  ...uploadProps
}: UploadFloatingButtonProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (hasResult && !loading) {
      setOpen(false);
    }
  }, [hasResult, loading]);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen && hasResult) {
      onTryAgain();
    }
    setOpen(nextOpen);
  }

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        setOpen(false);
      }
      onFileChange(event);
    },
    [onFileChange]
  );

  const handleDrop = useCallback(
    (file: File) => {
      setOpen(false);
      onDrop(file);
    },
    [onDrop]
  );

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            size="lg"
            className="fixed top-5 right-5 z-50 gap-2 shadow-lg"
          />
        }
      >
        {hasResult ? (
          <>
            <RotateCcw className="size-4" />
            Try once more
          </>
        ) : (
          <>
            <Upload className="size-4" />
            Upload file
            <ChevronDown
              className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
            />
          </>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        className="w-80 border-zinc-200 bg-white p-4 shadow-xl"
      >
        <PopoverHeader className="mb-3">
          <PopoverTitle className="text-sm text-zinc-900">Upload recording</PopoverTitle>
          <PopoverDescription className="text-xs">
            Record 30–45 seconds of English speech, then upload here.
          </PopoverDescription>
        </PopoverHeader>

        <UploadForm
          compact
          loading={loading}
          onFileChange={handleFileChange}
          onDrop={handleDrop}
          {...uploadProps}
        />
      </PopoverContent>
    </Popover>
  );
}
