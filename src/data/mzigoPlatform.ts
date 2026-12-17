import { mzigoFinalPayment, mzigoLifecycle } from "./mzigoPassport";
import type { EvidenceCategory, GalleryImage, MediaPublicationChannel } from "../types/equipment";

export const mzigoEvidenceCategories: Array<{ id: EvidenceCategory; label: string }> = [
  { id: "exterior", label: "Exterior" },
  { id: "interior", label: "Interior" },
  { id: "hydraulics", label: "Hydraulics" },
  { id: "electrical", label: "Electrical" },
  { id: "controls", label: "Controls" },
  { id: "branding", label: "Branding" },
  { id: "factory-progress", label: "Factory Progress" },
  { id: "qc", label: "QC" },
  { id: "shipping", label: "Shipping" },
];

export const mzigoEngineeringCallouts = [
  { title: "Battery boxes", status: "Photographed", detail: "Two black service-access enclosures are documented beneath the raised dump body.", mediaId: "sp-mzigo-26e-black-battery-boxes-hydraulic-power-unit-2026-09-14" },
  { title: "Dual drive motors", status: "Photographed", detail: "Electric drive hardware is visible at the wheel and axle assemblies. Published motor ratings remain manufacturer-stated.", mediaId: "sp-mzigo-26e-black-wheel-drive-motor-2026-09-14" },
  { title: "Motor controllers", status: "Photographed", detail: "Finned controller modules and their chassis placement are preserved in the factory archive.", mediaId: "sp-mzigo-26e-motor-controller-detail-2026-09-09" },
  { title: "Hydraulic dump cylinder", status: "Function documented", detail: "The central lift cylinder is shown supporting the raised cargo body in two dated evidence sets.", mediaId: "sp-mzigo-26e-raised-bed-engineering-overview-2026-09-14" },
  { title: "Hydraulic power unit", status: "Photographed", detail: "The reservoir, pump assembly and adjacent electrical connections are visible below the bed.", mediaId: "sp-mzigo-26e-black-battery-boxes-hydraulic-power-unit-2026-09-14" },
  { title: "Remote controller", status: "Supplied item photographed", detail: "The handheld controller is recorded in the September 9 factory evidence. Range remains pending manufacturer documentation.", mediaId: "sp-mzigo-26e-remote-controller-2026-09-09" },
  { title: "Electrical wiring", status: "Photographed", detail: "High-current cabling and component routing are visible; the images do not establish circuit ratings or final electrical certification.", mediaId: "sp-mzigo-26e-hydraulic-cylinder-electrical-2026-09-09" },
  { title: "Drive axles", status: "Photographed", detail: "Wheel hubs, axle hardware and drive-unit placement are visible in the exposed chassis views.", mediaId: "sp-mzigo-26e-black-wheel-drive-motor-2026-09-14" },
  { title: "Frame construction", status: "Photographed", detail: "The welded steel chassis, body hinge and component supports are documented before and after body completion.", mediaId: "mzigo-chassis-side-20260831" },
  { title: "Tie-down anchors", status: "Installed", detail: "A close factory detail and the completed side profile record the added anchor hardware.", mediaId: "sp-mzigo-26e-tie-down-anchor-detail-2026-09-14" },
  { title: "Recovery points", status: "Future engineering", detail: "No rated recovery point is documented. Future tow hooks must remain separate from the installed tie-down anchors.", mediaId: undefined },
  { title: "Maintenance access", status: "Documented", detail: "Raising the bed exposes the battery enclosures, hydraulic power unit, controller modules and service connections.", mediaId: "sp-mzigo-26e-raised-bed-engineering-overview-2026-09-14" },
];

export const mzigoConfirmedProduction = [
  "Black wheels installed",
  "Black battery boxes installed",
  "Custom SmashPro branding and decals installed",
  "Equipment Passport QR panel installed",
  "Tie-down anchors installed",
  "Quality inspection passed",
  "Build approved by SmashPro",
];

export const mzigoFinalConfiguration = [
  { label: "Fleet identity", value: "SP-MZIGO-26E", evidence: "Permanent Equipment Passport identity" },
  { label: "OEM platform", value: "K600", evidence: "K600 confirmed on physical KYLIN plate photographed October 6" },
  { label: "Machine type", value: "Electric remote-controlled material carrier", evidence: "Passport and factory record" },
  { label: "Manufacturer plate rated load", value: "750 kg", evidence: "Physical unit plate photographed October 6; not a field load test" },
  { label: "Earlier supplier payload", value: "500 kg / approximately 1,100 lb", evidence: "Historical supplier-stated configuration; reason for plate difference not documented" },
  { label: "Body", value: "SmashPro green cargo body", evidence: "Photographed" },
  { label: "Chassis", value: "Black chassis", evidence: "Photographed" },
  { label: "Wheels", value: "Black wheels and rims", evidence: "Photographed September 14–15" },
  { label: "Battery enclosures", value: "Black battery boxes", evidence: "Photographed September 14" },
  { label: "Material handling", value: "Hydraulic dump body", evidence: "Function photographed and filmed" },
  { label: "Controls", value: "Remote control", evidence: "Supplied controller photographed" },
  { label: "Lighting", value: "Factory work lighting", evidence: "Powered lights photographed" },
  { label: "Identity graphics", value: "SmashPro graphics and Passport QR panel", evidence: "Photographed September 15" },
  { label: "Securement hardware", value: "Bilateral tie-down / rope anchors", evidence: "Factory-installed transport hardware; no recovery rating claimed" },
];

// Shipping steps read their status from the one lifecycle record, so the evidence
// queue cannot contradict the journey shown on the same page.
const shippingStatus = (stageId: string) => {
  const stage = mzigoLifecycle.find(entry => entry.id === stageId);
  if (!stage) throw new Error(`Unknown MZIGO lifecycle stage: ${stageId}`);
  return stage.status === "pending" ? "Pending" : stage.status === "current" ? "In progress" : "Supplier-confirmed";
};

export const mzigoShippingEvidenceSlots = [
  { id: "final-payment", title: "Final payment evidence", status: mzigoFinalPayment.status === "complete" ? "Complete" : "Pending", evidence: mzigoFinalPayment.summary, advance: "Closes Final Payment only; no shipping milestone is completed by payment." },
  { id: "final-tie-down", title: "Final tie-down hardware installation/evidence", status: "Pending", evidence: "Final installation confirmation and dated shipping securement photographs", advance: "Earlier anchor photographs do not complete final shipping securement verification." },
  { id: "shipping-inspection", title: "Final shipping-preparation inspection", status: "Pending", evidence: "Dated final inspection record", advance: "Build approval does not complete the shipping-preparation inspection." },
  { id: "commercial-invoice", title: "Final commercial invoice", status: "Pending", evidence: "Final supplier invoice suitable for the private procurement record", advance: "Supports export documentation without publishing confidential terms." },
  { id: "packing-crating", title: "Packing and wooden crate", status: "Photographed", evidence: "October 6 skid, accessory loadout and crate assembly photographs; completed crate original retained privately for its contact label", advance: "Wooden crate complete; signed packing list and shipping inspection remain pending." },
  { id: "factory-departure", title: "Factory departure", status: shippingStatus("factory-departure"), evidence: "Supplier shipment confirmation; a dated transport document is still to be received", advance: "Records physical departure from the factory." },
  { id: "freight-booking", title: "Freight booking", status: shippingStatus("freight-booking"), evidence: "Supplier shipment confirmation; the booking document is still to be received", advance: "Records booking without implying loading or departure." },
  { id: "carrier-container", title: "Carrier and container identifiers", status: "Pending", evidence: "Carrier, container and bill-of-lading documents", advance: "Shipment references are kept in private records and are not displayed here." },
  { id: "port-milestones", title: "Qingdao warehouse / port staging", status: "Supplier-reported", evidence: "Supplier statement received October 7: machine already at the warehouse at Qingdao Port", advance: "Export staging only; no terminal clearance, container assignment, vessel loading or sailing inferred." },
  { id: "vessel-ocean", title: "Vessel and ocean transit", status: "Complete", evidence: "Supplier-confirmed departure on October 23; public port report of the vessel at Savannah on December 3; SmashPro-confirmed U.S. arrival December 15", advance: "Ocean transit is complete. Vessel references stay in private records." },
  { id: "customs-clearance", title: "U.S. arrival and customs", status: "Cleared", evidence: "SmashPro confirmation recorded December 15, 2026: arrived in Savannah, Georgia and cleared U.S. customs", advance: "Customs documents stay in private records." },
  { id: "delivery", title: "Delivery", status: "Scheduled", evidence: "Owner-confirmed ABF Freight delivery to Hopkins, SC on Friday afternoon, December 18, 2026; date corroborated by Mothership's December 16 confirmation email", advance: "Tracking identifiers and the email stay in private records. No exact delivery hour or current position is inferred. Signed delivery evidence completes this stage." },
  { id: "commissioning", title: "Commissioning and field validation", status: "Pending", evidence: "Arrival inspection, commissioning checklist and later field records", advance: "No operational readiness or field performance is claimed before completion." },
];

// Planned checks only. A result is added when the check is done and documented.
// The full form is docs/fleet/SP-MZIGO-26E-ARRIVAL-COMMISSIONING.md.
export const mzigoReadinessChecks = [
  { id: "receiving", title: "Receiving", detail: "Crate condition photographed before opening, packed weight confirmed for unloading, and contents compared with the October packing photographs." },
  { id: "identity", title: "Identity", detail: "Manufacturer plate, QR panel and fleet number compared with this passport." },
  { id: "electrical", title: "Battery and charging", detail: "Battery condition, wiring, charger label and first charge checked against manufacturer instructions." },
  { id: "controls", title: "Controls and stopping", detail: "Remote pairing, emergency stop, loss-of-signal behavior, steering and braking checked without a load." },
  { id: "hydraulics", title: "Hydraulics", detail: "Hoses, fluid level and leaks checked, then the empty dump bed raised and lowered." },
  { id: "load", title: "Load and field validation", detail: "Loaded tests begin only after the rating difference between the plate and the earlier supplier value is settled with the manufacturer." },
];

export const mzigoOptionGroups = [
  { title: "Exterior", options: ["Paint", "Wheel color", "Battery box", "Lighting", "Reflective decals", "Branding"] },
  { title: "Recovery", options: ["Tow hooks", "Tow hitch", "Tie-down packages"] },
  { title: "Protection", options: ["Fenders", "Mud guards", "Lighting upgrades"] },
  { title: "Wheels and tires", options: ["Wheel packages", "Wider tire packages"] },
  { title: "Electrical", options: ["Battery upgrades", "Controller upgrades", "Accessory power"] },
  { title: "Fleet technology", options: ["GPS", "Fleet telematics", "NFC"] },
];

export const mzigoMarketSegments = ["Standard", "Commercial", "Fleet", "Government", "Municipal", "Dealer", "Rental", "Prototype"];

export const mzigoRoadmap = [
  { title: "SP-MZIGO-26E · Founders Edition", status: "Production proof-of-concept", detail: "Current fleet asset and as-built evidence source for the platform program." },
  { title: "Commissioning and field validation", status: "Pending", detail: "Arrival inspection, safe operating guidance and real jobsite learning must precede a production release." },
  { title: "SP-MZIGO-27E", status: "Roadmap", detail: "Potential successor informed by the Founders Edition; no build, specification or availability is claimed." },
  { title: "Option packages", status: "Roadmap", detail: "Tow hooks, integrated hitch, factory fenders, lighting, accessories and commercial, dealer and government packages remain future work." },
];

export const mzigoCollaboration = {
  partner: "Shandong Kylin Heavy Industry Machinery Co., Ltd.",
  summary: "The Founders Edition records a responsive factory collaboration around paint, branding, wheels and practical hardware changes.",
  lessons: ["Renderings make requested changes easier to review.", "Production photographs support both acceptance and launch preparation.", "Visual mockups make engineering discussions more precise.", "Repeat builds should move toward controlled option packages."],
  capabilities: ["Custom branding", "Custom paint", "Wheel changes", "Future engineering collaboration", "Future catalog-option development"],
};

export const mzigoSystemLinks = [
  { system: "Equipment Passport", status: "Active", detail: "Public identity, approved evidence and lifecycle record." },
  { system: "SmashPro Product Catalog", status: "Active foundation", detail: "SP-MTC-001 defines the product platform separately from this fleet asset." },
  { system: "Digital HQ", status: "Contract boundary", detail: "Future operational synchronization must use the canonical fleet and catalog IDs." },
  { system: "Equipment Registry / Fleet Registry", status: "Canonical identity", detail: "SPP-2026-0002 and SP-MZIGO-26E remain the permanent unit references." },
  { system: "SPGo", status: "Future consumer", detail: "Maintenance, inspection and availability data remain pending supported integration." },
  { system: "GPS / NFC", status: "Future", detail: "No telemetry or NFC record is published for this unit." },
];

export const mzigoPublicationChannels: Array<{ id: MediaPublicationChannel; label: string }> = [
  { id: "passport", label: "Equipment Passport" },
  { id: "equipment-gallery", label: "Equipment Gallery" },
  { id: "marketing-library", label: "Marketing Library" },
  { id: "product-brochure", label: "Product Brochure" },
  { id: "social-media", label: "Social Media Assets" },
  { id: "launch-timeline", label: "Launch Timeline" },
  { id: "qr-pages", label: "QR Pages" },
];

export function approvedMzigoMedia(gallery: GalleryImage[], channel: MediaPublicationChannel) {
  return gallery.filter(media => media.approvedChannels?.includes(channel));
}
