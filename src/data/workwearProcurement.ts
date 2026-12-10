// Shared procurement join key for both Workwear prototype lines.
//
// BUILD- AND TEST-SIDE ONLY. Never import this module from client code (pages or
// components): the key identifies a private Digital HQ record and must not reach the
// public bundle. Passport records may cite it only as a private source reference,
// which the public projection strips.
import { workwearProcurementStatus } from "./workwear";

/** Shared procurement join key. Digital HQ owns the record and every commercial term. */
export const workwearProcurement = {
  id: "SP-PROC-WW-27-001",
  status: workwearProcurementStatus,
  authority: "Digital HQ (private procurement record)",
  lines: [
    { line: 1, productId: "SP-WRK-VST-001", developmentReference: "SP-FieldVest-27", description: "Founders Edition prototype sample", quantity: 1 },
    { line: 2, productId: "SP-WRK-VST-002", developmentReference: "SP-ServiceVest-27", description: "Technician Standard prototype sample", quantity: 1 },
  ],
  /** Package cost is quoted as a combined package. Do not divide it evenly. */
  costAllocation: "not_allocated",
  bulkCommitment: false,
} as const;
