import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRusheePhotoUrl } from "@/lib/supabase/storage";
import type { Rushee, RusheeStatus } from "@/lib/supabase/types";
import ApplicationForm from "./ApplicationForm";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<RusheeStatus, string> = {
  submitted: "Submitted",
  voting_open: "Under review (voting open)",
  voting_closed: "Decision pending / closed",
};

export default async function MyApplicationPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/applications/my-application");
  }

  const { data: rushee } = await supabase
    .from("rushees")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<Rushee>();

  const photoUrl = await getRusheePhotoUrl(rushee?.photo_path);

  return (
    <div>
      <p className="text-[#fecb33] text-sm uppercase tracking-wide mb-1">
        My Application
      </p>
      <h1 className="text-3xl md:text-4xl font-thin mb-2">Rushee Application</h1>
      <p className="text-[#a1a1aa] mb-8">
        {rushee ? (
          <>
            Status:{" "}
            <span className="text-white font-medium">
              {STATUS_LABELS[rushee.status]}
            </span>{" "}
            · You can update your details below.
          </>
        ) : (
          "Fill out your application below. You can edit it any time before decisions are made."
        )}
      </p>

      <ApplicationForm rushee={rushee ?? null} photoUrl={photoUrl} />
    </div>
  );
}
