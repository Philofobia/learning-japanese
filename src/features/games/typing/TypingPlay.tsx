import * as React from "react";
import { ArrowLeft, RotateCcw, Settings2, SkipForward, Flag, BarChart3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/cn";

import { recordRound, type RoundResult } from "./profile";
import { useTypingGame } from "./useTypingGame";
import type { TypingSettings } from "./types";

function formatTime(total: number): string {
  const m = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

interface TypingPlayProps {
  settings: TypingSettings;
  onChangeSettings: () => void;
  onShowProfile: () => void;
  onExit: () => void;
}

export function TypingPlay({
  settings,
  onChangeSettings,
  onShowProfile,
  onExit,
}: TypingPlayProps) {
  const { t } = useTranslation();
  const game = useTypingGame(settings);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // keep focus on the field as questions advance
  React.useEffect(() => {
    if (!game.isFinished) inputRef.current?.focus();
  }, [game.question, game.isFinished]);

  // persist the round's stats exactly once when it finishes (StrictMode-safe)
  const recordedRef = React.useRef(false);
  React.useEffect(() => {
    if (!game.isFinished) recordedRef.current = false;
  }, [game.isFinished]);
  React.useEffect(() => {
    const r = game.result;
    if (!r || recordedRef.current) return;
    recordedRef.current = true;
    if (r.correct + r.wrong + r.skipped > 0) recordRound(r);
  }, [game.result]);

  if (game.isFinished) {
    return (
      <Results
        result={game.result}
        formatTime={formatTime}
        onAgain={game.reset}
        onChangeSettings={onChangeSettings}
        onShowProfile={onShowProfile}
        onExit={onExit}
      />
    );
  }

  const progressLabel =
    game.total === null
      ? String(game.correct)
      : `${game.correct}/${game.total}`;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 py-6 sm:py-8">
      {/* top bar */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </button>
        <Button variant="secondary" size="sm" onClick={onChangeSettings}>
          <Settings2 className="h-4 w-4" />
          {t("typing.action.newSettings")}
        </Button>
      </div>

      {/* HUD */}
      <div className="mb-8 grid grid-cols-4 gap-3">
        <Stat label={t("typing.hud.progress")} value={progressLabel} />
        <Stat label={t("typing.hud.correct")} value={String(game.correct)} />
        <Stat label={t("typing.hud.time")} value={formatTime(game.seconds)} />
        <Stat label={t("typing.hud.speed")} value={String(game.speed)} />
      </div>

      {settings.length === "unlimited" && settings.suddenDeath && (
        <p className="mb-4 text-center text-sm font-medium text-error">
          {t("typing.play.suddenDeath")}
        </p>
      )}

      {/* prompt */}
      <div className="flex flex-1 flex-col items-center justify-center gap-8 pb-6">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {t("typing.play.prompt")}
          </span>
          <span
            key={game.question?.kana.romaji}
            className="font-jp text-7xl leading-none select-none sm:text-8xl"
          >
            {game.question
              ? game.question.script === "hiragana"
                ? game.question.kana.hiragana
                : game.question.kana.katakana
              : ""}
          </span>
        </div>

        <input
          ref={inputRef}
          value={game.input}
          onChange={(e) => game.onInput(e.target.value)}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          placeholder="romaji…"
          aria-label={t("typing.play.prompt")}
          className={cn(
            "w-56 rounded-md border bg-card px-4 py-3 text-center text-2xl font-medium outline-none transition-colors",
            game.isError
              ? "border-error text-error"
              : "border-border focus:border-primary",
          )}
        />

        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={game.skip}>
            <SkipForward className="h-4 w-4" />
            {t("typing.action.skip")}
          </Button>
          {game.total === null && (
            <Button size="sm" onClick={game.finish}>
              <Flag className="h-4 w-4" />
              {t("typing.action.finish")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-center">
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function Results({
  result,
  formatTime,
  onAgain,
  onChangeSettings,
  onShowProfile,
  onExit,
}: {
  result: RoundResult | null;
  formatTime: (n: number) => string;
  onAgain: () => void;
  onChangeSettings: () => void;
  onShowProfile: () => void;
  onExit: () => void;
}) {
  const { t } = useTranslation();
  if (!result) return null;

  const { correct, wrong, skipped, seconds, speed, suddenDeath } = result;
  const attempts = correct + wrong;
  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">{t("typing.results.title")}</h1>
      {suddenDeath && (
        <p className="mt-2 text-sm font-medium text-error">
          {t("typing.results.survivedLabel", { count: correct })}
        </p>
      )}
      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <Stat label={t("typing.hud.correct")} value={String(correct)} />
        <Stat label={t("typing.results.accuracy")} value={`${accuracy}%`} />
        <Stat label={t("typing.hud.speed")} value={String(speed)} />
        <Stat label={t("typing.hud.time")} value={formatTime(seconds)} />
        <Stat label={t("typing.results.skipped")} value={String(skipped)} />
        <Stat label={t("typing.results.errors")} value={String(wrong)} />
      </div>

      <div className="mt-8 flex w-full flex-col gap-2">
        <Button size="lg" onClick={onAgain}>
          <RotateCcw className="h-4 w-4" />
          {t("typing.results.again")}
        </Button>
        <Button variant="secondary" onClick={onShowProfile}>
          <BarChart3 className="h-4 w-4" />
          {t("typing.results.viewProfile")}
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onChangeSettings}>
            {t("typing.action.newSettings")}
          </Button>
          <Button variant="ghost" className="flex-1" onClick={onExit}>
            {t("common.back")}
          </Button>
        </div>
      </div>
    </div>
  );
}
