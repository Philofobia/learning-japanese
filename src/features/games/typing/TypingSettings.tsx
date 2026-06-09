import * as React from "react";
import { ArrowLeft, BarChart3, Infinity as InfinityIcon, Skull } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OptionPill } from "@/components/ui/option-pill";
import { KanaRowPicker } from "@/features/games/_shared/KanaRowPicker";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";

import {
  DEFAULT_TYPING_SETTINGS,
  TYPING_LENGTHS,
  type TypingScript,
  type TypingSettings,
} from "./types";

const SCRIPT_OPTIONS: { value: TypingScript; labelKey: TranslationKey }[] = [
  { value: "hiragana", labelKey: "typing.settings.script.hiragana" },
  { value: "katakana", labelKey: "typing.settings.script.katakana" },
  { value: "both", labelKey: "typing.settings.script.both" },
];

interface TypingSettingsProps {
  onStart: (settings: TypingSettings) => void;
  onShowProfile: () => void;
  onBack: () => void;
}

export function TypingSettingsScreen({
  onStart,
  onShowProfile,
  onBack,
}: TypingSettingsProps) {
  const { t } = useTranslation();
  const [settings, setSettings] =
    React.useState<TypingSettings>(DEFAULT_TYPING_SETTINGS);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </button>
        <Button variant="secondary" size="sm" onClick={onShowProfile}>
          <BarChart3 className="h-4 w-4" />
          {t("typing.settings.profile")}
        </Button>
      </div>

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("typing.settings.title")}
      </h1>
      <p className="mt-1 text-muted-foreground">{t("typing.settings.subtitle")}</p>

      <Card className="mt-8">
        <CardContent className="space-y-8 p-6">
          {/* character sets */}
          <KanaRowPicker
            value={settings.rows}
            onChange={(rows) => setSettings((s) => ({ ...s, rows }))}
          />

          {/* script */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("typing.settings.script")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {SCRIPT_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.value}
                  active={settings.script === opt.value}
                  onClick={() => setSettings((s) => ({ ...s, script: opt.value }))}
                >
                  {t(opt.labelKey)}
                </OptionPill>
              ))}
            </div>
          </fieldset>

          {/* length */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("typing.settings.length")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {TYPING_LENGTHS.map((len) => (
                <OptionPill
                  key={String(len)}
                  active={settings.length === len}
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      length: len,
                      // sudden death only applies to unlimited
                      suddenDeath: len === "unlimited" ? s.suddenDeath : false,
                    }))
                  }
                >
                  {len === "unlimited" ? (
                    <span className="inline-flex items-center gap-1.5">
                      <InfinityIcon className="h-4 w-4" />
                      {t("typing.settings.length.unlimited")}
                    </span>
                  ) : (
                    len
                  )}
                </OptionPill>
              ))}
            </div>
          </fieldset>

          {/* sudden death — unlimited only */}
          {settings.length === "unlimited" && (
            <fieldset>
              <legend className="mb-1 text-sm font-medium">
                {t("typing.settings.suddenDeath")}
              </legend>
              <p className="mb-3 text-sm text-muted-foreground">
                {t("typing.settings.suddenDeath.hint")}
              </p>
              <OptionPill
                active={settings.suddenDeath}
                onClick={() =>
                  setSettings((s) => ({ ...s, suddenDeath: !s.suddenDeath }))
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  <Skull className="h-4 w-4" />
                  {settings.suddenDeath
                    ? t("typing.settings.suddenDeath.on")
                    : t("typing.settings.suddenDeath.off")}
                </span>
              </OptionPill>
            </fieldset>
          )}
        </CardContent>
      </Card>

      <Button size="lg" className="mt-8 w-full" onClick={() => onStart(settings)}>
        {t("typing.settings.start")}
      </Button>
    </div>
  );
}
