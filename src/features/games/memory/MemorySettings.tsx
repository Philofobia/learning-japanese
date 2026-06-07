import * as React from "react";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OptionPill } from "@/components/ui/option-pill";
import { RadioGroup, RadioCard } from "@/components/ui/radio-group";
import { KanaGroupPicker } from "@/features/games/_shared/KanaGroupPicker";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";

import {
  DEFAULT_SETTINGS,
  PAIR_SIZES,
  type MemorySettings,
  type MnemonicMode,
  type PairType,
} from "./types";

const PAIR_TYPE_OPTIONS: { value: PairType; labelKey: TranslationKey }[] = [
  { value: "hiraKata", labelKey: "memory.settings.pairType.hiraKata" },
  { value: "hiraRomaji", labelKey: "memory.settings.pairType.hiraRomaji" },
  { value: "kataRomaji", labelKey: "memory.settings.pairType.kataRomaji" },
  { value: "hiraKataRomaji", labelKey: "memory.settings.pairType.hiraKataRomaji" },
];

const MNEMONIC_OPTIONS: { value: MnemonicMode; labelKey: TranslationKey }[] = [
  { value: "off", labelKey: "memory.settings.mnemonic.off" },
  { value: "emoji", labelKey: "memory.settings.mnemonic.emoji" },
  { value: "full", labelKey: "memory.settings.mnemonic.full" },
];

interface MemorySettingsProps {
  onStart: (settings: MemorySettings) => void;
  onBack: () => void;
}

export function MemorySettingsScreen({ onStart, onBack }: MemorySettingsProps) {
  const { t } = useTranslation();
  const [settings, setSettings] = React.useState<MemorySettings>(DEFAULT_SETTINGS);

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
        {t("memory.settings.title")}
      </h1>
      <p className="mt-1 text-muted-foreground">{t("memory.settings.subtitle")}</p>

      <Card className="mt-8">
        <CardContent className="space-y-8 p-6">
          {/* pair type */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("memory.settings.pairType")}
            </legend>
            <RadioGroup
              value={settings.pairType}
              onValueChange={(value) =>
                setSettings((s) => ({ ...s, pairType: value as PairType }))
              }
              className="sm:grid-cols-2"
            >
              {PAIR_TYPE_OPTIONS.map((opt) => (
                <RadioCard key={opt.value} value={opt.value}>
                  <span className="text-sm font-medium">{t(opt.labelKey)}</span>
                </RadioCard>
              ))}
            </RadioGroup>
          </fieldset>

          {/* character sets */}
          <KanaGroupPicker
            value={settings.groups}
            onChange={(groups) => setSettings((s) => ({ ...s, groups }))}
          />

          {/* board size */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("memory.settings.size")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {PAIR_SIZES.map((size) => (
                <OptionPill
                  key={size}
                  active={settings.pairs === size}
                  onClick={() => setSettings((s) => ({ ...s, pairs: size }))}
                >
                  {t("memory.settings.size.pairs", { count: size })}
                </OptionPill>
              ))}
            </div>
          </fieldset>

          {/* mnemonic helpers */}
          <fieldset>
            <legend className="text-sm font-medium">
              {t("memory.settings.mnemonic")}
            </legend>
            <p className="mt-0.5 mb-3 text-xs text-muted-foreground">
              {t("memory.settings.mnemonic.hint")}
            </p>
            <div className="flex flex-wrap gap-2">
              {MNEMONIC_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.value}
                  active={settings.mnemonic === opt.value}
                  onClick={() => setSettings((s) => ({ ...s, mnemonic: opt.value }))}
                >
                  {t(opt.labelKey)}
                </OptionPill>
              ))}
            </div>
          </fieldset>
        </CardContent>
      </Card>

      <Button size="lg" className="mt-8 w-full" onClick={() => onStart(settings)}>
        {t("memory.settings.start")}
      </Button>
    </div>
  );
}
