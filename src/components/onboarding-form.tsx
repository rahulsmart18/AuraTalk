"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { OnboardingData, PartnerGender } from "@/types/chat";
import { PartnerGenderPicker } from "@/components/partner-gender-picker";
import { loadClientPreferences } from "@/lib/client-preferences";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { cn } from "@/lib/utils";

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

const steps = ["About you", "Your style", "Your goals"] as const;

export function OnboardingForm({ onSubmit }: Props) {
  const [step, setStep] = useState(0);
  const savedPrefs = typeof window !== "undefined" ? loadClientPreferences() : null;
  const [form, setForm] = useState<OnboardingData>({
    name: "",
    age: 22,
    partnerGender: savedPrefs?.partnerGender ?? "girl",
    socialPresence: "neutral",
    traits: ["Introvert"],
    communicationLevel: "Beginner",
    confidenceLevel: "Low",
    biggestChallenge: "",
    recentSituation: "",
    goal: "",
  });

  function update<K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  function toggleTrait(trait: string) {
    setForm((prev) => ({
      ...prev,
      traits: prev.traits.includes(trait)
        ? prev.traits.filter((t) => t !== trait)
        : [...prev.traits, trait],
    }));
  }

  const canNext =
    step === 0
      ? form.name.trim().length > 0 && form.age >= 18
      : step === 1
        ? form.traits.length > 0
        : true;

  function next() {
    if (step < steps.length - 1) setStep((s) => s + 1);
    else onSubmit(form);
  }

  return (
    <Card className="p-4 sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-fluid-xl font-bold tracking-tight">Smart onboarding</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A quick profile helps tailor realistic coaching to you.
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          Step {step + 1} of {steps.length}
        </span>
      </div>

      {/* Progress */}
      <div className="mt-5 flex items-center gap-2">
        {steps.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                i < step
                  ? "bg-primary text-primary-foreground"
                  : i === step
                    ? "bg-primary/15 text-primary ring-2 ring-primary"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            {i < steps.length - 1 ? (
              <span
                className={cn(
                  "h-0.5 flex-1 rounded-full",
                  i < step ? "bg-primary" : "bg-border",
                )}
              />
            ) : null}
          </div>
        ))}
      </div>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (canNext) next();
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="grid gap-4"
          >
            {step === 0 ? (
              <>
                <Field label="Your name" htmlFor="ob-name" required>
                  <Input
                    id="ob-name"
                    placeholder="e.g. Alex"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    required
                  />
                </Field>
                <Field
                  label="Age"
                  htmlFor="ob-age"
                  required
                  hint="You must be 18 or older to use AuraTalk."
                >
                  <Input
                    id="ob-age"
                    type="number"
                    min={18}
                    max={100}
                    value={form.age}
                    onChange={(e) => update("age", Number(e.target.value))}
                    required
                  />
                </Field>
                <Field
                  label="Who do you want to practice with?"
                  hint="The AI partner's texting style, personality, and emotions adapt to Boy or Girl."
                  required
                >
                  <PartnerGenderPicker
                    value={form.partnerGender ?? "girl"}
                    onChange={(g) => update("partnerGender", g as PartnerGender)}
                  />
                </Field>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <Field label="Which traits describe you?" required>
                  <div className="flex flex-wrap gap-2">
                    {traitOptions.map((trait) => {
                      const active = form.traits.includes(trait);
                      return (
                        <button
                          key={trait}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleTrait(trait)}
                          className={cn(
                            "touch-target min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-primary-soft hover:text-primary",
                          )}
                        >
                          {trait}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Communication level" htmlFor="ob-comm">
                    <Select
                      id="ob-comm"
                      value={form.communicationLevel}
                      onChange={(e) =>
                        update(
                          "communicationLevel",
                          e.target.value as OnboardingData["communicationLevel"],
                        )
                      }
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </Select>
                  </Field>
                  <Field label="Confidence level" htmlFor="ob-conf">
                    <Select
                      id="ob-conf"
                      value={form.confidenceLevel}
                      onChange={(e) =>
                        update(
                          "confidenceLevel",
                          e.target.value as OnboardingData["confidenceLevel"],
                        )
                      }
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </Select>
                  </Field>
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <Field label="What's your biggest challenge in conversations?" htmlFor="ob-chal">
                  <Textarea
                    id="ob-chal"
                    placeholder="e.g. I freeze up and run out of things to say."
                    value={form.biggestChallenge}
                    onChange={(e) => update("biggestChallenge", e.target.value)}
                  />
                </Field>
                <Field label="Describe one recent conversation situation." htmlFor="ob-sit">
                  <Textarea
                    id="ob-sit"
                    placeholder="What happened, and how did it feel?"
                    value={form.recentSituation}
                    onChange={(e) => update("recentSituation", e.target.value)}
                  />
                </Field>
                <Field label="Your communication goal." htmlFor="ob-goal">
                  <Textarea
                    id="ob-goal"
                    placeholder="e.g. Hold a relaxed 10-minute chat with confidence."
                    value={form.goal}
                    onChange={(e) => update("goal", e.target.value)}
                  />
                </Field>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <Button
            type="button"
            variant="ghost"
            className="w-full sm:w-auto"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button type="submit" disabled={!canNext} className="w-full sm:w-auto">
            {step === steps.length - 1 ? "Start practicing" : "Continue"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
