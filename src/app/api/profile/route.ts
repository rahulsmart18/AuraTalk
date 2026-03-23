import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase";
import { getUserFromRequest } from "@/lib/auth";
import { OnboardingData } from "@/types/chat";

const profileSchema = z.object({
  onboarding: z.custom<OnboardingData>(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = profileSchema.parse(body);

    const age = Number(parsed.onboarding.age);
    if (!Number.isFinite(age) || age < 18) {
      return Response.json(
        { error: "Only 18+ users can use this app." },
        { status: 403 },
      );
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return Response.json({ error: "Supabase not configured" }, { status: 500 });
    }

    const { userId, email } = await getUserFromRequest(req);

    const { error } = await supabase.from("profiles").upsert({
      user_id: userId,
      email,
      name: parsed.onboarding.name,
      age: parsed.onboarding.age,
      traits: parsed.onboarding.traits,
      communication_level: parsed.onboarding.communicationLevel,
      confidence_level: parsed.onboarding.confidenceLevel,
      biggest_challenge: parsed.onboarding.biggestChallenge,
      recent_situation: parsed.onboarding.recentSituation,
      goal: parsed.onboarding.goal,
      onboarding_data: parsed.onboarding,
      updated_at: new Date().toISOString(),
    });

    if (error) throw error;

    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 400 });
  }
}

export async function GET(req: Request) {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return Response.json({ error: "Supabase not configured" }, { status: 500 });
    }

    const { userId } = await getUserFromRequest(req);

    const { data, error } = await supabase
      .from("profiles")
      .select("onboarding_data")
      .eq("user_id", userId)
      .single();

    if (error) throw error;

    return Response.json({ onboarding: data?.onboarding_data ?? null });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 400 });
  }
}

