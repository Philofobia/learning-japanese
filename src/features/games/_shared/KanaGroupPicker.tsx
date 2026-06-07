import { Check } from "lucide-react";

import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";
import type { KanaGroup } from "@/data/kana";
import { cn } from "@/lib/cn";

const GROUP_OPTIONS: { value: KanaGroup; labelKey: TranslationKey }[] = [
  { value: "basic", labelKey: "memory.settings.groups.basic" },
  { value: "dakuten", labelKey: "memory.settings.groups.dakuten" },
  { value: "yoon", labelKey: "memory.settings.groups.yoon" },
];

interface KanaGroupPickerProps {
  value: KanaGroup[];
  onChange: (groups: KanaGroup[]) => void;
}

/**
 * Multi-select for the kana sets a game draws from. Always keeps at least one
 * set selected. Shared by the Memory and Typing settings screens.
 */
export function KanaGroupPicker({ value, onChange }: KanaGroupPickerProps) {
  const { t } = useTranslation();

  const toggle = (group: KanaGroup) => {
    const has = value.includes(group);
    if (has && value.length === 1) return; // keep at least one
    onChange(has ? value.filter((g) => g !== group) : [...value, group]);
  };

  return (
    <fieldset>
      <legend className="text-sm font-medium">{t("memory.settings.groups")}</legend>
      <p className="mt-0.5 mb-3 text-xs text-muted-foreground">
        {t("memory.settings.groups.hint")}
      </p>
      <div className="grid gap-2.5">
        {GROUP_OPTIONS.map((opt) => {
          const active = value.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              role="checkbox"
              aria-checked={active}
              onClick={() => toggle(opt.value)}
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
                  active ? "border-primary bg-primary" : "border-border",
                )}
              >
                {active && (
                  <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                )}
              </span>
              <span className="text-sm font-medium">{t(opt.labelKey)}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
