import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import {
  ROLE_LABELS,
  canVote,
  hasRoleAtLeast,
  isEboard,
  type Rushee,
  type Role,
} from "@/lib/supabase/types";
import ProgressTimeline from "./ProgressTimeline";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { userId, email, profile } = await getCurrentUserProfile();

  const role: Role = profile?.role ?? "applicant";
  const isActive = hasRoleAtLeast(role, "active");

  // -------------------------------------------------------------------------
  // Rushee / PNM view: progression timeline + profile prompt.
  // -------------------------------------------------------------------------
  if (!isActive) {
    const supabase = await createClient();
    const { data: rushee } = await supabase
      .from("rushees")
      .select("full_name")
      .eq("user_id", userId!)
      .maybeSingle<Pick<Rushee, "full_name">>();

    const hasName = !!rushee?.full_name?.trim();

    return (
      <div>
        <p className="text-[#fecb33] text-sm uppercase tracking-wide mb-1">
          Overview
        </p>
        <h1 className="text-3xl md:text-4xl font-thin mb-2">
          {hasName ? `Welcome, ${rushee!.full_name}` : "Welcome"}
        </h1>
        <p className="text-[#a1a1aa] mb-10">
          Here&apos;s where you are in the journey to becoming a brother of Theta
          Tau.
        </p>

        <section className="bg-[#18181a] border border-[#2a2a2e] rounded-lg p-6 md:p-8 mb-8">
          <h2 className="text-lg font-medium mb-6">Your Progress</h2>
          <ProgressTimeline role={role} />
        </section>

        {/* Profile / name prompt */}
        <section className="bg-[#18181a] border border-[#2a2a2e] rounded-lg p-6">
          {hasName ? (
            <>
              <h2 className="text-lg font-medium mb-1">Your Profile</h2>
              <p className="text-[#a1a1aa] text-sm mb-4">
                Name on file:{" "}
                <span className="text-white">{rushee!.full_name}</span>. You can
                update your details any time.
              </p>
              <Link
                href="/applications/my-application"
                className="text-[#fecb33] hover:underline text-sm"
              >
                Edit your profile →
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-lg font-medium mb-1">Complete your profile</h2>
              <p className="text-[#a1a1aa] text-sm mb-4">
                Let us know your name and a few details to get started.
              </p>
              <Link
                href="/applications/my-application"
                className="inline-block rounded-full bg-[#fecb33] text-[#141416] font-semibold px-5 py-2 text-sm hover:opacity-90 transition-opacity"
              >
                Add your details →
              </Link>
            </>
          )}
        </section>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Active / officer view: command center overview.
  // -------------------------------------------------------------------------
  const eligible = canVote(profile);
  const eboard = isEboard(profile);

  return (
    <div>
      <p className="text-[#fecb33] text-sm uppercase tracking-wide mb-1">
        Overview
      </p>
      <h1 className="text-3xl md:text-4xl font-thin">Welcome, {email}</h1>
      <p className="text-[#a1a1aa] mt-2 mb-10">
        Your role:{" "}
        <span className="text-white font-medium">{ROLE_LABELS[role]}</span>
        {" · "}
        <span className={eligible ? "text-green-400" : "text-[#a1a1aa]"}>
          {eligible ? "In good standing" : "Not in good standing"}
        </span>
        {eboard && (
          <>
            {" · "}
            <span className="text-[#fecb33]">Executive Board</span>
          </>
        )}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-[#18181a] border border-[#2a2a2e] rounded-lg p-6">
          <h2 className="text-xl font-medium mb-2">My Application</h2>
          <p className="text-[#a1a1aa] text-sm mb-4">
            Submit or update your rushee application, including your photo and
            details.
          </p>
          <Link
            href="/applications/my-application"
            className="text-[#fecb33] hover:underline text-sm"
          >
            Go to My Application →
          </Link>
        </section>

        <section className="bg-[#18181a] border border-[#2a2a2e] rounded-lg p-6">
          <h2 className="text-xl font-medium mb-2">Bid Night</h2>
          <p className="text-[#a1a1aa] text-sm mb-4">
            {eligible
              ? "Review rushees and cast your votes during bid night."
              : "Bid night is available to actives in good standing. Contact an officer if you believe this is an error."}
          </p>
          <Link
            href="/applications/bid-night"
            className="text-[#fecb33] hover:underline text-sm"
          >
            Go to Bid Night →
          </Link>
        </section>
      </div>
    </div>
  );
}
