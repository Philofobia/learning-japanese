import { type KanaRow, BASIC_ROWS } from "@/data/kana";

/** Which script the kana prompt is shown in. */
export type TypingScript = "hiragana" | "katakana" | "both";

/** Number of kana in a round; "unlimited" loops until the player stops. */
export type TypingLength = 10 | 25 | 50 | "unlimited";

export interface TypingSettings {
  /** Which kana rows to draw from. At least one is always selected. */
  rows: KanaRow[];
  script: TypingScript;
  length: TypingLength;
  /**
   * Unlimited-only: when true, the first error ends the round immediately
   * (a survival mode). Forced to false for finite lengths.
   */
  suddenDeath: boolean;
}

export const TYPING_LENGTHS: TypingLength[] = [10, 25, 50, "unlimited"];

export const DEFAULT_TYPING_SETTINGS: TypingSettings = {
  rows: BASIC_ROWS,
  script: "hiragana",
  length: 25,
  suddenDeath: false,
};
