"use client";

import { useActionState } from "react";
import { castVoteAction, type VoteActionState } from "./actions";
import { VOTE_LABELS, type VoteValue } from "@/lib/supabase/types";

const OPTIONS: VoteValue[] = ["yes", "no", "abstain"];

const ACTIVE_STYLES: Record<VoteValue, string> = {
  yes: "bg-green-500 text-[#141416] border-green-500",
  no: "bg-red-500 text-white border-red-500",
  abstain: "bg-[#a1a1aa] text-[#141416] border-[#a1a1aa]",
};

export default function VoteControls({
  rusheeId,
  currentVote,
  disabled,
}: {
  rusheeId: string;
  currentVote: VoteValue | null;
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState<VoteActionState, FormData>(
    castVoteAction,
    undefined,
  );

  // Optimistically reflect the just-submitted vote, else the loaded value.
  const selected: VoteValue | null =
    state && state.ok && state.rusheeId === rusheeId ? state.vote : currentVote;

  return (
    <div>
      <div className="flex gap-2" role="group" aria-label="Your vote">
        {OPTIONS.map((opt) => {
          const isSelected = selected === opt;
          return (
            <form action={formAction} key={opt}>
              <input type="hidden" name="rushee_id" value={rusheeId} />
              <input type="hidden" name="vote" value={opt} />
              <button
                type="submit"
                disabled={disabled || pending}
                aria-pressed={isSelected}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  isSelected
                    ? ACTIVE_STYLES[opt]
                    : "border-[#3a3a3e] text-[#d4d4d8] hover:border-[#fecb33] hover:text-white"
                }`}
              >
                {VOTE_LABELS[opt]}
              </button>
            </form>
          );
        })}
      </div>
      {state && !state.ok && (
        <p className="mt-2 text-xs text-red-400" role="alert">
          {state.error}
        </p>
      )}
    </div>
  );
}
