"use client";

import { Lightbulb } from "lucide-react";

type Props = {
  improved: string;
  tip: string;
};

export function MessageCoachingHint({ improved, tip }: Props) {
  return (
    <div className="coach-hint-card ml-auto w-full max-w-[min(85%,20rem)] rounded-2xl px-3 py-2 text-left text-xs tab:max-w-[min(70%,18rem)] laptop:max-w-[min(58%,16rem)]">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
        <Lightbulb className="h-3.5 w-3.5" />
        Coach suggestion
      </p>
      <p className="mt-1 text-sm leading-snug">
        <span className="text-muted-foreground">Try: </span>
        <span className="font-medium text-foreground">{improved}</span>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{tip}</p>
    </div>
  );
}
