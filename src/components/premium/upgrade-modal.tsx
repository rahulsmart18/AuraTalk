"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Crown, Lock, ShieldCheck, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRO_PLAN } from "@/lib/plans";
import { cn } from "@/lib/utils";

type Step = "plans" | "checkout" | "success";
type Cycle = "monthly" | "yearly";

export function UpgradeModal({
  open,
  reason,
  onClose,
  onConfirm,
}: {
  open: boolean;
  reason?: string | null;
  onClose: () => void;
  onConfirm: (cycle: Cycle) => Promise<void>;
}) {
  const [step, setStep] = React.useState<Step>("plans");
  const [cycle, setCycle] = React.useState<Cycle>("monthly");
  const [processing, setProcessing] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setStep("plans");
      setProcessing(false);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setProcessing(true);
    try {
      await onConfirm(cycle);
      setStep("success");
    } finally {
      setProcessing(false);
    }
  }

  const price = cycle === "yearly" ? PRO_PLAN.priceYearly : PRO_PLAN.priceMonthly;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Upgrade to AuraTalk Pro"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative max-h-[min(92dvh,100%)] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-lg sm:max-h-[90vh] sm:rounded-3xl sm:p-7 pb-[max(1rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="touch-target absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full premium-gradient px-3 py-1 text-xs font-semibold text-white">
              <Crown className="h-3.5 w-3.5" /> AuraTalk Pro
            </div>

            {step === "plans" ? (
              <>
                <h2 className="text-2xl font-bold tracking-tight">
                  {reason ?? "Unlock your full potential"}
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Go unlimited and get deeper coaching to grow faster.
                </p>

                <div className="mt-5 inline-flex rounded-xl border border-border bg-muted p-1 text-sm">
                  {(["monthly", "yearly"] as Cycle[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCycle(c)}
                      className={cn(
                        "rounded-lg px-4 py-1.5 font-medium capitalize transition-colors",
                        cycle === c
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground",
                      )}
                    >
                      {c}
                      {c === "yearly" ? (
                        <span className="ml-1.5 text-xs font-semibold premium-text">
                          -33%
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>

                <ul className="mt-5 space-y-2.5">
                  {PRO_PLAN.features.map((f) => (
                    <li key={f.text} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>
                        {f.text}
                        {f.soon ? (
                          <span className="ml-1.5 rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                            Coming soon
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-extrabold">${price}</span>
                    <span className="mb-1 text-sm text-muted-foreground">
                      /{cycle === "yearly" ? "year" : "month"}
                    </span>
                  </div>
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <Button
                      className="flex-1"
                      onClick={() => setStep("checkout")}
                    >
                      <Sparkles className="h-4 w-4" />
                      Upgrade to Pro
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="flex-1"
                      onClick={onClose}
                    >
                      Continue Free
                    </Button>
                  </div>
                </div>
              </>
            ) : null}

            {step === "checkout" ? (
              <form onSubmit={handlePay}>
                <h2 className="text-2xl font-bold tracking-tight">Checkout</h2>
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-xs text-accent">
                  <ShieldCheck className="h-4 w-4" />
                  Demo mode — this is a simulated checkout. No card is charged.
                </div>

                <div className="mt-5 grid gap-4">
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Name on card</span>
                    <input
                      defaultValue="Demo User"
                      className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Card number</span>
                    <input
                      defaultValue="4242 4242 4242 4242"
                      inputMode="numeric"
                      className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="grid gap-1.5 text-sm">
                      <span className="font-medium">Expiry</span>
                      <input
                        defaultValue="12 / 30"
                        className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm">
                      <span className="font-medium">CVC</span>
                      <input
                        defaultValue="123"
                        className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep("plans")}
                  >
                    Back
                  </Button>
                  <Button type="submit" loading={processing} className="min-w-40">
                    <Lock className="h-4 w-4" />
                    Pay ${price} (demo)
                  </Button>
                </div>
              </form>
            ) : null}

            {step === "success" ? (
              <div className="py-6 text-center">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 16 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full premium-gradient text-white"
                >
                  <Check className="h-8 w-8" />
                </motion.div>
                <h2 className="mt-4 text-2xl font-bold tracking-tight">
                  Welcome to Pro!
                </h2>
                <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
                  Everything is unlocked. Your practice is now unlimited — go
                  build that confidence.
                </p>
                <Button className="mt-6 w-full" onClick={onClose}>
                  Start practicing
                </Button>
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
