"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Crown, X } from "lucide-react";
import { PLANS } from "@/lib/plans";
import { useAuth } from "@/components/auth-provider";
import { usePremium } from "@/components/premium/premium-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PricingCards() {
  const [cycle, setCycle] = React.useState<"monthly" | "yearly">("monthly");
  const { status } = useAuth();
  const { openUpgrade, cancelSubscription, isPro } = usePremium();

  return (
    <div>
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl border border-border bg-muted p-1 text-sm">
          {(["monthly", "yearly"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCycle(c)}
              aria-pressed={cycle === c}
              className={cn(
                "touch-target min-h-10 rounded-lg px-4 py-1.5 font-medium capitalize transition-colors",
                cycle === c
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              {c}
              {c === "yearly" ? (
                <span className="ml-1.5 text-xs font-semibold premium-text">
                  Save 33%
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-4xl gap-4 tab:gap-5 tab:grid-cols-2 desktop:max-w-5xl desktop:gap-8">
        {PLANS.map((plan) => {
          const price = cycle === "yearly" ? plan.priceYearly : plan.priceMonthly;
          const isCurrent =
            status === "authenticated" &&
            ((plan.id === "pro" && isPro) ||
              (plan.id === "free" && !isPro));

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-3xl border p-6 sm:p-8",
                plan.highlight
                  ? "glass-panel premium-ring border-primary/30"
                  : "glass-card",
              )}
            >
              {plan.highlight ? (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full premium-gradient px-3 py-1 text-xs font-semibold text-white">
                  <Crown className="h-3.5 w-3.5" /> Most popular
                </span>
              ) : null}

              <h3 className="text-lg font-bold">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>

              <div className="mt-4 flex items-end gap-1">
                <span className="text-4xl font-extrabold">${price}</span>
                <span className="mb-1 text-sm text-muted-foreground">
                  /{cycle === "yearly" ? "yr" : "mo"}
                </span>
              </div>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f.text} className="flex items-start gap-2.5 text-sm">
                    {f.included ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
                    )}
                    <span className={cn(!f.included && "text-muted-foreground")}>
                      {f.text}
                      {f.soon ? (
                        <span className="ml-1.5 rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                          Soon
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                {plan.id === "free" ? (
                  isCurrent ? (
                    <Button variant="outline" className="w-full" disabled>
                      Your current plan
                    </Button>
                  ) : status === "authenticated" ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => void cancelSubscription()}
                    >
                      Switch to Starter
                    </Button>
                  ) : (
                    <Link href="/signup">
                      <Button variant="outline" className="w-full">
                        Start free
                      </Button>
                    </Link>
                  )
                ) : isCurrent ? (
                  <Button className="w-full" disabled>
                    You&apos;re on Pro
                  </Button>
                ) : status === "authenticated" ? (
                  <Button
                    className="w-full"
                    onClick={() => openUpgrade("Upgrade to AuraTalk Pro")}
                  >
                    <Crown className="h-4 w-4" />
                    Upgrade to Pro
                  </Button>
                ) : (
                  <Link href={`/signup?next=${encodeURIComponent("/pricing")}`}>
                    <Button className="w-full">
                      <Crown className="h-4 w-4" />
                      Get Pro
                    </Button>
                  </Link>
                )}
              </div>
              {plan.id === "pro" ? (
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  Demo only — no real payment is processed.
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
