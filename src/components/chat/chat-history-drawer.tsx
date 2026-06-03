"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { ChatHistorySidebar } from "@/components/chat/chat-history-sidebar";
import type { ChatSessionListItem, CommunicationMemory, ProgressData } from "@/types/chat";

type Props = {
  open: boolean;
  onClose: () => void;
  sessions: ChatSessionListItem[];
  activeSessionId: string | null;
  progress: ProgressData | null;
  memory: CommunicationMemory | null;
  historyLimit: number;
  isPro: boolean;
  lockedCount: number;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onRenameSession: (id: string, title: string) => void;
  onPinSession: (id: string, pinned: boolean) => void;
  onDeleteSession: (id: string) => void;
  onUpgrade: () => void;
  busy?: boolean;
};

export function ChatHistoryDrawer(props: Props) {
  const { open, onClose, ...sidebar } = props;

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="chat-history-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Practice sessions"
    >
      <button
        type="button"
        className="chat-history-drawer__backdrop"
        aria-label="Close history"
        onClick={onClose}
      />
      <div className="chat-history-drawer__panel">
        <div className="chat-history-drawer__head">
          <p className="chat-history-drawer__title">Practice sessions</p>
          <button
            type="button"
            className="chat-history-drawer__close"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ChatHistorySidebar {...sidebar} variant="drawer" />
      </div>
    </div>
  );
}
