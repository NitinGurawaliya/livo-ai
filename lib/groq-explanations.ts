import Groq from "groq-sdk";

import { buildFallbackFlaggedWord, normalizeWord } from "./issue-inference";
import type { FlaggedWord, WordConfidence } from "./types";

const ISSUE_TYPES = [
  "mispronounced",
  "unclear_segment",
  "dropped_syllable",
  "low_confidence_unknown",
] as const;

type GroqExplanation = {
  word: string;
  start: number;
  issue: FlaggedWord["issue"];
  explanation: string;
};

function stripJsonFences(raw: string): string {
  return raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
}

function getContextAroundWord(words: WordConfidence[], index: number, radius = 5): string {
  const start = Math.max(0, index - radius);
  const end = Math.min(words.length, index + radius + 1);
  return words.slice(start, end).map((w) => w.word).join(" ");
}

function parseGroqResponse(rawContent: string): GroqExplanation[] {
  const cleaned = stripJsonFences(rawContent);
  const parsed = JSON.parse(cleaned) as
    | GroqExplanation[]
    | { items?: GroqExplanation[]; explanations?: GroqExplanation[] };

  const items = Array.isArray(parsed)
    ? parsed
    : (parsed.items ?? parsed.explanations ?? []);

  if (!Array.isArray(items)) {
    return [];
  }

  return items.filter(
    (item) =>
      typeof item.word === "string" &&
      typeof item.explanation === "string" &&
      typeof item.start === "number" &&
      ISSUE_TYPES.includes(item.issue)
  );
}

function matchExplanation(
  flagged: WordConfidence,
  explanations: GroqExplanation[]
): GroqExplanation | undefined {
  const normalized = normalizeWord(flagged.word);

  const exact = explanations.find(
    (e) => normalizeWord(e.word) === normalized && Math.abs(e.start - flagged.start) < 0.15
  );
  if (exact) return exact;

  return explanations.find((e) => normalizeWord(e.word) === normalized);
}

export async function getGroqExplanations(
  transcript: string,
  flagged: WordConfidence[],
  words: WordConfidence[]
): Promise<GroqExplanation[]> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey || flagged.length === 0) {
    return [];
  }

  const flaggedContext = flagged.map((w) => {
    const index = words.findIndex(
      (word) => word.start === w.start && word.end === w.end && word.word === w.word
    );
    return {
      word: w.word,
      start: w.start,
      end: w.end,
      confidence: w.confidence,
      context: getContextAroundWord(words, index >= 0 ? index : 0),
    };
  });

  const groq = new Groq({ apiKey: groqKey });
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You analyze pronunciation issues from speech-to-text confidence data.
Respond with ONLY valid JSON — no markdown, no preamble.
Return: {"items":[{"word":"...","start":0.0,"issue":"...","explanation":"..."}]}
Each item MUST include the exact "start" timestamp from the input.
The "issue" field must be exactly one of: mispronounced, unclear_segment, dropped_syllable, low_confidence_unknown.
Pick the most specific issue type — avoid defaulting everything to low_confidence_unknown.
Write concise, helpful explanations (1 sentence each).`,
      },
      {
        role: "user",
        content: `Transcript: "${transcript}"\n\nFlagged words:\n${JSON.stringify(flaggedContext, null, 2)}`,
      },
    ],
  });

  const rawContent = completion.choices[0]?.message?.content ?? '{"items":[]}';
  return parseGroqResponse(rawContent);
}

export function mergeFlaggedWords(
  flagged: WordConfidence[],
  explanations: GroqExplanation[]
): FlaggedWord[] {
  return flagged.map((w) => {
    const match = matchExplanation(w, explanations);
    if (match) {
      return { ...w, issue: match.issue, explanation: match.explanation };
    }
    return buildFallbackFlaggedWord(w.word, w.start, w.end, w.confidence);
  });
}
