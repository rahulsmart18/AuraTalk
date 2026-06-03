"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
export function SiteHeader() {
  const { status, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.push("/");
    setMenuOpen(false);
  }

  return (
    <header className="glass-header sticky top-0 z-40 shrink-0">
      <div className="page-container flex h-14 items-center justify-between gap-2 tab:h-16">
        <Link href="/" aria-label="AuraTalk home" className="shrink-0">
          <Logo size="sm" />
        </Link>

        <nav className="hidden items-center gap-2 tab:flex tab:gap-3 laptop:gap-4" aria-label="Site">
          <Link
            href="/#how"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground laptop:inline"
          >
            How it works
          </Link>
          <Link
            href="/pricing"
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Pricing
          </Link>
        </nav>

        <div className="hidden items-center gap-2 tab:flex tab:gap-3">
          <ThemeToggle />
          {status === "authenticated" ? (
            <>
              <Link href="/chat">
                <Button size="sm" className="min-h-10">
                  Open app
                </Button>
              </Link>
              <Button
                size="icon"
                variant="outline"
                onClick={handleLogout}
                aria-label="Sign out"
                className="touch-target h-10 w-10"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : status === "unauthenticated" ? (
            <>
              <Link href="/login">
                <Button size="sm" variant="ghost" className="min-h-10">
                  Sign in
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="min-h-10">
                  Start free
                </Button>
              </Link>
            </>
          ) : (
            <div className="h-10 w-24 animate-pulse rounded-xl bg-muted" />
          )}
        </div>

        <div className="flex items-center gap-1 tab:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-border/70 bg-card px-4 py-3 tab:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile menu">
            <Link
              href="/#how"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              How it works
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Pricing
            </Link>
            {status === "authenticated" ? (
              <>
                <Link href="/chat" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full min-h-11">Open app</Button>
                </Link>
                <Button
                  variant="outline"
                  className="w-full min-h-11"
                  onClick={handleLogout}
                >
                  Sign out
                </Button>
              </>
            ) : status === "unauthenticated" ? (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  <Button variant="outline" className="w-full min-h-11">
                    Sign in
                  </Button>
                </Link>
                <Link href="/signup" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full min-h-11">Start Practicing Free</Button>
                </Link>
              </>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
