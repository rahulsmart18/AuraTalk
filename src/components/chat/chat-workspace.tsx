"use client";

import { useCallback, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ProgressData } from "@/types/chat";
import {
  ChatMessage,
  MessageCoachingHint,
  MiniCoachInsight,
} from "@/types/chat";
import { ChatHistorySidebar } from "@/components/chat/chat-history-sidebar";
import { ChatInsightRail } from "@/components/chat/chat-insight-rail";
import type { ChatSessionListItem, CommunicationMemory } from "@/types/chat";
import { CoachToolbar } from "@/components/chat/coach-toolbar";
import { PracticeUsageBar } from "@/components/chat/practice-usage-bar";
import { ChatWindow } from "@/components/chat-window";
import { ChatComposer } from "@/components/chat/chat-composer";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Props = {
  progress: ProgressData | null;
  scenarioTitle: string;
  conversationStyleLabel: string;
  partnerLabel: string;
  messages: ChatMessage[];
  typing: boolean;
  hints: Record<string, MessageCoachingHint>;
  miniInsights: MiniCoachInsight[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onScenarioClick: () => void;
  onStyleClick: () => void;
  onPartnerClick: () => void;
  onFeedback: () => void;
  onUpgrade: () => void;
  feedbackDisabled: boolean;
  busy: boolean;
  sessionLoading: boolean;
  canChat: boolean;
  usage: { used: number; limit: number } | null;
  userMessageCount: number;
  sessions: ChatSessionListItem[];
  activeSessionId: string | null;
  memory: CommunicationMemory | null;
  historyLimit: number;
  isPro: boolean;
  lockedCount: number;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onRenameSession: (id: string, title: string) => void;
  onPinSession: (id: string, pinned: boolean) => void;
  onDeleteSession: (id: string) => void;
  onHistoryClick?: () => void;
};

export function ChatWorkspace({
  progress,
  scenarioTitle,
  conversationStyleLabel,
  partnerLabel,
  messages,
  typing,
  hints,
  miniInsights,
  input,
  onInputChange,
  onSend,
  onScenarioClick,
  onStyleClick,
  onPartnerClick,
  onFeedback,
  onUpgrade,
  feedbackDisabled,
  busy,
  sessionLoading,
  canChat,
  usage,
  userMessageCount,
  sessions,
  activeSessionId,
  memory,
  historyLimit,
  isPro,
  lockedCount,
  onNewChat,
  onSelectSession,
  onRenameSession,
  onPinSession,
  onDeleteSession,
  onHistoryClick,
}: Props) {
  const showUsage = usage && usage.limit > 0;
  const isLaptopUp = useMediaQuery("(min-width: 1024px)");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("auratalk-sidebar-collapsed") === "1";
    } catch {
      return false;
    }
  });

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("auratalk-sidebar-collapsed", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return (
    <div
      className={cn(
        "chat-workspace",
        isLaptopUp && sidebarCollapsed && "chat-workspace--sidebar-collapsed",
      )}
    >
      <ChatHistorySidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        progress={progress}
        memory={memory}
        historyLimit={historyLimit}
        isPro={isPro}
        lockedCount={lockedCount}
        collapsed={isLaptopUp && sidebarCollapsed}
        onToggleCollapse={isLaptopUp ? toggleSidebar : undefined}
        onNewChat={onNewChat}
        onSelectSession={onSelectSession}
        onRenameSession={onRenameSession}
        onPinSession={onPinSession}
        onDeleteSession={onDeleteSession}
        onUpgrade={onUpgrade}
        busy={busy}
      />

      <section className="chat-workspace__center" aria-label="Practice conversation">
        <div className="chat-workspace__glow" aria-hidden />
        <div className="chat-workspace__stage">
          <CoachToolbar
            layout="workspace"
            scenarioTitle={scenarioTitle}
            conversationStyle={conversationStyleLabel}
            partnerLabel={partnerLabel}
            onScenarioClick={onScenarioClick}
            onStyleClick={onStyleClick}
            onPartnerClick={onPartnerClick}
            onFeedbackClick={onFeedback}
            onHistoryClick={onHistoryClick}
            onNewChatClick={onNewChat}
            feedbackDisabled={feedbackDisabled}
            busy={busy}
          />

          {showUsage ? (
            <div className="laptop:hidden">
              <PracticeUsageBar
                usage={{ used: usage!.used, limit: usage!.limit }}
                onUpgrade={onUpgrade}
              />
            </div>
          ) : null}

          <div className="chat-workspace__panel">
            {sessionLoading ? (
              <div className="flex flex-1 flex-col gap-3 p-6">
                <Skeleton className="h-10 w-2/3 max-w-sm rounded-2xl" />
                <Skeleton className="ml-auto h-10 w-1/2 max-w-xs rounded-2xl" />
                <Skeleton className="h-14 w-3/4 max-w-md rounded-2xl" />
              </div>
            ) : (
              <>
                <ChatWindow
                  embedded
                  messages={messages}
                  typing={typing}
                  hints={hints}
                  miniInsights={miniInsights}
                  scenarioTitle={scenarioTitle}
                />
                <ChatComposer
                  embedded
                  value={input}
                  onChange={onInputChange}
                  onSend={onSend}
                  disabled={sessionLoading || busy || !canChat}
                />
              </>
            )}
          </div>
        </div>
      </section>

      <ChatInsightRail
        messageCount={userMessageCount}
        memory={memory}
        usage={showUsage ? { used: usage!.used, limit: usage!.limit } : null}
        onFeedback={onFeedback}
        onUpgrade={onUpgrade}
        feedbackDisabled={feedbackDisabled}
        busy={busy}
      />
    </div>
  );
}
