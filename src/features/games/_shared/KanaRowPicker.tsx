import { Check } from "lucide-react";

import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";
import {
  KANA_ROWS,
  rowRepresentative,
  type KanaGroup,
  type KanaRow,
} from "@/data/kana";
import { cn } from "@/lib/cn";

const SECTIONS: { group: KanaGroup; labelKey: TranslationKey }[] = [
  { group: "basic", labelKey: "kana.rows.section.basic" },
  { group: "dakuten", labelKey: "kana.rows.section.dakuten" },
  { group: "yoon", labelKey: "kana.rows.section.yoon" },
];

interface KanaRowPickerProps {
  value: KanaRow[];
  onChange: (rows: KanaRow[]) => void;
}

/**
 * Per-row multi-select for the kana a game draws from, grouped into Base /
 * Dakuten / Yōon sections with a per-section select-all toggle. Always keeps at
 * least one row selected overall. Shared by the Memory and Typing settings.
 */
export function KanaRowPicker({ value, onChange }: KanaRowPickerProps) {
  const { t } = useTranslation();

  const toggleRow = (row: KanaRow) => {
    const has = value.includes(row);
    if (has && value.length === 1) return; // keep at least one overall
    onChange(has ? value.filter((r) => r !== row) : [...value, row]);
  };

  const toggleSection = (group: KanaGroup) => {
    const rows = KANA_ROWS.filter((r) => r.group === group).map((r) => r.id);
    const allSelected = rows.every((r) => value.includes(r));
    if (allSelected) {
      const next = value.filter((r) => !rows.includes(r));
      if (next.length === 0) return; // keep at least one overall
      onChange(next);
    } else {
      onChange([...value, ...rows.filter((r) => !value.includes(r))]);
    }
  };

  return (
    <fieldset>
      <legend className="text-sm font-medium">{t("kana.rows.legend")}</legend>
      <p className="mt-0.5 mb-3 text-xs text-muted-foreground">{t("kana.rows.hint")}</p>

      <div className="space-y-5">
        {SECTIONS.map((section) => {
          const rows = KANA_ROWS.filter((r) => r.group === section.group);
          const allSelected = rows.every((r) => value.includes(r.id));
          return (
            <div key={section.group}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t(section.labelKey)}
                </span>
                <button
                  type="button"
                  onClick={() => toggleSection(section.group)}
                  className="rounded text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t(allSelected ? "kana.rows.deselectAll" : "kana.rows.selectAll")}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {rows.map((r) => {
                  const rep = rowRepresentative(r.id);
                  const active = value.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="checkbox"
                      aria-checked={active}
                      onClick={() => toggleRow(r.id)}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-all duration-[var(--duration-fast)] ease-[var(--ease-soft)]",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        active
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:bg-muted/40",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          active ? "border-primary bg-primary" : "border-border",
                        )}
                      >
                        {active && (
                          <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />
                        )}
                      </span>
                      <span className="font-jp text-base leading-none">{rep.hiragana}</span>
                      <span className="text-sm text-muted-foreground">/ {rep.romaji}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
