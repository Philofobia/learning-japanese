import * as React from "react";

import { kanaInGroups, type Kana } from "@/data/kana";

import { isCorrect, isPrefixOfAnswer } from "./romaji";
import type { TypingSettings } from "./types";

export interface TypingQuestion {
  kana: Kana;
  script: "hiragana" | "katakana";
}

export interface TypingGameState {
  question: TypingQuestion | null;
  input: string;
  onInput: (value: string) => void;
  correct: number;
  skipped: number;
  mistakes: number;
  answered: number;
  /** Target number of kana, or null when unlimited. */
  total: number | null;
  seconds: number;
  /** kana answered correctly per minute. */
  speed: number;
  isFinished: boolean;
  /** Current input can no longer become a correct answer. */
  isError: boolean;
  skip: () => void;
  finish: () => void;
  reset: () => void;
}

export function useTypingGame(settings: TypingSettings): TypingGameState {
  const pool = React.useMemo(() => kanaInGroups(settings.groups), [settings.groups]);

  const total = settings.length === "unlimited" ? null : settings.length;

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
  const [skipped, setSkipped] = React.useState(0);
  const [mistakes, setMistakes] = React.useState(0);
  const [seconds, setSeconds] = React.useState(0);
  const [started, setStarted] = React.useState(false);
  const [isFinished, setIsFinished] = React.useState(false);

  // tracks whether the previous keystroke had already left the "valid prefix"
  // path, so one typo isn't counted many times
  const wasErrorRef = React.useRef(false);

  const answered = correct + skipped;
  const isError = !!question && input.length > 0 && !isPrefixOfAnswer(question.kana, input);
  const speed = seconds > 0 ? Math.round((correct / seconds) * 60) : 0;

  const reset = React.useCallback(() => {
    wasErrorRef.current = false;
    setQuestion(pickQuestion());
    setInput("");
    setCorrect(0);
    setSkipped(0);
    setMistakes(0);
    setSeconds(0);
    setStarted(false);
    setIsFinished(false);
  }, [pickQuestion]);

  // timer ticks while playing
  React.useEffect(() => {
    if (!started || isFinished) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, isFinished]);

  const advance = React.useCallback(
    (nextAnswered: number, prevRomaji: string) => {
      setInput("");
      wasErrorRef.current = false;
      if (total !== null && nextAnswered >= total) {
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
      if (isFinished || !question) return;
      setStarted(true);

      if (isCorrect(question.kana, value)) {
        const nextCorrect = correct + 1;
        setCorrect(nextCorrect);
        advance(nextCorrect + skipped, question.kana.romaji);
        return;
      }

      setInput(value);
      const stillValid = isPrefixOfAnswer(question.kana, value);
      if (!stillValid && value.length > 0) {
        if (!wasErrorRef.current) setMistakes((m) => m + 1);
        wasErrorRef.current = true;
      } else {
        wasErrorRef.current = false;
      }
    },
    [isFinished, question, correct, skipped, advance],
  );

  const skip = React.useCallback(() => {
    if (isFinished || !question) return;
    setStarted(true);
    const nextSkipped = skipped + 1;
    setSkipped(nextSkipped);
    advance(correct + nextSkipped, question.kana.romaji);
  }, [isFinished, question, skipped, correct, advance]);

  const finish = React.useCallback(() => {
    setIsFinished(true);
  }, []);

  return {
    question,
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
    skip,
    finish,
    reset,
  };
}
