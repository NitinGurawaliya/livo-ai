import { NextRequest, NextResponse } from "next/server";

import { getGroqExplanations, mergeFlaggedWords } from "@/lib/groq-explanations";
import { buildFallbackFlaggedWord } from "@/lib/issue-inference";
import { computeScore, getFlaggedWords } from "@/lib/scoring";
import type { AnalysisResult, FlaggedWord, WordConfidence } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!audioFile || !(audioFile instanceof Blob)) {
      return NextResponse.json({ error: "No audio file provided." }, { status: 400 });
    }

    const deepgramKey = process.env.DEEPGRAM_API_KEY;
    if (!deepgramKey) {
      return NextResponse.json(
        { error: "Deepgram API key is not configured." },
        { status: 500 }
      );
    }

    const buffer = await audioFile.arrayBuffer();
    const mimeType = audioFile.type || "audio/mpeg";

    const deepgramResponse = await fetch(
      "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true",
      {
        method: "POST",
        headers: {
          Authorization: `Token ${deepgramKey}`,
          "Content-Type": mimeType,
        },
        body: buffer,
      }
    );

    if (!deepgramResponse.ok) {
      const errorText = await deepgramResponse.text();
      return NextResponse.json(
        { error: `Speech recognition failed: ${errorText}` },
        { status: 500 }
      );
    }

    const deepgramData = await deepgramResponse.json();
    const alternative = deepgramData.results?.channels?.[0]?.alternatives?.[0];
    const transcript: string = alternative?.transcript ?? "";
    const words: WordConfidence[] = (alternative?.words ?? []).map(
      (w: { word: string; start: number; end: number; confidence: number }) => ({
        word: w.word,
        start: w.start,
        end: w.end,
        confidence: w.confidence,
      })
    );

    if (words.length === 0) {
      return NextResponse.json(
        { error: "No speech detected in the audio." },
        { status: 400 }
      );
    }

    const score = computeScore(words);
    const flagged = getFlaggedWords(words);

    let flaggedWords: FlaggedWord[] = flagged.map((w) =>
      buildFallbackFlaggedWord(w.word, w.start, w.end, w.confidence)
    );

    if (flagged.length > 0) {
      try {
        const explanations = await getGroqExplanations(transcript, flagged, words);
        flaggedWords = mergeFlaggedWords(flagged, explanations);
      } catch {
        // Heuristic fallbacks from buildFallbackFlaggedWord are kept.
      }
    }

    const result: AnalysisResult = {
      transcript,
      score,
      flaggedWords,
    };

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
