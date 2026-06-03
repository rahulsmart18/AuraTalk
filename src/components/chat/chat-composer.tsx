"use client";

import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  /** Renders inside the chat panel footer (desktop workspace). */
  embedded?: boolean;
};

export function ChatComposer({
  value,
  onChange,
  onSend,
  disabled,
  placeholder = "Practice your reply…",
  className,
  embedded = false,
}: Props) {
  return (
    <div
      className={cn(
        embedded ? "chat-panel__composer" : "chat-input-sticky shrink-0",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-end gap-2",
          embedded ? "chat-panel__composer-inner" : "chat-composer",
        )}
      >
        <label htmlFor="chat-input" className="sr-only">
          Practice your reply
        </label>
        <Textarea
          id="chat-input"
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          className="max-h-28 min-h-[44px] flex-1 resize-none border-0 bg-transparent px-1 py-2 shadow-none focus-visible:ring-0 tab:max-h-32"
        />
        <Button
          size="icon"
          onClick={onSend}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="h-11 w-11 shrink-0"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
