"use client";

import { SessionSummary } from "@/types/chat";

type Props = {
  feedback: SessionSummary | null;
};

export function FeedbackPanel({ feedback }: Props) {
  if (!feedback) {
    return (
      <div className="rounded-3xl border border-border/70 bg-card/40 p-6 backdrop-blur-md">
        <h3 className="text-lg font-semibold">Learning Mode</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Finish a few messages and tap &quot;Analyze my conversation&quot; to get personalized
          coaching.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border/70 bg-card/40 p-6 backdrop-blur-md shadow-[0_20px_60px_rgba(124,58,237,0.06)]">
      <h3 className="text-lg font-semibold">Learning Mode Report</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-muted p-3">
          <p className="text-xs text-muted-foreground">Respect Score</p>
          <p className="text-xl font-semibold">{feedback.respectScore}/100</p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <p className="text-xs text-muted-foreground">Confidence Score</p>
          <p className="text-xl font-semibold">{feedback.confidenceScore}/100</p>
        </div>
      </div>
      <p className="mt-3 text-sm">
        <span className="font-medium">Emotional tone:</span> {feedback.emotionalTone}
      </p>

      <div className="mt-4 space-y-3">
        <div>
          <p className="text-sm font-medium">What you did well</p>
          <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
            {feedback.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium">What to improve</p>
          <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
            {feedback.improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3 text-sm">
        <span className="font-medium">Better response suggestion:</span>{" "}
        {feedback.suggestedReply}
      </div>
    </div>
  );
}
