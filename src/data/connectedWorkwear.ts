// Build/server entry only. React receives these through virtual:passport-public.
//
// Connected Workwear (issue #178): two distinct catalog products (not fleet assets,
// per docs/catalog/SMASHPRO-PRODUCT-CATALOG-STANDARD.md §1/§4.5) that share ONE
// procurement. The shared procurement and its commercial terms are authoritative
// in Digital HQ's private record. This public repository carries no vendor
// identity, prices, sample credit, correspondence, order or payment details,
// and no per-model cost allocation.
import type {
  CanonicalPassport,
  PassportRecord,
  PassportBuild,
} from "../domain/passportAutomation";

/** Proposed shared procurement reference. The ID is a cross-system join key only;
 * Digital HQ allocates and owns the record. Never add amounts or vendor data here. */
export const workwearProcurement = {
  id: "SP-PROC-WW-27-001",
  status: "Prototype ordered / design review pending",
  authority: "Digital HQ (private procurement record)",
  lines: [
    { line: 1, productId: "SP-FIELDVEST-27", proposedCatalogId: "SP-WWR-001", description: "Founders Edition sample", quantity: 1 },
    { line: 2, productId: "SP-SERVICEVEST-27", proposedCatalogId: "SP-WWR-002", description: "Technician Standard sample", quantity: 1 },
  ],
  /** Package cost is quoted as a combined package. Do not divide it evenly. */
  costAllocation: "not_allocated",
  bulkCommitment: false,
} as const;

export const workwearPublicState = "Prototype ordered / design review pending";

const MOCKUP_SOURCE =
  "Owner-selected AI conceptual render supplied 2026-12-08. Not a supplier photo, not a factory proof and not manufactured product. Logos, colour values and device depictions in the render are not approved production artwork.";

type Model = {
  id: "SP-FIELDVEST-27" | "SP-SERVICEVEST-27";
  display: string;
  catalogId: string;
  prefix: "fv" | "sv";
  slug: string;
  name: string;
  edition: string;
  render: { url: string; width: number; height: number; alt: string };
  overview: string;
  design: [string, string][];
  specs: [string, string, string, PassportRecord["evidence_state"]][];
  fitment: [string, string][];
  sibling: { title: string; url: string };
  supplierReference?: { title: string; detail: string };
};

const fieldVest: Model = {
  id: "SP-FIELDVEST-27",
  display: "SP-FieldVest-27",
  catalogId: "SP-WWR-001",
  prefix: "fv",
  slug: "sp-fieldvest-27",
  name: "SP-FieldVest-27 · Founders Edition",
  edition: "Founders Edition (proposed)",
  render: {
    url: "/equipment/images/sp-fieldvest-27-concept-render-owner-selected-2026-12-08.webp",
    width: 1536,
    height: 1024,
    alt: "Conceptual render of a purple modular MOLLE vest with green trim, three front pouches, a rear zippered pouch, a body-camera mount and a radio shoulder microphone. Concept only.",
  },
  overview:
    "Proposed Founders Edition operations vest adapted from a supplier MOLLE platform. This Passport records design direction and procurement gates for one prototype sample. A prototype order has been placed; nothing has been factory approved, manufactured, received or field evaluated.",
  design: [
    ["Physical manufacturing reference: supplier's orange MOLLE vest", "The supplier's existing orange MOLLE vest is the construction reference for this model, including its center chest panel, three front utility pouches and rear zippered MOLLE storage. Only colourway, branding and device provisions change. Exact purple is pending a physical material sample."],
    ["Center chest panel", "Retained from the supplier reference vest. Intended for the body-camera mount and admin/ID patches; mount interface pending."],
    ["Equipment-green accents", "Accents follow SmashPro equipment green as a design intent. Fabric and trim are matched physically to an approved sample; render colours are not used."],
    ["Black front and rear MOLLE", "Full front and rear webbing for modular equipment."],
    ["Three front utility pouches", "Retained from the supplier reference vest. Secure-flap pouches for tools, devices and power."],
    ["Rear zippered MOLLE pouch", "Retained from the supplier reference vest. Preferably removable so the vest stays comfortable for seated machine operation. Removability pending supplier confirmation."],
    ["Adjustable straps", "Side and shoulder adjustment; size range pending."],
    ["Snake Eyes body-camera mount", "For the owner-supplied evaluation camera. Mount interface and retention are unvalidated until the camera is received."],
    ["Radio pouch and shoulder-mic routing", "Owner-supplied radio. Pouch size and cable routing are unvalidated."],
    ["Reflective silver", "Reflective strips for visibility. No high-visibility standard compliance is claimed."],
    ["Founders branding", "Front wordmark, rear SmashPro.app panel and FIELD TECHNICIAN designation. The official vector artwork is required."],
  ],
  specs: [
    ["identity", "Model", "SP-FieldVest-27 · Founders Edition", "review_pending"],
    ["construction", "Physical manufacturing reference", "Supplier's orange MOLLE vest (center chest panel, three front utility pouches, rear zippered MOLLE storage); reference photos pending attachment", "partner_proposed"],
    ["construction", "Primary fabric", "Purple · material, weight and colour standard pending", "requested"],
    ["construction", "Sizes", "Pending", "requested"],
    ["construction", "Weight", "Pending", "requested"],
  ],
  fitment: [
    ["Snake Eyes camera mount fitment and retention", "Validate the actual device interface, mount reinforcement and stability while walking and operating."],
    ["Radio pouch and shoulder-mic routing", "Validate the actual radio dimensions and cable routing without snag points."],
    ["Snag and entanglement review", "Check MOLLE loops, pouches and cables around machine controls, rails and entry points."],
    ["Removable rear pouch for seated work", "Confirm removal and seated comfort in an operator seat."],
  ],
  sibling: { title: "SP-ServiceVest-27 · Technician Standard Passport", url: "/equipment/sp-servicevest-27.html" },
  supplierReference: { title: "Supplier reference photos · orange MOLLE vest", detail: "Physical manufacturing reference for the Founders Edition. The owner holds supplier screenshots; usage rights and attachment pending. Not product photography of this model." },
};

const serviceVest: Model = {
  id: "SP-SERVICEVEST-27",
  display: "SP-ServiceVest-27",
  catalogId: "SP-WWR-002",
  prefix: "sv",
  slug: "sp-servicevest-27",
  name: "SP-ServiceVest-27 · Technician Standard",
  edition: "Technician Standard (proposed)",
  render: {
    url: "/equipment/images/sp-servicevest-27-concept-render-owner-selected-2026-12-08.webp",
    width: 1254,
    height: 1254,
    alt: "Conceptual render of a fluorescent yellow-green service vest with purple pocket accents, black edging, front zipper, ID window, rear MOLLE panel, body-camera mount and radio shoulder microphone. Concept only.",
  },
  overview:
    "Proposed technician service vest for everyday field work. This Passport records design direction and procurement gates for one prototype sample. A prototype order has been placed; nothing has been factory approved, manufactured, received or field evaluated.",
  design: [
    ["Fluorescent yellow-green primary", "Exact fabric and colour standard pending a physical sample. No high-visibility compliance is claimed."],
    ["Purple accents", "Exact purple pending physical material approval."],
    ["Black edging and front zipper", "Black binding and zipper closure."],
    ["Front and side utility pockets", "Multi-pocket storage for tools and devices."],
    ["Rear MOLLE panel", "Expandable rear webbing."],
    ["Reinforced camera mount", "For the owner-supplied Snake Eyes evaluation camera. Interface and retention are unvalidated until the camera is received."],
    ["Radio pouch and shoulder mic", "Owner-supplied radio. Fitment unvalidated."],
    ["ID / credential window", "Clear window for technician credentials."],
    ["Reflective silver", "Front and rear reflective strips. No standard compliance is claimed."],
    ["Technician branding", "Front wordmark, TECHNICIAN patch and rear SmashPro.app panel. The official vector artwork is required."],
  ],
  specs: [
    ["identity", "Model", "SP-ServiceVest-27 · Technician Standard", "review_pending"],
    ["construction", "Base platform", "Supplier vest design, refined; revised configuration pending supplier reconfirmation", "partner_proposed"],
    ["construction", "Primary fabric", "Fluorescent yellow-green · material and colour standard pending", "requested"],
    ["construction", "Sizes", "Pending", "requested"],
    ["construction", "Weight", "Pending", "requested"],
  ],
  fitment: [
    ["Snake Eyes camera mount fitment and retention", "Validate the actual device interface and the reinforced mount."],
    ["Radio pouch and shoulder-mic routing", "Validate the actual radio dimensions and cable routing."],
    ["Snag and entanglement review", "Check pockets, MOLLE and cables around machine controls and entry points."],
    ["ID window readability and durability", "Confirm credential visibility and window durability after washing."],
  ],
  sibling: { title: "SP-FieldVest-27 · Founders Edition Passport", url: "/equipment/sp-fieldvest-27.html" },
};

const sharedSpecs: [string, string, string, PassportRecord["evidence_state"]][] = [
  ["identity", "Fleet ID", "Not a fleet asset · catalog product (Product Catalog Standard §1)", "review_pending"],
  ["identity", "Product family", "Connected Workwear · proposed family code WWR pending owner approval (Catalog Standard §5)", "requested"],
  ["identity", "Passport ID", "Pending allocation (Digital HQ)", "requested"],
  ["identity", "Shared procurement", `${workwearProcurement.id} · one of two linked sample lines`, "review_pending"],
  ["construction", "Materials", "Pending supplier specification", "requested"],
  ["construction", "Country of origin", "Unknown · pending supplier documentation", "requested"],
  ["branding", "Wordmark source", "Official SmashPro vector master required · AI-rendered logos are not approved", "requested"],
  ["branding", "\"Pro\" wordmark colour", "Equipment master (verified): SMASH #81C342, PRO white. REV01 production artwork uses this master unaltered · a green-PRO variant would be a new artwork standard and needs owner approval", "review_pending"],
  ["branding", "RAL 6018", "ARDHI machine paint finish · physical colour reference only · not a digital wordmark value or a garment fabric standard", "review_pending"],
  ["branding", "Garment fabric colours", "Matched physically to supplier samples · fluorescent fabric is not a brand colour · render-stated values not approved", "requested"],
  ["devices", "Body camera", "Snake Eyes = working name for the Shelleyes S7+ 4G US LTE (SP-LiveView record) · owner confirmation pending · purchased, shipped 2026-12-02, not yet received", "submitted"],
  ["devices", "Camera size and mount (manufacturer-reported)", "83 × 55 × 29 mm · 155 g · metal clip with 360° rotation · magnetic connector supported · not measured", "submitted"],
  ["devices", "Radio and shoulder mic", "Not identified · no radio procurement found · camera has built-in PTT, speaker and 3.5 mm audio · owner to confirm whether a separate radio is used", "requested"],
  ["compliance", "Safety certification", "None claimed · no ANSI/ISEA or other standard verified", "requested"],
  ["compliance", "Operational readiness", "Not ready · prototype sample not manufactured", "requested"],
];

const sharedGates: PassportBuild["gates"] = [
  { id: "owner-selection", label: "Owner selection", title: "Design direction selected, not factory approved", detail: "The owner selected this design direction on December 8, 2026. That is not a factory proof, a production approval or a manufacturing authorization." },
  { id: "supplier-reconfirmation", label: "Supplier", title: "Revised configuration needs reconfirmation", detail: "The supplier confirmed two colours on December 8. The latest revised configuration still needs supplier reconfirmation before any proof or order." },
  { id: "official-artwork", label: "Branding", title: "Official artwork required", detail: "Production uses only official SmashPro vector masters held privately. Renders are not production artwork and do not set colour values." },
  { id: "model-confirmation", label: "Order", title: "One sample per model pending confirmation", detail: "Both concept references are attached to the prototype order. Written supplier confirmation of one Founders Edition and one Technician Standard sample is pending." },
  { id: "payment", label: "Payment", title: "Order placed; final payment held", detail: "A prototype order was created and an initial payment was submitted on December 9, 2026 (owner-recorded; settlement confirmation pending). Final payment is held until completed-prototype photo and video evidence for both models has been reviewed and the owner approves it through Digital HQ." },
];

function build(m: Model): CanonicalPassport {
  const a = m.id;
  const p = m.prefix;
  let order = 0;
  const rec = (r: Omit<PassportRecord, "asset_id" | "visibility" | "sort_order"> & { visibility?: "public" | "private" }): PassportRecord => ({
    asset_id: a,
    visibility: "public",
    sort_order: (order += 10),
    ...r,
  });
  const hq = { source_ref: `digital-hq:equipment-procurement/${workwearProcurement.id}`, source_visibility: "private" as const };
  const records: PassportRecord[] = [
    rec({ id: `${p}-concept-render`, kind: "media", title: "Owner-selected conceptual render", detail: MOCKUP_SOURCE, evidence_state: "concept", source_type: "smashpro", media_kind: "concept", media_type: "image", url: m.render.url, alt: m.render.alt, width: m.render.width, height: m.render.height, occurred_at: "2026-12-08", evidence_classification: "conceptual_render" }),
    ...(m.supplierReference ? [rec({ id: `${p}-supplier-reference`, kind: "document", document_kind: "supplier_reference", title: m.supplierReference.title, detail: m.supplierReference.detail, evidence_state: "requested", source_type: "supplier", ...hq })] : []),
    rec({ id: `${p}-spec-catalog`, kind: "specification", group_id: "identity", group_label: "Identity", title: "Proposed catalog ID", value: `${m.catalogId} · proposed in PR #177 · family code pending owner approval`, detail: "Catalog IDs identify the product design; serials are reserved on receipt only.", evidence_state: "requested", source_type: "smashpro" }),
    rec({ id: `${p}-supplier`, kind: "partner", title: "Prototype supplier", value: "Supplier vest platform · identity held in Digital HQ", detail: "Selected by the owner for prototype development. Legal identity, origin, certifications and duties are pending verification. No bulk commitment.", evidence_state: "partner_proposed", source_type: "supplier", ...hq }),
    ...m.design.map(([title, detail], i) => rec({ id: `${p}-design-${i + 1}`, kind: "configuration", title, detail, evidence_state: "review_pending", source_type: "smashpro" })),
    ...[...m.specs, ...sharedSpecs].map(([group, title, value, state], i) => rec({ id: `${p}-spec-${i + 1}`, kind: "specification", group_id: group, group_label: group[0].toUpperCase() + group.slice(1), title, value, detail: value, evidence_state: state, source_type: state === "partner_proposed" ? "supplier" : "smashpro" })),
    // Dated evidence-aware events. Correspondence lives in Digital HQ, so these are
    // "submitted" (recorded, not independently verified here) and no stage completes.
    rec({ id: `${p}-ev-outreach`, kind: "evidence", title: "Initial concept and supplier outreach", detail: "Owner-recorded. Correspondence is held privately in Digital HQ.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-06", ...hq }),
    rec({ id: `${p}-event-outreach`, kind: "lifecycle_event", stage_id: "concept", event_type: "planning", title: "Concept and supplier outreach", detail: "Connected Workwear concept defined and the supplier was contacted about two prototype samples.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-06", evidence_ids: [`${p}-ev-outreach`] }),
    rec({ id: `${p}-ev-quote`, kind: "evidence", title: "Combined two-sample quotation and revised offer", detail: "A combined package quotation including shipping, then a revised commercial offer with a sample credit toward a possible future bulk order and an agreement to provide production and QC photos and videos. Terms are held privately in Digital HQ. A quotation is not an order.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-07", ...hq }),
    rec({ id: `${p}-event-quote`, kind: "lifecycle_event", stage_id: "concept", event_type: "planning", title: "Quotation and media agreement received", detail: "Supplier quoted both samples as one package and offered production and QC media. No order was placed.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-07", evidence_ids: [`${p}-ev-quote`] }),
    rec({ id: `${p}-ev-colours`, kind: "evidence", title: "Supplier colour confirmation", detail: "Supplier confirmed two colours at no extra colour charge. The latest revised configuration still needs reconfirmation.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-08", ...hq }),
    rec({ id: `${p}-event-colours`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: "Two-colour confirmation", detail: "Supplier confirmed two colours without extra colour charge.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-08", evidence_ids: [`${p}-ev-colours`] }),
    rec({ id: `${p}-event-selection`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: "Owner design selection", detail: "The owner selected this design direction. This is not factory approval, proof approval or manufacturing authorization.", decision: "Design direction selected by owner; factory approval pending", evidence_state: "review_pending", source_type: "smashpro", occurred_at: "2026-12-08", evidence_ids: [`${p}-concept-render`] }),
    ...m.fitment.map(([title, detail], i) => rec({ id: `${p}-field-${i + 1}`, kind: "field_test", title, detail, value: "Not performed", evidence_state: "requested", source_type: "smashpro", test_state: "planned" })),
    rec({ id: `${p}-field-visibility`, kind: "field_test", title: "Reflective visibility check", detail: "Observed check only. It is not a certification test.", value: "Not performed", evidence_state: "requested", source_type: "smashpro", test_state: "planned" }),
    rec({ id: `${p}-event-package-rev01`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: "OEM production package REV01 prepared", detail: "Technical pack, production patch artwork (from the unaltered equipment master), device mounting, QC and manufacturing documentation specifications prepared for owner review. Not sent to the supplier; not factory approved.", evidence_state: "review_pending", source_type: "smashpro", occurred_at: "2026-12-08", ...hq }),
    // Dec 9: owner-recorded order milestone. Sanitized: no amounts, seller, order
    // number, payment method or dispatch location (all held privately in Digital HQ).
    // "planning" + "submitted": it records the event without completing any stage.
    rec({ id: `${p}-ev-order`, kind: "evidence", title: "Prototype order and initial payment record", detail: "Owner-recorded. The prototype order was created on the supplier platform and an initial payment was submitted. Settlement confirmation is pending. Order and payment records are held privately in Digital HQ.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-09", ...hq }),
    rec({ id: `${p}-event-order`, kind: "lifecycle_event", stage_id: "order_placed", event_type: "planning", title: "Prototype order created; initial payment submitted", detail: "Both concept references are attached to the order. Written confirmation of one sample per model, settlement of the initial payment, factory design approval, manufacturing, quality control, final payment, shipment and commissioning remain pending. Placing the order does not complete artwork, material, size or factory-proof approval.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-09", evidence_ids: [`${p}-ev-order`] }),
    rec({ id: `${p}-doc-artwork`, kind: "document", document_kind: "artwork_approval", title: "Official artwork approval", detail: "REV01 production artwork prepared from the equipment master; owner approval pending. Production files stay in the private brand archive.", evidence_state: "requested", source_type: "smashpro" }),
    rec({ id: `${p}-doc-spec`, kind: "document", document_kind: "size_material_spec", title: "Size and material specification", detail: "Pending supplier specification.", evidence_state: "requested", source_type: "supplier" }),
    rec({ id: `${p}-doc-proof`, kind: "document", document_kind: "factory_proof", title: "Factory design proof", detail: "Not yet received.", evidence_state: "requested", source_type: "factory" }),
    rec({ id: `${p}-rel-sibling`, kind: "relationship", title: m.sibling.title, detail: `Linked sample line in shared procurement ${workwearProcurement.id}.`, url: m.sibling.url, evidence_state: "review_pending", source_type: "smashpro", target_id: m.sibling.url.includes("fieldvest") ? "SP-FIELDVEST-27" : "SP-SERVICEVEST-27" }),
    rec({ id: `${p}-rel-liveview`, kind: "relationship", group_id: "fieldTests", title: "SP-LiveView relationship", detail: "Concept only. The camera mount is intended for the LiveView technician POV concept. No device pairing, streaming or LiveView availability is claimed.", evidence_state: "concept", source_type: "smashpro" }),
    rec({ id: `${p}-rel-camera-study`, kind: "relationship", title: "Related field study: Shelleyes S7+ camera evaluation", detail: "Published pre-acquisition evaluation of the camera that SP-LiveView calls Snake Eyes. Owner confirmation of the name mapping is pending.", url: "/equipment/shelleyes-s7p-evaluation.html", evidence_state: "submitted", source_type: "smashpro" }),
  ];
  return {
    asset: {
      id: a,
      slug: m.slug,
      fleet_id: m.display,
      passport_id: "Pending allocation",
      name: m.name,
      manufacturer: "Connected Workwear ·",
      oem_model: "Prototype sample (supplier identity held in Digital HQ)",
      model_year: 2027,
      asset_class: "Connected Workwear · catalog product · Product Passport (draft)",
      build_type: "prototype_sample",
      hero_media_id: `${p}-concept-render`,
      current_lifecycle_stage: "design_review",
      status_label: workwearPublicState,
      status_detail: "Owner design direction selected December 8, 2026. Prototype order created and initial payment submitted December 9, 2026; settlement confirmation pending. Factory design approval, official artwork, material and size approval, factory proofs, manufacturing, quality control, final payment, shipment and commissioning are pending. Not manufactured.",
      public_path: `/${m.slug}.html`,
      edition: m.edition,
      overview: m.overview,
    },
    build: {
      id: `${m.slug}-prototype-sample`,
      asset_id: a,
      build_type: "prototype_sample",
      renderer: "generic",
      sections: {
        overview: { eyebrow: "Connected Workwear · Draft Passport", title: "A prototype in design review.", description: m.overview },
        identity: { eyebrow: "Identity", title: m.name, description: "A catalog product in the Connected Workwear family, not a fleet asset. Digital HQ allocates the permanent Passport ID; the catalog ID needs owner approval of the family code." },
        configuration: { eyebrow: "Design direction", title: "Owner-selected direction, not factory approved", description: "Each item stays under review until supplier reconfirmation, official artwork and a factory proof exist." },
        partners: { eyebrow: "Supplier", title: "Prototype supplier", description: "Supplier identity and commercial terms are held privately in Digital HQ." },
        journey: { eyebrow: "Procurement journey", title: "Two samples, one shared procurement", description: `Both vests are linked sample lines in ${workwearProcurement.id}. Package costs are not divided between the models.` },
        specifications: { eyebrow: "Specifications", title: "Known values and open questions", description: "Pending values are listed as pending rather than estimated." },
        fieldTests: { eyebrow: "Fitment and field evaluation", title: "Planned after receipt", description: "Every check is planned. None has been performed." },
        media: { eyebrow: "Media", title: "Concept render, then evidence", description: "Only a conceptual render exists. Proofs, production, QC and receiving media will be added when they exist." },
        documents: { eyebrow: "Documents", title: "Pending records", description: "No document is published yet." },
        history: { eyebrow: "History", title: "Dated events", description: "Events are recorded as reported. Private correspondence stays in Digital HQ." },
      },
      gates: sharedGates,
      restrictions: [
        "Not factory approved, manufactured, received or field evaluated. Final payment has not been made.",
        "No safety certification or high-visibility standard compliance is claimed.",
        "Not cleared for operational use.",
        "Concept renders are not supplier photographs, factory proofs or manufactured product.",
      ],
      hero_caption: "Owner-selected conceptual render · not manufactured product",
      hero_eyebrow: "Connected Workwear · Prototype development",
    },
    records,
  };
}

export const fieldVestPassport = build(fieldVest);
export const serviceVestPassport = build(serviceVest);
export const connectedWorkwearPassports: CanonicalPassport[] = [fieldVestPassport, serviceVestPassport];
