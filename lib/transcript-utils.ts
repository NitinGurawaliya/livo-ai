import { normalizeWord } from "./issue-inference";
import type { FlaggedWord } from "./types";

export function getAudioDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);

    const cleanup = () => {
      URL.revokeObjectURL(url);
      audio.removeAttribute("src");
      audio.load();
    };

    audio.addEventListener("loadedmetadata", () => {
      const duration = audio.duration;
      cleanup();
      if (!Number.isFinite(duration)) {
        reject(new Error("Could not read audio duration."));
        return;
      }
      resolve(duration);
    });

    audio.addEventListener("error", () => {
      cleanup();
      reject(new Error("Invalid audio file. Please upload a supported audio format."));
    });

    audio.load();
  });
}

export function buildFlaggedMap(flaggedWords: FlaggedWord[]): Map<string, FlaggedWord[]> {
  const map = new Map<string, FlaggedWord[]>();
  for (const flagged of flaggedWords) {
    const key = normalizeWord(flagged.word);
    const existing = map.get(key) ?? [];
    existing.push(flagged);
    map.set(key, existing);
  }
  return map;
}

export function findFlaggedMatch(
  token: string,
  flaggedByWord: Map<string, FlaggedWord[]>,
  used: Set<string>
): FlaggedWord | undefined {
  const key = normalizeWord(token);
  if (!key) return undefined;

  const matches = flaggedByWord.get(key);
  if (!matches?.length) return undefined;

  for (const match of matches) {
    const id = `${match.word}-${match.start}`;
    if (!used.has(id)) {
      used.add(id);
      return match;
    }
  }

  return undefined;
}

export function isAudioFile(file: File): boolean {
  if (file.type.startsWith("audio/")) return true;
  return /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(file.name);
}
