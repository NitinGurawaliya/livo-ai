# AI Pronunciation Scoring App — Build Plan

This README is the build spec. Follow it top to bottom. Stack: Next.js 14 (App Router, TypeScript), Deepgram (STT + confidence), Groq (Llama 3.3 70B for explanations), deployed on Vercel. No database, no file storage — everything is processed in memory per-request.

Reference: `systemdesign.md` in this repo has the full architecture reasoning. This file is just the "how to actually build it" checklist.

---

## 0. Prerequisites

- Node.js 18+
- A Deepgram API key (deepgram.com — free tier is enough)
- A Groq API key (console.groq.com — free tier is enough)
- Vercel account for deployment

---

## 1. Project setup

```bash
npx create-next-app@latest pronunciation-app --typescript --tailwind --app --no-src-dir
cd pronunciation-app
```

Create `.env.local`:
```
DEEPGRAM_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
```

Add both keys to Vercel project settings later (Environment Variables) before deploying — do not commit `.env.local`.

Install deps:
```bash
npm install groq-sdk
```
(No Deepgram SDK needed — call their REST API directly with `fetch`, avoids SDK reliability issues.)

---

## 2. File structure to build

```
/app
  /page.tsx                  <- main UI: upload, consent, results
  /api/analyze/route.ts      <- the only API route, does everything
/lib
  /scoring.ts                <- pronunciation score calculation
  /types.ts                  <- shared TypeScript types
```

---

## 3. Build order

### Step 1 — Types (`lib/types.ts`)

Define:
```typescript
export type WordConfidence = {
  word: string;
  start: number;
  end: number;
  confidence: number;
};

export type FlaggedWord = {
  word: string;
  start: number;
  end: number;
  confidence: number;
  issue: "mispronounced" | "unclear_segment" | "dropped_syllable" | "low_confidence_unknown";
  explanation: string;
};

export type AnalysisResult = {
  transcript: string;
  score: number;
  flaggedWords: FlaggedWord[];
};
```

### Step 2 — Scoring logic (`lib/scoring.ts`)

Implement:
```typescript
export function computeScore(words: WordConfidence[]): number {
  const confidences = words.map(w => w.confidence);
  const mean = confidences.reduce((a, b) => a + b, 0) / confidences.length;
  const variance = confidences.reduce((sum, c) => sum + (c - mean) ** 2, 0) / confidences.length;
  const stddev = Math.sqrt(variance);
  return Math.round(100 * (mean * 0.7 + (1 - stddev) * 0.3));
}

export function getFlaggedWords(words: WordConfidence[], threshold = 0.75): WordConfidence[] {
  return words.filter(w => w.confidence < threshold);
}
```

### Step 3 — API route (`app/api/analyze/route.ts`)

Logic to implement, in order:

1. Parse incoming `multipart/form-data`, get the audio file as an `ArrayBuffer`. Reject if missing.
2. Send the buffer to Deepgram prerecorded endpoint:
   ```
   POST https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true
   Headers: Authorization: Token ${DEEPGRAM_API_KEY}, Content-Type: audio/* (match uploaded mime type)
   Body: raw audio buffer
   ```
   Parse response to extract `results.channels[0].alternatives[0].words` — each has `word`, `start`, `end`, `confidence`. Also grab the full transcript string.
3. Run `computeScore()` and `getFlaggedWords()` from `lib/scoring.ts`.
4. If there are flagged words, call Groq to get explanations:
   - Prompt Groq with the full transcript and the list of flagged words (word + surrounding context + confidence).
   - Ask for **strict JSON only** in the response — an array of `{word, issue, explanation}` matching the `FlaggedWord` issue enum. State explicitly in the system prompt: "Respond with ONLY valid JSON, no markdown fences, no preamble."
   - Parse the JSON response; strip any accidental ` ```json ` fences before `JSON.parse`. Wrap in try/catch — if parsing fails, fall back to a generic explanation like "Low confidence — possible pronunciation issue" so the app doesn't break.
5. Merge Groq's explanations into the flagged words list, matching by word + timestamp.
6. Return `AnalysisResult` as JSON.
7. Never write the audio buffer anywhere — it should only exist as a local variable inside this function and go out of scope when the function returns.

Wrap the whole handler in try/catch; return a clear error JSON with status 400/500 on failure (bad file, Deepgram error, Groq error, etc).

### Step 4 — Frontend (`app/page.tsx`)

Build a single-page client component with:

1. **Consent checkbox** — unchecked by default, with the exact text: "I consent to my audio being processed for pronunciation analysis. Audio is not stored." Upload button disabled until checked.
2. **File input** — `accept="audio/*"`.
3. **Client-side duration validation** — before uploading, load the file into an `Audio()` element, read `duration` from the `loadedmetadata` event, reject with an inline error message if `< 30` or `> 45` seconds. Do this before any network call.
4. **Upload state** — loading spinner while `/api/analyze` is in flight.
5. **Results view**, once response comes back:
   - Big score number (0–100).
   - Full transcript rendered as a sequence of words; flagged words get a highlighted background (e.g. red/orange), non-flagged words render plain.
   - Hovering (or tapping, for mobile) a flagged word shows a tooltip/popover with the `issue` label and `explanation` text.
6. **Error state** — if the API call fails, show a plain error message and let the user retry.

Keep the UI simple — no component library needed beyond Tailwind utility classes. No over-engineering: this is one page, one API route.

---

## 4. Testing before deploy

- Record a short clean audio clip (30-45s) reading normal English — confirm score comes back high, few/no flags.
- Record a mumbled or fast clip — confirm words get flagged and explanations are sensible.
- Try uploading a <30s or >45s clip — confirm client-side rejection works, no network call fires.
- Try uploading a non-audio file — confirm graceful error, not a crash.
- Check that no audio or transcript is logged to any persistent store (console logs during dev are fine, just make sure nothing writes to disk/db).

---

## 5. Deploy

```bash
vercel --prod
```

Before deploying:
- Add `DEEPGRAM_API_KEY` and `GROQ_API_KEY` in Vercel project → Settings → Environment Variables.
- Confirm the deployed URL works end-to-end with a real upload (not just localhost).

After deploy, note the live URL — this goes in the submission along with the GitHub repo link and `systemdesign.pdf`.

---

## 6. Submission checklist

- [ ] Live URL deployed and reachable
- [ ] GitHub repo public (or shared)
- [ ] `systemdesign.pdf` — 1-2 page architecture doc
- [ ] End-to-end tested: upload → score → highlighted transcript → explanations
- [ ] 30-45s duration enforced client-side
- [ ] Consent checkbox present and required
- [ ] No audio persisted anywhere