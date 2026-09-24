import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import {
  ROLE_LABELS,
  canVote,
  hasRoleAtLeast,
  type Role,
} from "@/lib/supabase/types";
import DashboardSidebar, { type SidebarItem } from "./DashboardSidebar";

export const dynamic = "force-dynamic";

export default async function ApplicationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { email, profile } = await getCurrentUserProfile();

  // Middleware guards this route tree, but double-check defensively.
  if (!email) {
    redirect("/login?redirect=/applications");
  }

  const role: Role = profile?.role ?? "applicant";
  const isActive = hasRoleAtLeast(role, "active");

  // Everyone gets the command-center sidebar. Rushees/PNMs see Overview + My
  // Application; actives/officers additionally see Bid Night.
  const items: SidebarItem[] = [
    { href: "/applications", label: "Overview", exact: true },
    { href: "/applications/my-application", label: "My Application" },
  ];
  if (isActive) {
    items.push({ href: "/applications/bid-night", label: "Bid Night" });
  }

  const roleLabel =
    ROLE_LABELS[role] + (isActive && canVote(profile) ? " · Good standing" : "");

  return (
    <div className="bg-[#141416] text-white min-h-screen">
      <div className="md:flex md:max-w-[1300px] md:mx-auto">
        <DashboardSidebar items={items} email={email} roleLabel={roleLabel} />
        <main className="flex-1 min-w-0 px-4 py-8 md:px-10 md:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
