import { listMessages } from "@/lib/db";

/** Messages sent to the LLM (excludes system + the latest user turn). */
export type AIChatMessage = { role: "user" | "assistant"; content: string };

export const AI_CONTEXT_MESSAGE_LIMIT = 12;
const AI_DB_MESSAGE_FETCH = 30;

export function stripTrailingDuplicateUser(
  history: AIChatMessage[],
  latestUserMessage: string,
): AIChatMessage[] {
  const trimmed = latestUserMessage.trim();
  if (!history.length) return history;
  const last = history[history.length - 1];
  if (last.role === "user" && last.content.trim() === trimmed) {
    return history.slice(0, -1);
  }
  return history;
}

export function clientHistoryToAI(
  clientHistory: Array<{ role: string; content: string }>,
): AIChatMessage[] {
  return clientHistory
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));
}

/**
 * Build authoritative context for the model.
 * When sessionId is set, history comes from the database (not the client).
 */
export async function resolveHistoryForAI(params: {
  sessionId?: string | null;
  userId: string;
  clientHistory: Array<{ role: string; content: string }>;
  latestUserMessage: string;
}): Promise<AIChatMessage[]> {
  let history: AIChatMessage[];

  if (params.sessionId) {
    const stored = await listMessages(
      params.sessionId,
      params.userId,
      AI_DB_MESSAGE_FETCH,
    );
    history = stored.flatMap((m) => {
      if (m.role !== "user" && m.role !== "assistant") return [];
      return [{ role: m.role, content: m.content }];
    });
  } else {
    history = clientHistoryToAI(params.clientHistory);
  }

  history = stripTrailingDuplicateUser(history, params.latestUserMessage);
  return history.slice(-AI_CONTEXT_MESSAGE_LIMIT);
}

/** User lines from resolved AI context (excludes the latest turn). */
export function recentUserTextsFromAIHistory(
  history: AIChatMessage[],
  limit = 6,
): string[] {
  return history
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .slice(-limit);
}
