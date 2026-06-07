import * as React from "react";

import { cn } from "@/lib/cn";

/** Pill-style single-choice toggle used in game settings (board size, length…). */
export function OptionPill({
  active,
  className,
  ...props
}: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "rounded-md border px-4 py-2 text-sm font-medium transition-all duration-[var(--duration-fast)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:bg-muted",
        className,
      )}
      {...props}
    />
  );
}
