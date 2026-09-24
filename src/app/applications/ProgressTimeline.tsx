import type { Role } from "@/lib/supabase/types";

interface Stage {
  label: string;
  /** Roles that map to this stage. */
  roles: Role[];
}

const STAGES: Stage[] = [
  { label: "Rushee", roles: ["applicant"] },
  { label: "Potential New Member", roles: ["pnm"] },
  { label: "Active", roles: ["active", "officer"] },
];

/** Index of the stage the given role currently sits at. */
function currentStageIndex(role: Role): number {
  const idx = STAGES.findIndex((s) => s.roles.includes(role));
  return idx === -1 ? 0 : idx;
}

/**
 * Horizontal progression timeline: Rushee → Potential New Member → Active.
 * Highlights the member's current stage and marks earlier stages complete.
 */
export default function ProgressTimeline({ role }: { role: Role }) {
  const current = currentStageIndex(role);

  return (
    <div className="w-full">
      <ol className="flex items-center">
        {STAGES.map((stage, i) => {
          const isComplete = i < current;
          const isCurrent = i === current;
          const isLast = i === STAGES.length - 1;

          return (
            <li
              key={stage.label}
              className="flex items-center flex-1 last:flex-none"
            >
              <div className="flex flex-col items-center text-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${
                    isCurrent
                      ? "bg-[#fecb33] border-[#fecb33] text-[#141416]"
                      : isComplete
                        ? "bg-[#fecb33]/20 border-[#fecb33] text-[#fecb33]"
                        : "bg-transparent border-[#3a3a3e] text-[#71717a]"
                  }`}
                >
                  {isComplete ? "✓" : i + 1}
                </div>
                <span
                  className={`mt-2 text-xs sm:text-sm max-w-[8rem] ${
                    isCurrent
                      ? "text-white font-medium"
                      : isComplete
                        ? "text-[#d4d4d8]"
                        : "text-[#71717a]"
                  }`}
                >
                  {stage.label}
                </span>
              </div>

              {!isLast && (
                <div
                  className={`h-0.5 flex-1 mx-2 sm:mx-4 mb-6 ${
                    i < current ? "bg-[#fecb33]" : "bg-[#3a3a3e]"
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
