"use client";

import { Lock } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { SCENARIOS } from "@/lib/scenarios";
import { Icon } from "@/components/icon";
import { PremiumBadge } from "@/components/ui/premium-badge";
import type { ScenarioId } from "@/types/chat";
import { cn } from "@/lib/utils";

type Props = {
  selected: ScenarioId;
  isPro: boolean;
  onSelect: (id: ScenarioId) => void;
  onLocked: () => void;
};

export function ScenarioPicker({ selected, isPro, onSelect, onLocked }: Props) {
  const reduce = useReducedMotion();

  return (
    <div className="grid gap-3 tab:grid-cols-2">
      {SCENARIOS.map((s, idx) => {
        const locked = s.premium && !isPro;
        const active = selected === s.id;
        return (
          <motion.button
            key={s.id}
            type="button"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : idx * 0.03 }}
            whileHover={reduce ? undefined : { y: -2 }}
            onClick={() => (locked ? onLocked() : onSelect(s.id))}
            aria-pressed={active}
            className={cn(
              "touch-target relative min-h-[4.5rem] rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-primary bg-primary-soft"
                : "border-border bg-card hover:border-primary/50",
              locked && "opacity-90",
            )}
          >
            {s.premium ? (
              <PremiumBadge className="absolute right-3 top-3" />
            ) : null}
            <span
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-xl",
                active ? "premium-gradient text-white" : "bg-accent-soft text-accent",
              )}
            >
              {locked ? <Lock className="h-5 w-5" /> : <Icon name={s.icon} className="h-5 w-5" />}
            </span>
            <h3 className={cn("mt-3 font-semibold", active && "text-primary")}>
              {s.title}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.tagline}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
