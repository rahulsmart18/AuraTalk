import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { SectionHeading } from "@/components/ui/section-heading";
import { PricingCards } from "@/components/premium/pricing-cards";

export const metadata: Metadata = { title: "Pricing" };

const faqs = [
  {
    q: "Is this a real payment?",
    a: "No. This is a product demo — checkout is simulated and no card is ever charged.",
  },
  {
    q: "What happens on the free plan?",
    a: "You get daily practice, core scenarios, and full progress tracking. It's genuinely useful on its own.",
  },
  {
    q: "Can I switch back anytime?",
    a: "Yes. You can move between Starter and Pro instantly from your account.",
  },
];

export default function PricingPage() {
  return (
    <MarketingShell>
      <main id="main" className="flex-1">
        <section className="page-container py-10 tab:py-14 laptop:py-16 desktop:py-20">
          <SectionHeading
            eyebrow="Pricing"
            title="Invest in the version of you that texts with confidence"
            description="Start free and upgrade when you feel the momentum. Cancel or switch anytime."
          />
          <div className="mt-8 tab:mt-10 desktop:mt-12">
            <PricingCards />
          </div>
          <p className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
            Demo experience — no real payments are processed.
          </p>
        </section>

        <section className="page-container max-w-3xl pb-16 tab:pb-20 desktop:pb-24">
          <h2 className="text-center text-fluid-xl font-bold tracking-tight">
            Questions, answered
          </h2>
          <div className="mt-6 space-y-3">
            {faqs.map((f) => (
              <div
                key={f.q}
                className="rounded-2xl border border-border bg-card p-4 sm:p-5"
              >
                <p className="font-semibold">{f.q}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}
