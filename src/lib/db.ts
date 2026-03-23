import { getSupabaseServerClient } from "@/lib/supabase";
import { ChatMessage, OnboardingData, Personality } from "@/types/chat";

export async function createChatSession(input: {
  userId: string;
  onboarding: OnboardingData;
  personality: Personality;
}) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("chat_sessions")
    .insert({
      user_id: input.userId,
      user_name: input.onboarding.name,
      user_age: input.onboarding.age,
      personality: input.personality,
      onboarding_data: input.onboarding,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data.id as string;
}

export async function saveMessage(
  sessionId: string,
  userId: string,
  message: ChatMessage,
) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const { error } = await supabase.from("chat_messages").insert({
    session_id: sessionId,
    user_id: userId,
    role: message.role,
    content: message.content,
    created_at: message.createdAt,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function listMessages(sessionId: string, userId: string): Promise<ChatMessage[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((msg) => ({
    id: String(msg.id),
    role: msg.role,
    content: msg.content,
    createdAt: msg.created_at,
  })) as ChatMessage[];
}

export async function saveFeedback(input: {
  sessionId: string;
  userId: string;
  feedback: unknown;
}) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const { error } = await supabase.from("session_feedback").insert({
    session_id: input.sessionId,
    user_id: input.userId,
    payload: input.feedback,
  });

  if (error) {
    throw new Error(error.message);
  }
}
