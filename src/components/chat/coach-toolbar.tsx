"use client";

import {
  BarChart3,
  History,
  MessageSquarePlus,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

type Props = {
  scenarioTitle: string;
  conversationStyle: string;
  partnerLabel: string;
  onScenarioClick: () => void;
  onStyleClick: () => void;
  onPartnerClick: () => void;
  onFeedbackClick: () => void;
  onHistoryClick?: () => void;
  onNewChatClick?: () => void;
  feedbackDisabled: boolean;
  busy: boolean;
  layout?: "default" | "workspace";
};

export function CoachToolbar({
  scenarioTitle,
  conversationStyle,
  partnerLabel,
  onScenarioClick,
  onStyleClick,
  onPartnerClick,
  onFeedbackClick,
  onHistoryClick,
  onNewChatClick,
  feedbackDisabled,
  busy,
  layout = "default",
}: Props) {
  const isWorkspace = layout === "workspace";

  if (isWorkspace) {
    return (
      <div className="chat-toolbar chat-toolbar--workspace shrink-0">
        {onHistoryClick ? (
          <button
            type="button"
            onClick={onHistoryClick}
            className="chat-toolbar__pill chat-toolbar__pill--icon tab:hidden"
            aria-label="Open session history"
          >
            <History className="h-4 w-4" />
            <span className="sr-only">History</span>
          </button>
        ) : null}
        {onNewChatClick ? (
          <button
            type="button"
            onClick={onNewChatClick}
            className="chat-toolbar__pill chat-toolbar__pill--new tab:hidden"
            aria-label="New practice chat"
            disabled={busy}
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0" />
            <span>New</span>
          </button>
        ) : null}
        <button type="button" onClick={onScenarioClick} className="chat-toolbar__pill">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span className="truncate">{scenarioTitle}</span>
        </button>
        <button type="button" onClick={onPartnerClick} className="chat-toolbar__pill">
          <span className="truncate">{partnerLabel}</span>
        </button>
        <button type="button" onClick={onStyleClick} className="chat-toolbar__pill">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="truncate">{conversationStyle}</span>
        </button>
        <button
          type="button"
          onClick={onFeedbackClick}
          disabled={feedbackDisabled || busy}
          className="chat-toolbar__pill tab:flex laptop:hidden"
          aria-busy={busy}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Feedback
        </button>
      </div>
    );
  }

  return (
    <div className="shrink-0 rounded-2xl border border-border bg-card p-2.5 tab:p-3">
      <div className="flex flex-col gap-2 tab:flex-row tab:items-center tab:gap-3">
        <div className="flex min-w-0 flex-1 gap-2">
          <button type="button" onClick={onScenarioClick} className="chat-toolbar__pill flex-1">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span className="truncate">{scenarioTitle}</span>
          </button>
          <button type="button" onClick={onPartnerClick} className="chat-toolbar__pill">
            <span className="max-w-[4rem] truncate tab:max-w-none">{partnerLabel}</span>
          </button>
          <button type="button" onClick={onStyleClick} className="chat-toolbar__pill">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="max-w-[5rem] truncate tab:max-w-none">{conversationStyle}</span>
          </button>
        </div>
        <button
          type="button"
          onClick={onFeedbackClick}
          disabled={feedbackDisabled || busy}
          className="chat-toolbar__pill chat-toolbar__pill--accent w-full tab:w-auto"
          aria-busy={busy}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Get feedback
        </button>
      </div>
    </div>
  );
}
