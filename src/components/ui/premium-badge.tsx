import { Crown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export function PremiumBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full premium-gradient px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm ring-1 ring-accent/30",
        className,
      )}
    >
      <Crown className="h-3 w-3" />
      PRO
    </span>
  );
}

export function LockTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-foreground/80 px-2 py-0.5 text-[11px] font-medium text-background",
        className,
      )}
    >
      <Lock className="h-3 w-3" />
      Locked
    </span>
  );
}
