import { type KanaRow, type Script, BASIC_ROWS } from "@/data/kana";

export type PairType =
  | "hiraKata"
  | "hiraRomaji"
  | "kataRomaji"
  | "hiraKataRomaji";

/** How much of the mnemonic to reveal on each card. */
export type MnemonicMode = "off" | "emoji" | "full";

export interface MemorySettings {
  pairType: PairType;
  /** Number of matching pairs on the board. */
  pairs: number;
  /** Which kana rows to draw from. At least one is always selected. */
  rows: KanaRow[];
  mnemonic: MnemonicMode;
}

export interface MemoryCard {
  /** Unique per card instance. */
  id: string;
  /** The (unique) romaji identifies which kana this card belongs to — the match key. */
  romaji: string;
  /** Which script this particular card displays. */
  script: Script;
  /** The glyph or romaji text shown when the card is face up. */
  value: string;
  emoji: string;
  hint: { en: string; it: string };
  isFlipped: boolean;
  isMatched: boolean;
}

export const PAIR_SIZES = [6, 8, 10, 12] as const;

export const DEFAULT_SETTINGS: MemorySettings = {
  pairType: "hiraKata",
  pairs: 8,
  rows: BASIC_ROWS,
  mnemonic: "full",
};
