import type { ConversationStyle, Plan } from "@/types/chat";

/** Dark Humor is gated to Pro; all other styles are free. */
export function isConversationStyleAllowed(
  style: ConversationStyle,
  plan: Plan,
): boolean {
  if (style === "DarkHumor") return plan === "pro";
  return true;
}

export const DARK_HUMOR_STYLE_LABEL = "Dark Humor";
