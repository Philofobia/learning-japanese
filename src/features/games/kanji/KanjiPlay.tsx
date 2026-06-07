import * as React from "react";
import { ArrowLeft, Flag, RotateCcw, Settings2, SkipForward } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/cn";

import { useKanjiGame } from "./useKanjiGame";
import type { KaishiWord } from "./data";
import type { KanjiSettings } from "./types";

function formatTime(total: number): string {
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

interface KanjiPlayProps {
  words: KaishiWord[];
  settings: KanjiSettings;
  onChangeSettings: () => void;
  onExit: () => void;
}

export function KanjiPlay({ words, settings, onChangeSettings, onExit }: KanjiPlayProps) {
  const { t } = useTranslation();
  const game = useKanjiGame(words, settings);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!game.isFinished) inputRef.current?.focus();
  }, [game.word, game.isFinished]);

  if (game.isFinished) {
    return (
      <Results
        correct={game.correct}
        skipped={game.skipped}
        mistakes={game.mistakes}
        seconds={game.seconds}
        speed={game.speed}
        onAgain={game.reset}
        onChangeSettings={onChangeSettings}
        onExit={onExit}
      />
    );
  }

  const progressLabel =
    game.total === null ? String(game.answered) : `${game.answered}/${game.total}`;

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
          {t("kanji.action.newSettings")}
        </Button>
      </div>

      {/* HUD */}
      <div className="mb-8 grid grid-cols-4 gap-3">
        <Stat label={t("kanji.hud.progress")} value={progressLabel} />
        <Stat label={t("kanji.hud.correct")} value={String(game.correct)} />
        <Stat label={t("kanji.hud.time")} value={formatTime(game.seconds)} />
        <Stat label={t("kanji.hud.speed")} value={String(game.speed)} />
      </div>

      {/* prompt: word + meaning */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-6 text-center">
        <div className="flex flex-col items-center gap-3">
          <span
            key={game.word?.w}
            className="font-jp text-6xl leading-tight select-none sm:text-7xl"
          >
            {game.word?.w}
          </span>
          <span className="max-w-md text-base text-muted-foreground">
            {game.word?.m}
          </span>
        </div>

        {/* reveal after a skip */}
        <div className="h-6">
          {game.revealed && (
            <span className="text-sm text-error">
              {game.revealed.r.join(" / ")} · {game.revealed.ro.join(" / ")}
            </span>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {t("kanji.play.prompt")}
          </span>
          <input
            ref={inputRef}
            value={game.input}
            onChange={(e) => game.onInput(e.target.value)}
            autoFocus
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            placeholder={t("kanji.play.placeholder")}
            aria-label={t("kanji.play.prompt")}
            className={cn(
              "w-64 rounded-md border bg-card px-4 py-3 text-center text-2xl font-medium outline-none transition-colors",
              game.isError
                ? "border-error text-error"
                : "border-border focus:border-primary",
            )}
          />
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={game.skip}>
            <SkipForward className="h-4 w-4" />
            {t("kanji.action.skip")}
          </Button>
          {game.total === null && (
            <Button variant="secondary" size="sm" onClick={game.finish}>
              <Flag className="h-4 w-4" />
              {t("kanji.action.finish")}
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
  correct,
  skipped,
  mistakes,
  seconds,
  speed,
  onAgain,
  onChangeSettings,
  onExit,
}: {
  correct: number;
  skipped: number;
  mistakes: number;
  seconds: number;
  speed: number;
  onAgain: () => void;
  onChangeSettings: () => void;
  onExit: () => void;
}) {
  const { t } = useTranslation();
  const answered = correct + skipped;
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">{t("kanji.results.title")}</h1>
      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <Stat label={t("kanji.hud.correct")} value={String(correct)} />
        <Stat label={t("kanji.results.accuracy")} value={`${accuracy}%`} />
        <Stat label={t("kanji.hud.speed")} value={String(speed)} />
        <Stat label={t("kanji.hud.time")} value={formatTime(seconds)} />
        <Stat label={t("kanji.results.skipped")} value={String(skipped)} />
        <Stat label={t("kanji.results.typos")} value={String(mistakes)} />
      </div>

      <div className="mt-8 flex w-full flex-col gap-2">
        <Button size="lg" onClick={onAgain}>
          <RotateCcw className="h-4 w-4" />
          {t("kanji.results.again")}
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onChangeSettings}>
            {t("kanji.action.newSettings")}
          </Button>
          <Button variant="ghost" className="flex-1" onClick={onExit}>
            {t("common.back")}
          </Button>
        </div>
      </div>
    </div>
  );
}
