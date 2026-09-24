import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { getRusheePhotoUrls } from "@/lib/supabase/storage";
import {
  canVote as canVoteFn,
  hasRoleAtLeast,
  isEboard as isEboardFn,
  type Role,
  type Rushee,
  type RusheeResult,
  type RusheeVote,
  type RusheeVoteDetail,
  type VoteValue,
} from "@/lib/supabase/types";
import RusheeCard from "./RusheeCard";

export const dynamic = "force-dynamic";

export default async function BidNightPage() {
  const { userId, profile } = await getCurrentUserProfile();

  if (!userId) {
    redirect("/login?redirect=/applications/bid-night");
  }

  const role: Role = profile?.role ?? "applicant";
  const isActive = hasRoleAtLeast(role, "active");
  const eligible = canVoteFn(profile);
  const eboard = isEboardFn(profile);

  // Non-actives don't get the catalogue at all.
  if (!isActive) {
    return (
      <div>
        <Header />
        <p className="text-[#a1a1aa]">
          Bid Night is available to active brothers and officers.
        </p>
      </div>
    );
  }

  const supabase = await createClient();

  // Columns visible to all actives. PII (email/student_id/phone) is only
  // selected for eboard so it never reaches non-eboard clients.
  const baseColumns =
    "id, user_id, full_name, year, major, minor, gender, grad_semester, how_heard, photo_path, status, created_at, updated_at";
  const piiColumns = ", sjsu_email, student_id, phone";
  const selectColumns = eboard ? baseColumns + piiColumns : baseColumns;

  const { data: rusheesData } = await supabase
    .from("rushees")
    .select(selectColumns)
    .order("full_name", { ascending: true });
  const rushees: Rushee[] = (rusheesData as unknown as Rushee[]) ?? [];

  // This user's own votes (map rushee_id -> vote).
  const { data: myVotesData } = await supabase
    .from("rushee_votes")
    .select("rushee_id, vote")
    .eq("voter_id", userId);
  const myVotes = new Map<string, VoteValue>();
  for (const v of (myVotesData as Pick<RusheeVote, "rushee_id" | "vote">[]) ??
    []) {
    myVotes.set(v.rushee_id, v.vote);
  }

  // Signed photo URLs keyed by object path.
  const urlByPath = await getRusheePhotoUrls(rushees.map((r) => r.photo_path));

  // Eboard-only aggregates + who-voted-what.
  const resultsByRushee = new Map<string, RusheeResult>();
  const detailsByRushee = new Map<string, RusheeVoteDetail[]>();
  if (eboard) {
    const { data: results } = await supabase.rpc("get_rushee_results");
    for (const r of (results as RusheeResult[]) ?? []) {
      resultsByRushee.set(r.rushee_id, r);
    }
    const { data: details } = await supabase.rpc("get_rushee_vote_details");
    for (const d of (details as RusheeVoteDetail[]) ?? []) {
      const list = detailsByRushee.get(d.rushee_id) ?? [];
      list.push(d);
      detailsByRushee.set(d.rushee_id, list);
    }
  }

  return (
    <div>
      <Header eligible={eligible} eboard={eboard} isActive={isActive} />

      {rushees.length === 0 ? (
        <p className="text-[#a1a1aa]">
          No rushee applications yet. They&apos;ll appear here once submitted.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rushees.map((rushee) => {
            const photoUrl = rushee.photo_path
              ? urlByPath[rushee.photo_path] ?? null
              : null;
            return (
              <RusheeCard
                key={rushee.id}
                rushee={rushee}
                photoUrl={photoUrl}
                currentVote={myVotes.get(rushee.id) ?? null}
                canVote={eligible}
                votingOpen={rushee.status === "voting_open"}
                isEboard={eboard}
                result={resultsByRushee.get(rushee.id)}
                voteDetails={detailsByRushee.get(rushee.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function Header({
  eligible,
  eboard,
  isActive,
}: {
  eligible?: boolean;
  eboard?: boolean;
  isActive?: boolean;
}) {
  return (
    <div className="mb-8">
      <p className="text-[#fecb33] text-sm uppercase tracking-wide mb-1">
        Bid Night
      </p>
      <h1 className="text-3xl md:text-4xl font-thin mb-2">Rushee Catalogue</h1>
      {isActive && (
        <p className="text-[#a1a1aa]">
          {eligible
            ? "Cast one vote per rushee: Yes, No, or Abstain. You can change your vote while voting is open."
            : "You must be in good standing to vote. You can still view the rushees below."}
          {eboard && (
            <span className="text-[#fecb33]">
              {" "}
              As eboard, you can see live results and who voted what.
            </span>
          )}
        </p>
      )}
    </div>
  );
}
