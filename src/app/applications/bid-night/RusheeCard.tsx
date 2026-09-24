import Image from "next/image";
import type {
  Rushee,
  RusheeResult,
  RusheeVoteDetail,
  VoteValue,
} from "@/lib/supabase/types";
import { VOTE_LABELS } from "@/lib/supabase/types";
import VoteControls from "./VoteControls";

export default function RusheeCard({
  rushee,
  photoUrl,
  currentVote,
  canVote,
  votingOpen,
  isEboard,
  result,
  voteDetails,
}: {
  rushee: Rushee;
  photoUrl: string | null;
  currentVote: VoteValue | null;
  canVote: boolean;
  votingOpen: boolean;
  isEboard: boolean;
  result?: RusheeResult;
  voteDetails?: RusheeVoteDetail[];
}) {
  return (
    <div className="bg-[#18181a] border border-[#2a2a2e] rounded-lg overflow-hidden flex flex-col">
      <div className="relative w-full aspect-square bg-[#1f1f22]">
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={rushee.full_name}
            fill
            className="object-cover"
            unoptimized
            sizes="(max-width: 768px) 100vw, 320px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#52525b] text-sm">
            No photo
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="text-lg font-medium">{rushee.full_name}</h3>
        <div className="text-sm text-[#a1a1aa] space-y-0.5">
          {rushee.year && <p>Year: {rushee.year}</p>}
          {rushee.grad_semester && <p>Grad: {rushee.grad_semester}</p>}
          {rushee.major && <p>Major: {rushee.major}</p>}
          {rushee.minor && <p>Minor: {rushee.minor}</p>}
          {rushee.gender && <p>Gender: {rushee.gender}</p>}
          {rushee.how_heard && <p>Heard via: {rushee.how_heard}</p>}
        </div>

        {/* PII — eboard only */}
        {isEboard && (
          <div className="mt-1 rounded-md bg-[#141416] border border-[#2a2a2e] p-2 text-xs text-[#a1a1aa] space-y-0.5">
            <p className="text-[#71717a] uppercase tracking-wide text-[10px] mb-1">
              Eboard only
            </p>
            {rushee.sjsu_email && <p>Email: {rushee.sjsu_email}</p>}
            {rushee.student_id && <p>Student ID: {rushee.student_id}</p>}
            {rushee.phone && <p>Phone: {rushee.phone}</p>}
          </div>
        )}

        <div className="mt-auto pt-3">
          {canVote ? (
            <VoteControls
              rusheeId={rushee.id}
              currentVote={currentVote}
              disabled={!votingOpen}
            />
          ) : (
            <p className="text-xs text-[#71717a]">
              {votingOpen
                ? "You are not eligible to vote."
                : "Voting is not open for this rushee."}
            </p>
          )}
          {canVote && !votingOpen && (
            <p className="mt-2 text-xs text-[#71717a]">Voting is closed.</p>
          )}
        </div>

        {/* Eboard-only aggregated results + who-voted-what */}
        {isEboard && result && (
          <div className="mt-3 pt-3 border-t border-[#2a2a2e]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#a1a1aa]">Yes / No / Abstain</span>
              <span className="text-white font-medium">
                {result.yes_count} / {result.no_count} / {result.abstain_count}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-[#a1a1aa]">% Yes (excl. abstain)</span>
              <span className="text-[#fecb33] font-semibold">
                {result.percent_yes === null ? "—" : `${result.percent_yes}%`}
              </span>
            </div>

            {voteDetails && voteDetails.length > 0 && (
              <details className="mt-2">
                <summary className="text-xs text-[#71717a] cursor-pointer hover:text-[#a1a1aa]">
                  Who voted what ({voteDetails.length})
                </summary>
                <ul className="mt-2 space-y-1">
                  {voteDetails.map((d) => (
                    <li
                      key={d.voter_id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-[#d4d4d8] truncate mr-2">
                        {d.voter_email ?? d.voter_id}
                      </span>
                      <span className="text-[#a1a1aa]">{VOTE_LABELS[d.vote]}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
