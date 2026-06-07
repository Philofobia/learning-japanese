import { cn } from "@/lib/cn";
import { useTranslation } from "@/i18n/LanguageProvider";

import type { MemoryCard as MemoryCardType, MnemonicMode } from "./types";

interface MemoryCardProps {
  card: MemoryCardType;
  mnemonic: MnemonicMode;
  onFlip: (id: string) => void;
}

export function MemoryCard({ card, mnemonic, onFlip }: MemoryCardProps) {
  const { language } = useTranslation();
  const faceUp = card.isFlipped || card.isMatched;
  // romaji is latin text, kana glyphs want the JP font + a larger size
  const isRomaji = card.script === "romaji";

  return (
    <button
      type="button"
      aria-label={faceUp ? card.value : "hidden card"}
      disabled={card.isMatched}
      onClick={() => onFlip(card.id)}
      className={cn(
        "perspective-card aspect-[3/4] w-full cursor-pointer rounded-md",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        card.isMatched && "cursor-default",
      )}
    >
      <div
        className={cn(
          "preserve-3d relative h-full w-full rounded-md transition-transform duration-[var(--duration-standard)] ease-[var(--ease-soft)]",
          faceUp && "rotate-y-180",
        )}
      >
        {/* back (face down) */}
        <div
          className={cn(
            "backface-hidden absolute inset-0 flex items-center justify-center rounded-md",
            "border border-border bg-gradient-to-br from-accent to-[#23474b] text-accent-foreground shadow-sm",
          )}
        >
          <span className="font-jp text-2xl opacity-90 select-none">仮</span>
        </div>

        {/* front (face up) */}
        <div
          className={cn(
            "backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-md border p-2 text-center shadow-sm transition-colors",
            card.isMatched
              ? "border-success/40 bg-success/10"
              : "border-border bg-card",
          )}
        >
          <span
            className={cn(
              "leading-none select-none",
              isRomaji ? "text-3xl font-semibold" : "font-jp text-4xl sm:text-5xl",
            )}
          >
            {card.value}
          </span>
          {mnemonic !== "off" && (
            <span className="flex flex-col items-center gap-0.5">
              <span className="text-xl leading-none select-none">{card.emoji}</span>
              {mnemonic === "full" && (
                <span className="text-[10px] leading-tight text-muted-foreground">
                  {card.hint[language]}
                </span>
              )}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
