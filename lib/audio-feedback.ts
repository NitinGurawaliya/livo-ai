let audioContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

function playTone(
  frequency: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine"
) {
  const ctx = getContext();
  if (!ctx) return;

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + duration);
}

/** Subtle tick when the user submits audio for analysis. */
export function playSubmitTick() {
  playTone(880, 0.06, 0.06);
  setTimeout(() => playTone(1175, 0.05, 0.04), 40);
}

/** Bright ascending chime for a strong score. */
export function playSuccessSound() {
  playTone(523, 0.12, 0.07);
  setTimeout(() => playTone(659, 0.12, 0.07), 90);
  setTimeout(() => playTone(784, 0.18, 0.06), 180);
}

/** Neutral completion tone for a middling score. */
export function playNeutralSound() {
  playTone(440, 0.14, 0.06);
  setTimeout(() => playTone(554, 0.16, 0.05), 120);
}

/** Soft descending tone for a low score. */
export function playLowScoreSound() {
  playTone(330, 0.2, 0.07);
  setTimeout(() => playTone(262, 0.28, 0.06, "triangle"), 160);
}

export function playResultSound(score: number) {
  if (score >= 80) {
    playSuccessSound();
    return;
  }
  if (score >= 60) {
    playNeutralSound();
    return;
  }
  playLowScoreSound();
}
