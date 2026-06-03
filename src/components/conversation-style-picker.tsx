"use client";

import { CONVERSATION_STYLES, ConversationStyle } from "@/types/chat";
import { DARK_HUMOR_STYLE_LABEL } from "@/lib/style-access";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  selected: ConversationStyle;
  isPro: boolean;
  onChange: (style: ConversationStyle) => void;
  onLocked?: () => void;
};

const descriptions: Record<ConversationStyle, string> = {
  Friendly: "Warm, approachable — soft flirt when you flirt first.",
  Supportive: "Gentle, validating — opens up slowly, emotionally safe.",
  Motivational: "Upbeat encouragement — celebrates effort without lecturing.",
  Playful: "Banter and teasing — kind chaos, surprising depth.",
  Professional: "Clear, poised — witty challenge, cool boundaries.",
  Romantic: "Tender, present — caring tone and emotional callbacks.",
  DarkHumor: "Deadpan, edgy sarcasm — Pro only; never cruel.",
};

function styleLabel(style: ConversationStyle): string {
  return style === "DarkHumor" ? DARK_HUMOR_STYLE_LABEL : style;
}

export function ConversationStylePicker({
  selected,
  isPro,
  onChange,
  onLocked,
}: Props) {
  const reduce = useReducedMotion();

  return (
    <div className="grid gap-3 tab:grid-cols-2 laptop:grid-cols-3">
      {CONVERSATION_STYLES.map((item, idx) => {
        const active = selected === item;
        const locked = item === "DarkHumor" && !isPro;
        return (
          <motion.button
            key={item}
            type="button"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : idx * 0.03 }}
            whileHover={reduce || locked ? undefined : { y: -2 }}
            whileTap={reduce || locked ? undefined : { scale: 0.98 }}
            onClick={() => {
              if (locked) {
                onLocked?.();
                return;
              }
              onChange(item);
            }}
            aria-pressed={active}
            className={cn(
              "touch-target relative min-h-[4.5rem] rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              locked && "opacity-80",
              active
                ? "border-primary bg-primary-soft"
                : "border-border bg-card hover:border-primary/50",
            )}
          >
            {locked ? (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Lock className="h-3 w-3" />
                Pro
              </span>
            ) : active ? (
              <span className="absolute right-3 top-3 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="h-3 w-3" />
              </span>
            ) : null}
            <h3 className={cn("font-semibold", active && "text-primary")}>
              {styleLabel(item)}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {descriptions[item]}
            </p>
          </motion.button>
        );
      })}
    </div>
  );
}
