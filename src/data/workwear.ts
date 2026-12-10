// SmashPro Workwear: one collection-level record for the Workwear category.
//
// Identifier standard (owner-approved 2026-12-10):
//   SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE]
//   WRK = operational workwear and company-issued garments (not general apparel
//         or promotional merchandise). VST = vest.
// Model identifiers (SP-WRK-VST-001) name a product design. Individual issued
// garments receive separate serials on receipt (Product Catalog Standard §4.3/§4.4);
// none has been allocated because no garment has been received.
//
// Public-safe only. Vendor identity, prices, credits, order and payment details stay
// in Digital HQ's private procurement record. Never add commercial values here.

export type WorkwearModelId = "SP-WRK-VST-001" | "SP-WRK-VST-002";

export const workwearCategory = {
  code: "WRK",
  label: "Workwear",
  scope: "Operational workwear and company-issued garments. General apparel and promotional merchandise are separate.",
  identifierPattern: "SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE]",
  productTypes: [{ code: "VST", label: "Vest" }, { code: "SHT", label: "Shirt / polo" }, { code: "PNT", label: "Pants" }],
  /** Collection landing route, relative to the /equipment deployment base. */
  landingPath: "/workwear/",
} as const;

/** Retired or historical identifiers. Kept for procurement and order reconciliation only. */
export const workwearIdentifierHistory = [
  { identifier: "SP-FieldVest-27", canonical: "SP-WRK-VST-001", status: "historical_development_reference", note: "Development name used in procurement records and the prototype order from 2026-12-06 to 2026-12-10." },
  { identifier: "SP-ServiceVest-27", canonical: "SP-WRK-VST-002", status: "historical_development_reference", note: "Development name used in procurement records and the prototype order from 2026-12-06 to 2026-12-10." },
  { identifier: "SP-WWR-001", canonical: "SP-WRK-VST-001", status: "retired_proposal", note: "Proposed catalog ID (PR #177/#179). Never approved; retired 2026-12-10." },
  { identifier: "SP-WWR-002", canonical: "SP-WRK-VST-002", status: "retired_proposal", note: "Proposed catalog ID (PR #177/#179). Never approved; retired 2026-12-10." },
] as const;

export type WorkwearAssignmentPolicy = {
  kind: "founder_exclusive" | "technician_fleet";
  label: string;
  detail: string;
  plannedUnits?: number;
};

export type WorkwearModel = {
  id: WorkwearModelId;
  slug: string;
  designation: string;
  name: string;
  productType: "VST";
  featured: boolean;
  developmentReference: string;
  summary: string;
  assignment: WorkwearAssignmentPolicy;
  colourway: string;
  capabilities: string[];
  image: { url: string; width: number; height: number; alt: string };
  /** Front-view crop of the same owner-selected render, used on the collection page (no render text). */
  frontView: { url: string; width: number; height: number; alt: string };
  /** Relative to the /equipment deployment base. */
  publicPath: string;
};

const conceptAlt = "Concept only. Not a supplier photo, factory proof or manufactured product.";

export const workwearModels: WorkwearModel[] = [
  {
    id: "SP-WRK-VST-001",
    slug: "sp-wrk-vst-001",
    designation: "Founders Edition",
    name: "SP-WRK-VST-001 · Founders Edition",
    productType: "VST",
    featured: true,
    developmentReference: "SP-FieldVest-27",
    summary:
      "Purple and machine-green modular MOLLE vest built for one person: the SmashPro founder. It is designed to carry a body camera, radio and shoulder microphone, and field equipment on a full MOLLE platform.",
    assignment: {
      kind: "founder_exclusive",
      label: "Founder-exclusive · one unit planned",
      detail: "Exclusive to the SmashPro founder. One unit is planned. Not a technician uniform, retail product or fleet ordering option.",
      plannedUnits: 1,
    },
    colourway: "Purple primary · machine-green accents · black MOLLE · reflective silver",
    capabilities: ["Body camera mount", "Radio + shoulder mic", "Front and rear MOLLE", "Three front utility pouches", "Rear zippered pouch"],
    image: {
      url: "/equipment/images/sp-wrk-vst-001-concept-render-owner-selected-2026-12-08.webp",
      width: 1536,
      height: 1024,
      alt: `Owner-selected conceptual render of the purple and machine-green Founders Edition MOLLE vest, front, rear and side views. ${conceptAlt}`,
    },
    frontView: {
      url: "/equipment/images/sp-wrk-vst-001-concept-front-view-owner-selected-2026-12-08.webp",
      width: 360,
      height: 515,
      alt: `Front view of the purple and machine-green Founders Edition MOLLE vest. ${conceptAlt}`,
    },
    publicPath: "/workwear/sp-wrk-vst-001/",
  },
  {
    id: "SP-WRK-VST-002",
    slug: "sp-wrk-vst-002",
    designation: "Technician Standard",
    name: "SP-WRK-VST-002 · Technician Standard",
    productType: "VST",
    featured: false,
    developmentReference: "SP-ServiceVest-27",
    summary:
      "Fluorescent yellow-green and purple technician vest: the standard company-issued workwear platform planned for future technician fleet expansion, with identification, body camera mounting and radio provisions.",
    assignment: {
      kind: "technician_fleet",
      label: "Company-issued · technician fleet standard",
      detail: "Standard company-issued workwear for SmashPro technicians. Intended for future technician fleet expansion; issue quantities are not set.",
    },
    colourway: "Fluorescent yellow-green primary · purple accents · black edging · reflective silver",
    capabilities: ["Technician ID window", "Body camera mount", "Radio + shoulder mic", "Front and side pockets", "Rear MOLLE panel"],
    image: {
      url: "/equipment/images/sp-wrk-vst-002-concept-render-owner-selected-2026-12-08.webp",
      width: 1254,
      height: 1254,
      alt: `Owner-selected conceptual render of the fluorescent yellow-green and purple Technician Standard vest, front and rear views. ${conceptAlt}`,
    },
    frontView: {
      url: "/equipment/images/sp-wrk-vst-002-concept-front-view-owner-selected-2026-12-08.webp",
      width: 470,
      height: 590,
      alt: `Front view of the fluorescent yellow-green and purple Technician Standard vest. ${conceptAlt}`,
    },
    publicPath: "/workwear/sp-wrk-vst-002/",
  },
];

export const workwearCollection = {
  id: "connected-workwear",
  title: "Connected Workwear",
  heading: "SmashPro Workwear",
  summary:
    "Company-issued garments designed as wearable equipment: body camera mounting, radio communications and field storage, documented from concept and factory evidence through to commissioning.",
  models: workwearModels,
} as const;

/** Shared procurement join key. Digital HQ owns the record and every commercial term. */
export const workwearProcurement = {
  id: "SP-PROC-WW-27-001",
  status: "Prototype ordered / design review pending",
  authority: "Digital HQ (private procurement record)",
  lines: [
    { line: 1, productId: "SP-WRK-VST-001", developmentReference: "SP-FieldVest-27", description: "Founders Edition prototype sample", quantity: 1 },
    { line: 2, productId: "SP-WRK-VST-002", developmentReference: "SP-ServiceVest-27", description: "Technician Standard prototype sample", quantity: 1 },
  ],
  /** Package cost is quoted as a combined package. Do not divide it evenly. */
  costAllocation: "not_allocated",
  bulkCommitment: false,
} as const;

/**
 * Provisional catalog records: SS27 technician uniform, concept C01 (2026-12-10).
 * Kept apart from workwearModels on purpose: they are NOT ordered products and get
 * no Passport, route, landing-page card, QR or public page until the owner approves.
 * They are candidate additions to SP-PROC-WW-27-001 only; procurement lines are unchanged.
 * Concept drawings and the supplier-facing package stay private (Drive / Creative Cloud).
 */
export type WorkwearConceptRecord = {
  id: "SP-WRK-SHT-001" | "SP-WRK-PNT-001";
  productType: "SHT" | "PNT";
  name: string;
  season: "Spring/Summer 2027";
  revision: string;
  lifecycle: "Concept Development / Supplier Quotation Pending";
  registeredAsOrdered: false;
  passportPublished: false;
  procurementCandidate: { procurementId: typeof workwearProcurement.id; state: "exploring_addition_quotation_pending" };
  coordinatesWith: string[];
  recommendedSample: string;
  designDirection: string[];
  pending: string[];
};

const conceptPending = [
  "Supplier confirmation that the existing pattern can be used",
  "Fabric composition, weight and finish",
  "Size range, graded measurement chart and tolerances",
  "Logo method and size at each location",
  "Quotation per garment and per customisation",
  "Owner design sign-off and sample authorization",
];

export const workwearConceptRecords: WorkwearConceptRecord[] = [
  {
    id: "SP-WRK-SHT-001", productType: "SHT", name: "SP-WRK-SHT-001 · Technician Polo", season: "Spring/Summer 2027", revision: "C02 (concept)",
    lifecycle: "Concept Development / Supplier Quotation Pending", registeredAsOrdered: false, passportPublished: false,
    procurementCandidate: { procurementId: workwearProcurement.id, state: "exploring_addition_quotation_pending" },
    coordinatesWith: ["SP-WRK-VST-002", "SP-WRK-PNT-001"],
    recommendedSample: "Colourway A: fluorescent yellow-green body, black collar and cuffs, purple tipping",
    designDirection: [
      "Supplier's existing reflective short-sleeve polo pattern and reflective tape layout retained",
      "Black collar and sleeve cuffs; subtle purple tipping and top-stitch",
      "2027 S emblem on the front pocket; original equipment logo large across the upper back; SmashPro.app in reflective lettering on the lower back",
      "Breathable, lightweight, moisture-wicking fabric; comfortable under SP-WRK-VST-002",
      "Colourways explored: A fluorescent yellow-green (technician issue), B black (Founders Edition pairing, owner only), C machine green",
    ],
    pending: conceptPending,
  },
  {
    id: "SP-WRK-PNT-001", productType: "PNT", name: "SP-WRK-PNT-001 · Technician Cargo Pants", season: "Spring/Summer 2027", revision: "C02 (concept)",
    lifecycle: "Concept Development / Supplier Quotation Pending", registeredAsOrdered: false, passportPublished: false,
    procurementCandidate: { procurementId: workwearProcurement.id, state: "exploring_addition_quotation_pending" },
    coordinatesWith: ["SP-WRK-SHT-001", "SP-WRK-VST-002", "SP-WRK-VST-001"],
    recommendedSample: "Standard black configuration without a reflective band",
    designDirection: [
      "Supplier's existing black cargo trouser pattern retained (holster, cargo and knee construction)",
      "Subtle purple bar-tacks and stitching; reinforced belt loops",
      "Small official wordmark on the wearer's left cargo pocket; no third-party marks",
      "Lightweight, durable fabric for South Carolina spring and summer",
      "Optional lower-leg reflective band explored; not in the preferred sample",
    ],
    pending: conceptPending,
  },
];

export type JourneyStatus = "completed" | "in_progress" | "pending";

export type WorkwearJourneyMilestone = {
  id: string;
  label: string;
  status: JourneyStatus;
  date?: string;
  basis: string;
};

/**
 * Shared factory-to-field journey for both prototype samples, reconciled against the
 * private Digital HQ record SP-PROC-WW-27-001 at head 7f931f6 (2026-12-09).
 * "Completed" here means owner-recorded; originals are held privately in Digital HQ.
 */
export const workwearJourney: WorkwearJourneyMilestone[] = [
  { id: "concept", label: "Product concept development", status: "completed", date: "2026-12-06", basis: "Owner-recorded concept and first supplier outreach." },
  { id: "supplier-selection", label: "OEM supplier selection", status: "completed", basis: "Owner selected the supplier for prototype development (owner-recorded; no separate selection date is recorded). Legal identity verification remains pending in Digital HQ." },
  { id: "design-selection", label: "Prototype design selection", status: "completed", date: "2026-12-08", basis: "Owner selected both design directions. This is not factory approval." },
  { id: "quotation", label: "Commercial quotation accepted", status: "completed", date: "2026-12-08", basis: "Owner accepted the revised combined quotation. Acceptance was not payment or manufacturing authorization. Terms are private." },
  { id: "order", label: "Alibaba order created", status: "completed", date: "2026-12-09", basis: "Owner-recorded. Written confirmation of one sample per model is pending." },
  { id: "initial-payment", label: "Initial payment submitted", status: "completed", date: "2026-12-09", basis: "Owner-recorded submission. Submission is not settlement." },
  { id: "settlement", label: "Payment settlement confirmation", status: "pending", basis: "Awaiting the platform payment record or statement." },
  { id: "artwork", label: "Official production artwork", status: "in_progress", basis: "REV01 prepared from the unaltered equipment wordmark master on 2026-12-08; identifier update to SP-WRK-VST-001/002 and owner branding decisions pending." },
  { id: "factory-approval", label: "Factory design approval", status: "pending", basis: "The OEM approval sheet is unsigned and no factory proof has been received." },
  { id: "manufacturing", label: "Manufacturing", status: "pending", basis: "Not started. No manufacturing authorization has been given." },
  { id: "quality-inspection", label: "Quality inspection", status: "pending", basis: "Completed-prototype photo and video evidence for both models is required." },
  { id: "final-payment", label: "Final payment", status: "pending", basis: "Held until completed-prototype evidence is reviewed and the owner approves it." },
  { id: "shipping", label: "Shipping", status: "pending", basis: "No shipment exists." },
  { id: "delivery", label: "Delivery", status: "pending", basis: "Not delivered." },
  { id: "field-testing", label: "Field testing", status: "pending", basis: "Device fitment, snag review and field evaluation happen after receipt." },
  { id: "commissioning", label: "Commissioning", status: "pending", basis: "Not commissioned. No operational readiness is claimed." },
];

/** How the physical platform relates to the rest of the SmashPro ecosystem. Descriptive, not operational claims. */
export const workwearEcosystem = [
  { system: "SP-LiveView", role: "Field video and remote visibility", state: "In development · body camera streaming is not operational" },
  { system: "Radio communications", role: "Field coordination", state: "Radio and shoulder microphone not yet identified" },
  { system: "SPGo", role: "Technician assignments and operational workflows", state: "Gear management proposed · not implemented" },
  { system: "Workwear", role: "Physical equipment mounting and wearable integration", state: "Prototype ordered · design review pending" },
  { system: "Digital HQ", role: "Asset management and operational coordination", state: "Private procurement record active" },
] as const;
