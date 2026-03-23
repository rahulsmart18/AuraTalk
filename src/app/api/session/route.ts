import { createChatSession, listMessages, saveMessage } from "@/lib/db";
import { getUserIdFromRequest } from "@/lib/auth";
import { ChatMessage, OnboardingData, PERSONALITIES } from "@/types/chat";
import { z } from "zod";
import { randomId } from "@/lib/utils";

const schema = z.object({
  onboarding: z.custom<OnboardingData>(),
  personality: z.enum(PERSONALITIES),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);

    const age = Number(parsed.onboarding.age);
    if (!Number.isFinite(age) || age < 18) {
      return Response.json(
        { error: "Only 18+ users can use this app." },
        { status: 403 },
      );
    }

    const userId = await getUserIdFromRequest(req);

    const sessionId = await createChatSession({
      userId,
      onboarding: parsed.onboarding,
      personality: parsed.personality,
    });

    // Store the welcome message in the same session so chat history looks correct
    // when we later load messages from Supabase.
    if (sessionId) {
      const assistantMessage: ChatMessage = {
        id: randomId(),
        role: "assistant",
        content: `Hey ${parsed.onboarding.name}, I am ready when you are. Start with a simple opener and I will respond in a realistic way.`,
        createdAt: new Date().toISOString(),
      };
      await saveMessage(sessionId, userId, assistantMessage);
    }

    return Response.json({ sessionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 400 });
  }
}

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);

    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");

    if (!sessionId) {
      return Response.json({ error: "sessionId is required" }, { status: 400 });
    }

    const messages = await listMessages(sessionId, userId);
    return Response.json({ messages });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return Response.json({ error: message }, { status: 400 });
  }
}
