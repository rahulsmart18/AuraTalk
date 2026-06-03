import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PreferencesSync } from "@/components/preferences-sync";
import { AuthProvider } from "@/components/auth-provider";
import { PremiumProvider } from "@/components/premium/premium-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AuraTalk — AI Confidence Trainer",
    template: "%s · AuraTalk",
  },
  description:
    "Practice real conversations in private. Build confidence, reduce awkwardness, and communicate better — without judgment.",
  applicationName: "AuraTalk",
  authors: [{ name: "AuraTalk" }],
  keywords: [
    "conversation practice",
    "confidence",
    "communication coaching",
    "social confidence",
    "communication skills",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efece3" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full overflow-x-clip bg-background text-foreground">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <PreferencesSync />
            <PremiumProvider>{children}</PremiumProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
