"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Crown, LayoutDashboard, LogOut, MessageSquare } from "lucide-react";
import { Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/ui/premium-badge";
import { useAuth } from "@/components/auth-provider";
import { usePremium } from "@/components/premium/premium-provider";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { isPro, openUpgrade } = usePremium();

  const title =
    pathname === "/chat"
      ? "Practice"
      : pathname === "/dashboard"
        ? "Progress"
        : "AuraTalk";

  const navItems = [
    { href: "/chat", label: "Practice", icon: MessageSquare },
    { href: "/dashboard", label: "Progress", icon: LayoutDashboard },
  ] as const;

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const onChat = pathname === "/chat";

  return (
    <header
      className={cn(
        "app-header glass-header sticky top-0 z-40 shrink-0",
        onChat && "app-header--compact",
      )}
    >
      <div
        className={cn(
          "page-container flex items-center justify-between gap-2",
          onChat ? "h-12 tab:h-[3.25rem]" : "h-14 tab:h-16",
        )}
      >
        <div className="flex min-w-0 items-center gap-2 tab:shrink-0">
          <Link href="/" aria-label="AuraTalk home" className="shrink-0 tab:hidden">
            <Logo withText={false} size="sm" />
          </Link>
          <span className="truncate text-sm font-semibold tab:hidden">
            {title}
          </span>
          <Link
            href="/"
            aria-label="AuraTalk home"
            className="hidden shrink-0 tab:block"
          >
            <Logo size="sm" />
          </Link>
        </div>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 tab:flex laptop:gap-2"
          aria-label="App sections"
        >
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors laptop:px-4",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isPro ? (
            <span className="hidden tab:inline-flex">
              <PremiumBadge />
            </span>
          ) : (
            <Button
              size="sm"
              className="hidden min-h-10 tab:inline-flex"
              onClick={() => openUpgrade("Unlock AuraTalk Pro")}
            >
              <Crown className="h-4 w-4" />
              <span className="hidden laptop:inline">Upgrade</span>
            </Button>
          )}
          <ThemeToggle />
          <Button
            size="icon"
            variant="outline"
            onClick={handleLogout}
            aria-label="Sign out"
            className="touch-target h-10 w-10 tab:h-11 tab:w-11"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
