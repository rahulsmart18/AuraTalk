import { cn } from "@/lib/utils";
import { MessagesSquare } from "lucide-react";

export function Logo({
  className,
  withText = true,
  size = "md",
}: {
  className?: string;
  withText?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const iconBox = {
    sm: "h-8 w-8",
    md: "h-9 w-9",
    lg: "h-11 w-11",
  }[size];
  const text = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  }[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-sm",
          iconBox,
        )}
        aria-hidden
      >
        <MessagesSquare className="h-1/2 w-1/2" />
      </span>
      {withText ? (
        <span className={cn("font-bold tracking-tight text-foreground", text)}>
          Aura<span className="text-gradient">Talk</span>
        </span>
      ) : null}
    </span>
  );
}
