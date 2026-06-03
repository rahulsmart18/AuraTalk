"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { usePremium } from "@/components/premium/premium-provider";
import { apiRequest, ApiRequestError } from "@/lib/api-client";
import { getAdaptiveMessageCoaching } from "@/lib/adaptive-coaching";
import { isTanglishPracticeThread } from "@/lib/texting-style-engine";
import {
  shouldOfferUpgrade,
  upgradeNudgeMessage,
} from "@/lib/progress-insights";
import { AppShell } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { OnboardingForm } from "@/components/onboarding-form";
import { ConversationStylePicker } from "@/components/conversation-style-picker";
import { PartnerGenderPicker } from "@/components/partner-gender-picker";
import { DARK_HUMOR_STYLE_LABEL } from "@/lib/style-access";
import {
  loadClientPreferences,
  saveClientPreferences,
  saveHistoryCache,
} from "@/lib/client-preferences";
import { ScenarioPicker } from "@/components/scenario-picker";
import { FeedbackPanel } from "@/components/feedback-panel";
import { ChatProgressStrip } from "@/components/chat/chat-progress-strip";
import { ChatWorkspace } from "@/components/chat/chat-workspace";
import { ChatHistoryDrawer } from "@/components/chat/chat-history-drawer";
import { SCENARIO_MAP } from "@/lib/scenarios";
import type { ProgressData } from "@/types/chat";
import {
  ChatMessage,
  MessageCoachingHint,
  MiniCoachInsight,
  ConversationStyle,
  OnboardingData,
  PartnerGender,
  ScenarioId,
  SessionSummary,
  ChatSessionListItem,
  CommunicationMemory,
} from "@/types/chat";
import { randomId } from "@/lib/utils";

type Usage = { used: number; limit: number; remaining: number };

/** Mini coach cards — sparse so chat feels natural (coaching at session review). */
const MINI_COACH_EVERY = 12;

function styleDisplayLabel(style: ConversationStyle): string {
  return style === "DarkHumor" ? DARK_HUMOR_STYLE_LABEL : style;
}

function partnerDisplayLabel(gender: PartnerGender): string {
  return gender === "boy" ? "Boy" : "Girl";
}

function toRequestHistory(messages: ChatMessage[]) {
  return messages.map((m) => ({ role: m.role, content: m.content }));
}

export default function ChatPage() {
  const router = useRouter();
  const { user, status } = useAuth();
  const { isPro, openUpgrade } = usePremium();
  const isTabletUp = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    if (isTabletUp) setHistoryOpen(false);
  }, [isTabletUp]);

  const [onboarding, setOnboarding] = useState<OnboardingData | null>(null);
  const [conversationStyle, setConversationStyle] =
    useState<ConversationStyle>("Friendly");
  const [partnerGender, setPartnerGender] = useState<PartnerGender>("girl");
  const [scenario, setScenario] = useState<ScenarioId>("friendly");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedback, setFeedback] = useState<SessionSummary | null>(null);
  const [hints, setHints] = useState<Record<string, MessageCoachingHint>>({});
  const [miniInsights, setMiniInsights] = useState<MiniCoachInsight[]>([]);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [styleOpen, setStyleOpen] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [scenarioOpen, setScenarioOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [sessions, setSessions] = useState<ChatSessionListItem[]>([]);
  const [memory, setMemory] = useState<CommunicationMemory | null>(null);
  const [historyLimit, setHistoryLimit] = useState(10);
  const [lockedCount, setLockedCount] = useState(0);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [sessionPatching, setSessionPatching] = useState(false);
  const miniFetchRef = useRef(false);
  const bootstrapRef = useRef(false);

  const userId = user?.id ?? null;
  const userMessageCount = useMemo(
    () => messages.filter((m) => m.role === "user").length,
    [messages],
  );

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?next=/chat");
  }, [status, router]);

  useEffect(() => {
    const prefs = loadClientPreferences();
    if (!prefs) return;
    setConversationStyle(prefs.conversationStyle);
    setPartnerGender(prefs.partnerGender);
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const syncKeyboardInset = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty(
        "--keyboard-inset",
        inset > 80 ? `${inset}px` : "0px",
      );
    };

    vv.addEventListener("resize", syncKeyboardInset);
    vv.addEventListener("scroll", syncKeyboardInset);
    syncKeyboardInset();
    return () => {
      vv.removeEventListener("resize", syncKeyboardInset);
      vv.removeEventListener("scroll", syncKeyboardInset);
      document.documentElement.style.removeProperty("--keyboard-inset");
    };
  }, []);

  const refreshProgress = useCallback(async () => {
    try {
      const data = await apiRequest<{ progress: ProgressData }>("/api/progress");
      setProgress(data.progress);
      setUsage(data.progress.usage);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    void refreshProgress();
  }, [status, refreshProgress]);

  const activeSessionKey = useMemo(
    () => (userId ? `auratalk-active-session-${userId}` : ""),
    [userId],
  );

  useEffect(() => {
    if (!userId || onboarding) return;
    let cancelled = false;
    (async () => {
      try {
        const json = await apiRequest<{ onboarding: OnboardingData | null }>(
          "/api/profile",
        );
        if (!cancelled && json.onboarding) {
          setOnboarding(json.onboarding);
          if (json.onboarding.partnerGender) {
            setPartnerGender(json.onboarding.partnerGender);
          }
        }
      } catch {
        /* manual onboarding */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, onboarding]);

  const applySessionMeta = useCallback((meta: ChatSessionListItem) => {
    setSessionId(meta.id);
    setConversationStyle(meta.conversationStyle);
    setPartnerGender(meta.partnerGender);
    setScenario(meta.scenarioId);
    saveClientPreferences({
      conversationStyle: meta.conversationStyle,
      partnerGender: meta.partnerGender,
    });
    if (activeSessionKey) localStorage.setItem(activeSessionKey, meta.id);
  }, [activeSessionKey]);

  const resetThreadState = useCallback(() => {
    setFeedback(null);
    setMiniInsights([]);
    setHints({});
  }, []);

  const loadSession = useCallback(
    async (id: string) => {
      const json = await apiRequest<{
        session: ChatSessionListItem;
        messages: ChatMessage[];
      }>(`/api/sessions/${encodeURIComponent(id)}`);
      applySessionMeta(json.session);
      setMessages(json.messages ?? []);
      resetThreadState();
      setHistoryOpen(false);
    },
    [applySessionMeta, resetThreadState],
  );

  const refreshSessionsList = useCallback(async () => {
    const json = await apiRequest<{
      sessions: ChatSessionListItem[];
      memory: CommunicationMemory | null;
      historyLimit: number;
      lockedCount: number;
    }>("/api/sessions");
    const list = json.sessions ?? [];
    setSessions(list);
    setMemory(json.memory ?? null);
    setHistoryLimit(json.historyLimit ?? 10);
    setLockedCount(json.lockedCount ?? 0);
    if (userId) {
      saveHistoryCache(
        userId,
        list.map((s) => ({
          id: s.id,
          title: s.title,
          preview: s.preview,
          lastMessageAt: s.lastMessageAt,
        })),
      );
    }
    return list;
  }, [userId]);

  const createNewChat = useCallback(async () => {
    if (!onboarding) return;
    setSessionLoading(true);
    try {
      const json = await apiRequest<{
        sessionId: string;
        session: ChatSessionListItem;
        messages: ChatMessage[];
      }>("/api/sessions", {
        method: "POST",
        body: {
          onboarding: { ...onboarding, partnerGender },
          conversationStyle,
          partnerGender,
          scenario,
        },
      });
      applySessionMeta(json.session);
      setMessages(json.messages ?? []);
      resetThreadState();
      const list = await refreshSessionsList();
      if (!list.some((s) => s.id === json.sessionId)) {
        setSessions((prev) => [json.session, ...prev]);
      }
      setHistoryOpen(false);
    } finally {
      setSessionLoading(false);
    }
  }, [
    onboarding,
    conversationStyle,
    partnerGender,
    scenario,
    applySessionMeta,
    resetThreadState,
    refreshSessionsList,
  ]);

  useEffect(() => {
    if (!onboarding || !activeSessionKey || bootstrapRef.current) return;
    bootstrapRef.current = true;
    let cancelled = false;

    (async () => {
      setSessionLoading(true);
      try {
        const list = await refreshSessionsList();
        if (cancelled) return;
        const saved = localStorage.getItem(activeSessionKey);
        if (saved && list.some((s) => s.id === saved)) {
          await loadSession(saved);
        } else if (list.length > 0) {
          await loadSession(list[0].id);
        } else {
          await createNewChat();
        }
      } catch {
        if (!cancelled) await createNewChat();
      } finally {
        if (!cancelled) setSessionLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [onboarding, activeSessionKey, refreshSessionsList, loadSession, createNewChat]);

  useEffect(() => {
    bootstrapRef.current = false;
  }, [userId]);

  const canChat = useMemo(
    () =>
      onboarding !== null &&
      !!sessionId &&
      !sessionLoading &&
      !sessionPatching,
    [onboarding, sessionId, sessionLoading, sessionPatching],
  );

  const fetchMiniInsight = useCallback(
    async (afterUserCount: number, transcript: ChatMessage[]) => {
      if (!onboarding || miniFetchRef.current) return;
      miniFetchRef.current = true;
      try {
        const json = await apiRequest<{
          insight: Omit<MiniCoachInsight, "afterUserCount">;
        }>("/api/coaching/mini", {
          method: "POST",
          body: {
            onboarding,
            conversationStyle,
            partnerGender,
            transcript: toRequestHistory(transcript),
          },
        });
        setMiniInsights((prev) => [
          ...prev,
          { ...json.insight, afterUserCount },
        ]);
      } catch {
        /* silent */
      } finally {
        miniFetchRef.current = false;
      }
    },
    [onboarding, conversationStyle, partnerGender],
  );

  async function handleOnboardingSubmit(data: OnboardingData) {
    setProfileError(null);
    if (data.age < 18) {
      setProfileError("18+ only — sorry, we can't proceed if you're under 18.");
      return;
    }
    try {
      await apiRequest("/api/profile", {
        method: "POST",
        body: { onboarding: data },
      });
      setOnboarding(data);
      if (data.partnerGender) setPartnerGender(data.partnerGender);
      saveClientPreferences({ partnerGender: data.partnerGender ?? "girl" });
      setFeedback(null);
      setMessages([]);
      setSessionId(null);
      setSessions([]);
      setHints({});
      setMiniInsights([]);
      bootstrapRef.current = false;
    } catch (e) {
      setProfileError(
        e instanceof Error ? e.message : "Could not save your profile.",
      );
    }
  }

  const sendMessage = useCallback(async () => {
    if (!canChat || !input.trim() || busy || !onboarding || !sessionId) return;

    const userMessage: ChatMessage = {
      id: randomId(),
      role: "user",
      content: input.trim(),
      createdAt: new Date().toISOString(),
    };
    const draft = input.trim();
    setInput("");
    setBusy(true);
    setTyping(true);
    setChatError(null);
    const next = [...messages, userMessage];
    setMessages(next);

    const recentUser = messages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .slice(-5);
    const coaching = getAdaptiveMessageCoaching(
      userMessage.id,
      draft,
      {
        onboarding,
        memory,
        recentUserTexts: recentUser,
      },
      userMessageCount + 1,
    );
    if (coaching) {
      setHints((prev) => ({ ...prev, [userMessage.id]: coaching }));
    }

    try {
      const json = await apiRequest<{
        message: ChatMessage;
        usage?: Usage;
      }>("/api/chat", {
        method: "POST",
        body: {
          sessionId,
          onboarding,
          conversationStyle,
          partnerGender,
          scenario,
          latestUserMessage: draft,
          history: toRequestHistory(messages),
        },
      });

      const fullTranscript = [...next, json.message];
      setMessages(fullTranscript);
      if (json.usage) setUsage(json.usage);
      setFeedback(null);
      void refreshProgress();
      void refreshSessionsList();

      const userCount = fullTranscript.filter((m) => m.role === "user").length;
      const recentForMini = fullTranscript
        .filter((m) => m.role === "user")
        .map((m) => m.content)
        .slice(-6);
      const skipMini = isTanglishPracticeThread(recentForMini.slice(0, -1), draft);
      if (
        userCount > 0 &&
        userCount % MINI_COACH_EVERY === 0 &&
        !skipMini
      ) {
        void fetchMiniInsight(userCount, fullTranscript);
      }
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === "limit_reached") {
        setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
        setHints((prev) => {
          const copy = { ...prev };
          delete copy[userMessage.id];
          return copy;
        });
        setInput(draft);
        openUpgrade("You're on a roll! Unlock unlimited practice");
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
        setHints((prev) => {
          const copy = { ...prev };
          delete copy[userMessage.id];
          return copy;
        });
        setInput(draft);
        setChatError(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        );
        if (sessionId) {
          try {
            const json = await apiRequest<{ messages: ChatMessage[] }>(
              `/api/sessions/${encodeURIComponent(sessionId)}`,
            );
            setMessages(json.messages ?? []);
          } catch {
            /* keep rolled-back UI */
          }
        }
      }
    } finally {
      setTyping(false);
      setBusy(false);
    }
  }, [
    canChat,
    input,
    busy,
    onboarding,
    sessionId,
    conversationStyle,
    partnerGender,
    scenario,
    messages,
    userMessageCount,
    openUpgrade,
    refreshProgress,
    fetchMiniInsight,
    memory,
    refreshSessionsList,
  ]);

  async function patchActiveSession(patch: {
    title?: string;
    pinned?: boolean;
    conversationStyle?: ConversationStyle;
    partnerGender?: PartnerGender;
    scenario?: ScenarioId;
  }) {
    if (!sessionId) return;
    setSessionPatching(true);
    setChatError(null);
    try {
      const json = await apiRequest<{ session: ChatSessionListItem }>(
        `/api/sessions/${encodeURIComponent(sessionId)}`,
        { method: "PATCH", body: patch },
      );
      setSessions((prev) =>
        prev.map((s) => (s.id === json.session.id ? json.session : s)),
      );
      applySessionMeta(json.session);
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Could not update session settings.";
      setChatError(msg);
      try {
        await loadSession(sessionId);
      } catch {
        /* keep local state */
      }
      throw e;
    } finally {
      setSessionPatching(false);
    }
  }

  async function handleRenameSession(id: string, title: string) {
    try {
      const json = await apiRequest<{ session: ChatSessionListItem }>(
        `/api/sessions/${encodeURIComponent(id)}`,
        { method: "PATCH", body: { title } },
      );
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? json.session : s)),
      );
    } catch {
      /* ignore */
    }
  }

  async function handlePinSession(id: string, pinned: boolean) {
    try {
      const json = await apiRequest<{ session: ChatSessionListItem }>(
        `/api/sessions/${encodeURIComponent(id)}`,
        { method: "PATCH", body: { pinned } },
      );
      setSessions((prev) => {
        const next = prev.map((s) => (s.id === id ? json.session : s));
        return [...next].sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return (
            new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
          );
        });
      });
    } catch {
      /* ignore */
    }
  }

  async function handleDeleteSession(id: string) {
    try {
      await apiRequest(`/api/sessions/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const remaining = sessions.filter((s) => s.id !== id);
      setSessions(remaining);
      if (sessionId === id) {
        if (remaining[0]) {
          await loadSession(remaining[0].id);
        } else {
          await createNewChat();
        }
      }
    } catch {
      /* ignore */
    }
  }

  async function handleSelectSession(id: string) {
    if (id === sessionId) {
      setHistoryOpen(false);
      return;
    }
    setSessionLoading(true);
    try {
      await loadSession(id);
    } finally {
      setSessionLoading(false);
    }
  }

  async function analyzeConversation() {
    if (!onboarding || messages.length < 3 || !sessionId) return;
    setBusy(true);
    setChatError(null);
    try {
      const json = await apiRequest<{ feedback: SessionSummary }>(
        "/api/feedback",
        {
          method: "POST",
          body: {
            sessionId,
            onboarding,
            conversationStyle,
            partnerGender,
            transcript: toRequestHistory(messages),
          },
        },
      );
      setFeedback(json.feedback);
      setFeedbackOpen(true);
      void refreshProgress();

      if (!isPro) {
        try {
          const prog = await apiRequest<{ progress: ProgressData }>(
            "/api/progress",
          );
          if (shouldOfferUpgrade(prog.progress)) {
            openUpgrade(upgradeNudgeMessage(prog.progress));
          }
        } catch {
          /* ignore */
        }
      }
    } catch (e) {
      setChatError(
        e instanceof Error
          ? e.message
          : "Could not generate feedback. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleScenarioSelect(id: ScenarioId) {
    setScenarioOpen(false);
    setScenario(id);
    try {
      await patchActiveSession({ scenario: id });
    } catch {
      /* chatError set in patchActiveSession */
    }
  }

  const activeScenario = SCENARIO_MAP[scenario];
  const showUsage = usage && usage.limit > 0;

  if (status === "loading") {
    return (
      <AppShell>
        <main id="main" className="page-container flex flex-1 flex-col py-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="mt-4 min-h-[50vh] flex-1 w-full" />
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell
      fixedViewport={!!onboarding}
      subHeader={
        onboarding ? <ChatProgressStrip progress={progress} /> : undefined
      }
    >
      <main id="main" className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {!onboarding ? (
          <div className="flex flex-1 items-center justify-center overflow-y-auto px-[var(--page-px)] py-6">
            <div className="w-full max-w-3xl">
              {profileError ? (
                <div className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
                  {profileError}
                </div>
              ) : null}
              <OnboardingForm onSubmit={handleOnboardingSubmit} />
            </div>
          </div>
        ) : (
          <>
          {chatError ? (
            <div
              className="shrink-0 border-b border-danger/30 bg-danger/10 px-[var(--page-px)] py-2 text-center text-sm text-danger"
              role="alert"
            >
              {chatError}
            </div>
          ) : null}
          <ChatWorkspace
            progress={progress}
            scenarioTitle={activeScenario?.title ?? "Scenario"}
            conversationStyleLabel={styleDisplayLabel(conversationStyle)}
            partnerLabel={partnerDisplayLabel(partnerGender)}
            messages={messages}
            typing={typing}
            hints={hints}
            miniInsights={miniInsights}
            input={input}
            onInputChange={setInput}
            onSend={() => void sendMessage()}
            onScenarioClick={() => setScenarioOpen(true)}
            onStyleClick={() => setStyleOpen(true)}
            onPartnerClick={() => setPartnerOpen(true)}
            onFeedback={() => void analyzeConversation()}
            onUpgrade={() => openUpgrade("Unlock unlimited practice")}
            feedbackDisabled={messages.length < 3}
            busy={busy}
            sessionLoading={sessionLoading}
            canChat={canChat}
            usage={showUsage ? { used: usage!.used, limit: usage!.limit } : null}
            userMessageCount={userMessageCount}
            sessions={sessions}
            activeSessionId={sessionId}
            memory={memory}
            historyLimit={historyLimit}
            isPro={isPro}
            lockedCount={lockedCount}
            onNewChat={() => void createNewChat()}
            onSelectSession={(id) => void handleSelectSession(id)}
            onRenameSession={(id, title) => void handleRenameSession(id, title)}
            onPinSession={(id, pinned) => void handlePinSession(id, pinned)}
            onDeleteSession={(id) => void handleDeleteSession(id)}
            onHistoryClick={() => setHistoryOpen(true)}
          />

          {!isTabletUp ? (
            <>
              <ChatHistoryDrawer
                open={historyOpen}
                onClose={() => setHistoryOpen(false)}
                sessions={sessions}
                activeSessionId={sessionId}
                progress={progress}
                memory={memory}
                historyLimit={historyLimit}
                isPro={isPro}
                lockedCount={lockedCount}
                onNewChat={() => void createNewChat()}
                onSelectSession={(id) => void handleSelectSession(id)}
                onRenameSession={(id, title) => void handleRenameSession(id, title)}
                onPinSession={(id, pinned) => void handlePinSession(id, pinned)}
                onDeleteSession={(id) => void handleDeleteSession(id)}
                onUpgrade={() => openUpgrade("Unlock full chat history with Pro")}
                busy={busy || sessionLoading}
              />
            </>
          ) : null}
          </>
        )}
      </main>

      <Modal
        open={scenarioOpen}
        onClose={() => setScenarioOpen(false)}
        title="Choose a practice scenario"
      >
        <ScenarioPicker
          selected={scenario}
          isPro={isPro}
          onSelect={(id) => void handleScenarioSelect(id)}
          onLocked={() => {
            setScenarioOpen(false);
            openUpgrade("Unlock every practice scenario with Pro");
          }}
        />
      </Modal>

      <Modal
        open={partnerOpen && !!onboarding}
        onClose={() => setPartnerOpen(false)}
        title="Practice partner"
      >
        <PartnerGenderPicker
          value={partnerGender}
          onChange={(g) => {
            setPartnerOpen(false);
            setPartnerGender(g);
            saveClientPreferences({ partnerGender: g });
            void patchActiveSession({ partnerGender: g }).catch(() => {});
          }}
        />
      </Modal>

      <Modal
        open={styleOpen && !!onboarding}
        onClose={() => setStyleOpen(false)}
        title="Choose a conversation style"
      >
        <ConversationStylePicker
          selected={conversationStyle}
          isPro={isPro}
          onLocked={() => {
            setStyleOpen(false);
            openUpgrade("Unlock Dark Humor and every Pro style");
          }}
          onChange={(style) => {
            setStyleOpen(false);
            setConversationStyle(style);
            saveClientPreferences({ conversationStyle: style });
            void patchActiveSession({ conversationStyle: style }).catch(() => {});
          }}
        />
      </Modal>

      <Modal
        open={feedbackOpen && !!onboarding}
        onClose={() => setFeedbackOpen(false)}
        title="Your conversation coaching report"
      >
        <FeedbackPanel feedback={feedback} />
      </Modal>
    </AppShell>
  );
}
