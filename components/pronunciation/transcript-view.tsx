"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ISSUE_BADGE_COLORS, ISSUE_COLORS, ISSUE_LABELS } from "@/lib/constants";
import { buildFlaggedMap, findFlaggedMatch } from "@/lib/transcript-utils";
import type { AnalysisResult } from "@/lib/types";
import { cn } from "@/lib/utils";

type TranscriptViewProps = {
  result: AnalysisResult;
};

export function TranscriptView({ result }: TranscriptViewProps) {
  const flaggedByWord = buildFlaggedMap(result.flaggedWords);
  const tokens = result.transcript.split(/(\s+)/);
  const usedFlagged = new Set<string>();

  return (
    <Card className="border-zinc-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg text-zinc-900">Transcript</CardTitle>
        <CardDescription>
          {result.flaggedWords.length > 0
            ? "Hover or tap highlighted words to see what went wrong."
            : "Every word came through clearly — nice enunciation!"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p className="text-base leading-8 text-zinc-700">
          {tokens.map((token, index) => {
            if (/^\s+$/.test(token)) {
              return <span key={`space-${index}`}>{token}</span>;
            }

            const flagged = findFlaggedMatch(token, flaggedByWord, usedFlagged);

            if (!flagged) {
              return (
                <span key={`word-${index}`} className="text-zinc-800">
                  {token}
                </span>
              );
            }

            return (
              <Tooltip key={`flagged-${index}`}>
                <TooltipTrigger
                  render={
                    <span
                      className={cn(
                        "mx-0.5 cursor-help rounded px-1 py-0.5 underline decoration-dotted underline-offset-4",
                        ISSUE_COLORS[flagged.issue]
                      )}
                    />
                  }
                >
                  {token}
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs bg-zinc-900 text-zinc-50">
                  <div className="space-y-1.5">
                    <Badge variant="secondary" className="bg-white/15 text-white">
                      {ISSUE_LABELS[flagged.issue]}
                    </Badge>
                    <p className="text-xs leading-relaxed">{flagged.explanation}</p>
                    <p className="text-[10px] text-zinc-400">
                      Confidence: {Math.round(flagged.confidence * 100)}%
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </p>

        {result.flaggedWords.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-100 pt-4">
            <span className="text-xs font-medium text-zinc-400">Legend:</span>
            {(Object.keys(ISSUE_LABELS) as Array<keyof typeof ISSUE_LABELS>).map((issue) => {
              const count = result.flaggedWords.filter((w) => w.issue === issue).length;
              if (count === 0) return null;
              return (
                <Badge
                  key={issue}
                  variant="outline"
                  className={cn("text-xs", ISSUE_BADGE_COLORS[issue])}
                >
                  {ISSUE_LABELS[issue]} ({count})
                </Badge>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
