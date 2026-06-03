"use client";

import { AppHeader } from "@/components/app-header";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  /** Sticky strip below header (e.g. chat progress). */
  subHeader?: React.ReactNode;
  /** Full viewport height lock for chat-style pages. */
  fixedViewport?: boolean;
  className?: string;
};

export function AppShell({
  children,
  subHeader,
  fixedViewport = false,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "app-shell flex flex-col bg-background",
        fixedViewport ? "h-[100dvh] max-h-[100dvh] overflow-hidden" : "min-h-[100dvh]",
        className,
      )}
    >
      <AppHeader />
      {subHeader}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden min-w-0">
        {children}
      </div>
      <MobileBottomNav />
    </div>
  );
}
