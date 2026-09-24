import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "@/app/auth/actions";
import {
  ROLE_LABELS,
  hasRoleAtLeast,
  type Profile,
  type Role,
} from "@/lib/supabase/types";

// Auth state is per-request; never statically cache this page.
export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Middleware already guards this route, but double-check defensively.
  if (!user) {
    redirect("/login?redirect=/applications");
  }

  // Fetch the profile/role. If the profiles table/migration isn't set up yet,
  // fall back gracefully to a default role so the page still renders.
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, role, created_at, updated_at")
    .eq("id", user.id)
    .single<Profile>();

  const role: Role = profile?.role ?? "applicant";
  const isActive = hasRoleAtLeast(role, "active");

  return (
    <div className="min-h-[80vh] bg-[#141416] text-white px-4 py-16">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-[#fecb33] text-sm uppercase tracking-wide mb-1">
              Command Center
            </p>
            <h1 className="text-3xl md:text-4xl font-thin">
              Welcome, {user.email}
            </h1>
            <p className="text-[#a1a1aa] mt-2">
              Your role:{" "}
              <span className="text-white font-medium">{ROLE_LABELS[role]}</span>
            </p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="px-4 py-2 border border-[#fecb33] text-[#fecb33] rounded-full hover:bg-[#fecb33] hover:text-[#141416] transition-colors"
            >
              Logout
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Applicant-facing placeholder */}
          <section className="bg-[#18181a] border border-[#2a2a2e] rounded-lg p-6">
            <h2 className="text-xl font-medium mb-2">Your Application</h2>
            <p className="text-[#a1a1aa] text-sm">
              Application status and next steps will appear here. The application
              form is coming soon.
            </p>
            <span className="inline-block mt-4 text-xs px-2 py-1 rounded bg-[#2a2a2e] text-[#a1a1aa]">
              Coming soon
            </span>
          </section>

          {/* Active/officer-facing placeholder */}
          <section className="bg-[#18181a] border border-[#2a2a2e] rounded-lg p-6">
            <h2 className="text-xl font-medium mb-2">Review Applicants</h2>
            {isActive ? (
              <p className="text-[#a1a1aa] text-sm">
                As an {ROLE_LABELS[role].toLowerCase()}, you&apos;ll be able to
                review and vote on prospective members here.
              </p>
            ) : (
              <p className="text-[#a1a1aa] text-sm">
                This section is available to active brothers and officers.
              </p>
            )}
            <span className="inline-block mt-4 text-xs px-2 py-1 rounded bg-[#2a2a2e] text-[#a1a1aa]">
              Coming soon
            </span>
          </section>
        </div>

        <p className="text-[#52525b] text-xs mt-10">
          This dashboard is a placeholder. Voting, applications, and member
          management tools are on the way.
        </p>
      </div>
    </div>
  );
}
