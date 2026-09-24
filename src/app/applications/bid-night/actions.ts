"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { VoteValue } from "@/lib/supabase/types";

export type VoteActionState =
  | { ok: true; rusheeId: string; vote: VoteValue }
  | { ok: false; error: string }
  | undefined;

const VALID_VOTES: VoteValue[] = ["yes", "no", "abstain"];

/**
 * Cast or change the current user's vote on a rushee. RLS enforces that the
 * user is an eligible (good-standing active/officer) voter and that the rushee
 * is in 'voting_open' status; this action just upserts on (rushee_id, voter_id).
 */
export async function castVoteAction(
  _prevState: VoteActionState,
  formData: FormData,
): Promise<VoteActionState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "You must be logged in." };
  }

  const rusheeId = String(formData.get("rushee_id") ?? "");
  const vote = String(formData.get("vote") ?? "") as VoteValue;

  if (!rusheeId) {
    return { ok: false, error: "Missing rushee." };
  }
  if (!VALID_VOTES.includes(vote)) {
    return { ok: false, error: "Invalid vote." };
  }

  const { error } = await supabase.from("rushee_votes").upsert(
    { rushee_id: rusheeId, voter_id: user.id, vote },
    { onConflict: "rushee_id,voter_id" },
  );

  if (error) {
    // RLS violation (not eligible / voting closed) surfaces here.
    return {
      ok: false,
      error:
        "Could not record your vote. Voting may be closed or you may not be eligible.",
    };
  }

  revalidatePath("/applications/bid-night");
  return { ok: true, rusheeId, vote };
}
