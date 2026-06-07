import { useTranslation } from "@/i18n/LanguageProvider";
import type { Language } from "@/i18n/translations";
import { cn } from "@/lib/cn";

const OPTIONS: { value: Language; flag: string; labelKey: "language.it" | "language.en" }[] =
  [
    { value: "it", flag: "🇮🇹", labelKey: "language.it" },
    { value: "en", flag: "🇬🇧", labelKey: "language.en" },
  ];

export function LanguageToggle() {
  const { language, setLanguage, t } = useTranslation();

  return (
    <div
      role="radiogroup"
      aria-label={t("language.label")}
      className="inline-flex rounded-md border border-border bg-card p-1"
    >
      {OPTIONS.map((opt) => {
        const active = language === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setLanguage(opt.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-sm font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span aria-hidden>{opt.flag}</span>
            {t(opt.labelKey)}
          </button>
        );
      })}
    </div>
  );
}
