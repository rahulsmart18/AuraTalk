import { FREE_DAILY_MESSAGE_LIMIT } from "@/lib/gamification";

export type PlanFeature = { text: string; included: boolean; soon?: boolean };

export type PlanDef = {
  id: "free" | "pro";
  name: string;
  tagline: string;
  priceMonthly: number;
  priceYearly: number;
  highlight?: boolean;
  features: PlanFeature[];
};

export const PLANS: PlanDef[] = [
  {
    id: "free",
    name: "Starter",
    tagline: "Build the habit, judgment-free.",
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      { text: `${FREE_DAILY_MESSAGE_LIMIT} practice messages per day`, included: true },
      { text: "3 core practice scenarios", included: true },
      { text: "Basic coaching feedback", included: true },
      { text: "Confidence & streak tracking", included: true },
      { text: "All premium scenarios", included: false },
      { text: "Deep communication insights", included: false },
      { text: "Dark Humor conversation style", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Unlimited practice and deeper coaching.",
    priceMonthly: 12,
    priceYearly: 96,
    highlight: true,
    features: [
      { text: "Unlimited daily practice", included: true },
      { text: "Every scenario, including Interview & Crush mode", included: true },
      { text: "Advanced coaching & deep insights", included: true },
      { text: "Priority AI coach experience", included: true },
      { text: "Advanced progress analytics", included: true },
      { text: "Achievement badges & growth reports", included: true },
      { text: "Unlimited text chat practice", included: true },
    ],
  },
];

export const PRO_PLAN = PLANS.find((p) => p.id === "pro")!;
export const FREE_PLAN = PLANS.find((p) => p.id === "free")!;
