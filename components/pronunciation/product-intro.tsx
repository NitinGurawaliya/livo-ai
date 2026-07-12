import { Mic, MessageSquareText, Sparkles, Target } from "lucide-react";

import { AnalysisLoading } from "@/components/pronunciation/analysis-loading";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MAX_DURATION, MIN_DURATION } from "@/lib/constants";

const STEPS = [
  {
    step: "1",
    title: "Record yourself",
    description: `Speak clearly in English for ${MIN_DURATION}–${MAX_DURATION} seconds. Any topic works — introduce yourself, read a paragraph, or describe your day.`,
  },
  {
    step: "2",
    title: "Upload the file",
    description: "Click Upload file in the top-right corner, give consent, and drop your audio in.",
  },
  {
    step: "3",
    title: "Review your feedback",
    description: "Get a pronunciation score plus highlighted words with explanations for each issue.",
  },
];

const FEATURES = [
  {
    icon: Target,
    title: "Pronunciation scoring",
    description:
      "Every word is analyzed for clarity. We flag mispronounced, unclear, or dropped syllables so you know exactly what to fix.",
  },
  {
    icon: MessageSquareText,
    title: "Word-level explanations",
    description:
      "Hover any highlighted word to see why it was flagged — not just a score, but actionable feedback you can practice.",
  },
  {
    icon: Sparkles,
    title: "Instant results",
    description:
      "No waiting around. Upload your clip and get a full transcript with highlights in seconds.",
  },
];

type ProductIntroProps = {
  loading?: boolean;
  fileName?: string | null;
};

export function ProductIntro({ loading = false, fileName }: ProductIntroProps) {
  if (loading) {
    return <AnalysisLoading fileName={fileName} />;
  }

  return (
    <div className="space-y-8">
      <section className="text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-100">
          <Mic className="size-7 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Improve your English pronunciation
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-zinc-500">
          Upload a short voice recording and we&apos;ll catch pronunciation mistakes —
          unclear words, dropped syllables, and mispronunciations — with a score and
          detailed feedback for every flagged word.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="border-zinc-200 bg-white shadow-sm">
            <CardHeader className="pb-2">
              <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-emerald-50">
                <Icon className="size-4 text-emerald-600" />
              </div>
              <CardTitle className="text-sm font-semibold text-zinc-900">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs leading-relaxed">{description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>

      <section>
        <h3 className="mb-4 text-center text-sm font-medium uppercase tracking-widest text-zinc-400">
          How it works
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {STEPS.map(({ step, title, description }) => (
            <div
              key={step}
              className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
            >
              <span className="mb-2 inline-flex size-6 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">
                {step}
              </span>
              <p className="text-sm font-semibold text-zinc-900">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="text-center text-xs text-zinc-400">
        Click <strong className="font-medium text-zinc-600">Upload file</strong> in the
        top-right corner to get started.
      </p>
    </div>
  );
}
