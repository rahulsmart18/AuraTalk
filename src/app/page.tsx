"use client";

import { useEffect, useMemo, useState } from "react";
import { LogOut, MessageCircleHeart, Send, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { OnboardingForm } from "@/components/onboarding-form";
import { PersonalityPicker } from "@/components/personality-picker";
import { ChatWindow } from "@/components/chat-window";
import { FeedbackPanel } from "@/components/feedback-panel";
import { AnimatedBackground } from "@/components/animated-background";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import {
  ChatMessage,
  OnboardingData,
  Personality,
  SessionSummary,
} from "@/types/chat";
import { randomId } from "@/lib/utils";

const ThemeToggle = dynamic(
  () => import("@/components/theme-toggle").then((mod) => mod.ThemeToggle),
  { ssr: false },
);

function toRequestHistory(messages: ChatMessage[]) {
  return messages.map((m) => ({ role: m.role, content: m.content }));
}

export default function Home() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [authLoading, setAuthLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [personalityModalOpen, setPersonalityModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  const [onboarding, setOnboarding] = useState<OnboardingData | null>(null);
  const [personality, setPersonality] = useState<Personality>("Friendly");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedback, setFeedback] = useState<SessionSummary | null>(null);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function initAuth() {
      try {
        if (!supabase) {
          if (!mounted) return;
          setAuthError("Supabase is not configured (missing env vars).");
          setAuthLoading(false);
          return;
        }

        const { data } = await supabase.auth.getSession();
        const session = data.session;
        if (!mounted) return;
        setAccessToken(session?.access_token ?? null);
        setUserId(session?.user?.id ?? null);
        setAuthLoading(false);
      } catch (e) {
        if (!mounted) return;
        setAuthError(
          e instanceof Error ? e.message : "Could not load auth session",
        );
        setAuthLoading(false);
      }
    }

    void initAuth();

    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setAccessToken(next?.access_token ?? null);
      setUserId(next?.user?.id ?? null);
    });

    return () => {
      mounted = false;
      data.subscription?.unsubscribe();
    };
  }, [supabase]);

  const canChat = useMemo(
    () => onboarding !== null && !!sessionId && !!accessToken && !sessionLoading,
    [onboarding, sessionId, accessToken, sessionLoading],
  );

  async function handleGoogleAuth() {
    setAuthError(null);
    setProfileError(null);
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const redirectTo = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) throw error;
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "Google sign-in failed");
    }
  }

  async function handleSignOut() {
    try {
      if (!supabase) return;
      await supabase.auth.signOut();
    } finally {
      setOnboarding(null);
      setSessionId(null);
      setMessages([]);
      setFeedback(null);
      setProfileError(null);
      setPersonalityModalOpen(false);
      setFeedbackModalOpen(false);
      setAuthError(null);
    }
  }

  const historyStorageKey = useMemo(
    () => (userId ? `auratalk-history-${userId}-${personality}` : ""),
    [userId, personality],
  );

  const sessionStorageKey = useMemo(
    () => (userId ? `auratalk-sessionId-${userId}-${personality}` : ""),
    [userId, personality],
  );

  useEffect(() => {
    if (!historyStorageKey || !onboarding) return;
    const saved = localStorage.getItem(historyStorageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as ChatMessage[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setMessages(parsed);
      }
    } catch {
      localStorage.removeItem(historyStorageKey);
    }
  }, [historyStorageKey, onboarding]);

  useEffect(() => {
    if (!historyStorageKey || !onboarding || messages.length === 0) return;
    localStorage.setItem(historyStorageKey, JSON.stringify(messages));
  }, [messages, historyStorageKey, onboarding]);

  useEffect(() => {
    // Load saved onboarding profile after Google auth.
    if (!userId || !accessToken) return;
    if (onboarding) return;

    let cancelled = false;

    async function loadProfile() {
      try {
        const res = await fetch("/api/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!res.ok) return;
        const json = (await res.json()) as { onboarding?: OnboardingData | null };
        if (!cancelled && json.onboarding) {
          setOnboarding(json.onboarding);
        }
      } catch {
        // Ignore; user can always complete onboarding manually.
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [userId, accessToken, onboarding]);

  // Ensure we always talk to the server session that matches the selected personality.
  useEffect(() => {
    if (!onboarding || !sessionStorageKey || !accessToken) return;

    let cancelled = false;

    async function ensureSession() {
      setSessionLoading(true);
      try {
        const savedSessionId = localStorage.getItem(sessionStorageKey);
        let sid: string | null = savedSessionId;

        if (!sid) {
          const res = await fetch("/api/session", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ onboarding, personality }),
          });
          if (res.ok) {
            const json = (await res.json()) as { sessionId?: string | null };
            sid = json.sessionId ?? null;
            if (sid) localStorage.setItem(sessionStorageKey, sid);
          }
        }

        if (!cancelled) setSessionId(sid);

        if (sid) {
          const res = await fetch(
            `/api/session?sessionId=${encodeURIComponent(sid)}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            },
          );
          if (res.ok) {
            const json = (await res.json()) as { messages?: ChatMessage[] };
            if (json.messages && !cancelled) {
              setMessages(json.messages);
            }
          }
        }
      } finally {
        if (!cancelled) setSessionLoading(false);
      }
    }

    void ensureSession();
    return () => {
      cancelled = true;
    };
  }, [onboarding, personality, sessionStorageKey, accessToken, userId]);

  useEffect(() => {
    // Feedback is personality/session-specific.
    setFeedback(null);
  }, [personality]);

  async function handleOnboardingSubmit(data: OnboardingData) {
    setProfileError(null);
    if (!accessToken) return;

    if (data.age < 18) {
      setProfileError("18+ only. Sorry da, can't proceed if you're under 18.");
      return;
    }

    const res = await fetch("/api/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ onboarding: data }),
    });

    if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      setProfileError(json.error ?? "Could not save your profile.");
      return;
    }

    setOnboarding(data);
    setFeedback(null);
    setMessages([]);
    setSessionId(null);
  }

  async function sendMessage() {
    if (!canChat || !input.trim() || busy || !onboarding || !sessionId) return;
    if (!accessToken) return;

    const userMessage: ChatMessage = {
      id: randomId(),
      role: "user",
      content: input.trim(),
      createdAt: new Date().toISOString(),
    };

    const draftInput = input;
    setInput("");
    setBusy(true);
    setTyping(true);
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          sessionId,
          onboarding,
          personality,
          latestUserMessage: draftInput.trim(),
          history: toRequestHistory(nextMessages),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not send message");

      setMessages((prev) => [...prev, json.message as ChatMessage]);
      setFeedback(null);
    } catch (error) {
      const content =
        error instanceof Error ? error.message : "Something went wrong. Please retry.";
      setMessages((prev) => [
        ...prev,
        {
          id: randomId(),
          role: "assistant",
          content,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setTyping(false);
      setBusy(false);
    }
  }

  async function analyzeConversation() {
    if (!onboarding || messages.length < 3 || !sessionId) return;
    if (!accessToken) return;
    setBusy(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          sessionId,
          onboarding,
          personality,
          transcript: toRequestHistory(messages),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Feedback failed");
      setFeedback(json.feedback as SessionSummary);
      setFeedbackModalOpen(true);
    } finally {
      setBusy(false);
    }
  }

  const authed = !!accessToken && !!userId;

  if (authLoading) {
    return (
      <main className="relative hero-gradient min-h-[100dvh]">
        <AnimatedBackground />
        <div className="relative mx-auto flex min-h-[100dvh] max-w-2xl items-center justify-center px-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-border/60 bg-card/40 p-6 text-center backdrop-blur-md"
          >
            <p className="text-sm text-muted-foreground">Loading your account…</p>
          </motion.div>
        </div>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="relative hero-gradient min-h-[100dvh]">
        <AnimatedBackground />
        <div className="relative mx-auto flex min-h-[100dvh] max-w-2xl items-center justify-center px-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full rounded-3xl border border-border/70 bg-card/40 p-6 shadow-[0_20px_70px_rgba(124,58,237,0.08)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
                  <MessageCircleHeart className="h-6 w-6 text-primary" />
                  AuraTalk Trainer
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Realistic chats to build confidence + respect.
                </p>
              </div>
              <ThemeToggle />
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => void handleGoogleAuth()}
                className="w-full rounded-2xl bg-gradient-to-r from-accent to-primary px-4 py-3 text-sm font-semibold text-black shadow-[0_18px_45px_rgba(124,58,237,0.18)] transition hover:brightness-105"
              >
                Continue with Google
              </button>
              {authError ? (
                <p className="mt-3 text-center text-sm text-red-400">{authError}</p>
              ) : (
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  18+ only. (We’ll verify your age during setup.)
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative hero-gradient min-h-screen px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AnimatedBackground />
      <section className="relative mx-auto flex min-h-[100dvh] max-w-5xl flex-col gap-4 pt-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="glass flex items-center justify-between rounded-3xl border border-border/70 px-6 py-4"
        >
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <MessageCircleHeart className="h-6 w-6 text-primary" />
              AuraTalk Trainer
            </h1>
            <p className="text-sm text-muted-foreground">
              Build confidence, respect, and natural communication through realistic AI chats.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {onboarding ? (
              <button
                type="button"
                onClick={() => setPersonalityModalOpen(true)}
                className="rounded-full bg-primary/10 px-3 py-2 text-xs font-medium text-primary shadow-[0_0_0_1px_rgba(124,58,237,0.15)] transition hover:brightness-105"
              >
                {personality}
              </button>
            ) : null}
            <ThemeToggle />
            {authed ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-card/40 transition hover:scale-[1.02] hover:border-primary/60"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4 text-muted-foreground" />
              </button>
            ) : null}
          </div>
        </motion.div>

        {!onboarding ? (
          <div className="flex flex-1 min-h-0 items-center justify-center pb-10">
            <div className="w-full max-w-3xl px-1">
              {profileError ? (
                <div className="mb-4 rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-200">
                  {profileError}
                </div>
              ) : null}
              <OnboardingForm onSubmit={handleOnboardingSubmit} />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 min-h-0 flex-col gap-4 pb-6">
            <div className="flex items-center justify-between gap-3 rounded-3xl border border-border/60 bg-card/35 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-accent" />
                Mood/Personality: <span className="font-semibold text-foreground">{personality}</span>
              </div>
              <button
                type="button"
                onClick={() => void analyzeConversation()}
                disabled={busy || sessionLoading || messages.length < 3}
                className="rounded-xl bg-gradient-to-r from-accent to-primary px-3 py-2 text-xs font-medium text-black shadow-[0_10px_30px_rgba(124,58,237,0.18)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Analyze my chat
              </button>
            </div>

            <div className="flex flex-1 min-h-0 flex-col gap-3 rounded-3xl border border-border/60 bg-card/30 p-3 shadow-[0_20px_70px_rgba(124,58,237,0.06)] backdrop-blur-md">
              <div className="flex-1 min-h-0">
                <ChatWindow messages={messages} typing={typing} />
              </div>

              <div className="flex items-end gap-2 rounded-3xl bg-card/40 p-2 backdrop-blur-md">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message…"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  disabled={sessionLoading || busy || !canChat}
                  className="flex-1 rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={!canChat || busy || !input.trim()}
                  onClick={() => void sendMessage()}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_0_0_1px_rgba(157,104,255,0.30)] transition hover:-translate-y-[1px] hover:shadow-[0_18px_50px_rgba(157,104,255,0.30)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <AnimatePresence>
        {personalityModalOpen && onboarding ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setPersonalityModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-3xl rounded-3xl border border-border/70 bg-card/50 p-5 backdrop-blur-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Pick your girl vibe</h2>
                <button
                  type="button"
                  onClick={() => setPersonalityModalOpen(false)}
                  className="rounded-xl border border-border/70 bg-card/40 px-3 py-1 text-xs transition hover:border-primary/60"
                >
                  Close
                </button>
              </div>
              <PersonalityPicker selected={personality} onChange={setPersonality} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {feedbackModalOpen && onboarding ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setFeedbackModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-3xl rounded-3xl border border-border/70 bg-card/50 p-5 backdrop-blur-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Learning Mode</h2>
                <button
                  type="button"
                  onClick={() => setFeedbackModalOpen(false)}
                  className="rounded-xl border border-border/70 bg-card/40 px-3 py-1 text-xs transition hover:border-primary/60"
                >
                  Close
                </button>
              </div>
              <FeedbackPanel feedback={feedback} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
