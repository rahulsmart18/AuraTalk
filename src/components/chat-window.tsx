"use client";

import { ChatMessage } from "@/types/chat";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";

type Props = {
  messages: ChatMessage[];
  typing: boolean;
};

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={`max-w-[86%] break-words whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm shadow-sm ${
        isUser
          ? "ml-auto rounded-br-md bg-gradient-to-tr from-primary to-accent text-primary-foreground"
          : "rounded-bl-md border border-border/60 bg-card/40 backdrop-blur-md text-card-foreground"
      }`}
      whileHover={
        isUser
          ? { y: -1, boxShadow: "0 12px 35px rgba(124,58,237,0.25)" }
          : { y: -1, boxShadow: "0 10px 28px rgba(124,58,237,0.12)" }
      }
    >
      {message.content}
    </motion.div>
  );
}

export function ChatWindow({ messages, typing }: Props) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Keep the newest message in view (feels like WhatsApp/Instagram chats).
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  return (
    <div className="h-full min-h-0 overflow-y-auto break-words rounded-3xl border border-border bg-card/45 p-4 shadow-[0_10px_30px_rgba(124,58,237,0.08)]">
      <div className="space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
        </AnimatePresence>

        {typing ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-border/60 bg-card/40 px-4 py-3 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-accent/70 animate-bounce [animation-delay:-0.18s]" />
            <span className="h-2 w-2 rounded-full bg-primary/70 animate-bounce [animation-delay:-0.1s]" />
            <span className="h-2 w-2 rounded-full bg-muted-foreground/70 animate-bounce" />
          </motion.div>
        ) : null}

        <div ref={endRef} />
      </div>
    </div>
  );
}
