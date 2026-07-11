---
title: "System Architecture Document — Pronunciation Scoring App"
author: "Nitin Gurawaliya"
---

# System Architecture Document

**Project:** AI Pronunciation Scoring App
**Submitted for:** Livo AI SWE Assessment

## 1. What this app does

A user uploads a 30–45 second English speech recording. The app transcribes it, scores pronunciation, and highlights specific words that were likely mispronounced or unclear, with a short explanation for each.

## 2. Components and how they connect

The whole thing is one Next.js app deployed to Vercel. No separate backend, no database.

```
User (browser)
   |
   |  uploads audio (after client-side duration check: 30-45s)
   v
Next.js frontend (/app/page.tsx)
   |
   |  POST /api/analyze  (audio as multipart, kept in memory)
   v
Next.js API route (/app/api/analyze/route.ts)
   |
   |--> Deepgram (prerecorded STT API)
   |     returns: transcript + per-word confidence + timestamps
   |
   |--> scoring function (runs locally in the API route)
   |     turns confidence scores into a 0-100 score
   |     flags any word below a confidence threshold
   |
   |--> Groq (Llama 3.3 70B)
   |     given the flagged words + transcript context,
   |     returns a short explanation for each flagged word
   |
   v
JSON response -> frontend renders score + transcript with
flagged words highlighted, explanation shown on hover
```

Audio buffer is discarded as soon as the request finishes. Nothing is written to disk, S3, or a database at any point.

## 3. Models and APIs used, and why

**Deepgram (prerecorded STT API)** — used to transcribe the audio and get a confidence score for every word, along with timestamps. Picked this over Whisper because Whisper doesn't give clean word-level confidence out of the box, and I've already used Deepgram in production before so I know its quirks. Azure has a purpose-built Pronunciation Assessment API which would honestly be a better long-term fit, but adding a new vendor same-day for a time-boxed assessment felt riskier than using something I already trust.

**Groq (Llama 3.3 70B)** — used only to turn the confidence numbers into a human-readable explanation ("likely dropped syllable", "unclear consonant", etc). It never listens to the audio itself — it only reasons over the transcript and the confidence data it's given. Picked Groq because inference is near-instant, which matters for a good upload-and-wait UX, and the reasoning needed here is shallow (formatting, not deep judgment), so a slower, more "thoughtful" model wasn't worth the wait.

**Vercel** — obvious pick for a Next.js app, one command to deploy. Only real constraint worth noting: the hobby tier has a ~4.5MB request body limit, which is fine for a 45-second compressed audio clip but would need addressing at higher audio quality.

## 4. How pronunciation is scored and what gets highlighted

```
score = 100 * (mean(confidence) * 0.7 + (1 - stddev(confidence)) * 0.3)
```

- Mean confidence covers overall clarity.
- Low variance is rewarded too — a recording with a few bad words but otherwise clean speech shouldn't be scored as harshly as one that's uniformly shaky throughout.
- Any word with confidence below 0.75 gets flagged and sent to Groq along with the surrounding sentence, which returns one of: mispronounced, unclear segment, dropped syllable, or low confidence / unclear cause.

This isn't true phoneme-level scoring — it's a confidence-based proxy. I considered doing real phoneme comparison (matching against a reference pronunciation using something like a wav2vec2 aligner or CMUdict), which would be more accurate, but it only really works if the user is reading a fixed sentence, since you need a reference to compare against. This app accepts free-form speech, so that wasn't a fit for the timeline. Noted below as the next thing I'd build.

## 5. DPDP compliance

Since nothing is stored, most of this is simple by design:

- **Consent** — user has to check a box before uploading ("I consent to my audio being processed for pronunciation analysis. Audio is not stored."). Not checked by default.
- **Storage** — none. Audio only exists in memory inside the API route while the request is being processed.
- **Retention** — zero, since nothing is saved anywhere.
- **Data residency** — being upfront about a real gap here: Deepgram and Groq process the audio outside India, so it does technically leave the country briefly during processing. For a production version, I'd look at self-hosting the STT model in an India region to avoid this.
- **Deletion** — not applicable right now since there's nothing to delete. If I added user accounts/history later, I'd need a proper delete endpoint to satisfy right-to-erasure.

## 6. Trade-offs and what I'd build next

- Used confidence scores as a proxy for pronunciation quality instead of true phoneme-level scoring, because of time. Next step: add a "read this sentence" mode with a forced-aligner (wav2vec2 or similar) for actual phoneme-level accuracy.
- No user accounts or history — everything is one-shot and stateless. Keeps the DPDP story simple, but a real product would want to show progress over time. That would mean adding storage, which comes with retention/residency/deletion obligations I've deliberately avoided for this scope.
- Used Groq over a stronger reasoning model for speed, since the task doesn't need deep reasoning. Would revisit if explanations turn out too generic in testing.
- Kept everything in one Next.js app with no queue or background jobs. Fine for now since Deepgram + Groq are both fast, but if I swapped in a heavier self-hosted model later, I'd move analysis to a background job instead of blocking the request.