import * as React from "react";

import { acceptedAnswers, isCorrectAnswer, type KaishiWord } from "./data";
import type { KanjiSettings } from "./types";

export interface KanjiGameState {
  word: KaishiWord | null;
  input: string;
  onInput: (value: string) => void;
  correct: number;
  skipped: number;
  mistakes: number;
  answered: number;
  total: number | null;
  seconds: number;
  speed: number;
  isFinished: boolean;
  isError: boolean;
  /** Set briefly after a skip so the play screen can reveal the reading. */
  revealed: KaishiWord | null;
  skip: () => void;
  finish: () => void;
  reset: () => void;
}

export function useKanjiGame(
  words: KaishiWord[],
  settings: KanjiSettings,
): KanjiGameState {
  const pool = React.useMemo(
    () => words.slice(0, Math.min(settings.pool, words.length)),
    [words, settings.pool],
  );

  const total = settings.length === "unlimited" ? null : settings.length;

  const pick = React.useCallback(
    (prev?: KaishiWord): KaishiWord => {
      let w = pool[Math.floor(Math.random() * pool.length)];
      while (pool.length > 1 && prev && w.w === prev.w) {
        w = pool[Math.floor(Math.random() * pool.length)];
      }
      return w;
    },
    [pool],
  );

  const [word, setWord] = React.useState<KaishiWord | null>(() => pick());
  const [input, setInput] = React.useState("");
  const [correct, setCorrect] = React.useState(0);
  const [skipped, setSkipped] = React.useState(0);
  const [mistakes, setMistakes] = React.useState(0);
  const [seconds, setSeconds] = React.useState(0);
  const [started, setStarted] = React.useState(false);
  const [isFinished, setIsFinished] = React.useState(false);
  const [revealed, setRevealed] = React.useState<KaishiWord | null>(null);

  const wasErrorRef = React.useRef(false);
  const revealTimer = React.useRef<number | undefined>(undefined);

  const answered = correct + skipped;
  const isError =
    !!word &&
    input.length > 0 &&
    ![...acceptedAnswers(word)].some((a) => a.startsWith(input.trim().toLowerCase()));
  const speed = seconds > 0 ? Math.round((correct / seconds) * 60) : 0;

  const reset = React.useCallback(() => {
    window.clearTimeout(revealTimer.current);
    wasErrorRef.current = false;
    setWord(pick());
    setInput("");
    setCorrect(0);
    setSkipped(0);
    setMistakes(0);
    setSeconds(0);
    setStarted(false);
    setIsFinished(false);
    setRevealed(null);
  }, [pick]);

  React.useEffect(() => {
    if (!started || isFinished) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, isFinished]);

  React.useEffect(() => () => window.clearTimeout(revealTimer.current), []);

  const advance = React.useCallback(
    (nextAnswered: number, prev: KaishiWord) => {
      setInput("");
      wasErrorRef.current = false;
      if (total !== null && nextAnswered >= total) {
        setIsFinished(true);
        setWord(null);
      } else {
        setWord(pick(prev));
      }
    },
    [total, pick],
  );

  const onInput = React.useCallback(
    (value: string) => {
      if (isFinished || !word) return;
      setStarted(true);

      if (isCorrectAnswer(word, value)) {
        const nextCorrect = correct + 1;
        setCorrect(nextCorrect);
        advance(nextCorrect + skipped, word);
        return;
      }

      setInput(value);
      const stillValid = [...acceptedAnswers(word)].some((a) =>
        a.startsWith(value.trim().toLowerCase()),
      );
      if (!stillValid && value.length > 0) {
        if (!wasErrorRef.current) setMistakes((m) => m + 1);
        wasErrorRef.current = true;
      } else {
        wasErrorRef.current = false;
      }
    },
    [isFinished, word, correct, skipped, advance],
  );

  const skip = React.useCallback(() => {
    if (isFinished || !word) return;
    setStarted(true);
    // briefly reveal the reading the player missed
    setRevealed(word);
    window.clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(() => setRevealed(null), 1400);
    const nextSkipped = skipped + 1;
    setSkipped(nextSkipped);
    advance(correct + nextSkipped, word);
  }, [isFinished, word, skipped, correct, advance]);

  const finish = React.useCallback(() => setIsFinished(true), []);

  return {
    word,
    input,
    onInput,
    correct,
    skipped,
    mistakes,
    answered,
    total,
    seconds,
    speed,
    isFinished,
    isError,
    revealed,
    skip,
    finish,
    reset,
  };
}
