import { kanaInGroups, type Kana, type KanaGroup, type Script } from "@/data/kana";

import type { MemoryCard, PairType } from "./types";

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function valueFor(kana: Kana, script: Script): string {
  if (script === "hiragana") return kana.hiragana;
  if (script === "katakana") return kana.katakana;
  return kana.romaji;
}

/** The two scripts that make up a pair, given the chosen pair type. */
function scriptsForPair(pairType: PairType): [Script, Script] {
  switch (pairType) {
    case "hiraKata":
      return ["hiragana", "katakana"];
    case "hiraRomaji":
      return ["hiragana", "romaji"];
    case "kataRomaji":
      return ["katakana", "romaji"];
    case "hiraKataRomaji": {
      // pick two distinct scripts at random for variety
      const all: Script[] = ["hiragana", "katakana", "romaji"];
      const shuffled = shuffle(all);
      return [shuffled[0], shuffled[1]];
    }
  }
}

/**
 * Build a shuffled deck: `pairs` random kana drawn from the selected groups,
 * each turned into two cards whose scripts depend on the pair type. Cards that
 * share a `romaji` form a match. If fewer kana are available than requested,
 * the deck simply uses what's there.
 */
export function buildDeck(
  pairType: PairType,
  pairs: number,
  groups: KanaGroup[],
): MemoryCard[] {
  const pool = kanaInGroups(groups);
  const chosen = shuffle(pool).slice(0, pairs);

  const cards: MemoryCard[] = chosen.flatMap((kana) => {
    const [scriptA, scriptB] = scriptsForPair(pairType);
    const base = {
      romaji: kana.romaji,
      emoji: kana.emoji,
      hint: kana.hint,
      isFlipped: false,
      isMatched: false,
    };
    return [
      {
        ...base,
        id: `${kana.romaji}-${scriptA}-a`,
        script: scriptA,
        value: valueFor(kana, scriptA),
      },
      {
        ...base,
        id: `${kana.romaji}-${scriptB}-b`,
        script: scriptB,
        value: valueFor(kana, scriptB),
      },
    ];
  });

  return shuffle(cards);
}
