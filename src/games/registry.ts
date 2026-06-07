import type { TranslationKey } from "@/i18n/translations";

export type GameId = "memory" | "kanji" | "typing";

export interface GameMeta {
  id: GameId;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  emoji: string;
  /** Disabled games show a "coming soon" badge and can't be launched. */
  available: boolean;
}

/**
 * Central catalogue of mini-games. The home screen renders one card per entry;
 * add a new game here and create its feature folder under `src/features/games`.
 */
export const GAMES: GameMeta[] = [
  {
    id: "memory",
    titleKey: "game.memory.title",
    descKey: "game.memory.desc",
    emoji: "🃏",
    available: true,
  },
  {
    id: "kanji",
    titleKey: "game.kanji.title",
    descKey: "game.kanji.desc",
    emoji: "🀄",
    available: false,
  },
  {
    id: "typing",
    titleKey: "game.typing.title",
    descKey: "game.typing.desc",
    emoji: "⌨️",
    available: false,
  },
];
