import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/types";

/**
 * Fetch the current authenticated user and their profile (role + flags).
 * Returns nulls when logged out. Used by dashboard pages/layout.
 */
export async function getCurrentUserProfile(): Promise<{
  userId: string | null;
  email: string | null;
  profile: Profile | null;
}> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userId: null, email: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, role, good_standing, is_eboard, created_at, updated_at")
    .eq("id", user.id)
    .single<Profile>();

  return { userId: user.id, email: user.email ?? null, profile: profile ?? null };
}
