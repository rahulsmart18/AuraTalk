"use client";

import { SessionSummary } from "@/types/chat";
import { Lightbulb, ThumbsUp, Sparkles, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  feedback: SessionSummary | null;
};

function ScoreBar({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number;
  tone?: "default" | "accent" | "success";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const barClass =
    tone === "success"
      ? "bg-success"
      : tone === "accent"
        ? "bg-accent"
        : clamped >= 70
          ? "bg-success"
          : clamped >= 40
            ? "bg-warning"
            : "bg-danger";

  return (
    <div className="rounded-xl border border-border bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-bold tabular-nums">{clamped}</p>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          className={cn("h-full rounded-full transition-all duration-700", barClass)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function FeedbackPanel({ feedback }: Props) {
  if (!feedback) {
    return (
      <div className="rounded-xl border border-border bg-muted/40 p-6 text-center">
        <Sparkles className="mx-auto h-7 w-7 text-accent" />
        <p className="mt-3 text-sm text-muted-foreground">
          Practice a few messages, then tap &ldquo;Get Conversation Feedback&rdquo;
          for your full coaching report.
        </p>
      </div>
    );
  }

  const flow = feedback.flowScore ?? Math.round((feedback.confidenceScore + feedback.respectScore) / 2);
  const clarity = feedback.clarityScore ?? Math.round(feedback.confidenceScore * 0.9);
  const curiosity = feedback.curiosityScore ?? Math.round((flow + clarity) / 2);
  const tone = feedback.toneScore ?? 72;

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-3 py-2 text-sm font-semibold text-success">
        <TrendingUp className="h-4 w-4" />
        You&apos;re improving — here&apos;s your breakdown
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-6">
        <ScoreBar label="Confidence" value={feedback.confidenceScore} tone="success" />
        <ScoreBar label="Respect" value={feedback.respectScore} />
        <ScoreBar label="Conversation flow" value={flow} tone="accent" />
        <ScoreBar label="Curiosity" value={curiosity} tone="success" />
        <ScoreBar label="Clarity" value={clarity} />
        <ScoreBar label="Emotional tone" value={tone} tone="accent" />
      </div>

      <p className="text-sm">
        <span className="font-medium">Tone read:</span>{" "}
        <span className="text-muted-foreground">{feedback.emotionalTone}</span>
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-success">
            <ThumbsUp className="h-4 w-4" />
            What you did well
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {feedback.strengths.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-accent">
            <Lightbulb className="h-4 w-4" />
            What to improve
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {feedback.improvements.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-accent/40 bg-accent-soft/50 p-4 text-sm">
        <span className="font-semibold text-accent">Try saying:</span>{" "}
        <span className="text-foreground">{feedback.suggestedReply}</span>
      </div>
    </div>
  );
}
