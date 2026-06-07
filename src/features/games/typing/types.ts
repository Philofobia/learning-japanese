import type { KanaGroup } from "@/data/kana";

/** Which script the kana prompt is shown in. */
export type TypingScript = "hiragana" | "katakana" | "both";

/** Number of kana in a round; "unlimited" loops until the player stops. */
export type TypingLength = 10 | 25 | 50 | "unlimited";

export interface TypingSettings {
  /** Which kana sets to draw from. At least one is always selected. */
  groups: KanaGroup[];
  script: TypingScript;
  length: TypingLength;
}

export const TYPING_LENGTHS: TypingLength[] = [10, 25, 50, "unlimited"];

export const DEFAULT_TYPING_SETTINGS: TypingSettings = {
  groups: ["basic"],
  script: "hiragana",
  length: 25,
};
