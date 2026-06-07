import * as React from "react";
import { ArrowLeft, Infinity as InfinityIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OptionPill } from "@/components/ui/option-pill";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";

import {
  DEFAULT_KANJI_SETTINGS,
  KANJI_LENGTHS,
  KANJI_POOLS,
  type KanjiPool,
  type KanjiSettings,
} from "./types";

const POOL_LABEL: Record<KanjiPool, TranslationKey> = {
  300: "kanji.settings.pool.300",
  750: "kanji.settings.pool.750",
  1500: "kanji.settings.pool.1500",
};

interface KanjiSettingsProps {
  onStart: (settings: KanjiSettings) => void;
  onBack: () => void;
}

export function KanjiSettingsScreen({ onStart, onBack }: KanjiSettingsProps) {
  const { t } = useTranslation();
  const [settings, setSettings] =
    React.useState<KanjiSettings>(DEFAULT_KANJI_SETTINGS);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("common.back")}
      </button>

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("kanji.settings.title")}
      </h1>
      <p className="mt-1 text-muted-foreground">{t("kanji.settings.subtitle")}</p>

      <Card className="mt-8">
        <CardContent className="space-y-8 p-6">
          {/* word pool */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("kanji.settings.pool")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {KANJI_POOLS.map((pool) => (
                <OptionPill
                  key={pool}
                  active={settings.pool === pool}
                  onClick={() => setSettings((s) => ({ ...s, pool }))}
                >
                  {t(POOL_LABEL[pool])}
                </OptionPill>
              ))}
            </div>
          </fieldset>

          {/* length */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("kanji.settings.length")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {KANJI_LENGTHS.map((len) => (
                <OptionPill
                  key={String(len)}
                  active={settings.length === len}
                  onClick={() => setSettings((s) => ({ ...s, length: len }))}
                >
                  {len === "unlimited" ? (
                    <span className="inline-flex items-center gap-1.5">
                      <InfinityIcon className="h-4 w-4" />
                      {t("kanji.settings.length.unlimited")}
                    </span>
                  ) : (
                    len
                  )}
                </OptionPill>
              ))}
            </div>
          </fieldset>
        </CardContent>
      </Card>

      <Button size="lg" className="mt-8 w-full" onClick={() => onStart(settings)}>
        {t("kanji.settings.start")}
      </Button>
    </div>
  );
}
