import type { Equipment, EquipmentHeroMedia } from "../types/equipment";

// SP-BEBA-UT-LD-26 · BEBA Utility. Showroom and index entry; the Passport page is rendered from
// bebaUtilityPassport.json. Acquired December 17, 2026 under a Trailers by Premier rent-to-own
// agreement: never describe it as owned outright, commissioned, dispatchable or rentable to
// customers until the evidence exists. Contract number, VIN, payments, insurance, storage location
// and correspondence stay in Digital HQ private records (docs/fleet/sp-beba-ut-ld-26-acquisition-*.md).
// The fleet ID is provisional: it depends on certification-plate verification and commissioning year.

const base = "/equipment/images/sp-beba-ut-ld-26-dealer-front-three-quarter-2026-12-16";
export const bebaUtilityHero: EquipmentHeroMedia = {
  src: `${base}-1536.webp`, width: 1536, height: 1158,
  srcSet: `${base}-1536.webp 1536w, ${base}-960.webp 960w, ${base}-640.webp 640w`,
  alt: "Black Premier 6×14 tandem-axle utility trailer with natural wood deck and raised mesh ramp gate; dealer photograph of the selected unit",
  mediaType: "dealer_listing", evidenceClass: "dealer_reference",
  productionEvidence: false, factoryEvidence: false, fieldEvidence: false, public: true,
};

const listed = "Trailers by Premier listing for the T614TA; certification plate not yet verified";

export const bebaUtilityEquipment: Equipment = {
  showroomGroup: "trailers-transport",
  showroomOrder: 1,
  showroomCard: { role: "Utility trailer · Light Duty", specLabels: ["Deck", "GVWR (listed)"], imageLabel: "Dealer photograph" },
  cardMedia: bebaUtilityHero,
  slug: "sp-beba-ut-ld-26", publicPath: "/sp-beba-ut-ld-26.html", fleetId: "SP-BEBA-UT-LD-26", name: "BEBA Utility",
  category: "Utility Trailer · Light Duty · Trailers by Premier T614TA", manufacturer: "Trailers by Premier",
  meaning: "BEBA family (Swahili for “carry”)", slogan: "Carry the tools. Carry the load. Carry the mission.",
  overview: "BEBA Utility is SmashPro's 6×14 tandem-axle utility trailer, acquired December 17, 2026 under a Trailers by Premier rent-to-own agreement. It is on operational hold until commissioning.",
  capabilityStatement: "6×14 tandem-axle utility trailer for tools, materials, pallets and light haul-away. Acquired under rent-to-own; commissioning pending.",
  heroImage: bebaUtilityHero.src, heroMedia: bebaUtilityHero,
  status: "commissioning", statusLabel: "Acquired · Commissioning Pending",
  statusDetail: "Acquired December 17, 2026 under rent-to-own; not owned outright. Operational hold: dispatch restricted, not available for customer rental.",
  identity: { passportId: "SPP-2026-0005", model: "SP-BEBA-UT-LD-26", factoryModel: "T614TA", edition: "BEBA family · Light Duty", finish: "Black frame / natural wood deck", assetClass: "Utility trailer", powertrain: "Non-powered · tandem axle", modelYear: 2026 },
  specifications: [
    { id: "beba-ut-spec-fleet-id", groupId: "identity", label: "Fleet ID (provisional)", value: "SP-BEBA-UT-LD-26", confirmed: true, group: "Identity", source: "SmashPro fleet identity", sortOrder: 1 },
    { id: "beba-ut-spec-deck", groupId: "platform", label: "Deck", value: "6 × 14 ft · tandem axle", confirmed: true, group: "Platform", source: listed, sortOrder: 2 },
    { id: "beba-ut-spec-gvwr", groupId: "ratings", label: "GVWR (listed)", value: "7,000 lb", confirmed: false, group: "Ratings", source: listed, sortOrder: 3 },
    { id: "beba-ut-spec-payload", groupId: "ratings", label: "Cargo capacity (listed)", value: "5,540 lb", confirmed: false, group: "Ratings", source: `${listed}. Not an approved load for any tow vehicle`, sortOrder: 4 },
    { id: "beba-ut-spec-connector", groupId: "hitch", label: "Connector", value: "7-pin RV blade", confirmed: true, group: "Hitch", source: "Observed at hookup", sortOrder: 5 },
  ],
  factoryOptions: [], upgrades: [], packageRules: [], attachments: [], includedItems: [], documents: [], serviceHistory: [],
  timeline: [
    { id: "beba-ut-initial-payment", occurredAt: "2026-12-16", kind: "purchase", title: "Rent-to-own initial payment", detail: "Application approved and initial payment made. Amounts are kept in private records. A payment is not ownership.", publicDisplay: true },
    { id: "beba-ut-acquired", occurredAt: "2026-12-17", kind: "status", title: "Acquired", detail: "Possession taken at Carolina Shed and Trailer, Cheraw. Trailers by Premier owns the trailer until the agreement is paid out. Commissioning pending.", publicDisplay: true },
  ],
  media: [], scores: { documentation: 0, maintenance: 0 }, valuation: { currency: "USD", status: "pending" },
  capabilities: ["Tool and material transport", "Pallet collection", "Lumber and material runs", "Light haul-away", "4-foot mesh ramp gate"],
  idealUses: ["Home Services logistics", "Retail delivery", "Pallet collection", "Light haul-away"],
  restrictions: [
    "Acquired under rent-to-own; not owned outright.",
    "Not commissioned and not available for customer rental. Dispatch restricted.",
    "Listed ratings are unverified until the certification plate is read and the trailer is weighed.",
    "Each driver, tow vehicle, job and load combination is approved separately.",
  ],
  gallery: [],
  requirements: [{ title: "Commissioning", detail: "Essential before dispatch: level trailer, working lights, measured tongue weight, chain and cable clearance, certification-plate verification, weighing, registration, insurance and Premier's written permission. Trailer brakes and a controller are required when the approved load puts trailer gross over 3,000 lb or Honda's manual requires them." }],
};
