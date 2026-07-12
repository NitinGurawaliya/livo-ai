let audioContext: AudioContext | null = null;
let loadingInterval: ReturnType<typeof setInterval> | null = null;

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

/** Tick when the user submits audio for analysis. */
export function playSubmitTick() {
  playTone(880, 0.08, 0.22);
  setTimeout(() => playTone(1175, 0.07, 0.18), 45);
}

/** Bright ascending chime for a strong score. */
export function playSuccessSound() {
  playTone(523, 0.14, 0.24);
  setTimeout(() => playTone(659, 0.14, 0.22), 100);
  setTimeout(() => playTone(784, 0.2, 0.2), 200);
}

/** Neutral completion tone for a middling score. */
export function playNeutralSound() {
  playTone(440, 0.16, 0.22);
  setTimeout(() => playTone(554, 0.18, 0.2), 130);
}

/** Soft descending tone for a low score. */
export function playLowScoreSound() {
  playTone(330, 0.22, 0.24);
  setTimeout(() => playTone(262, 0.3, 0.22, "triangle"), 180);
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

/** Gentle rhythmic pulse while analysis is running. */
export function startLoadingAmbience() {
  stopLoadingAmbience();
  playTone(330, 0.1, 0.14, "triangle");
  loadingInterval = setInterval(() => {
    playTone(392, 0.09, 0.12, "sine");
  }, 1400);
}

export function stopLoadingAmbience() {
  if (loadingInterval) {
    clearInterval(loadingInterval);
    loadingInterval = null;
  }
}
