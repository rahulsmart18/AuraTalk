import { Sparkles } from "lucide-react";

const demo = [
  {
    role: "assistant",
    text: "hey — no pressure. what's been on your mind about talking to people lately?",
  },
  {
    role: "user",
    text: "i always freeze and don't know what to say next 😅",
  },
  {
    role: "assistant",
    text: "lol relatable. what's one small win from your week?",
  },
  {
    role: "user",
    text: "a coworker actually laughed at my joke in the meeting",
  },
  {
    role: "assistant",
    text: "see? you already connected 👀 want to keep the flow going?",
  },
];

export function ChatPreview() {
  return (
    <div className="glass-panel mx-auto w-full max-w-md p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3 border-b border-border/60 pb-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full premium-gradient text-white shadow-md">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold">Maya · practice partner</p>
          <p className="text-xs text-success">● Private · realistic · no judgment</p>
        </div>
      </div>
      <div className="space-y-2.5">
        {demo.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "chat-bubble chat-bubble--user ml-auto max-w-[85%] !py-2.5 !text-sm"
                : "chat-bubble chat-bubble--assistant max-w-[85%] !py-2.5 !text-sm"
            }
          >
            {m.text}
          </div>
        ))}
      </div>
      <div className="glass-pill mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-muted-foreground">
        Practice your reply…
      </div>
    </div>
  );
}
