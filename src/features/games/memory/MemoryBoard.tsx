import { ArrowLeft, RotateCcw, Settings2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/cn";

import { MemoryCard } from "./MemoryCard";
import { useMemoryGame } from "./useMemoryGame";
import type { MemorySettings } from "./types";

function formatTime(total: number): string {
  const m = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// column count tuned so larger boards stay compact
function columnsFor(cardCount: number): string {
  if (cardCount <= 12) return "grid-cols-3 sm:grid-cols-4";
  if (cardCount <= 16) return "grid-cols-4";
  if (cardCount <= 20) return "grid-cols-4 sm:grid-cols-5";
  return "grid-cols-4 sm:grid-cols-6";
}

interface MemoryBoardProps {
  settings: MemorySettings;
  onChangeSettings: () => void;
  onExit: () => void;
}

export function MemoryBoard({ settings, onChangeSettings, onExit }: MemoryBoardProps) {
  const { t } = useTranslation();
  const game = useMemoryGame(settings);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-8">
      {/* top bar */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onChangeSettings}>
            <Settings2 className="h-4 w-4" />
            {t("memory.action.newSettings")}
          </Button>
          <Button variant="secondary" size="sm" onClick={game.reset}>
            <RotateCcw className="h-4 w-4" />
            {t("memory.action.restart")}
          </Button>
        </div>
      </div>

      {/* HUD */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <Stat label={t("memory.hud.moves")} value={String(game.moves)} />
        <Stat
          label={t("memory.hud.matches")}
          value={`${game.matchedPairs}/${game.totalPairs}`}
        />
        <Stat label={t("memory.hud.time")} value={formatTime(game.seconds)} />
      </div>

      {/* board */}
      <div className={cn("relative grid gap-2.5 sm:gap-3", columnsFor(game.cards.length))}>
        {game.cards.map((card) => (
          <MemoryCard
            key={card.id}
            card={card}
            mnemonic={settings.mnemonic}
            onFlip={game.flip}
          />
        ))}

        {game.isWon && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card px-8 py-7 text-center shadow-lg">
              <p className="text-2xl font-semibold">{t("memory.win.title")}</p>
              <p className="text-muted-foreground">
                {t("memory.win.summary", {
                  moves: game.moves,
                  time: formatTime(game.seconds),
                })}
              </p>
              <Button className="mt-1" onClick={game.reset}>
                <RotateCcw className="h-4 w-4" />
                {t("memory.win.again")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-center">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}
