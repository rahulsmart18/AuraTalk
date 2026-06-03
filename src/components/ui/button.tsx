"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "accent" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary: "cta-primary shadow-sm active:brightness-95",
  accent:
    "bg-accent text-accent-foreground shadow-sm hover:brightness-110 active:brightness-95",
  outline:
    "border border-border bg-card text-foreground hover:border-primary/60 hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
  danger:
    "bg-danger text-danger-foreground shadow-sm hover:brightness-110 active:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 h-10 px-3 text-sm gap-1.5",
  md: "min-h-11 h-11 px-5 text-sm gap-2",
  lg: "min-h-12 h-12 px-6 text-base gap-2",
  icon: "min-h-11 h-11 w-11 p-0",
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", loading, disabled, children, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          "touch-target inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-60",
          "motion-safe:hover:-translate-y-px",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
