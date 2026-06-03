import { SiteHeader } from "@/components/site-header";
import { AnimatedBackground } from "@/components/animated-background";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
  showBackground?: boolean;
};

/** Shared wrapper for landing, pricing, and other marketing pages. */
export function MarketingShell({
  children,
  className,
  showBackground = true,
}: Props) {
  return (
    <div
      className={cn(
        "relative flex min-h-[100dvh] flex-col overflow-x-clip",
        className,
      )}
    >
      {showBackground ? <AnimatedBackground /> : null}
      <SiteHeader />
      {children}
    </div>
  );
}
