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
  /** Whether the active is in good standing (attendance/criteria). Gates voting. */
  good_standing: boolean;
  /** Executive board member (e.g. president). Gates results visibility. eboard ⊂ officers. */
  is_eboard: boolean;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Bid Night — rushees & voting
// ---------------------------------------------------------------------------

/** Lifecycle of a rushee's candidacy. */
export type RusheeStatus = "submitted" | "voting_open" | "voting_closed";

/** A vote value. Abstain is counted/displayed but excluded from % yes. */
export type VoteValue = "yes" | "no" | "abstain";

/** A row from the `rushees` table. */
export interface Rushee {
  id: string;
  /** The applicant profile that submitted this application. */
  user_id: string;
  full_name: string;
  year: string | null;
  major: string | null;
  minor: string | null;
  gender: string | null;
  grad_semester: string | null;
  how_heard: string | null;
  /** PII — shown only to eboard in the UI. */
  sjsu_email: string | null;
  /** PII — shown only to eboard in the UI. */
  student_id: string | null;
  /** PII — shown only to eboard in the UI. */
  phone: string | null;
  /** Storage object path in the `rushee-photos` bucket (not a public URL). */
  photo_path: string | null;
  status: RusheeStatus;
  created_at: string;
  updated_at: string;
}

/** Options for the "gender" dropdown. */
export const GENDER_OPTIONS = [
  "Male",
  "Female",
  "Non-binary",
  "Prefer not to say",
  "Other",
] as const;

/** Options for the "how did you hear about us" dropdown. */
export const HOW_HEARD_OPTIONS = [
  "Instagram",
  "Friend",
  "Tabling",
  "Class",
  "Website",
  "Other",
] as const;

/** A row from the `rushee_votes` table. */
export interface RusheeVote {
  id: string;
  rushee_id: string;
  voter_id: string;
  vote: VoteValue;
  created_at: string;
  updated_at: string;
}

/** Aggregated results for a rushee (from the get_rushee_results RPC). */
export interface RusheeResult {
  rushee_id: string;
  yes_count: number;
  no_count: number;
  abstain_count: number;
  /** Percent yes = yes / (yes + no) * 100, rounded; null when no yes/no votes. */
  percent_yes: number | null;
}

/**
 * A single voter's choice on a rushee, as seen by eboard in the
 * who-voted-what breakdown.
 */
export interface RusheeVoteDetail {
  rushee_id: string;
  voter_id: string;
  voter_email: string | null;
  vote: VoteValue;
}

/** Can this profile cast bid-night votes? Active/officer AND in good standing. */
export function canVote(
  profile: Pick<Profile, "role" | "good_standing"> | null | undefined,
): boolean {
  if (!profile) return false;
  return hasRoleAtLeast(profile.role, "active") && profile.good_standing === true;
}

/** Is this profile an executive board member (sees results/who-voted-what)? */
export function isEboard(
  profile: Pick<Profile, "is_eboard"> | null | undefined,
): boolean {
  return profile?.is_eboard === true;
}

/**
 * Percent of yes among decisive (yes/no) votes, rounded to a whole number.
 * Abstains are excluded from the denominator. Returns null if no yes/no votes.
 */
export function percentYes(yes: number, no: number): number | null {
  const decisive = yes + no;
  if (decisive <= 0) return null;
  return Math.round((yes / decisive) * 100);
}

/** Display labels for vote values. */
export const VOTE_LABELS: Record<VoteValue, string> = {
  yes: "Yes",
  no: "No",
  abstain: "Abstain",
};
