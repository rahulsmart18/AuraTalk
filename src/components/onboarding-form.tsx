"use client";

import { motion } from "framer-motion";
import { OnboardingData } from "@/types/chat";
import { useState } from "react";

type Props = {
  onSubmit: (data: OnboardingData) => void;
};

const traitOptions = [
  "Introvert",
  "Extrovert",
  "Overthinker",
  "Funny",
  "Empathetic",
  "Direct",
  "Calm",
  "Ambitious",
];

export function OnboardingForm({ onSubmit }: Props) {
  const [form, setForm] = useState<OnboardingData>({
    name: "",
    age: 22,
    traits: ["Introvert"],
    communicationLevel: "Beginner",
    confidenceLevel: "Low",
    biggestChallenge: "",
    recentSituation: "",
    goal: "",
  });

  function toggleTrait(trait: string) {
    setForm((prev) => {
      const exists = prev.traits.includes(trait);
      if (exists) {
        return { ...prev, traits: prev.traits.filter((t) => t !== trait) };
      }
      return { ...prev, traits: [...prev.traits, trait] };
    });
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-[0_10px_35px_rgba(124,58,237,0.15)]"
    >
      <h2 className="text-xl font-semibold text-card-foreground">Smart Onboarding</h2>
      <p className="text-sm text-muted-foreground">
        A quick profile helps the AI tailor realistic conversation coaching.
      </p>

      <div className="grid gap-2 md:grid-cols-2">
        <input
          placeholder="Your name"
          required
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
        />
        <input
          placeholder="Age"
          type="number"
          min={18}
          max={60}
          value={form.age}
          onChange={(e) => setForm((p) => ({ ...p, age: Number(e.target.value) }))}
          className="rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
        />
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        <select
          value={form.communicationLevel}
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              communicationLevel: e.target.value as OnboardingData["communicationLevel"],
            }))
          }
          className="rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        <select
          value={form.confidenceLevel}
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              confidenceLevel: e.target.value as OnboardingData["confidenceLevel"],
            }))
          }
          className="rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {traitOptions.map((trait) => {
          const active = form.traits.includes(trait);
          return (
            <button
              key={trait}
              type="button"
              onClick={() => toggleTrait(trait)}
              className={`rounded-full px-3 py-1 text-sm transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-primary/20"
              }`}
            >
              {trait}
            </button>
          );
        })}
      </div>

      <textarea
        required
        placeholder="What is your biggest challenge while talking to girls?"
        value={form.biggestChallenge}
        onChange={(e) => setForm((p) => ({ ...p, biggestChallenge: e.target.value }))}
        className="min-h-20 rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
      />
      <textarea
        required
        placeholder="Describe one recent conversation situation."
        value={form.recentSituation}
        onChange={(e) => setForm((p) => ({ ...p, recentSituation: e.target.value }))}
        className="min-h-20 rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
      />
      <textarea
        required
        placeholder="Your 30-day communication goal."
        value={form.goal}
        onChange={(e) => setForm((p) => ({ ...p, goal: e.target.value }))}
        className="min-h-20 rounded-xl border border-border bg-background px-4 py-2 outline-none transition focus:border-primary"
      />

      <button
        type="submit"
        className="rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground transition hover:translate-y-[-1px] hover:shadow-lg hover:shadow-primary/25"
      >
        Continue to Personality Selection
      </button>
    </motion.form>
  );
}
