import { getSupabaseServerClient } from "@/lib/supabase";

async function getTokenFromRequest(req: Request): Promise<string> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase is not configured on the server");
  }

  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Missing or invalid Authorization header");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) throw new Error("Missing access token");

  return token;
}

export async function getUserFromRequest(
  req: Request,
): Promise<{ userId: string; email: string | null }> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase is not configured on the server");
  }

  const token = await getTokenFromRequest(req);

  const { data, error } = await supabase.auth.getUser(token);
  if (error) throw error;
  if (!data?.user?.id) throw new Error("Could not resolve authenticated user");

  return { userId: data.user.id, email: data.user.email ?? null };
}

export async function getUserIdFromRequest(req: Request): Promise<string> {
  const { userId } = await getUserFromRequest(req);
  return userId;
}

