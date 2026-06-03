"use client";

import type { ReactNode } from "react";
import {
  ChatMessage,
  MessageCoachingHint,
  MiniCoachInsight,
} from "@/types/chat";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { MessageCoachingHint as HintCard } from "@/components/chat/message-coaching-hint";
import { MiniCoachingCard } from "@/components/chat/mini-coaching-card";
import { cn } from "@/lib/utils";

type Props = {
  messages: ChatMessage[];
  typing: boolean;
  hints?: Record<string, MessageCoachingHint>;
  miniInsights?: MiniCoachInsight[];
  scenarioTitle?: string;
  /** Inside chat-workspace panel — no outer card chrome. */
  embedded?: boolean;
};

function ChatBubble({
  message,
  animate,
}: {
  message: ChatMessage;
  animate: boolean;
}) {
  const isUser = message.role === "user";
  const reduce = useReducedMotion();
  const shouldAnimate = animate && !reduce;

  const bubble = (
    <div
      className={cn(
        "chat-bubble",
        isUser ? "chat-bubble--user" : "chat-bubble--assistant",
      )}
    >
      {message.content}
    </div>
  );

  const shell = <div className="chat-message-shell">{bubble}</div>;

  return (
    <div
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
      role="listitem"
      aria-label={isUser ? "Your message" : "Practice partner message"}
    >
      {shouldAnimate ? (
        <motion.div
          className="chat-message-shell"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {bubble}
        </motion.div>
      ) : (
        shell
      )}
    </div>
  );
}

export function ChatWindow({
  messages,
  typing,
  hints = {},
  miniInsights = [],
  scenarioTitle,
  embedded = false,
}: Props) {
  const endRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef(0);
  const userCount = messages.filter((m) => m.role === "user").length;

  useEffect(() => {
    const delta = messages.length - prevCountRef.current;
    prevCountRef.current = messages.length;
    const behavior =
      delta > 2 || delta === 0 ? "auto" : ("smooth" as ScrollBehavior);
    endRef.current?.scrollIntoView({ behavior, block: "end" });
  }, [messages.length, typing, miniInsights.length]);

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden",
        embedded
          ? "min-h-[10rem]"
          : "h-full min-h-[10rem] rounded-2xl border border-border/80 bg-[color-mix(in_oklab,var(--card)_60%,transparent)]",
      )}
      aria-label="Practice conversation"
    >
      {embedded ? (
        <div className="shrink-0 px-4 pb-1 pt-3 tab:px-6">
          <p className="text-center text-[11px] font-medium tracking-wide text-muted-foreground/90">
            {scenarioTitle ?? "Coaching session"}
            <span className="mx-1.5 text-muted-foreground/50">·</span>
            Private practice
          </p>
        </div>
      ) : (
        <div className="shrink-0 border-b border-border/50 px-3 py-2 tab:px-4">
          <p className="text-xs font-semibold text-foreground/90">
            {scenarioTitle ?? "Coaching session"}
          </p>
          <p className="text-[11px] text-muted-foreground/80">
            Private · no judgment
          </p>
        </div>
      )}

      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="chat-thread min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {messages.length === 0 && !typing ? (
          <div className="flex min-h-[12rem] flex-col items-center justify-center px-2 text-center text-muted-foreground sm:min-h-[16rem]">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Sparkles className="h-6 w-6" />
            </span>
            <p className="mt-4 text-sm font-medium text-foreground">
              Your confidence coach is ready
            </p>
            <p className="mt-1 max-w-xs text-fluid-sm leading-relaxed">
              Say something — you&apos;ll get gentle tips as you practice.
            </p>
          </div>
        ) : (
          <div className="chat-thread__messages space-y-3.5 tab:space-y-4" role="list">
            <AnimatePresence initial={false}>
              {messages.map((message, index) => {
                const isLatest = index === messages.length - 1;
                const nodes: ReactNode[] = [];
                const usersSoFar = messages
                  .slice(0, index + 1)
                  .filter((m) => m.role === "user").length;

                nodes.push(
                  <ChatBubble
                    key={message.id}
                    message={message}
                    animate={isLatest}
                  />,
                );

                const hint = hints[message.id];
                if (message.role === "user" && hint) {
                  nodes.push(
                    <HintCard
                      key={`hint-${message.id}`}
                      improved={hint.improved}
                      tip={hint.tip}
                    />,
                  );
                }

                if (message.role === "assistant") {
                  const insight = miniInsights.find(
                    (i) => i.afterUserCount === usersSoFar,
                  );
                  if (insight) {
                    nodes.push(
                      <MiniCoachingCard key={insight.id} insight={insight} />,
                    );
                  }
                }

                return nodes;
              })}
            </AnimatePresence>

            {typing ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="chat-message-shell"
              >
                <div
                  className="chat-bubble chat-bubble--assistant inline-flex items-center gap-1.5 !py-3"
                  aria-label="Partner is typing"
                >
                  <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
                </div>
              </motion.div>
            ) : null}

            {userCount > 0 && userCount < 4 && messages.length > 0 ? (
              <p className="text-center text-[11px] text-muted-foreground">
                {4 - userCount} more message{4 - userCount === 1 ? "" : "s"} for
                coaching snapshot
              </p>
            ) : null}

            <div ref={endRef} className="h-1" />
          </div>
        )}
      </div>
    </div>
  );
}
