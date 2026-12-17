import type { Equipment, EquipmentHeroMedia } from "../types/equipment";

// SP-HUDUMA-27 · Mobile Service Unit 001. Public showroom and index entry; the Passport page is
// rendered from hudumaPassport.json. Acquisition is scheduled, not complete: do not mark the
// vehicle acquired, delivered or commissioned until physical possession is confirmed.
// Financial terms, the full VIN, insurance references, receipts and correspondence stay in
// Digital HQ private records. Dealer photographs are not reused publicly without permission.

// Primary image: owner-approved concept rendering R02 (SP-HUDUMA-WIN-001). A rendering, not a
// photograph: every modification shown is proposed. The QR panel is obscured until it resolves to
// a verified booking link. The identity graphic stays as the Passport hero fallback.
const conceptRender: EquipmentHeroMedia = {
  src: "/equipment/images/sp-huduma-27-concept-render-r02-1536.webp", width: 1536, height: 865,
  srcSet: "/equipment/images/sp-huduma-27-concept-render-r02-1536.webp 1536w, /equipment/images/sp-huduma-27-concept-render-r02-960.webp 960w, /equipment/images/sp-huduma-27-concept-render-r02-640.webp 640w",
  alt: "Proposed concept rendering of HUDUMA, a silver 2020 Honda Odyssey in purple and green SmashPro livery; not a photograph of the vehicle",
  mediaType: "promotional_artwork", evidenceClass: "concept_or_identity_art",
  productionEvidence: false, factoryEvidence: false, fieldEvidence: false, public: true,
};

// Fleet card image: the R02 van set in the shared showroom used by the other Field Fleet cards.
// Owner-approved 2026-12-16. Still a rendering; the unverified QR panel is removed.
const showroomCardImage: EquipmentHeroMedia = {
  src: "/equipment/images/sp-huduma-27-showroom-custom-v1-1586.webp", width: 1586, height: 992,
  srcSet: "/equipment/images/sp-huduma-27-showroom-custom-v1-1586.webp 1586w, /equipment/images/sp-huduma-27-showroom-custom-v1-960.webp 960w, /equipment/images/sp-huduma-27-showroom-custom-v1-640.webp 640w",
  alt: "Proposed rendering of HUDUMA, a silver 2020 Honda Odyssey in purple and green SmashPro livery, in a dark green-lit workshop; not a photograph of the vehicle",
  mediaType: "promotional_artwork", evidenceClass: "concept_or_identity_art",
  productionEvidence: false, factoryEvidence: false, fieldEvidence: false, public: true,
};

export const hudumaIdentityGraphic: EquipmentHeroMedia = {
  src: "/equipment/images/sp-huduma-27-identity.svg", width: 1200, height: 900,
  alt: "SP-HUDUMA-27 identity graphic: HUDUMA, Mobile Service Unit 001, 2020 Honda Odyssey EX-L",
  mediaType: "promotional_artwork", evidenceClass: "concept_or_identity_art",
  productionEvidence: false, factoryEvidence: false, fieldEvidence: false, public: true,
};

const listing = "Lugoff Chevrolet Buick GMC listing, stock 3366A; owner-verified";

export const hudumaEquipment: Equipment = {
  showroomGroup: "field-fleet",
  showroomOrder: 5,
  showroomCard: { role: "Mobile service unit", specLabels: ["Vehicle", "Engine"], imageLabel: "Proposed rendering" },
  cardMedia: showroomCardImage,
  slug: "sp-huduma-27", publicPath: "/sp-huduma-27.html", fleetId: "SP-HUDUMA-27", name: "HUDUMA",
  category: "Mobile Service Unit 001 · 2020 Honda Odyssey EX-L", manufacturer: "Honda",
  meaning: "Swahili for “service”", slogan: "Built to Serve",
  overview: "HUDUMA is SmashPro's planned Mobile Service Unit 001: a 2020 Honda Odyssey EX-L for mobile home services, trailer work and SmashPro Garage development. Pickup is scheduled for December 18, 2026; every modification is proposed, not installed.",
  capabilityStatement: "Planned mobile home-service vehicle with flexible passenger and cargo use. Acquisition scheduled; not yet in service.",
  heroImage: conceptRender.src, heroMedia: conceptRender,
  status: "planned", statusLabel: "Acquisition Scheduled",
  statusDetail: "Pickup is scheduled for December 18, 2026 at Lugoff Chevrolet Buick GMC. A reservation deposit is paid; financing and insurance activation are pending. Not acquired, delivered or commissioned until physical possession is confirmed.",
  identity: { passportId: "SPP-2027-0002", model: "SP-HUDUMA-27", factoryModel: "Odyssey EX-L", edition: "Mobile Service Unit 001", finish: "Silver / gray leather", assetClass: "Mobile service minivan", powertrain: "3.5L V6, 10-speed automatic, FWD", modelYear: 2020 },
  specifications: [
    { id: "huduma-spec-fleet-id", groupId: "identity", label: "Fleet ID", value: "SP-HUDUMA-27", confirmed: true, group: "Identity", source: "SmashPro fleet identity", sortOrder: 1 },
    { id: "huduma-spec-vehicle", groupId: "identity", label: "Vehicle", value: "2020 Honda Odyssey EX-L", confirmed: true, group: "Identity", source: listing, sortOrder: 2 },
    { id: "huduma-spec-engine", groupId: "powertrain", label: "Engine", value: "3.5L V6 · 280 hp · 262 lb-ft", confirmed: true, group: "Powertrain", source: listing, sortOrder: 3 },
    { id: "huduma-spec-transmission", groupId: "powertrain", label: "Transmission", value: "10-speed automatic · FWD", confirmed: true, group: "Powertrain", source: listing, sortOrder: 4 },
    { id: "huduma-spec-mileage", groupId: "condition", label: "Listed mileage", value: "93,868 miles", confirmed: false, group: "Condition", source: "Dealer listing; odometer at pickup pending" },
  ],
  factoryOptions: [], upgrades: [], packageRules: [], attachments: [], includedItems: [], documents: [], serviceHistory: [],
  timeline: [
    { id: "huduma-reserved", kind: "purchase", title: "Reservation deposit paid", detail: "The vehicle is reserved. Amount and payment details are kept in private records. A reservation is not ownership.", publicDisplay: true },
    { id: "huduma-pickup-scheduled", occurredAt: "2026-12-18", kind: "status", title: "Pickup scheduled", detail: "Pickup at Lugoff Chevrolet Buick GMC is scheduled for Friday, December 18, 2026. Financing and insurance activation are pending.", publicDisplay: true },
  ],
  media: [], scores: { documentation: 0, maintenance: 0 }, valuation: { currency: "USD", status: "pending" },
  capabilities: ["Mobile home services", "Passenger and cargo flexibility", "Utility trailer integration (planned)", "SmashPro Garage development"],
  idealUses: ["Mobile home-service jobs", "Tool and material transport", "SmashPro Garage content"],
  restrictions: [
    "Not acquired, delivered or commissioned; nothing here is evidence of ownership.",
    "All modifications and capabilities are proposed, not installed or in service.",
    "No towing until a receiver and wiring are installed and the towing rating is confirmed.",
  ],
  gallery: [],
  requirements: [{ title: "Acquisition", detail: "Financing execution, insurance activation, pickup inspection and recall verification are required before HUDUMA enters service." }],
};
