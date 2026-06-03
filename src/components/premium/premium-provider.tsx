"use client";

import * as React from "react";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/components/auth-provider";
import { UpgradeModal } from "@/components/premium/upgrade-modal";

type PremiumContextValue = {
  isPro: boolean;
  openUpgrade: (reason?: string) => void;
  closeUpgrade: () => void;
  cancelSubscription: () => Promise<void>;
};

const PremiumContext = React.createContext<PremiumContextValue | null>(null);

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const { user, refresh } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState<string | null>(null);

  const isPro = user?.plan === "pro";

  const openUpgrade = React.useCallback((r?: string) => {
    setReason(r ?? null);
    setOpen(true);
  }, []);

  const closeUpgrade = React.useCallback(() => setOpen(false), []);

  const confirm = React.useCallback(
    async (cycle: "monthly" | "yearly") => {
      await apiRequest("/api/billing/subscribe", {
        method: "POST",
        body: { cycle },
      });
      await refresh();
    },
    [refresh],
  );

  const cancelSubscription = React.useCallback(async () => {
    await apiRequest("/api/billing/cancel", { method: "POST" });
    await refresh();
  }, [refresh]);

  const value = React.useMemo(
    () => ({ isPro, openUpgrade, closeUpgrade, cancelSubscription }),
    [isPro, openUpgrade, closeUpgrade, cancelSubscription],
  );

  return (
    <PremiumContext.Provider value={value}>
      {children}
      <UpgradeModal
        open={open}
        reason={reason}
        onClose={closeUpgrade}
        onConfirm={confirm}
      />
    </PremiumContext.Provider>
  );
}

export function usePremium(): PremiumContextValue {
  const ctx = React.useContext(PremiumContext);
  if (!ctx) throw new Error("usePremium must be used within a PremiumProvider");
  return ctx;
}
