"use client";

import { PERSONALITIES, Personality } from "@/types/chat";
import { motion } from "framer-motion";

type Props = {
  selected: Personality;
  onChange: (personality: Personality) => void;
};

const descriptions: Record<Personality, string> = {
  Friendly: "Warm, kind, and easy to talk with.",
  Shy: "Reserved and gentle, opens up gradually.",
  Confident: "Clear, direct, and high self-worth.",
  Playful: "Fun, witty, and lightly teasing.",
  Egoistic: "High standards and selective responses.",
  Possessive: "Emotionally intense and reassurance-seeking.",
  Emotional: "Sensitive, expressive, and empathetic.",
};

export function PersonalityPicker({ selected, onChange }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PERSONALITIES.map((item, idx) => {
        const active = selected === item;
        return (
          <motion.button
            key={item}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            onClick={() => onChange(item)}
            type="button"
            whileHover={active ? { scale: 1.01 } : { y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className={`rounded-2xl border p-4 text-left transition ${
              active
                ? "border-primary bg-primary/10 shadow-md shadow-primary/20"
                : "border-border/70 bg-card/40 hover:border-primary/60 hover:shadow-[0_15px_40px_rgba(124,58,237,0.14)]"
            }`}
          >
            <h3 className="font-semibold">{item}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{descriptions[item]}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
