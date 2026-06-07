import type { Kana } from "@/data/kana";

/**
 * Alternative romanizations accepted in addition to the dataset's (Hepburn)
 * spelling, so the game is forgiving of Kunrei-shiki / wāpuro input.
 * Keyed by the canonical romaji used in `kana.ts`.
 */
const ALIASES: Record<string, string[]> = {
  shi: ["si"],
  chi: ["ti"],
  tsu: ["tu"],
  fu: ["hu"],
  ji: ["zi"],
  sha: ["sya"],
  shu: ["syu"],
  sho: ["syo"],
  cha: ["tya"],
  chu: ["tyu"],
  cho: ["tyo"],
  ja: ["zya", "jya"],
  ju: ["zyu", "jyu"],
  jo: ["zyo", "jyo"],
  dji: ["ji", "di", "zi"],
  dzu: ["zu", "du"],
  wo: ["o"],
  n: ["nn"],
};

/** All romaji strings considered a correct answer for a kana (lowercased). */
export function acceptedRomaji(kana: Kana): string[] {
  const base = kana.romaji.toLowerCase();
  return [base, ...(ALIASES[base] ?? [])];
}

/** Whether `input` could still grow into a correct answer (a valid prefix). */
export function isPrefixOfAnswer(kana: Kana, input: string): boolean {
  const v = input.toLowerCase();
  return acceptedRomaji(kana).some((a) => a.startsWith(v));
}

/** Whether `input` is a complete correct answer. */
export function isCorrect(kana: Kana, input: string): boolean {
  const v = input.toLowerCase().trim();
  return acceptedRomaji(kana).includes(v);
}
