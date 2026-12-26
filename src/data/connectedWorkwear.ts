// Build/server entry only. React receives these through virtual:passport-public.
//
// SmashPro Workwear (issue #178, Dec 10 owner architecture direction): two Product
// Passports in one Workwear collection, sharing ONE procurement. Canonical model
// identifiers are SP-WRK-VST-001 and SP-WRK-VST-002 (owner-approved 2026-12-10).
// SP-FieldVest-27 / SP-ServiceVest-27 remain historical development references only.
// Commercial terms are authoritative in Digital HQ's private record. This public
// repository carries no vendor identity, prices, credits, correspondence, order or
// payment details, and no per-model cost allocation.
import type {
  CanonicalPassport,
  PassportRecord,
  PassportBuild,
} from "../domain/passportAutomation";
import { workwearCategory, workwearModels, type WorkwearModel } from "./workwear";
import { workwearProcurement } from "./workwearProcurement";
import { currentWorkwearRelease } from "../workwear/releaseState";

export { workwearProcurement } from "./workwearProcurement";

export const workwearPublicState = "Prototype ordered / design review pending";

const PATCHES_BLANK = "the brand patches are shown blank until the official SmashPro vector master is applied";
const PATCHES_APPLIED =
  "the official SmashPro rounded badge vector master (2026-07-24) was then placed digitally on the front and rear brand patches; patch size, placement and construction are not production specifications";

const mockupSource = (model: WorkwearModel) =>
  `Derived from the owner-selected AI conceptual render supplied 2026-12-08. Its AI-generated wordmarks, historical title and edition badge were removed on 2026-12-10, and ${model.brandPatches === "applied" ? PATCHES_APPLIED : PATCHES_BLANK}. Not a supplier photo, not a factory proof and not manufactured product. Colour values and device depictions in the render are not approved production specifications.`;

type Spec = [group: string, title: string, value: string, state: PassportRecord["evidence_state"]];

type Model = {
  model: WorkwearModel;
  prefix: "fv" | "sv";
  edition: string;
  overview: string;
  views: { front: { width: number; height: number }; rear: { width: number; height: number } };
  design: [string, string][];
  specs: Spec[];
  fitment: [string, string][];
  /** Supplier prototype evidence received (public-safe summary; files and channel details stay private). */
  prototypeEvidence: { summary: string; observed: string };
  milestones: { id: string; title: string; detail: string; occurred_at: string; decision?: string }[];
  restrictions: string[];
  sibling: WorkwearModel;
  supplierReference?: { title: string; detail: string };
};

const [founders, technician] = workwearModels;

const groupLabels: Record<string, string> = {
  identity: "Identity",
  construction: "Materials and construction",
  mounting: "Equipment mounting",
  camera: "Body camera integration",
  radio: "Radio and shoulder microphone",
  storage: "Storage and accessories",
  quality: "Quality inspection",
  delivery: "Delivery and commissioning",
  liveview: "SP-LiveView integration",
  care: "Maintenance and care",
  branding: "Branding",
  compliance: "Compliance",
};

const fieldVest: Model = {
  model: founders,
  prefix: "fv",
  edition: "Founders Edition · founder-exclusive",
  overview:
    "Founder-exclusive modular workwear designed to support body camera mounting, radio communications, equipment storage and connected field operations. One unit is planned for the SmashPro founder; it is not a technician uniform, retail product or fleet ordering option. A prototype order has been placed; nothing has been factory approved, manufactured, received or field evaluated.",
  views: { front: { width: 360, height: 515 }, rear: { width: 345, height: 515 } },
  design: [
    ["Physical manufacturing reference: supplier's orange MOLLE vest", "The supplier's existing orange MOLLE vest is the construction reference for this model, including its center chest panel, three front utility pouches and rear zippered MOLLE storage. Only colourway, branding and device provisions change. Exact purple is pending a physical material sample."],
    ["Center chest panel", "Retained from the supplier reference vest. Intended for the body-camera mount and admin/ID patches; mount interface pending."],
    ["Machine-green accents", "Owner clarification (2026-12-26): the Founders Edition is intentionally purple with fluorescent yellow-green accents, as the prototype shows. Any colour change needs owner approval. The textile colour standard is recorded from an approved physical sample; render colours are not used."],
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
    ["identity", "Designation", "Founders Edition", "review_pending"],
    ["identity", "Assignment", "Founder-exclusive · one unit planned · not a technician uniform, retail product or fleet ordering option", "review_pending"],
    ["construction", "Physical manufacturing reference", "Supplier's orange MOLLE vest (center chest panel, three front utility pouches, rear zippered MOLLE storage); reference photos pending attachment", "partner_proposed"],
    ["construction", "Primary fabric", "Purple · material, weight and colour standard pending a physical sample", "requested"],
    ["construction", "Accent and trim", "Fluorescent yellow-green binding and pouch trim (owner's intended design) · black MOLLE webbing · textile colour standard from an approved physical sample", "requested"],
    ["construction", "Sizes", "Pending (prototype size to be set by the owner)", "requested"],
    ["construction", "Weight", "Pending", "requested"],
    ["mounting", "Front MOLLE", "Full front webbing for modular pouches and devices", "review_pending"],
    ["mounting", "Rear MOLLE", "Full rear webbing around the zippered rear pouch", "review_pending"],
    ["mounting", "Center chest panel", "Camera mount and admin/ID patch area; interface pending", "review_pending"],
    ["storage", "Front utility pouches", "Three secure-flap pouches for tools, devices and power", "review_pending"],
    ["storage", "Rear storage", "Zippered MOLLE pouch · removable preferred for seated operation · removability pending supplier confirmation", "partner_proposed"],
    ["storage", "Admin panel", "Upper admin panel for ID, patches and hook-and-loop", "review_pending"],
  ],
  prototypeEvidence: {
    summary: "Supplier photographs of the assembled sample (front and rear) and a 1 min 41 s walkthrough video",
    observed: "Purple shell with fluorescent yellow-green edging, black centre-chest and rear MOLLE, an upper admin panel with hook-and-loop field, three front flap pouches, adjustable side panels with buckles and silver reflective bands, a rear grab handle and a zippered rear pouch on MOLLE straps",
  },
  fitment: [
    ["Snake Eyes camera mount fitment and retention", "Validate the actual device interface, mount reinforcement and stability while walking and operating."],
    ["Radio pouch and shoulder-mic routing", "Validate the actual radio dimensions and cable routing without snag points."],
    ["Snag and entanglement review", "Check MOLLE loops, pouches and cables around machine controls, rails and entry points."],
    ["Removable rear pouch for seated work", "Confirm removal and seated comfort in an operator seat."],
  ],
  milestones: [
    { id: "founder-designation", title: "Founder-exclusive designation recorded", detail: "Owner direction: the Founders Edition is exclusive to the SmashPro founder, with one unit planned. It is not general technician issue, a retail offering or a fleet ordering option, and no further Founders production is implied.", occurred_at: "2026-12-10", decision: "Founder-exclusive · one unit planned" },
  ],
  restrictions: [
    "Founder-exclusive: one unit planned for the SmashPro founder. Not a technician uniform, retail product or fleet ordering option.",
  ],
  sibling: technician,
  supplierReference: { title: "Supplier reference photos · orange MOLLE vest", detail: "Physical manufacturing reference for the Founders Edition. The owner holds supplier screenshots; usage rights and attachment pending. Not product photography of this model." },
};

const serviceVest: Model = {
  model: technician,
  prefix: "sv",
  edition: "Technician Standard · company-issued",
  overview:
    "Company-issued workwear designed to support technician identification, body camera mounting, radio communications and everyday field service operations. It is the standard platform planned for future technician fleet expansion. A prototype order has been placed; nothing has been factory approved, manufactured, received or field evaluated.",
  views: { front: { width: 470, height: 590 }, rear: { width: 465, height: 590 } },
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
    ["identity", "Designation", "Technician Standard", "review_pending"],
    ["identity", "Assignment", "Company-issued · standard technician fleet model · issue quantities not set", "review_pending"],
    ["construction", "Base platform", "Supplier vest design, refined; revised configuration pending supplier reconfirmation", "partner_proposed"],
    ["construction", "Primary fabric", "Fluorescent yellow-green · material and colour standard pending a physical sample", "requested"],
    ["construction", "Accent and trim", "Purple accents · black edging and front zipper · matched to approved physical samples", "requested"],
    ["construction", "Sizes", "Pending (size run to be set before fleet issue)", "requested"],
    ["construction", "Weight", "Pending", "requested"],
    ["mounting", "Rear MOLLE panel", "Expandable rear webbing", "review_pending"],
    ["mounting", "Chest mounting", "Reinforced camera mount and shoulder-mic attachment points; interface pending", "review_pending"],
    ["storage", "Front and side pockets", "Multi-pocket secure-flap storage for tools and devices", "review_pending"],
    ["storage", "ID / credential window", "Clear technician credential window · readability and wash durability to be checked", "review_pending"],
  ],
  prototypeEvidence: {
    summary: "Supplier photographs of the assembled sample (front and rear) and a 1 min 23 s walkthrough video",
    observed: "Fluorescent yellow-green shell with black binding and a black front zipper, purple pocket flaps and side pouches, silver reflective bands front and rear, front patch field and ID window frame, two rear patch fields, rear MOLLE and adjustable side straps",
  },
  fitment: [
    ["Snake Eyes camera mount fitment and retention", "Validate the actual device interface and the reinforced mount."],
    ["Radio pouch and shoulder-mic routing", "Validate the actual radio dimensions and cable routing."],
    ["Snag and entanglement review", "Check pockets, MOLLE and cables around machine controls and entry points."],
    ["ID window readability and durability", "Confirm credential visibility and window durability after washing."],
  ],
  milestones: [
    { id: "technician-standard", title: "Technician Standard designated as the fleet platform", detail: "Owner direction: this is the standard company-issued workwear platform for future technician fleet expansion. No issue quantity, bulk order or fleet rollout is authorized.", occurred_at: "2026-12-10", decision: "Standard technician fleet model" },
  ],
  restrictions: [
    "Standard technician model: no fleet issue, bulk order or size run is authorized.",
  ],
  sibling: founders,
};

const sharedSpecs: Spec[] = [
  ["identity", "Category", `${workwearCategory.code} · ${workwearCategory.scope}`, "review_pending"],
  ["identity", "Product type", "VST · Vest", "review_pending"],
  ["identity", "Identifier structure", `${workwearCategory.identifierPattern} · owner-approved 2026-12-10`, "review_pending"],
  ["identity", "Collection", "Connected Workwear · SmashPro Workwear", "review_pending"],
  ["identity", "Fleet ID", "Not a fleet asset · catalog product (Product Catalog Standard §1)", "review_pending"],
  ["identity", "Issued garment IDs", "Model identifier names the design · each issued garment receives its own serial on receipt (Catalog Standard §4.3/§4.4) · none allocated", "requested"],
  ["identity", "Passport ID", "Pending allocation (Digital HQ)", "requested"],
  ["identity", "Shared procurement", "One private Digital HQ procurement record · one of two linked prototype lines", "review_pending"],
  ["construction", "Materials", "Pending supplier specification", "requested"],
  ["construction", "Country of origin", "Unknown · pending supplier documentation", "requested"],
  ["camera", "Body camera", "Snake Eyes = working name for the Shelleyes S7+ 4G US LTE (SP-LiveView record) · owner confirmation pending · purchased, shipped 2026-12-02, not yet received", "submitted"],
  ["camera", "Camera size and mount (manufacturer-reported)", "83 × 55 × 29 mm · 155 g · metal clip with 360° rotation · magnetic connector supported · not measured", "submitted"],
  ["camera", "Mount status", "Provisional dock built to the manufacturer-reported envelope · retention and stability unvalidated until the camera is received", "requested"],
  ["radio", "Radio and shoulder mic", "Not identified · no radio procurement found · camera has built-in PTT, speaker and 3.5 mm audio · owner to confirm whether a separate radio is used", "requested"],
  ["radio", "Cable routing", "Shoulder-mic routing designed in · snag and entanglement review planned after receipt", "requested"],
  ["quality", "Factory quality inspection", "Pending · completed-prototype photo and video evidence for both models is required before final payment", "requested"],
  ["quality", "Receiving inspection", "Pending · stitching, closures, webbing, reflective trim, branding placement and device fit checked on receipt", "requested"],
  ["delivery", "Delivery", "Not shipped · not delivered", "requested"],
  ["delivery", "Commissioning", "Not commissioned · requires receiving inspection, device fitment and field evaluation", "requested"],
  ["liveview", "Role", "Physical mounting platform for SP-LiveView field video · concept relationship only", "concept"],
  ["liveview", "Streaming", "Not operational · no device pairing, streaming or LiveView availability is claimed", "concept"],
  ["care", "Manufacturer care label", "Pending supplier specification", "requested"],
  ["care", "Interim handling", "Remove the body camera, radio, batteries and cables before cleaning or storage · inspect webbing, stitching and reflective trim before each issue", "review_pending"],
  ["branding", "Wordmark source", "Official SmashPro vector master required · AI-rendered logos are not approved", "requested"],
  ["branding", "\"Pro\" wordmark colour", "Equipment master (verified): SMASH #81C342, PRO white. REV01 production artwork uses this master unaltered · a green-PRO variant would be a new artwork standard and needs owner approval", "review_pending"],
  ["branding", "RAL 6018", "ARDHI machine paint finish · physical colour reference only · not a digital wordmark value or a garment fabric standard", "review_pending"],
  ["branding", "Garment fabric colours", "Matched physically to supplier samples · fluorescent fabric is not a brand colour · render-stated values not approved", "requested"],
  ["compliance", "Safety certification", "None claimed · no ANSI/ISEA or other standard verified", "requested"],
  ["compliance", "Operational readiness", "Not ready · prototype sample not manufactured", "requested"],
];

const sharedGates: PassportBuild["gates"] = [
  { id: "owner-selection", label: "Owner selection", title: "Design direction selected, not factory approved", detail: "The owner selected this design direction on December 8, 2026. That is not a factory proof, a production approval or a manufacturing authorization." },
  { id: "supplier-reconfirmation", label: "Supplier", title: "Revised configuration needs reconfirmation", detail: "The supplier confirmed two colours on December 8. The latest revised configuration still needs supplier reconfirmation before any proof." },
  { id: "official-artwork", label: "Branding", title: "Branding approval pending", detail: "Production uses only official SmashPro vector masters held privately. Renders are not production artwork and do not set colour values. The December 26 prototype evidence shows no SmashPro patches applied yet; patch artwork, sizes and placement still need owner approval. REV01 production files need updating to the SP-WRK-VST identifiers." },
  { id: "model-confirmation", label: "Order", title: "One sample per model pending confirmation", detail: "Both concept references are attached to the prototype order. Written supplier confirmation of one Founders Edition and one Technician Standard sample is pending." },
  { id: "payment", label: "Payment", title: "Order placed; final payment held", detail: "A prototype order was created and an initial payment was submitted on December 9, 2026 (owner-recorded; settlement confirmation pending). Final payment is held until completed-prototype photo and video evidence for both models has been reviewed and the owner approves it through Digital HQ." },
  { id: "quality-acceptance", label: "Quality", title: "Final quality acceptance pending", detail: "Supplier prototype photographs and walkthrough videos received on December 26, 2026 are design-verification evidence only. Measurements, material and reflective specifications, seam and hardware durability, independent quality control and receiving inspection are pending." },
  { id: "device-fitment", label: "Fitment", title: "Device fitment pending", detail: "No dedicated body-camera mount, radio pouch, shoulder-microphone tab or cable routing is confirmed on the prototypes yet. Fitment with the actual Snake Eyes camera and radio is checked after receipt." },
  { id: "media-release", label: "Media", title: "Prototype media not released", detail: "Prototype photographs and videos are archived privately. They are not published until asset-specific release clearance is documented and the owner approves it." },
  publicationGate(currentWorkwearRelease().public),
];

/** Accurate in both states: held for owner review, or published as a development-stage record. */
function publicationGate(released: boolean): PassportBuild["gates"][number] {
  return released
    ? { id: "publication", label: "Publication", title: "Development-stage record", detail: "Published with owner approval as a development-stage record of a prototype in design review. It is not a product launch, a retail listing or a manufacturing release. QR codes follow only after these routes are deployed and verified." }
    : { id: "publication", label: "Publication", title: "Owner release approval required", detail: "Workwear routes, navigation and media are excluded from production builds until the owner approves release. No QR code is created before the routes are deployed and verified." };
}

function build(m: Model): CanonicalPassport {
  const a = m.model.id;
  const p = m.prefix;
  let order = 0;
  const rec = (r: Omit<PassportRecord, "asset_id" | "visibility" | "sort_order"> & { visibility?: "public" | "private" }): PassportRecord => ({
    asset_id: a,
    visibility: "public",
    sort_order: (order += 10),
    ...r,
  });
  const hq = { source_ref: `digital-hq:equipment-procurement/${workwearProcurement.id}`, source_visibility: "private" as const };
  const view = (side: "front" | "rear") => m.model.image.url.replace("concept-presentation", `concept-${side}-view`);
  const records: PassportRecord[] = [
    rec({ id: `${p}-concept-render`, kind: "media", title: "Conceptual presentation · front and rear", detail: mockupSource(m.model), evidence_state: "concept", source_type: "smashpro", media_kind: "concept", media_type: "image", url: m.model.image.url, alt: m.model.image.alt, width: m.model.image.width, height: m.model.image.height, occurred_at: "2026-12-10", evidence_classification: "conceptual_render" }),
    rec({ id: `${p}-concept-front`, kind: "media", title: "Front view · conceptual render", detail: `Front or rear crop of the conceptual presentation. ${mockupSource(m.model)}`, evidence_state: "concept", source_type: "smashpro", media_kind: "concept", media_type: "image", url: view("front"), alt: `Front view of the ${m.model.designation} vest. Concept only.`, ...m.views.front, occurred_at: "2026-12-10", evidence_classification: "conceptual_render" }),
    rec({ id: `${p}-concept-rear`, kind: "media", title: "Rear view · conceptual render", detail: `Front or rear crop of the conceptual presentation. ${mockupSource(m.model)}`, evidence_state: "concept", source_type: "smashpro", media_kind: "concept", media_type: "image", url: view("rear"), alt: `Rear view of the ${m.model.designation} vest. Concept only.`, ...m.views.rear, occurred_at: "2026-12-10", evidence_classification: "conceptual_render" }),
    ...(m.supplierReference ? [rec({ id: `${p}-supplier-reference`, kind: "document", document_kind: "supplier_reference", title: m.supplierReference.title, detail: m.supplierReference.detail, evidence_state: "requested", source_type: "supplier", ...hq })] : []),
    rec({ id: `${p}-spec-identifier`, kind: "specification", group_id: "identity", group_label: groupLabels.identity, title: "Official product identifier", value: `${a} · owner-approved 2026-12-10`, detail: "The model identifier names the product design. Issued garments receive their own serials.", evidence_state: "review_pending", source_type: "smashpro" }),
    rec({ id: `${p}-spec-history-id`, kind: "specification", group_id: "identity", group_label: groupLabels.identity, title: "Historical development reference", value: `${m.model.developmentReference} · retained for procurement traceability only · not a public product identifier`, detail: "The proposed WWR catalog codes are retired.", evidence_state: "superseded", source_type: "smashpro" }),
    rec({ id: `${p}-supplier`, kind: "partner", title: "Prototype supplier", value: "Supplier vest platform · identity held in Digital HQ", detail: "Selected by the owner for prototype development. Legal identity, origin, certifications and duties are pending verification. No bulk commitment.", evidence_state: "partner_proposed", source_type: "supplier", ...hq }),
    ...m.design.map(([title, detail], i) => rec({ id: `${p}-design-${i + 1}`, kind: "configuration", title, detail, evidence_state: "review_pending", source_type: "smashpro" })),
    ...[...m.specs, ...sharedSpecs].map(([group, title, value, state], i) => rec({ id: `${p}-spec-${i + 1}`, kind: "specification", group_id: group, group_label: groupLabels[group] ?? group, title, value, detail: value, evidence_state: state, source_type: state === "partner_proposed" ? "supplier" : "smashpro" })),
    // Dated evidence-aware events. Correspondence lives in Digital HQ, so these are
    // "submitted" (recorded, not independently verified here) and no stage completes.
    rec({ id: `${p}-ev-outreach`, kind: "evidence", title: "Initial concept and supplier outreach", detail: "Owner-recorded. Correspondence is held privately in Digital HQ.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-06", ...hq }),
    rec({ id: `${p}-event-outreach`, kind: "lifecycle_event", stage_id: "concept", event_type: "planning", title: "Concept and supplier outreach", detail: "Connected Workwear concept defined and the supplier was contacted about two prototype samples.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-06", evidence_ids: [`${p}-ev-outreach`] }),
    rec({ id: `${p}-ev-quote`, kind: "evidence", title: "Combined two-sample quotation and revised offer", detail: "A combined package quotation including shipping, then a revised commercial offer with a sample credit toward a possible future bulk order and an agreement to provide production and QC photos and videos. Terms are held privately in Digital HQ. A quotation is not an order.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-07", ...hq }),
    rec({ id: `${p}-event-quote`, kind: "lifecycle_event", stage_id: "concept", event_type: "planning", title: "Quotation and media agreement received", detail: "Supplier quoted both samples as one package and offered production and QC media. No order was placed.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-07", evidence_ids: [`${p}-ev-quote`] }),
    rec({ id: `${p}-ev-colours`, kind: "evidence", title: "Supplier colour confirmation", detail: "Supplier confirmed two colours at no extra colour charge. The latest revised configuration still needs reconfirmation.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-08", ...hq }),
    rec({ id: `${p}-event-colours`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: "Two-colour confirmation", detail: "Supplier confirmed two colours without extra colour charge.", evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-08", evidence_ids: [`${p}-ev-colours`] }),
    rec({ id: `${p}-event-selection`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: "Owner design selection", detail: "The owner selected this design direction. This is not factory approval, proof approval or manufacturing authorization.", decision: "Design direction selected by owner; factory approval pending", evidence_state: "review_pending", source_type: "smashpro", occurred_at: "2026-12-08", evidence_ids: [`${p}-concept-render`] }),
    rec({ id: `${p}-event-package-rev01`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: "OEM production package REV01 prepared", detail: "Technical pack, production patch artwork (from the unaltered equipment master), device mounting, QC and manufacturing documentation specifications prepared for owner review. Not sent to the supplier; not factory approved.", evidence_state: "review_pending", source_type: "smashpro", occurred_at: "2026-12-08", ...hq }),
    // Dec 9: owner-recorded order milestone. Sanitized: no amounts, seller, order
    // number, payment method or dispatch location (all held privately in Digital HQ).
    // "planning" + "submitted": it records the event without completing any stage.
    rec({ id: `${p}-ev-order`, kind: "evidence", title: "Prototype order and initial payment record", detail: "Owner-recorded. The prototype order was created on the supplier platform and an initial payment was submitted. Settlement confirmation is pending. Order and payment records are held privately in Digital HQ.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-09", ...hq }),
    rec({ id: `${p}-event-order`, kind: "lifecycle_event", stage_id: "order_placed", event_type: "planning", title: "Prototype order created; initial payment submitted", detail: "Both concept references are attached to the order. Written confirmation of one sample per model, settlement of the initial payment, factory design approval, manufacturing, quality control, final payment, shipment and commissioning remain pending. Placing the order does not complete artwork, material, size or factory-proof approval.", evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-09", evidence_ids: [`${p}-ev-order`] }),
    // Dec 10: owner-approved identifier standard and model-specific assignment direction.
    rec({ id: `${p}-ev-identifier`, kind: "evidence", title: "Canonical identifier approval", detail: `Owner approved WRK as the Workwear category and VST as the vest product type. ${a} replaces ${m.model.developmentReference}, which stays a historical development reference. The proposed WWR codes are retired.`, evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-10" }),
    rec({ id: `${p}-event-identifier`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: `Canonical identifier ${a} approved`, detail: `Owner-approved identifier. ${m.model.developmentReference} is kept as a historical development reference for procurement and order reconciliation. An identifier decision is not a product, artwork or factory approval.`, decision: `Canonical identifier ${a}`, evidence_state: "submitted", source_type: "smashpro", occurred_at: "2026-12-10", evidence_ids: [`${p}-ev-identifier`] }),
    ...m.milestones.map(ms => rec({ id: `${p}-event-${ms.id}`, kind: "lifecycle_event", stage_id: "design_review", event_type: "planning", title: ms.title, detail: ms.detail, decision: ms.decision, evidence_state: "submitted", source_type: "smashpro", occurred_at: ms.occurred_at, evidence_ids: [`${p}-ev-identifier`] })),
    rec({ id: `${p}-ev-prototype`, kind: "evidence", title: "Supplier prototype photographs and walkthrough video", detail: `${m.prototypeEvidence.summary}, received December 26, 2026 through a private supplier channel and archived privately. Supplier-submitted media, not full-resolution factory originals and not independent quality control. Not published.`, evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-26", ...hq }),
    rec({ id: `${p}-event-prototype`, kind: "lifecycle_event", stage_id: "partner_proof", event_type: "planning", title: "First physical prototype production evidence received — design verification and QC pending", detail: `The supplier's media shows an assembled prototype sample: ${m.prototypeEvidence.observed}. This is not confirmation of finished production, final branding, fit, certification or factory acceptance. Design verification, branding approval, device fitment, final quality acceptance and media release remain pending.`, evidence_state: "submitted", source_type: "supplier", occurred_at: "2026-12-26", evidence_ids: [`${p}-ev-prototype`] }),
    ...m.fitment.map(([title, detail], i) => rec({ id: `${p}-field-${i + 1}`, kind: "field_test", title, detail, value: "Not performed", evidence_state: "requested", source_type: "smashpro", test_state: "planned" })),
    rec({ id: `${p}-field-visibility`, kind: "field_test", title: "Reflective visibility check", detail: "Observed check only. It is not a certification test.", value: "Not performed", evidence_state: "requested", source_type: "smashpro", test_state: "planned" }),
    rec({ id: `${p}-doc-artwork`, kind: "document", document_kind: "artwork_approval", title: "Official artwork approval", detail: "REV01 production artwork prepared from the equipment master; identifier update and owner approval pending. Production files stay in the private brand archive.", evidence_state: "requested", source_type: "smashpro" }),
    rec({ id: `${p}-doc-spec`, kind: "document", document_kind: "size_material_spec", title: "Size and material specification", detail: "Pending supplier specification.", evidence_state: "requested", source_type: "supplier" }),
    rec({ id: `${p}-doc-proof`, kind: "document", document_kind: "factory_proof", title: "Factory design proof", detail: "Supplier prototype photographs and walkthrough video received December 26, 2026 (held privately). Design verification against the owner-selected design is pending; no signed factory proof or acceptance exists.", evidence_state: "review_pending", source_type: "factory" }),
    rec({ id: `${p}-rel-journey`, kind: "relationship", title: "Shared manufacturing journey", detail: "Common procurement and manufacturing milestones for both Workwear prototype samples. Model-specific milestones are on this Passport.", url: `/equipment${workwearCategory.landingPath}#manufacturing-journey`, evidence_state: "review_pending", source_type: "smashpro" }),
    rec({ id: `${p}-rel-sibling`, kind: "relationship", title: `${m.sibling.name} Passport`, detail: "Linked prototype line in the same shared procurement.", url: `/equipment${m.sibling.publicPath}`, evidence_state: "review_pending", source_type: "smashpro", target_id: m.sibling.id }),
    rec({ id: `${p}-rel-liveview`, kind: "relationship", group_id: "fieldTests", title: "SP-LiveView relationship", detail: "Concept only. The camera mount is intended for the LiveView technician POV concept. No device pairing, streaming or LiveView availability is claimed.", evidence_state: "concept", source_type: "smashpro" }),
    rec({ id: `${p}-rel-camera-study`, kind: "relationship", title: "Related field study: Shelleyes S7+ camera evaluation", detail: "Published pre-acquisition evaluation of the camera that SP-LiveView calls Snake Eyes. Owner confirmation of the name mapping is pending.", url: "/equipment/shelleyes-s7p-evaluation.html", evidence_state: "submitted", source_type: "smashpro" }),
  ];
  return {
    asset: {
      id: a,
      slug: m.model.slug,
      fleet_id: a,
      passport_id: "Pending allocation",
      name: m.model.name,
      manufacturer: "SmashPro Workwear ·",
      oem_model: "Connected Workwear prototype",
      model_year: 2027,
      asset_class: "SmashPro Workwear · Connected Workwear · catalog product · Product Passport (draft)",
      build_type: "prototype_sample",
      hero_media_id: `${p}-concept-render`,
      current_lifecycle_stage: "design_review",
      status_label: workwearPublicState,
      status_detail: "Owner design direction selected December 8, 2026. Prototype order created and initial payment submitted December 9, 2026; settlement confirmation pending. First physical prototype evidence (supplier photographs and walkthrough video) received December 26, 2026; design verification and QC pending. Factory design approval, branding approval, material and size approval, device fitment, final quality acceptance, final payment, shipment, commissioning and media release are pending.",
      public_path: m.model.publicPath,
      edition: m.edition,
      overview: m.overview,
    },
    build: {
      id: `${m.model.slug}-prototype-sample`,
      asset_id: a,
      build_type: "prototype_sample",
      renderer: "generic",
      collection: { label: "Workwear", path: workwearCategory.landingPath },
      sections: {
        overview: { eyebrow: `SmashPro Workwear · ${m.model.designation}`, title: "A prototype in design review.", description: m.overview },
        identity: { eyebrow: "Identity", title: m.model.name, description: `Official product identifier ${a} in the Workwear (WRK) category, vest (VST) product type. A catalog product, not a fleet asset. Digital HQ allocates the permanent Passport ID; each issued garment gets its own serial on receipt.` },
        configuration: { eyebrow: "Design direction", title: "Owner-selected direction, not factory approved", description: "Each item stays under review until supplier reconfirmation, official artwork and a factory proof exist." },
        partners: { eyebrow: "Supplier", title: "Prototype supplier", description: "Supplier identity and commercial terms are held privately in Digital HQ." },
        journey: { eyebrow: "Manufacturing journey", title: "Two samples, one shared procurement", description: `Both Workwear models are linked prototype lines in one shared procurement. Package costs are not divided between the models. The shared journey is presented once on the Workwear collection page.` },
        specifications: { eyebrow: "Specifications", title: "Construction, mounting, devices and care", description: "Pending values are listed as pending rather than estimated." },
        fieldTests: { eyebrow: "Fitment and field evaluation", title: "Planned after receipt", description: "Every check is planned. None has been performed." },
        media: { eyebrow: "Media", title: "Concept renders, then evidence", description: `The images shown are conceptual presentations derived from the owner-selected renders, front and rear, ${m.model.brandPatches === "applied" ? "with the official SmashPro badge placed digitally on the brand patches" : "with brand patches shown blank"}. Supplier photographs and a walkthrough video of the assembled prototype were received on December 26, 2026 and are archived privately; they are not shown until release clearance is documented.` },
        documents: { eyebrow: "Documents", title: "Pending records", description: "No document is published yet." },
        history: { eyebrow: "Development history", title: "Dated events", description: "Events are recorded as reported. Private correspondence stays in Digital HQ." },
      },
      gates: sharedGates,
      restrictions: [
        ...m.restrictions,
        "Supplier-assembled prototype evidence received December 26, 2026. Not design-verified, quality accepted, received or field evaluated. Final payment has not been made.",
        "No safety certification or high-visibility standard compliance is claimed.",
        "Not cleared for operational use. Body camera streaming and radio integration are not operational.",
        "Concept renders are not supplier photographs, factory proofs or manufactured product.",
      ],
      hero_caption: `Conceptual presentation · ${m.model.brandPatches === "applied" ? "official badge placed digitally" : "brand patches blank"} · not manufactured product`,
      hero_eyebrow: `SmashPro Workwear · ${m.model.designation}`,
    },
    records,
  };
}

export const fieldVestPassport = build(fieldVest);
export const serviceVestPassport = build(serviceVest);
export const connectedWorkwearPassports: CanonicalPassport[] = [fieldVestPassport, serviceVestPassport];
