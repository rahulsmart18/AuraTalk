"use client";

import type { PartnerGender } from "@/types/chat";
import { partnerDisplayName } from "@/lib/partner-voice";
import { cn } from "@/lib/utils";

type Props = {
  value: PartnerGender;
  onChange: (gender: PartnerGender) => void;
  className?: string;
};

const options: Array<{
  id: PartnerGender;
  label: string;
  hint: string;
}> = [
  {
    id: "girl",
    label: "Girl",
    hint: `Practice with ${partnerDisplayName("girl")} — warm, expressive texting`,
  },
  {
    id: "boy",
    label: "Boy",
    hint: `Practice with ${partnerDisplayName("boy")} — relaxed, direct texting`,
  },
];

export function PartnerGenderPicker({ value, onChange, className }: Props) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "touch-target rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-primary bg-primary-soft"
                : "border-border bg-card hover:border-primary/50",
            )}
          >
            <span
              className={cn(
                "text-lg font-semibold",
                active && "text-primary",
              )}
            >
              {opt.label}
            </span>
            <p className="mt-1 text-sm text-muted-foreground">{opt.hint}</p>
          </button>
        );
      })}
    </div>
  );
}
