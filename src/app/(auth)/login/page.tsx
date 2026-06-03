import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { safeIsGoogleAuthConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm mode="login" googleEnabled={safeIsGoogleAuthConfigured()} />
    </Suspense>
  );
}
