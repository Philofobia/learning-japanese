import * as React from "react";

import { kanaInRows, type Kana } from "@/data/kana";

import { isCorrect, isPrefixOfAnswer } from "./romaji";
import type { KanaStat, RoundResult } from "./profile";
import type { TypingSettings } from "./types";

/** How long the input flashes red on an error before advancing (ms). */
const ERROR_FLASH_MS = 350;

export interface TypingQuestion {
  kana: Kana;
  script: "hiragana" | "katakana";
}

export interface TypingGameState {
  question: TypingQuestion | null;
  input: string;
  onInput: (value: string) => void;
  correct: number;
  wrong: number;
  skipped: number;
  /** Target number of correct answers, or null when unlimited. */
  total: number | null;
  seconds: number;
  /** kana answered correctly per minute. */
  speed: number;
  isFinished: boolean;
  /** Input just hit a wrong answer and is flashing red before advancing. */
  isError: boolean;
  /** Non-null once the round is finished; the round's contribution to stats. */
  result: RoundResult | null;
  skip: () => void;
  finish: () => void;
  reset: () => void;
}

export function useTypingGame(settings: TypingSettings): TypingGameState {
  const pool = React.useMemo(() => kanaInRows(settings.rows), [settings.rows]);

  const total = settings.length === "unlimited" ? null : settings.length;
  const suddenDeath = settings.length === "unlimited" && settings.suddenDeath;

  const pickQuestion = React.useCallback(
    (prevRomaji?: string): TypingQuestion => {
      let kana = pool[Math.floor(Math.random() * pool.length)];
      // avoid immediate repeats when the pool is big enough
      while (pool.length > 1 && kana.romaji === prevRomaji) {
        kana = pool[Math.floor(Math.random() * pool.length)];
      }
      const script =
        settings.script === "both"
          ? Math.random() < 0.5
            ? "hiragana"
            : "katakana"
          : settings.script;
      return { kana, script };
    },
    [pool, settings.script],
  );

  const [question, setQuestion] = React.useState<TypingQuestion | null>(() =>
    pickQuestion(),
  );
  const [input, setInput] = React.useState("");
  const [correct, setCorrect] = React.useState(0);
  const [wrong, setWrong] = React.useState(0);
  const [skipped, setSkipped] = React.useState(0);
  const [seconds, setSeconds] = React.useState(0);
  const [isFinished, setIsFinished] = React.useState(false);
  const [flashing, setFlashing] = React.useState(false);
  const [maxStreak, setMaxStreak] = React.useState(0);
  const [kanaStats, setKanaStats] = React.useState<Record<string, KanaStat>>({});

  // current consecutive-correct run — only ever touched in event handlers, so
  // it can stay a ref (never read during render, never mutated in an updater)
  const streakRef = React.useRef(0);
  const flashTimer = React.useRef<number | null>(null);

  const speed = seconds > 0 ? Math.round((correct / seconds) * 60) : 0;

  const bumpKana = React.useCallback((romaji: string, success: boolean) => {
    setKanaStats((prev) => {
      const cur = prev[romaji] ?? { correct: 0, attempts: 0 };
      return {
        ...prev,
        [romaji]: {
          correct: cur.correct + (success ? 1 : 0),
          attempts: cur.attempts + 1,
        },
      };
    });
  }, []);

  const clearFlashTimer = React.useCallback(() => {
    if (flashTimer.current !== null) {
      window.clearTimeout(flashTimer.current);
      flashTimer.current = null;
    }
  }, []);

  const reset = React.useCallback(() => {
    clearFlashTimer();
    streakRef.current = 0;
    setMaxStreak(0);
    setKanaStats({});
    setFlashing(false);
    setQuestion(pickQuestion());
    setInput("");
    setCorrect(0);
    setWrong(0);
    setSkipped(0);
    setSeconds(0);
    setIsFinished(false);
  }, [pickQuestion, clearFlashTimer]);

  // timer ticks from when the round loads until it finishes
  React.useEffect(() => {
    if (isFinished) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isFinished]);

  // tidy up a pending flash timer if the component unmounts mid-flash
  React.useEffect(() => clearFlashTimer, [clearFlashTimer]);

  const advance = React.useCallback(
    (nextCorrect: number, prevRomaji: string) => {
      setInput("");
      if (total !== null && nextCorrect >= total) {
        setIsFinished(true);
        setQuestion(null);
      } else {
        setQuestion(pickQuestion(prevRomaji));
      }
    },
    [total, pickQuestion],
  );

  const onInput = React.useCallback(
    (value: string) => {
      if (isFinished || !question || flashing) return;

      if (isCorrect(question.kana, value)) {
        bumpKana(question.kana.romaji, true);
        streakRef.current += 1;
        const streak = streakRef.current;
        setMaxStreak((m) => (streak > m ? streak : m));
        const nextCorrect = correct + 1;
        setCorrect(nextCorrect);
        advance(nextCorrect, question.kana.romaji);
        return;
      }

      setInput(value);

      // still a valid prefix → let the player keep typing
      if (value.length === 0 || isPrefixOfAnswer(question.kana, value)) return;

      // wrong answer: count it, flash red, then end (sudden death) or move on
      bumpKana(question.kana.romaji, false);
      streakRef.current = 0;
      setWrong((w) => w + 1);
      setFlashing(true);

      const prevRomaji = question.kana.romaji;
      flashTimer.current = window.setTimeout(() => {
        flashTimer.current = null;
        setFlashing(false);
        setInput("");
        if (suddenDeath) {
          setIsFinished(true);
          setQuestion(null);
        } else {
          setQuestion(pickQuestion(prevRomaji));
        }
      }, ERROR_FLASH_MS);
    },
    [isFinished, question, flashing, correct, advance, bumpKana, suddenDeath, pickQuestion],
  );

  const skip = React.useCallback(() => {
    if (isFinished || !question || flashing) return;
    streakRef.current = 0;
    setSkipped((s) => s + 1);
    // skips re-roll without counting toward the target (must get it right)
    advance(correct, question.kana.romaji);
  }, [isFinished, question, flashing, correct, advance]);

  const finish = React.useCallback(() => {
    clearFlashTimer();
    setFlashing(false);
    setIsFinished(true);
  }, [clearFlashTimer]);

  const result = React.useMemo<RoundResult | null>(() => {
    if (!isFinished) return null;
    return {
      length: settings.length,
      suddenDeath,
      correct,
      wrong,
      skipped,
      seconds,
      speed,
      maxStreak,
      kana: kanaStats,
    };
  }, [
    isFinished,
    settings.length,
    suddenDeath,
    correct,
    wrong,
    skipped,
    seconds,
    speed,
    maxStreak,
    kanaStats,
  ]);

  return {
    question,
    input,
    onInput,
    correct,
    wrong,
    skipped,
    total,
    seconds,
    speed,
    isFinished,
    isError: flashing,
    result,
    skip,
    finish,
    reset,
  };
}
