import Link from "next/link";
import { AnimatedBackground } from "@/components/animated-background";
import { Logo } from "@/components/brand";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="hero-gradient relative flex min-h-[100dvh] flex-col overflow-x-clip">
      <AnimatedBackground />
      <header className="relative z-10 shrink-0 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="page-container flex h-14 items-center justify-between tab:h-16">
          <Link href="/" aria-label="AuraTalk home">
            <Logo size="sm" />
          </Link>
          <nav className="flex items-center gap-3 text-sm" aria-label="Auth">
            <Link
              href="/pricing"
              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
            <Link
              href="/#how"
              className="hidden font-medium text-muted-foreground transition-colors hover:text-foreground tab:inline"
            >
              How it works
            </Link>
          </nav>
        </div>
      </header>
      <main
        id="main"
        className="relative flex flex-1 items-center justify-center px-[var(--page-px)] py-8 tab:py-10 laptop:py-12"
      >
        <div className="glass-panel w-full max-w-md p-5 tab:max-w-lg tab:p-8 desktop:max-w-lg desktop:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
