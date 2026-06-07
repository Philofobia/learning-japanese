import * as React from "react";
import { ArrowLeft, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioCard } from "@/components/ui/radio-group";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";
import type { KanaGroup } from "@/data/kana";
import { cn } from "@/lib/cn";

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

const GROUP_OPTIONS: { value: KanaGroup; labelKey: TranslationKey }[] = [
  { value: "basic", labelKey: "memory.settings.groups.basic" },
  { value: "dakuten", labelKey: "memory.settings.groups.dakuten" },
  { value: "yoon", labelKey: "memory.settings.groups.yoon" },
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

  const toggleGroup = (group: KanaGroup) => {
    setSettings((s) => {
      const has = s.groups.includes(group);
      // keep at least one set selected
      if (has && s.groups.length === 1) return s;
      const groups = has
        ? s.groups.filter((g) => g !== group)
        : [...s.groups, group];
      return { ...s, groups };
    });
  };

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

          {/* character sets (multi-select) */}
          <fieldset>
            <legend className="text-sm font-medium">
              {t("memory.settings.groups")}
            </legend>
            <p className="mt-0.5 mb-3 text-xs text-muted-foreground">
              {t("memory.settings.groups.hint")}
            </p>
            <div className="grid gap-2.5">
              {GROUP_OPTIONS.map((opt) => {
                const active = settings.groups.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    onClick={() => toggleGroup(opt.value)}
                    className={cn(
                      "group flex items-center gap-3 rounded-md border px-4 py-3 text-left transition-all duration-[var(--duration-fast)] ease-[var(--ease-soft)]",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      active
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:bg-muted/40",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
                        active
                          ? "border-primary bg-primary"
                          : "border-border",
                      )}
                    >
                      {active && (
                        <Check
                          className="h-3.5 w-3.5 text-primary-foreground"
                          strokeWidth={3}
                        />
                      )}
                    </span>
                    <span className="text-sm font-medium">{t(opt.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* board size */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              {t("memory.settings.size")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {PAIR_SIZES.map((size) => (
                <SegButton
                  key={size}
                  active={settings.pairs === size}
                  onClick={() => setSettings((s) => ({ ...s, pairs: size }))}
                >
                  {t("memory.settings.size.pairs", { count: size })}
                </SegButton>
              ))}
            </div>
          </fieldset>

          {/* mnemonic helpers (off / emoji / emoji + hint) */}
          <fieldset>
            <legend className="text-sm font-medium">
              {t("memory.settings.mnemonic")}
            </legend>
            <p className="mt-0.5 mb-3 text-xs text-muted-foreground">
              {t("memory.settings.mnemonic.hint")}
            </p>
            <div className="flex flex-wrap gap-2">
              {MNEMONIC_OPTIONS.map((opt) => (
                <SegButton
                  key={opt.value}
                  active={settings.mnemonic === opt.value}
                  onClick={() =>
                    setSettings((s) => ({ ...s, mnemonic: opt.value }))
                  }
                >
                  {t(opt.labelKey)}
                </SegButton>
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

/** Small pill-style toggle button used for single-choice option rows. */
function SegButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-md border px-4 py-2 text-sm font-medium transition-all duration-[var(--duration-fast)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}
