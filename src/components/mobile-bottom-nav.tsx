"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, LayoutDashboard, MessageSquare } from "lucide-react";
import { usePremium } from "@/components/premium/premium-provider";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/chat", label: "Practice", icon: MessageSquare },
  { href: "/dashboard", label: "Progress", icon: LayoutDashboard },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { isPro, openUpgrade } = usePremium();

  return (
    <nav
      className="glass-nav fixed inset-x-0 bottom-0 z-50 tab:hidden"
      aria-label="App navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around gap-1 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "touch-target flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors",
                active
                  ? "bg-primary-soft text-primary"
                  : "text-muted-foreground active:bg-muted",
              )}
            >
              <tab.icon className="h-5 w-5 shrink-0" aria-hidden />
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
        {!isPro ? (
          <button
            type="button"
            onClick={() => openUpgrade("Unlock AuraTalk Pro")}
            className="touch-target flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold text-accent active:bg-accent-soft"
          >
            <Crown className="h-5 w-5 shrink-0" aria-hidden />
            <span>Pro</span>
          </button>
        ) : (
          <Link
            href="/pricing"
            className="touch-target flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold text-muted-foreground active:bg-muted"
          >
            <Crown className="h-5 w-5 shrink-0 text-accent" aria-hidden />
            <span>Pro</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
