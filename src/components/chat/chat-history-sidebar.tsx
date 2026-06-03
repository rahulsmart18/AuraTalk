"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  ChevronRight,
  Crown,
  Flame,
  MessageCircle,
  MessageSquarePlus,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  Search,
  Trash2,
  TrendingUp,
} from "lucide-react";
import type { ChatSessionListItem, CommunicationMemory, ProgressData } from "@/types/chat";
import { weeklyPracticeGrowth } from "@/lib/progress-insights";
import { SESSION_RETENTION_DAYS } from "@/lib/session-retention";
import { cn } from "@/lib/utils";

type Props = {
  sessions: ChatSessionListItem[];
  activeSessionId: string | null;
  progress: ProgressData | null;
  memory: CommunicationMemory | null;
  historyLimit: number;
  isPro: boolean;
  lockedCount: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  variant?: "sidebar" | "drawer";
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onRenameSession: (id: string, title: string) => void;
  onPinSession: (id: string, pinned: boolean) => void;
  onDeleteSession: (id: string) => void;
  onUpgrade: () => void;
  busy?: boolean;
};

function formatListTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function shortTitle(title: string): string {
  return title.replace(/\s*–\s*(Today|Yesterday).*$/i, "").trim() || title;
}

export function ChatHistorySidebar({
  sessions,
  activeSessionId,
  progress,
  historyLimit,
  isPro,
  lockedCount,
  collapsed = false,
  onToggleCollapse,
  variant = "sidebar",
  onNewChat,
  onSelectSession,
  onRenameSession,
  onPinSession,
  onDeleteSession,
  onUpgrade,
  busy,
}: Props) {
  const isDrawer = variant === "drawer";
  const isCollapsed = !isDrawer && collapsed;

  const [query, setQuery] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.preview.toLowerCase().includes(q),
    );
  }, [sessions, query]);

  const accessibleCount = isPro ? sessions.length : Math.min(sessions.length, historyLimit);
  const growth = progress ? weeklyPracticeGrowth(progress.week) : 0;

  useEffect(() => {
    if (!menuId) return;
    const close = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(`[data-session-menu="${menuId}"]`)) return;
      setMenuId(null);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [menuId]);

  function startRename(session: ChatSessionListItem) {
    setRenamingId(session.id);
    setRenameDraft(session.title);
    setMenuId(null);
  }

  function commitRename(id: string) {
    const title = renameDraft.trim();
    setRenamingId(null);
    if (title.length >= 1) onRenameSession(id, title);
  }

  function expandAndFocusSearch() {
    if (isCollapsed) onToggleCollapse?.();
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  function expandSidebar() {
    if (isCollapsed) onToggleCollapse?.();
  }

  return (
    <aside
      className={cn(
        "chat-history-shell",
        isCollapsed && "chat-history-shell--collapsed",
        isDrawer && "chat-history-shell--drawer",
      )}
      aria-label="Practice sessions"
    >
      {!isDrawer ? (
        <div className="chat-history-shell__header">
          {!isCollapsed ? (
            <p className="chat-history-shell__label">Practice</p>
          ) : null}
          {onToggleCollapse ? (
            <button
              type="button"
              className="chat-history-shell__collapse"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </div>
      ) : null}

      {isCollapsed ? (
        <nav className="chat-history-rail" aria-label="Quick actions">
          <button
            type="button"
            className="chat-history-rail__btn chat-history-rail__btn--primary"
            onClick={onNewChat}
            disabled={busy}
            title="New practice chat"
          >
            <MessageSquarePlus className="h-[1.125rem] w-[1.125rem]" />
          </button>
          <button
            type="button"
            className="chat-history-rail__btn"
            onClick={expandAndFocusSearch}
            title="Search sessions"
          >
            <Search className="h-[1.125rem] w-[1.125rem]" />
          </button>
          <button
            type="button"
            className="chat-history-rail__btn"
            onClick={expandSidebar}
            title="Recent sessions"
          >
            <MessageCircle className="h-[1.125rem] w-[1.125rem]" />
          </button>
          <button
            type="button"
            className="chat-history-rail__btn"
            onClick={expandSidebar}
            title="Coaching summary"
          >
            <BarChart3 className="h-[1.125rem] w-[1.125rem]" />
          </button>
        </nav>
      ) : (
        <div className="chat-history-shell__scroll">
          <div className="chat-history-shell__section chat-history-shell__section--cta">
            <button
              type="button"
              className="chat-history__new"
              onClick={onNewChat}
              disabled={busy}
            >
              <MessageSquarePlus className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
              <span>New practice chat</span>
            </button>
          </div>

          <div className="chat-history-shell__section">
            <label className="chat-history__search">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground/80" aria-hidden />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search sessions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="chat-history__search-input"
                aria-label="Search chat history"
              />
            </label>
          </div>

          <div className="chat-history-shell__section chat-history-shell__section--grow">
            <p className="chat-history__section-title">Recent</p>
            <ul className="chat-history__list" role="list">
              {filtered.length === 0 ? (
                <li className="chat-history__empty">No sessions yet</li>
              ) : null}
              {filtered.map((session, index) => {
                const locked = !isPro && index >= accessibleCount;
                const active = session.id === activeSessionId;
                const menuOpen = menuId === session.id;

                return (
                  <li key={session.id} className="chat-history__item-wrap">
                    {renamingId === session.id ? (
                      <input
                        className="chat-history__rename"
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onBlur={() => commitRename(session.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename(session.id);
                          if (e.key === "Escape") setRenamingId(null);
                        }}
                        autoFocus
                        aria-label="Rename session"
                      />
                    ) : (
                      <button
                        type="button"
                        className={cn(
                          "chat-history__item",
                          active && "chat-history__item--active",
                          locked && "chat-history__item--locked",
                        )}
                        onClick={() => {
                          if (locked) {
                            onUpgrade();
                            return;
                          }
                          onSelectSession(session.id);
                        }}
                        disabled={busy && !locked}
                      >
                        <MessageCircle
                          className="chat-history__item-icon"
                          aria-hidden
                        />
                        <span className="chat-history__item-body">
                          <span className="chat-history__item-title">
                            {session.pinned ? (
                              <Pin
                                className="mr-0.5 inline h-3 w-3 shrink-0 text-accent"
                                aria-hidden
                              />
                            ) : null}
                            {shortTitle(session.title)}
                          </span>
                          <span className="chat-history__item-time">
                            {locked ? "Pro" : formatListTime(session.lastMessageAt)}
                          </span>
                        </span>
                      </button>
                    )}

                    {!locked && renamingId !== session.id ? (
                      <div
                        className="chat-history__item-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="chat-history__icon-btn"
                          aria-label="Session options"
                          aria-expanded={menuOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuId(menuOpen ? null : session.id);
                          }}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {menuOpen ? (
                          <div
                            className="chat-history__menu"
                            role="menu"
                            data-session-menu={session.id}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              className="chat-history__menu-item"
                              onClick={() => startRename(session)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Rename
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="chat-history__menu-item"
                              onClick={() => {
                                onPinSession(session.id, !session.pinned);
                                setMenuId(null);
                              }}
                            >
                              {session.pinned ? (
                                <PinOff className="h-3.5 w-3.5" />
                              ) : (
                                <Pin className="h-3.5 w-3.5" />
                              )}
                              {session.pinned ? "Unpin" : "Pin"}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="chat-history__menu-item chat-history__menu-item--danger"
                              onClick={() => {
                                onDeleteSession(session.id);
                                setMenuId(null);
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <p className="chat-history__retention px-1 text-[11px] leading-snug text-muted-foreground">
              Chats are kept for {SESSION_RETENTION_DAYS} days, then removed automatically.
            </p>

            {!isPro && lockedCount > 0 ? (
              <button type="button" className="chat-history__pro" onClick={onUpgrade}>
                <Crown className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span>
                  {lockedCount} older session{lockedCount === 1 ? "" : "s"} · Pro
                </span>
                <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-60" />
              </button>
            ) : null}
          </div>

          {progress ? (
            <div className="chat-history-shell__section chat-history-shell__section--footer">
              <p className="chat-history__section-title">Your progress</p>
              <div className="chat-history__summary">
                <div className="chat-history__summary-row">
                  <span className="chat-history__summary-label">Confidence</span>
                  <span className="chat-history__summary-value">
                    {progress.confidenceScore}
                  </span>
                  {growth > 0 ? (
                    <span className="chat-history__summary-growth">
                      <TrendingUp className="h-3 w-3" aria-hidden />
                      +{growth}%
                    </span>
                  ) : null}
                </div>
                <div
                  className="chat-history__summary-bar"
                  role="progressbar"
                  aria-valuenow={progress.confidenceScore}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span
                    className="chat-history__summary-bar-fill"
                    style={{ width: `${Math.min(100, progress.confidenceScore)}%` }}
                  />
                </div>
                <ul className="chat-history__summary-stats">
                  <li>
                    <Flame className="h-3.5 w-3.5 text-accent" aria-hidden />
                    {progress.streakCurrent} day streak
                  </li>
                  <li>
                    <MessageCircle className="h-3.5 w-3.5 text-primary" aria-hidden />
                    {progress.totalSessions} session
                    {progress.totalSessions === 1 ? "" : "s"}
                  </li>
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </aside>
  );
}
