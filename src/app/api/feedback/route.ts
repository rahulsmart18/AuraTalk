import { generateSessionFeedback } from "@/lib/ai";
import { saveFeedback } from "@/lib/db";
import { getSupabaseServerClient } from "@/lib/supabase";
import { getUserIdFromRequest } from "@/lib/auth";
import { OnboardingData, PERSONALITIES } from "@/types/chat";
import { z } from "zod";

const feedbackSchema = z.object({
  sessionId: z.string().nullable().optional(),
  onboarding: z.custom<OnboardingData>(),
  personality: z.enum(PERSONALITIES),
  transcript: z.array(
    z.object({
      role: z.enum(["system", "user", "assistant"]),
      content: z.string(),
    }),
  ),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = feedbackSchema.parse(body);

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

    const feedback = await generateSessionFeedback(parsed);

    if (parsed.sessionId) {
      await saveFeedback({ sessionId: parsed.sessionId, userId, feedback });
    }

    return Response.json({ feedback });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return Response.json({ error: message }, { status: 400 });
  }
}
