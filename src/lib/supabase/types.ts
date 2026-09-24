/**
 * Shared auth/role types for the Theta Tau member dashboard.
 *
 * Role progression: applicant -> pnm -> active -> officer
 * New signups default to `applicant`. A valid invite code can elevate a signup
 * to `active` or `officer` (see the Supabase migration + trigger).
 */
export type Role = "applicant" | "pnm" | "active" | "officer";

/** Ordered role hierarchy — higher index = more privileges. */
export const ROLE_ORDER: Role[] = ["applicant", "pnm", "active", "officer"];

/** Human-friendly labels for display in the UI. */
export const ROLE_LABELS: Record<Role, string> = {
  applicant: "Applicant",
  pnm: "Potential New Member",
  active: "Active Brother",
  officer: "Officer",
};

/** Returns true if `role` is at least `minimum` in the hierarchy. */
export function hasRoleAtLeast(role: Role, minimum: Role): boolean {
  return ROLE_ORDER.indexOf(role) >= ROLE_ORDER.indexOf(minimum);
}

/** A row from the `profiles` table. */
export interface Profile {
  id: string;
  email: string | null;
  role: Role;
  created_at: string;
  updated_at: string;
}
