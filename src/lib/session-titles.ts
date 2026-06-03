import type { ScenarioId } from "@/types/chat";
import { SCENARIO_MAP } from "@/lib/scenarios";

const SCENARIO_TITLE_PREFIX: Record<ScenarioId, string> = {
  friendly: "Friendly Practice",
  shy: "Gentle Practice",
  confidence: "Confidence Practice",
  interview: "Interview Practice",
  crush: "Texting Practice",
  networking: "Small Talk Session",
  difficult: "Difficult Talk Practice",
};

function formatSessionDate(date = new Date()): string {
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) return "Yesterday";

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function generateSessionTitle(scenarioId: ScenarioId, date = new Date()): string {
  const prefix = SCENARIO_TITLE_PREFIX[scenarioId] ?? SCENARIO_MAP[scenarioId]?.title ?? "Practice";
  return `${prefix} – ${formatSessionDate(date)}`;
}

export function previewFromMessage(content: string, max = 72): string {
  const clean = content.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}
