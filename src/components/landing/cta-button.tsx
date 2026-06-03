"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";

export function CtaButton({
  label = "Start free practice",
  size = "lg",
  variant = "primary",
  className,
}: {
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "outline" | "accent";
  className?: string;
}) {
  const { status } = useAuth();
  const href = status === "authenticated" ? "/chat" : "/signup";

  return (
    <Link href={href} className={className}>
      <Button size={size} variant={variant} className="w-full sm:w-auto">
        {label}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </Link>
  );
}
