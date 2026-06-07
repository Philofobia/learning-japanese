import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Check } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/cn";

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-2.5", className)}
      {...props}
    />
  );
}

/**
 * Card-style radio option: the whole tile is the control. Used by the memory
 * game settings to pick the pair type and grid size.
 */
function RadioCard({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-card"
      className={cn(
        "group relative flex cursor-pointer items-center gap-3 rounded-md border border-border bg-card px-4 py-3 text-left transition-all duration-[var(--duration-fast)] ease-[var(--ease-soft)]",
        "hover:border-primary/50 hover:bg-muted/40",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary/5",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border transition-colors",
          "group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary",
        )}
      >
        <RadioGroupPrimitive.Indicator>
          <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
        </RadioGroupPrimitive.Indicator>
      </span>
      <span className="flex-1">{children}</span>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioCard };
