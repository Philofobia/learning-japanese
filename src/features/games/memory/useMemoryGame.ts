import * as React from "react";

import { buildDeck } from "./deck";
import type { MemoryCard, MemorySettings } from "./types";

const FLIP_BACK_MS = 900;

export interface MemoryGameState {
  cards: MemoryCard[];
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  /** Seconds elapsed since the first flip. */
  seconds: number;
  isWon: boolean;
  flip: (id: string) => void;
  reset: () => void;
}

/**
 * Memory game engine. State is kept minimal and pure:
 *  - `deck`     immutable list of cards for the current game
 *  - `matched`  ids that have been paired off
 *  - `flipped`  the up to 2 ids currently face up and unresolved
 *
 * Match resolution happens in the `flip` event handler (not in an effect or a
 * state updater) so it runs exactly once per interaction and stays correct
 * under React StrictMode. The only effect is the clock interval.
 *
 * Resetting on a settings change is handled by remounting the board (see
 * `MemoryGame`), so there is no reset-on-prop effect here.
 */
export function useMemoryGame(settings: MemorySettings): MemoryGameState {
  const [deck, setDeck] = React.useState<MemoryCard[]>(() =>
    buildDeck(settings.pairType, settings.pairs, settings.groups),
  );
  const [matched, setMatched] = React.useState<Set<string>>(() => new Set());
  const [flipped, setFlipped] = React.useState<string[]>([]);
  const [moves, setMoves] = React.useState(0);
  const [seconds, setSeconds] = React.useState(0);
  const [started, setStarted] = React.useState(false);

  const flipBackTimer = React.useRef<number | undefined>(undefined);
  // synchronous mirror of `flipped` so back-to-back clicks in one tick don't
  // race on stale state (a human can out-click a render)
  const flippedRef = React.useRef<string[]>([]);

  const totalPairs = settings.pairs;
  const matchedPairs = matched.size / 2;
  const isWon = deck.length > 0 && matchedPairs === totalPairs;

  const reset = React.useCallback(() => {
    window.clearTimeout(flipBackTimer.current);
    flippedRef.current = [];
    setDeck(buildDeck(settings.pairType, settings.pairs, settings.groups));
    setMatched(new Set());
    setFlipped([]);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
  }, [settings.pairType, settings.pairs, settings.groups]);

  // clock: ticks while a game is in progress
  React.useEffect(() => {
    if (!started || isWon) return;
    const interval = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(interval);
  }, [started, isWon]);

  // clear any pending flip-back timer on unmount
  React.useEffect(() => () => window.clearTimeout(flipBackTimer.current), []);

  const flip = React.useCallback(
    (id: string) => {
      const current = flippedRef.current;
      if (current.length >= 2) return; // board locked while a pair resolves
      if (current.includes(id) || matched.has(id)) return;

      setStarted(true);
      const next = [...current, id];
      flippedRef.current = next;
      setFlipped(next);

      if (next.length !== 2) return;

      setMoves((m) => m + 1);
      const [a, b] = next.map((cardId) => deck.find((c) => c.id === cardId)!);

      if (a && b && a.romaji === b.romaji) {
        setMatched((prev) => new Set(prev).add(a.id).add(b.id));
        flippedRef.current = [];
        setFlipped([]);
      } else {
        flipBackTimer.current = window.setTimeout(() => {
          flippedRef.current = [];
          setFlipped([]);
        }, FLIP_BACK_MS);
      }
    },
    [matched, deck],
  );

  const cards = React.useMemo<MemoryCard[]>(
    () =>
      deck.map((c) => ({
        ...c,
        isMatched: matched.has(c.id),
        isFlipped: matched.has(c.id) || flipped.includes(c.id),
      })),
    [deck, matched, flipped],
  );

  return {
    cards,
    moves,
    matchedPairs,
    totalPairs,
    seconds,
    isWon,
    flip,
    reset,
  };
}
