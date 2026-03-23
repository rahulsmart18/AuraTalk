import { generateAIReply } from "@/lib/ai";
import { saveMessage } from "@/lib/db";
import { getSupabaseServerClient } from "@/lib/supabase";
import { getUserIdFromRequest } from "@/lib/auth";
import { ChatMessage, OnboardingData, PERSONALITIES } from "@/types/chat";
import { z } from "zod";
import { randomId } from "@/lib/utils";

const chatSchema = z.object({
  sessionId: z.string().nullable().optional(),
  onboarding: z.custom<OnboardingData>(),
  personality: z.enum(PERSONALITIES),
  history: z.array(
    z.object({
      role: z.enum(["system", "user", "assistant"]),
      content: z.string(),
    }),
  ),
  latestUserMessage: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = chatSchema.parse(body);

    const age = Number(parsed.onboarding.age);
    if (!Number.isFinite(age) || age < 18) {
      return Response.json(
        { error: "Only 18+ users can use this app." },
        { status: 403 },
      );
    }

    const userId = await getUserIdFromRequest(req);

    // Confirm the session belongs to the authenticated user.
    if (parsed.sessionId) {
      const supabase = getSupabaseServerClient();
      if (!supabase) throw new Error("Supabase is not configured on server");
      const { data: sessionRow, error: sessionError } = await supabase
        .from("chat_sessions")
        .select("id")
        .eq("id", parsed.sessionId)
        .eq("user_id", userId)
        .single();

      if (sessionError || !sessionRow) {
        return Response.json(
          { error: "Invalid session for this user" },
          { status: 403 },
        );
      }
    }

    const assistantText = await generateAIReply(parsed);
    const assistantMessage: ChatMessage = {
      id: randomId(),
      role: "assistant",
      content: assistantText,
      createdAt: new Date().toISOString(),
    };

    if (parsed.sessionId) {
      const userMessage: ChatMessage = {
        id: randomId(),
        role: "user",
        content: parsed.latestUserMessage,
        createdAt: new Date().toISOString(),
      };
      await saveMessage(parsed.sessionId, userId, userMessage);
      await saveMessage(parsed.sessionId, userId, assistantMessage);
    }

    return Response.json({ message: assistantMessage });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return Response.json({ error: message }, { status: 400 });
  }
}
