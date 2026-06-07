import * as React from "react";
import { Lock, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/LanguageProvider";
import { GAMES, type GameId } from "@/games/registry";
import { cn } from "@/lib/cn";

import { LanguageToggle } from "./LanguageToggle";

interface HomeScreenProps {
  onLaunch: (game: GameId) => void;
}

export function HomeScreen({ onLaunch }: HomeScreenProps) {
  const { t } = useTranslation();
  const firstAvailable = GAMES.find((g) => g.available)?.id ?? null;
  const [selected, setSelected] = React.useState<GameId | null>(firstAvailable);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-10 sm:py-16">
      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-jp text-3xl text-primary">仮名</span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("app.title")}
            </h1>
          </div>
          <p className="mt-2 max-w-md text-muted-foreground">{t("app.subtitle")}</p>
        </div>
        <LanguageToggle />
      </header>

      <section className="mt-10">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted-foreground">
          {t("home.chooseGame")}
        </h2>
        <div
          role="radiogroup"
          aria-label={t("home.chooseGame")}
          className="grid gap-4 sm:grid-cols-3"
        >
          {GAMES.map((game) => {
            const active = selected === game.id;
            return (
              <button
                key={game.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!game.available}
                onClick={() => setSelected(game.id)}
                className={cn(
                  "group relative flex h-full flex-col items-start gap-3 rounded-lg border bg-card p-5 text-left transition-all duration-[var(--duration-fast)] ease-[var(--ease-soft)]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  game.available
                    ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md"
                    : "cursor-not-allowed opacity-60",
                  active
                    ? "border-primary shadow-md ring-1 ring-primary"
                    : "border-border",
                )}
              >
                <span className="text-3xl leading-none" aria-hidden>
                  {game.emoji}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{t(game.titleKey)}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {t(game.descKey)}
                  </span>
                </span>
                {!game.available && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    {t("home.comingSoon")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-auto pt-10">
        <Button
          size="lg"
          className="w-full sm:w-auto"
          disabled={!selected}
          onClick={() => selected && onLaunch(selected)}
        >
          <Play className="h-5 w-5" />
          {t("home.start")}
        </Button>
      </div>
    </div>
  );
}
