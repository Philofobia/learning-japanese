/** How many of the (frequency-sorted) words to draw from. */
export type KanjiPool = 300 | 750 | 1500;

/** Number of words in a round; "unlimited" loops until the player stops. */
export type KanjiLength = 10 | 25 | 50 | "unlimited";

export interface KanjiSettings {
  pool: KanjiPool;
  length: KanjiLength;
}

export const KANJI_POOLS: KanjiPool[] = [300, 750, 1500];
export const KANJI_LENGTHS: KanjiLength[] = [10, 25, 50, "unlimited"];

export const DEFAULT_KANJI_SETTINGS: KanjiSettings = {
  pool: 300,
  length: 25,
};
