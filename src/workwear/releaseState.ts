// Workwear publication state: the single switch for the public development-stage
// release of /equipment/workwear/ and both vest Passports.
//
// `public: false` (default) keeps the owner-review hold: production builds compile
// Workwear out and fail closed if any of it leaks.
//
// Releasing is a separate, owner-approved commit that sets `public: true` AND fills in
// `approval`. The build refuses `public: true` without a dated approval reference, and
// the deploy workflow refuses it unless the run is dispatched with `workwear_release`.
//
// The release rehearsal (`npm run rehearse:workwear`) builds the public variant into
// `dist-workwear-rehearsal/` for validation only; that directory is never deployed.

export type WorkwearReleaseApproval = {
  /** Role, never a personal name. */
  approver: "Owner";
  /** ISO date (YYYY-MM-DD) of the written owner approval. */
  approvedOn: string;
  /** Where the approval is recorded, e.g. "smashpro-equipment#179 comment". */
  reference: string;
};

export type WorkwearReleaseState = {
  public: boolean;
  stage: "development";
  approval: WorkwearReleaseApproval | null;
};

export const workwearRelease: WorkwearReleaseState = {
  public: true,
  stage: "development",
  approval: {
    approver: "Owner",
    approvedOn: "2026-12-10",
    reference: "smashpro-equipment#179 issuecomment-7582709858",
  },
};

export type ResolvedWorkwearRelease = {
  /** Workwear routes, navigation, Passports and media are part of this build. */
  public: boolean;
  /** Public variant built only for validation; must never be deployed. */
  rehearsal: boolean;
};

export function assertWorkwearReleaseState(state: WorkwearReleaseState): void {
  if (!state.public) return;
  const approval = state.approval;
  if (!approval || approval.approver !== "Owner" || !/^\d{4}-\d{2}-\d{2}$/.test(approval.approvedOn) || !approval.reference.trim()) {
    throw Error("Workwear release requires an owner approval record (approver Owner, ISO date and reference).");
  }
}

export function resolveWorkwearRelease(state: WorkwearReleaseState, rehearsal: boolean): ResolvedWorkwearRelease {
  assertWorkwearReleaseState(state);
  return { public: state.public || rehearsal, rehearsal: rehearsal && !state.public };
}

/** Build-side helper: reads the rehearsal switch from the environment (Node only). */
export function currentWorkwearRelease(): ResolvedWorkwearRelease {
  const env = typeof process !== "undefined" ? process.env : {};
  return resolveWorkwearRelease(workwearRelease, env.SP_WORKWEAR_REHEARSAL === "1");
}
