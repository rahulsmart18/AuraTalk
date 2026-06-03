import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { safeIsGoogleAuthConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm mode="signup" googleEnabled={safeIsGoogleAuthConfigured()} />
    </Suspense>
  );
}
