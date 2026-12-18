import { ardhiCommissioningEvents, ardhiDelivery, ardhiFirstStartEvent, ardhiDeliveryEvent, ardhiDeliveryPhotos, ardhiUnboxingPhotos, ardhiUnboxingEvent } from "./ardhiDelivery";
import { umbaEquipment } from "./umbaEquipment";
import { liftmateEquipment } from "./liftmateEquipment";
import { hudumaEquipment } from "./hudumaEquipment";
import { bebaUtilityEquipment } from "./bebaUtilityEquipment";
import { nyasiEquipment } from "./nyasiEquipment";
import type { Equipment, EquipmentSpecification, FactoryUpdate, GalleryImage } from "../types/equipment";
import { equipmentImage as image } from "../lib/equipmentAssets";
import { mzigoFactoryUpdate, mzigoFactoryGallery } from "./mzigoFactoryMedia";
import { mzigoObservedSpecLabels, mzigoFinalPayment, mzigoStatusAsOf, mzigoStatusLabel, mzigoStatusDetail } from "./mzigoPassport";
import { standardPackageRules } from "./packageRules";
import { ardhiPortArrivalPhoto } from "./ardhiPortArrival";

const specs = (values: Array<[string, string, string?, string?]>): EquipmentSpecification[] => values.map(([label, value, group, source], sortOrder) => ({ label, value, group: group ?? "General", source, confirmed: true, sortOrder }));

export const mzigoPromotionalArtwork = {
  src: image("sp-mzigo-26e-hero-artwork-2026-09-09.png"),
  width: 1670,
  height: 941,
  alt: "Polished SP-MZIGO-26E poster artwork with raised green dump body and remote controller in a SmashPro workshop",
  mediaType: "promotional_artwork" as const,
  evidenceClass: "concept_or_identity_art" as const,
  productionEvidence: false,
  factoryEvidence: false,
  fieldEvidence: false,
  public: true,
};

// Preserve the earlier assembly evidence as history when the latest update advances.
const mzigoAugustFactoryUpdate: FactoryUpdate = {
      date: "2026-08-31",
      heading: "Latest Factory Production Update",
      description: [
        "The SP-MZIGO-26E continues through production at the Kylin factory. The latest update shows the chassis assembly progressing before installation of the custom SmashPro green body panels and branding.",
        "These updates are provided directly by the manufacturer and document the complete journey from factory floor to deployment within the SmashPro Fleet.",
      ],
      images: [
        { id: "mzigo-chassis-side-20260831", src: image("sp-mzigo-26e-production-chassis-drivetrain-assembly-2026-08-31.jpg"), alt: "Side view of the SP-MZIGO-26E K600 chassis with electric drivetrain, axles, batteries, and frame exposed during factory assembly", caption: "Chassis and electric drivetrain assembly documented on the Kylin factory floor.", capturedAt: "2026-08-31", width: 1080, height: 810 },
        { id: "mzigo-chassis-top-20260831", src: image("sp-mzigo-26e-production-battery-electrical-assembly-top-view-2026-08-31.jpg"), alt: "Top view of a Kylin technician assembling the SP-MZIGO-26E battery, controller, wiring, and drivetrain components inside the chassis", caption: "Top view of the battery and electrical systems during chassis assembly.", capturedAt: "2026-08-31", width: 810, height: 1080 },
      ],
      video: { id: "mzigo-chassis-video-20260831", src: image("sp-mzigo-26e-production-chassis-assembly-video-2026-08-31.mp4"), poster: image("sp-mzigo-26e-production-chassis-assembly-video-poster-2s-2026-08-31.jpg"), alt: "Factory video of the SP-MZIGO-26E chassis assembly in progress", caption: "Factory assembly progress showing the SP-MZIGO-26E chassis before paint, custom decals, and final assembly.", kind: "video", capturedAt: "2026-08-31", width: 1280, height: 720 },
      timeline: [
        { label: "Deposit Paid", status: "completed" }, { label: "Production Started", status: "completed" }, { label: "Chassis Assembly", status: "completed" }, { label: "Factory Documentation Received", status: "completed" },
        { label: "Body Assembly", status: "current" }, { label: "Paint Preparation", status: "current" },
        { label: "SmashPro Green Paint", status: "upcoming" }, { label: "Custom Decals", status: "upcoming" }, { label: "Functional Testing", status: "upcoming" }, { label: "Final Inspection", status: "upcoming" }, { label: "Ocean Freight", status: "upcoming" }, { label: "U.S. Delivery", status: "upcoming" },
      ],
    };

export const equipment: Equipment[] = [
  nyasiEquipment,
  {
    showroomGroup: "field-fleet", showroomOrder: 1, slug: "sp-ardhi-26", publicPath: "/sp-ardhi-26.html", fleetId: "SP-ARDHI-26", name: "Ardhi", category: "Compact Tracked Loader / Mini Skid Steer",
    showroomCard: {"role": "Earthmoving", "specLabels": ["Rated operating load", "Engine output"], "imageLabel": "Custom concept artwork"},
    cardMedia: {"src": "/equipment/images/sp-ardhi-26-showroom-custom-v1.png", "width": 1586, "height": 992, "alt": "Custom ARDHI tracked loader with black bucket in a dark green-lit workshop; AI-generated promotional artwork", "mediaType": "promotional_artwork", "evidenceClass": "concept_or_identity_art", "productionEvidence": false, "factoryEvidence": false, "fieldEvidence": false, "public": true},
    pronunciation: "AHR-dhee", meaning: "“Ardhi” means earth in Swahili.", slogan: "Power. Precision. Purpose.",
    overview: "The flagship compact loader of the SmashPro Fleet, positioned for landscaping, grading, loading, excavation, pallet handling, and residential access.",
    capabilityStatement: "Compact earthmoving, lifting, landscaping, material handling, and attachment-powered work.", heroImage: image("sp-ardhi-26-hero.png"), status: "commissioning", statusLabel: ardhiDelivery.status,
    statusDetail: ardhiDelivery.summary,
    identity: { passportId: "SPP-2026-0001", model: "SP-ARDHI-26", factoryModel: "YF380", edition: "Founder's Edition", finish: "SmashPro Green (RAL 6018)", assetClass: "Compact tracked loader", powertrain: "Internal combustion", modelYear: 2026 },
    specifications: specs([
      ["Fleet ID", "SP-ARDHI-26", "Identity"], ["Manufacturer model reference", "YF380", "Identity"], ["Manufacturer", "Shandong Infront Machinery Group Co., Ltd.", "Identity"], ["Machine type", "Compact mini skid loader", "Configuration"],
      ["Engine manufacturer", "Runtong (factory engine label photographed October 26, 2026)", "Powertrain", "Owner-photographed engine label · 2026-10-26"], ["Engine model", "R740-1 (owner-reported from factory engine label; manufacturer confirmation pending)", "Powertrain", "Owner-photographed engine label · 2026-10-26"], ["Engine configuration", "Twin-cylinder gasoline engine", "Powertrain", "Procurement record"], ["Engine displacement", "739 cc", "Powertrain", "Procurement record"], ["EPA designation", "EPA Certified", "Powertrain", "Procurement record"], ["Engine output", "23 HP, manufacturer-stated", "Powertrain", "Manufacturer specification PDF · 2026-08-16"], ["Rated power", "18.2 kW, manufacturer-stated", "Powertrain", "Manufacturer specification PDF · 2026-08-16"], ["Rated engine speed", "3,600 rpm", "Powertrain", "Manufacturer specification PDF · 2026-08-16"], ["Noise", "≤95 dB", "Powertrain", "Manufacturer specification PDF · 2026-08-16"],
      ["Track drive", "Tracked", "Undercarriage"], ["Hydraulic configuration", "Three-pump / three-valve", "Hydraulic system", "Manufacturer specification PDF · 2026-08-16"], ["Hydraulic pressure", "17 MPa", "Hydraulic system", "Manufacturer specification PDF · 2026-08-16"], ["Auxiliary hydraulics", "Auxiliary circuit / quick attach", "Hydraulic system"], ["Attachment interface", "Quick attach", "Hydraulic system"],
      ["Operating weight", "880 kg (1,940 lb)", "Capacity", "Manufacturer specification PDF · 2026-08-16"], ["Rated operating load", "280 kg (617 lb)", "Capacity", "Manufacturer specification PDF · 2026-08-16"], ["Maximum lifting force", "458 kg (1,009 lb)", "Capacity", "Manufacturer specification PDF · 2026-08-16"], ["Bucket capacity", "0.13 m³ (4.59 ft³)", "Capacity", "Manufacturer specification PDF · 2026-08-16"], ["Travel speed", "0–5.5 km/h (3.5 mph)", "Performance", "Manufacturer specification PDF · 2026-08-16"],
      ["Raise cycle time", "4 s", "Performance", "Manufacturer specification PDF · 2026-08-16"], ["Dump cycle time", "1.3 s", "Performance", "Manufacturer specification PDF · 2026-08-16"], ["Lower cycle time", "3.2 s", "Performance", "Manufacturer specification PDF · 2026-08-16"],
      ["Overall dimensions with bucket", "2,285 × 810 × 1,270 mm (89.96 × 31.88 × 50 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Overall length without bucket", "1,782 mm (70.15 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Length without bucket, pedal folded", "1,570 mm (61.81 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Bucket width", "1,090 mm (42.91 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Wheelbase", "760 mm (29.92 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Ground clearance", "110 mm (4.33 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Forward turning radius", "1,300 mm (51.18 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Maximum working height", "2,100 mm (82.7 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Maximum pin height", "1,880 mm (74.01 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Maximum dumping height", "1,480 mm (58.26 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Maximum dumping distance", "430 mm (16.92 in)", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Maximum dumping angle", "30°", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Bucket rollback at ground", "25°", "Dimensions", "Manufacturer specification PDF · 2026-08-16"], ["Departure angle", "27°", "Dimensions", "Manufacturer specification PDF · 2026-08-16"],
      ["Factory finish", "Green High Gloss / RAL 6018", "Finish"], ["Factory cure", "195°C × 15 min", "Finish"],
      ["Final shipping package weight", "950 kg (2,095 lb)", "Final Shipping Package", "Manufacturer confirmed · Verified; relayed by owner 2026-10-09"],
      ["Final shipping package dimensions", "2090 × 1100 × 1300 mm", "Final Shipping Package", "Manufacturer confirmed · Verified; relayed by owner 2026-10-09"],
    ]),
    factoryFinish: { paintColor: "Green High Gloss", colorStandard: "RAL 6018", coatingProcess: "Industrial powder-coated finish", factoryCure: "195°C (383°F) for 15 minutes", summary: "Finished in a high-gloss RAL 6018 industrial coating and factory-cured for long-term durability and professional appearance." },
    passportExplanation: "YF380 is retained as the manufacturer's model designation for service parts and documentation. SP-ARDHI-26 is the permanent SmashPro fleet identity.",
    partners: [{ id: "ardhi-infront-factory-build", brand: "Shandong Infront Machinery Group Co., Ltd.", category: "Factory / Build", relationship: "Factory / Build Partner", description: "Original manufacturer and factory-build support for the YF380 platform configured as SP-ARDHI-26.", status: "completed", storyUrl: "#history-production-complete" }],
    lifecycleMilestones: [
      { id: "commissioning", label: "Commissioning", status: "completed", date: "2026-12-02", photos: [], videos: [] },
      { id: "first-startup", label: "First Startup", status: "upcoming", photos: [], videos: [] },
      { id: "first-job", label: "First Job", status: "upcoming", photos: [], videos: [] },
      { id: "10-hours", label: "10 Hours", status: "upcoming", photos: [], videos: [] },
      { id: "50-hours", label: "50 Hours", status: "upcoming", photos: [], videos: [] },
      { id: "100-hours", label: "100 Hours", status: "upcoming", photos: [], videos: [] },
      { id: "annual-service", label: "Annual Service", status: "upcoming", photos: [], videos: [] },
    ],
    fleetStats: [
      { label: "Build Status", value: "100%" },
      { label: "Hydraulic System", value: "3 Pump", detail: "3 Valve" },
      { label: "Operating Weight", value: "880 kg" },
      { label: "Rated Load", value: "280 kg" },
      { label: "Engine", value: "23 HP" },
      { label: "Fuel Capacity", value: "30 Liters", detail: "~7.9 US gallons" },
      { label: "Attachments", value: "Bucket", detail: "Pallet Forks" },
    ],
    factoryOptions: [
      { id: "ardhi-three-pump-hydraulics", name: "Three-Pump / Three-Valve Hydraulic System", description: "Factory-installed hydraulic upgrade providing dedicated pump and valve capacity for smoother machine functions and auxiliary attachment operation.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "ardhi-hydraulic-system-progress", evidenceObjectPosition: "center 45%" },
      { id: "ardhi-ral-6018-finish", name: "Custom RAL 6018 High-Gloss Factory Finish", description: "SmashPro Green high-gloss industrial coating, factory-cured for durability.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "ardhi-finish-profile", evidenceObjectPosition: "center 45%" },
      { id: "ardhi-smashpro-branding", name: "Custom SmashPro Branding Package", description: "Factory-applied SmashPro and SP-ARDHI-26 identification graphics.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "ardhi-branding-detail", evidenceObjectPosition: "center 55%" },
      { id: "ardhi-front-led-lights", name: "Front LED Work Lights", description: "Factory-installed front work lighting documented in the completed-build media.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "ardhi-front-work-lights", evidenceObjectPosition: "center 40%" },
    ], upgrades: [
      { id: "ardhi-gps", name: "GPS Tracking", category: "Command", description: "Planned location and fleet-security system.", imageUrls: [], status: "planned", tags: ["gps"] },
      { id: "ardhi-solar", name: "Solar Charging", category: "Command", description: "Planned auxiliary solar charging system.", imageUrls: [], status: "planned", tags: ["solar"] },
      { id: "ardhi-rock-lights", name: "Rock Lights", category: "Lighting", description: "Planned equipment lighting upgrade.", imageUrls: [], status: "planned", tags: ["rock lights"] },
      { id: "ardhi-winch", name: "Winch", category: "Recovery", description: "Planned recovery upgrade.", imageUrls: [], status: "planned", tags: ["winch"] },
      { id: "ardhi-camera", name: "Rear Camera", category: "Visibility", description: "Planned rear visibility upgrade.", imageUrls: [], status: "planned", tags: ["rear camera"] },
    ], packageRules: standardPackageRules,
    attachments: [
      { id: "ardhi-bucket", name: "General-purpose bucket", category: "Earthmoving", status: "installed", description: "Factory-supplied bucket; tested in reported field work and included in the November 16, 2026 inspection pass." },
      { id: "ardhi-forks", name: "Pallet forks", category: "Material handling", status: "installed", description: "Factory-supplied pallet forks; tested in reported field work and included in the November 16, 2026 inspection pass." },
      { id: "ardhi-brush-cutter", name: "Brush cutter", category: "Land management", status: "planned" },
      { id: "ardhi-grapple", name: "Grapple", category: "Material handling", status: "installed", description: "42-inch Loflin grapple (SP-ATT-GRP-001) delivered November 11, 2026. Fully commissioned and fitment verified on SP-ARDHI-26 per owner confirmation recorded December 9, 2026, after final grinding and cutting of the fitment correction. Remaining finish task: apply Rust-Oleum to the reworked steel." },
      { id: "ardhi-rake", name: "Landscape rake", category: "Site finishing", status: "planned" },
    ],
    includedItems: [
      { id: "ardhi-toolbox", name: "Toolbox", category: "accessory" }, { id: "ardhi-tool-kit", name: "Common tool kit", category: "accessory" }, { id: "ardhi-spare-belt", name: "Spare drive belt", category: "spare-part" }, { id: "ardhi-spare-filter", name: "Spare hydraulic filter", category: "spare-part" },
    ],
    documents: [
      { id: "ardhi-factory-specification-20260816", title: "YF380 Manufacturer Promotional Specification Sheet", description: "Manufacturer-supplied promotional and technical overview for the SP-ARDHI-26 base platform, including machine dimensions, operating information, engine data, and hydraulic specifications.", source: "Shandong Infront Machinery Group Co., Ltd.", downloadName: "SP-ARDHI-26-YF380-Manufacturer-Specification-Sheet.pdf", kind: "spec-sheet", url: "/equipment/documents/sp-ardhi-26/yf380-manufacturer-promo-spec-sheet.pdf", publicDisplay: true },
      { id: "ardhi-yfe380-operator-instruction-manual-202609", title: "Operator Manual", description: "Manufacturer-provided operating and safety manual covering machine components, controls, preparation, attachments, driving, storage, maintenance, specifications, and support.", source: "Shandong Infront Machinery Group", revision: "Manufacturer", verificationStatus: "verified", dateReceived: "September 2026", downloadName: "SP-ARDHI-26-YFE380-Operator-Instruction-Manual.pdf", kind: "manual", url: "/equipment/documents/sp-ardhi-26/yfe380-operator-instruction-manual.pdf", publicDisplay: true },
    ], serviceHistory: [],
    timeline: [
      { id: "ardhi-commissioned-20261202", occurredAt: "2026-12-02", kind: "status", title: "Commissioned · ready for customer work", detail: "Owner-confirmed: SP-ARDHI-26 is fully commissioned and ready to receive work. Rental availability has not been announced.", publicDisplay: true },
      { id: "ardhi-inspection-passed-20261116", occurredAt: "2026-11-16", kind: "status", title: "Inspection passed · commissioning approved", detail: "Owner-reported fleet milestone: SP-ARDHI-26 passed inspection and is approved for commissioning. The general-purpose bucket and pallet forks are tested, and the November 8 thrown track has been reinstalled with the repair reported complete. The 42-inch grapple has verified hydraulic connection and jaw operation while its quick-attach mechanical locking remains on a separate hold. Approval authorizes commissioning; completion sign-offs continue per the public checklist.", publicDisplay: true },
      ardhiDeliveryEvent,
      ardhiUnboxingEvent,
      ardhiFirstStartEvent,
      ...ardhiCommissioningEvents,
      // The supplier intentionally created two linked Alibaba order groups for staged payments on this one SP-ARDHI-26 acquisition; they do not represent two machines.
      { id: "ardhi-procurement-opened", occurredAt: "2026-07-15", kind: "purchase", title: "Alibaba Procurement Opened", detail: "Two linked marketplace order groups were created to support staged payments for one SP-ARDHI-26 acquisition.", publicDisplay: true },
      { id: "ardhi-proforma-approved", occurredAt: "2026-07-16", kind: "purchase", title: "Configuration and Proforma Invoice Approved", detail: "Signed proforma invoice YF260716 established the YF380 configuration and $3,990 DDP commercial baseline, including export crate packaging and transportation.", publicDisplay: true },
      { id: "ardhi-payment-stage-one", occurredAt: "2026-07-16", kind: "purchase", title: "First Staged Acquisition Payment", detail: "$1,000 public payment stage completed.", publicDisplay: true },
      { id: "ardhi-payment-stage-two", occurredAt: "2026-07-23", kind: "purchase", title: "Second Staged Acquisition Payment", detail: "$990 public payment stage completed, closing the first intentionally split payment group.", publicDisplay: true },
      { id: "ardhi-payment-stage-three", occurredAt: "2026-08-06", kind: "purchase", title: "Third Staged Acquisition Payment", detail: "$1,000 public payment stage completed, opening the second intentionally split payment group.", publicDisplay: true },
      { id: "ardhi-completed-build", occurredAt: "2026-08-18", kind: "factory-build", milestone: "completed-build", title: "Latest Factory Update · August 2026", detail: "Completed SP-ARDHI-26 build documented with finished RAL 6018 green and black paint, SmashPro branding, bucket, and branded pallet forks.", publicDisplay: true },
      { id: "ardhi-final-payment-completed", occurredAt: "2026-08-20", kind: "purchase", milestone: "final-payment", title: "Final Successful Payment", detail: "$1,269 public payment stage completed after configuration and completion evidence was reviewed.", publicDisplay: true, photos: [], videos: [] },
      { id: "ardhi-shipping-phase-started", occurredAt: "2026-08-21", kind: "status", title: "Shipping Phase Started", detail: "Manufacturer shipping-preparation photos received. The unit is now progressing through outbound freight preparation.", publicDisplay: true },
      { id: "ardhi-purchase-protection", occurredAt: "2026-08-31", kind: "purchase", title: "Marketplace Purchase Protection Documented", detail: "Alibaba displayed Covered on-site service for one year with free replacement parts and an after-delivery request path. This protection remains separate from the factory warranty.", publicDisplay: true },
      { id: "ardhi-delivered-to-freight-forwarder", occurredAt: "2026-09-02", kind: "delivery", milestone: "freight-forwarder", title: "Delivered to Freight Forwarder", detail: "Machine transferred from Shandong Infront Machinery factory to export freight forwarding warehouse.", publicDisplay: true, photos: [], videos: [] },
      { id: "ardhi-export-crate-scheduled", occurredAt: "2026-09-02", kind: "status", milestone: "export-crate", title: "Factory Departure Documented", detail: "The sealed wooden export crate was documented leaving the factory on a truck before container loading.", publicDisplay: true, photos: [], videos: [image("sp-ardhi-26-factory-departure-2026-09-02.mp4")] },
      { id: "ardhi-export-container-loaded", occurredAt: "2026-09-02", kind: "status", milestone: "container-loaded", title: "Consolidated Container Loading Reported", detail: "The supplier-provided freight-forwarder record reports consolidated-container loading at 09:42:48 local record time. ISO container and bill-of-lading identifiers remain pending.", publicDisplay: true, photos: [], videos: [] },
      { id: "ardhi-export-customs-released", occurredAt: "2026-09-02", kind: "status", milestone: "customs-released", title: "Chinese Export Customs Released", detail: "The supplier-provided freight-forwarder record reports domestic export-customs release at 18:07:41 local record time.", publicDisplay: true, photos: [], videos: [] },
      { id: "ardhi-ocean-departure-reported", occurredAt: "2026-09-07", kind: "status", milestone: "ocean-transit", title: "Ocean Departure Reported", detail: "The freight-forwarder tracking record reports departure aboard EVER MAX voyage 1374-016E and an estimated port arrival of October 5, 2026 local time. Public vessel schedules reviewed September 26 independently corroborate the vessel/voyage rotation through Yantian, Panama and Savannah, while carrier/BOL/container confirmation tying this cargo to that vessel and confirming the discharge port remains pending.", publicDisplay: true, photos: [], videos: [] },
      { id: "ardhi-factory-build", kind: "factory-build", title: "Factory build documented", detail: "Assembly, powertrain, hydraulic, and factory test media recorded.", publicDisplay: true },
    ],
    media: [
      { id: "ardhi-pallet-fork-test", title: "Pallet fork testing", kind: "video", url: image("sp-ardhi-26-pallet-fork-test.mp4"), description: "Production testing with the pallet fork attachment." },
      { id: "ardhi-test", title: "Factory testing", kind: "video", url: image("sp-ardhi-26-factory-test.mp4") },
      { id: "ardhi-build", title: "Factory build", kind: "video", url: image("sp-ardhi-26-factory-build-walkaround.mp4") },
      { id: "ardhi-factory-departure-video-20260902", title: "Factory departure documented", kind: "video", role: "build", url: image("sp-ardhi-26-factory-departure-2026-09-02.mp4"), publishedAt: "2026-09-02", description: "The sealed wooden export crate leaving the factory on a truck before container loading." },
      { id: "ardhi-short-dm58h2mkoj0", title: "ARDHI field update | YouTube Short", kind: "youtube", role: "short", url: "https://www.youtube.com/shorts/DM58h2mkOj0", description: "Owner-supplied ARDHI YouTube Short. Content classification and commissioning claims pending editorial review." },
    ], scores: { documentation: 0, maintenance: 0 }, valuation: { currency: "USD", status: "pending" },
    capabilities: ["Earthmoving and grading", "Loading and unloading", "Pallet handling", "Tight-access work", "Attachment-powered work"],
    capabilityIds: ["compact_access", "material_handling", "grading", "lifting", "landscape", "cleanup", "pallet_handling"], attachmentIds: ["bucket", "pallet_forks"],
    idealUses: ["Landscape installation", "Property cleanup", "Residential access", "Material staging", "Site preparation"],
    restrictions: ["Fully commissioned and ready for customer work (owner-confirmed December 2, 2026). Each job gets its own estimate.", "Rental availability has not been announced.", "Operator eligibility, transport, site access, and attachment approval must be confirmed before use."],
    gallery: [
      ...ardhiDeliveryPhotos,
      ...ardhiUnboxingPhotos,
      { id: "ardhi-shipping-hydraulics", src: image("sp-ardhi-26-shipping-2026-08-21-01.png"), alt: "Front-left view of SP-ARDHI-26 on a wooden shipping pallet with its bucket, auxiliary hydraulic couplers, tracks, and a yellow tool case visible", caption: "SP-ARDHI-26 staged on its wooden pallet with the bucket and auxiliary hydraulic connections visible.", capturedAt: "2026-08-21", width: 1366, height: 1024, group: "shipping" },
      { id: "ardhi-shipping-front", src: image("sp-ardhi-26-shipping-2026-08-21-02.png"), alt: "Front view of SP-ARDHI-26 positioned on a wooden pallet in the factory staging area beside shipping-crate panels", caption: "Front view of the machine positioned on its pallet in the factory staging area.", capturedAt: "2026-08-21", width: 1024, height: 1366, group: "shipping" },
      { id: "ardhi-shipping-pallet-blocking", src: image("sp-ardhi-26-shipping-2026-08-21-03.png"), alt: "Close view beneath SP-ARDHI-26 showing the black steel undercarriage secured against wooden pallet blocking during shipping preparation", caption: "Undercarriage and wooden pallet blocking documented during shipping preparation.", capturedAt: "2026-08-21", width: 1366, height: 1024, group: "shipping" },
      { id: "ardhi-factory-departure-video-20260902", src: image("sp-ardhi-26-factory-departure-2026-09-02.mp4"), poster: image("sp-ardhi-26-factory-departure-poster-2026-09-02.jpg"), alt: "Video of the sealed SP-ARDHI-26 export crate leaving the factory on a truck", caption: "The authentic factory-departure record, trimmed to the crate moving away on the truck.", kind: "video", capturedAt: "2026-09-02", width: 540, height: 960, group: "export" },
      { src: image("sp-ardhi-26-completed-build-attachments.jpg"), alt: "SP-ARDHI-26 completed factory build with bucket and branded pallet forks", caption: "SP-ARDHI-26 completed factory build with bucket and branded pallet forks", group: "completed-machine" },
      { id: "ardhi-finish-profile", src: image("sp-ardhi-26-left-side-profile.jpg"), alt: "SP-ARDHI-26 factory body panels finished in high-gloss RAL 6018 green", caption: "SP-ARDHI-26 left-side profile in RAL 6018 green and black", group: "completed-machine" },
      { id: "ardhi-branding-detail", src: image("sp-ardhi-26-control-panel.jpg"), alt: "Factory-applied SmashPro branding and controls on the completed SP-ARDHI-26", caption: "SP-ARDHI-26 control panel with factory-applied SmashPro branding", group: "branding" },
      { src: image("sp-ardhi-26-right-side-profile.jpg"), alt: "SP-ARDHI-26 right-side profile showing tracks and loader arms", caption: "SP-ARDHI-26 right-side profile showing tracks and loader arms", group: "completed-machine" },
      { src: image("sp-ardhi-26-rear-branding-and-controls.jpg"), alt: "Rear view of SP-ARDHI-26 showing its control station, tracks, protective grille, and SmashPro branding", caption: "SP-ARDHI-26 rear branding and control station", group: "branding" },
      { src: image("sp-ardhi-26-factory-side-profile.png"), alt: "SP-ARDHI-26 factory side profile", caption: "Factory side profile", group: "factory" },
      { id: "ardhi-front-work-lights", src: image("sp-ardhi-26-front-work-lights.png"), alt: "Factory-installed front LED work lights illuminated on SP-ARDHI-26", caption: "Front branding and illuminated work lights", group: "branding" },
      { src: image("sp-ardhi-26-bucket-branding.png"), alt: "SP-ARDHI-26 bucket branding", caption: "Bucket branding", group: "branding" },
      { src: image("sp-ardhi-26-power-outlet-detail.jpg"), alt: "Close view of the labeled 12-volt 120-watt power outlet on SP-ARDHI-26", caption: "12-volt 120-watt power outlet detail", group: "completed-machine" },
      { src: image("sp-ardhi-26-factory-assembly-floor.jpg"), alt: "SP-ARDHI-26 on the factory assembly floor with technicians working on nearby compact loaders", caption: "Factory assembly floor", group: "assembly" },
      { src: image("sp-ardhi-26-powertrain-installation.jpg"), alt: "SP-ARDHI-26 powertrain installation", caption: "Powertrain installation", group: "assembly" },
      { id: "ardhi-hydraulic-system-progress", src: image("sp-ardhi-26-hydraulic-system-installation.jpg"), alt: "Open SP-ARDHI-26 engine compartment showing the factory-installed hydraulic system", caption: "Hydraulic system", group: "hydraulics" },
      { src: image("sp-ardhi-26-pallet-fork-test.mp4?v=h264-20260807"), alt: "SP-ARDHI-26 testing the pallet fork attachment", caption: "Pallet fork testing", kind: "video", group: "testing" },
      { src: image("sp-ardhi-26-factory-test.mp4"), alt: "SP-ARDHI-26 factory testing video", caption: "Factory testing", kind: "video", group: "testing" },
      { src: image("sp-ardhi-26-factory-build-walkaround.mp4"), alt: "SP-ARDHI-26 factory build video", caption: "Factory build", kind: "video", group: "assembly" },
      ardhiPortArrivalPhoto,
    ], requirements: [{ title: "Eligibility", detail: "Contractor approval and account eligibility may be required." }, { title: "Documentation", detail: "Insurance, certification, and rental terms may apply." }],
  },
  {
    showroomGroup: "field-fleet", showroomOrder: 2, slug: "sp-mzigo-26", publicPath: "/sp-mzigo-26.html", fleetId: "SP-MZIGO-26E", name: "SP-MZIGO-26E", category: "Electric Remote-Controlled Material Carrier",
    showroomCard: {"name": "Mzigo", "role": "Material transport", "specLabels": ["Manufacturer plate rated load", "Drive configuration"], "imageLabel": "Custom concept artwork"},
    cardMedia: {"src": "/equipment/images/sp-mzigo-26e-showroom-custom-v1.png", "width": 1586, "height": 992, "alt": "Custom MZIGO electric carrier with raised green dump bed in a dark workshop; AI-generated promotional artwork", "mediaType": "promotional_artwork", "evidenceClass": "concept_or_identity_art", "productionEvidence": false, "factoryEvidence": false, "fieldEvidence": false, "public": true},
    meaning: "“Mzigo” means load, cargo, or freight in Swahili.", slogan: "Move the Earth. Move the Load.", overview: `${mzigoStatusLabel}. SmashPro Fleet’s zero-emission intelligent material carrier, built for modern contractors who need quieter operation, remote-controlled precision, lower maintenance, and professional performance around homes and active job sites.`,
    capabilityStatement: "Electric material transport with zero tailpipe emissions, quiet operation, and remote-controlled precision.", heroImage: mzigoPromotionalArtwork.src, heroMedia: mzigoPromotionalArtwork, status: "fleet-build", statusLabel: mzigoStatusLabel, statusDetail: mzigoStatusDetail,
    identity: { passportId: "SPP-2026-0002", model: "SP-MZIGO-26E", factoryModel: "K600", serialNumberPublic: "QLUP202609010001", edition: "Founders Edition", finish: "SmashPro Custom Green", assetClass: "Remote-controlled material carrier", powertrain: "Electric 4WD", modelYear: 2026, operatingHours: 0 },
    specifications: specs([
      ["Platform", "K600", "Identity", "Physical manufacturer plate photographed October 6, 2026"], ["Fleet ID", "SP-MZIGO-26E", "Identity", "SP-MZIGO-26E Equipment Passport"], ["Manufacturer", "Shandong Kylin Heavy Industry Machinery Co., Ltd.", "Identity", "SP-MZIGO-26E Equipment Passport"], ["Machine type", "Electric remote-controlled material carrier", "Configuration"],
      ["Drive configuration", "4WD electric", "Configuration", "SP-MZIGO-26E Equipment Passport"], ["Operation", "Remote control", "Controls", "SP-MZIGO-26E Equipment Passport"], ["Remote control range", "Up to 600 m", "Controls", "SP-MZIGO-26E Equipment Passport"],
      ["Battery", "48V 20Ah × 2 (lead-acid)", "Powertrain", "SP-MZIGO-26E Equipment Passport"], ["Motor", "Dual brushless motors", "Powertrain", "SP-MZIGO-26E Equipment Passport"], ["Motor output", "2 × 500 W", "Powertrain", "SP-MZIGO-26E Equipment Passport"], ["Charging", "Standard U.S. plug requested, confirmed by factory", "Powertrain", "SP-MZIGO-26E Equipment Passport"], ["Battery runtime", "Approximately 8–10 hours, terrain- and workload-dependent", "Powertrain", "SP-MZIGO-26E Equipment Passport"],
      ["Dump bed", "Hydraulic electric dump", "Hydraulic system", "SP-MZIGO-26E Equipment Passport"],
      ["Payload", "Earlier supplier-stated: 500 kg (approximately 1,100 lb); see physical plate rating", "Capacity", "Historical supplier configuration; discrepancy not explained"], ["Manufacturer plate rated load", "750 kg", "Capacity", "Physical KYLIN plate photographed 2026-10-06"], ["Vehicle weight", "320 kg (plate)", "Capacity", "Physical KYLIN plate photographed 2026-10-06"], ["Manufacturer serial number", "QLUP202609010001", "Identity", "Physical KYLIN plate photographed 2026-10-06"], ["Production year", "2026", "Identity", "Physical KYLIN plate photographed 2026-10-06"],
      ["Maximum speed", "0–10 km/h (6.2 mph), adjustable", "Performance", "SP-MZIGO-26E Equipment Passport"], ["Maximum climbing grade", "30°", "Performance", "SP-MZIGO-26E Equipment Passport"],
      ["Ground clearance", "260 mm (10.24 in)", "Dimensions", "SP-MZIGO-26E Equipment Passport"], ["Overall length", "1,170 mm (46.06 in)", "Dimensions", "SP-MZIGO-26E Equipment Passport"], ["Overall width", "820 mm (32.28 in)", "Dimensions", "SP-MZIGO-26E Equipment Passport"], ["Overall height", "870 mm (34.25 in)", "Dimensions", "SP-MZIGO-26E Equipment Passport"], ["Cargo bed dimensions", "1,170 × 780 × 300 mm (46.06 × 30.71 × 11.81 in)", "Dimensions", "SP-MZIGO-26E Equipment Passport"],
      ["Factory finish", "SmashPro Custom Green", "Finish", "SP-MZIGO-26E Equipment Passport"],
    ]).map(spec => ({ ...spec, confirmed: mzigoObservedSpecLabels.has(spec.label) })),
    factoryUpdate: mzigoFactoryUpdate,
    factoryOptions: [
      { id: "mzigo-black-wheels", name: "Black wheel finish", description: "Black wheel finish installed on the Founders Edition.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "sp-mzigo-26e-black-wheel-drive-motor-2026-09-14" },
      { id: "mzigo-black-battery-boxes", name: "Black battery boxes", description: "Two black service-access battery enclosures installed beneath the dump body.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "sp-mzigo-26e-black-battery-boxes-hydraulic-power-unit-2026-09-14" },
      { id: "mzigo-brand-identity", name: "SmashPro branding and fleet decals", description: "Custom SmashPro identity graphics installed on the green cargo body and controls.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "sp-mzigo-26e-build-approved-left-profile-2026-09-15" },
      { id: "mzigo-qr-identity", name: "Equipment Passport QR panel", description: "QR identity panel retained on the completed machine.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "sp-mzigo-26e-build-approved-left-profile-2026-09-15" },
      { id: "mzigo-tie-down-anchors", name: "Tie-down anchors", description: "Added securement hardware documented in the post-revision factory evidence.", publicDisplay: true, installationSource: "factory", evidenceMediaId: "sp-mzigo-26e-tie-down-anchor-detail-2026-09-14" },
    ], upgrades: [
      { id: "mzigo-gps", name: "GPS Asset Tracking", category: "Command", description: "Planned location and fleet-security system.", imageUrls: [], status: "planned", tags: ["gps"] },
      { id: "mzigo-telemetry", name: "Fleet Telemetry", category: "Command", description: "Planned connected fleet telemetry system.", imageUrls: [], status: "planned", tags: ["fleet telemetry"] },
      { id: "mzigo-work-lights", name: "Additional LED Work Lights", category: "Lighting", description: "Planned equipment lighting upgrade.", imageUrls: [], status: "planned", tags: ["work lights"] },
      { id: "mzigo-qr", name: "Equipment QR Identification", category: "Identity", description: "Factory-installed QR identity panel linked to the permanent equipment record.", imageUrls: [image("sp-mzigo-26e-build-approved-left-profile-2026-09-15.jpg")], status: "installed", installedBy: "Shandong Kylin Heavy Industry Machinery Co., Ltd.", tags: ["qr identification"] },
      { id: "mzigo-battery", name: "Enhanced Battery Options", category: "Powertrain", description: "Planned battery capacity or runtime upgrade.", imageUrls: [], status: "planned", tags: ["battery upgrade"] },
    ], packageRules: standardPackageRules,
    attachments: [{ id: "mzigo-bed", name: "Hydraulic dump bed", category: "Material handling", status: "installed" }, { id: "mzigo-recovery", name: "Recovery and towing accessories", category: "Fleet support", status: "planned" }],
    includedItems: [
      { id: "mzigo-remote-controller", name: "Remote controller", category: "accessory" }, { id: "mzigo-toolbox", name: "Toolbox", category: "accessory" }, { id: "mzigo-manual", name: "English user manual", category: "accessory" },
      { id: "mzigo-chargers", name: "Battery chargers (×2)", category: "accessory" }, { id: "mzigo-remote-batteries", name: "Remote control batteries", category: "accessory" },
      { id: "mzigo-drive-shaft", name: "Spare drive shaft", category: "spare-part" }, { id: "mzigo-spare-tire", name: "Spare tire", category: "spare-part" },
    ],
    documents: [], serviceHistory: [], timeline: [
      { id: "mzigo-deposit", kind: "purchase", title: "Deposit recorded", detail: "The procurement record confirms a deposit was paid. Its amount and date, the machine price and remaining payment terms are not documented publicly.", publicDisplay: true },
      { id: "mzigo-passport-published", occurredAt: "2026-08-20", kind: "status", title: "Equipment passport published", detail: "A permanent public record connects the recorded K600 platform with the SP-MZIGO-26E fleet identity.", publicDisplay: true },
      { id: "mzigo-assembly-evidence", occurredAt: "2026-08-31", kind: "media", title: "Chassis assembly documented", detail: "Two factory photographs and an assembly video record the chassis, electric drive hardware and battery packaging before final body assembly.", publicDisplay: true },
      { id: "mzigo-factory-build", kind: "factory-build", title: "Factory build in progress", detail: "Deposit paid, production started, and SmashPro custom green finish and branding approved for SP-MZIGO-26E.", publicDisplay: true },
      { id: "mzigo-factory-complete", occurredAt: "2026-09-09", kind: "factory-build", title: "Factory build complete", detail: "SmashPro green finish, branding, raised hydraulic bed and powered work lights were documented. At this dated update, pre-shipment verification was current; the September 15 approval record supersedes that status.", publicDisplay: true },
      { id: "mzigo-approved-revisions", occurredAt: "2026-09-14", kind: "factory-build", title: "Requested build revisions documented", detail: "Factory photographs record black wheels, black battery boxes, tie-down hardware and service access beneath the raised dump body.", publicDisplay: true, photos: [image("sp-mzigo-26e-raised-bed-engineering-overview-2026-09-14.jpg"), image("sp-mzigo-26e-raised-bed-drive-system-overview-2026-09-14.jpg"), image("sp-mzigo-26e-tie-down-anchor-detail-2026-09-14.jpg"), image("sp-mzigo-26e-black-battery-boxes-hydraulic-power-unit-2026-09-14.jpg"), image("sp-mzigo-26e-black-wheel-drive-motor-2026-09-14.jpg")] },
      { id: "mzigo-build-approved", occurredAt: "2026-09-15", kind: "status", title: "Quality inspection passed and build approved", detail: "The supplied production status records quality inspection passed and SmashPro build approval. This is the completed historical build milestone; shipping preparation requires separate evidence.", publicDisplay: true, photos: [image("sp-mzigo-26e-build-approved-left-profile-2026-09-15.jpg")], milestone: "completed-build" },
      { id: "mzigo-final-payment", occurredAt: mzigoFinalPayment.completedAt, kind: "purchase", milestone: "final-payment", title: "Final payment completed", detail: mzigoFinalPayment.summary, publicDisplay: true },
      { id: "mzigo-nameplate", occurredAt: "2026-10-06", kind: "status", title: "Physical manufacturer identity documented", detail: "KYLIN plate confirms K600, serial QLUP202609010001, 750 kg rated load, 320 kg vehicle weight and production year 2026. Earlier supplier-stated 500 kg remains historical; the reason for the difference is not documented. Plate evidence is not field validation.", publicDisplay: true },
      { id: "mzigo-packing", occurredAt: "2026-10-06", kind: "status", milestone: "export-crate", title: "Accessories and export crating documented", detail: "Timestamped photographs document the controller, chargers/plugs, paperwork, toolkit, spare wheel, skid and crate assembly. The closed-crate original is retained privately because its warehouse contact label is visible. Crate completion does not establish export inspection, customs clearance or vessel loading.", publicDisplay: true },
      { id: "mzigo-qingdao-staging", occurredAt: "2026-10-07", kind: "status", title: "Qingdao warehouse staging reported", detail: "Supplier communication relayed with the October 7 evidence batch states that the machine is already in the warehouse at Qingdao Port. This is supplier-reported export staging, not independently geolocated photography or confirmed sea departure. Freight booking and sailing evidence remain pending.", publicDisplay: true },
      { id: "mzigo-customs-cleared", occurredAt: "2026-12-15", kind: "status", milestone: "customs-released", title: "U.S. arrival and customs clearance confirmed", detail: "SmashPro confirmed on December 15, 2026 that SP-MZIGO-26E has arrived in Savannah, Georgia and cleared U.S. customs. The date is the confirmation date, not the release time. At that time carrier, tracking and delivery appointment were pending.", publicDisplay: true },
      { id: "mzigo-delivery-scheduled", occurredAt: "2026-12-16", kind: "status", title: "Delivery scheduled for Friday, December 18", detail: "The owner confirmed that ABF Freight will deliver SP-MZIGO-26E to Hopkins, South Carolina on Friday afternoon, December 18, 2026. Mothership's December 16 confirmation email corroborates the date. The email and tracking identifiers stay in private records. The machine's current position is not published, and no exact delivery hour is set. Delivery is not complete until it is received and signed for.", publicDisplay: true },
      { id: "mzigo-current", occurredAt: mzigoStatusAsOf, kind: "status", title: "Current status", detail: `${mzigoStatusLabel}. ${mzigoStatusDetail}`, publicDisplay: true },
    ], media: [],
    scores: { documentation: 0, maintenance: 0 }, valuation: { currency: "USD", status: "pending" },
    capabilities: ["Fully Electric", "Zero Tailpipe Emissions", "Quiet Operation", "Remote Controlled", "Built for Job Sites", "Ideal Around Homes"], idealUses: ["Landscape materials", "Property cleanup", "Construction support", "Residential-friendly hauling", "Material staging", "Indoor-capable work where site rules permit"],
    capabilityIds: ["material_handling", "landscape", "cleanup"], attachmentIds: ["dump_bed"],
    restrictions: ["Rental availability has not been announced.", "Documented specifications are recorded in the SmashPro Equipment Passport; K600 and the 750 kg plate load are photographed; other performance figures, operating limits and field validation remain pending.", "Indoor operation requires site-specific approval and compliance with all applicable safety, access, and ventilation requirements."],
    partners: [{ id: "mzigo-kylin-factory-collaboration", brand: "Shandong Kylin Heavy Industry Machinery Co., Ltd.", category: "Factory / OEM", relationship: "Founders Edition build collaborator", description: "Factory partner for the K600 platform, SmashPro finish, branding, wheel, battery-box and tie-down revisions documented for SP-MZIGO-26E.", status: "completed", storyUrl: "#oem-collaboration" }],
    gallery: [{ id: "sp-mzigo-26e-earlier-concept", src: image("sp-mzigo-26e-hero.png"), alt: "Earlier SP-MZIGO-26E electric material carrier concept artwork", caption: "Earlier SmashPro electric fleet concept · not factory evidence", approvedChannels: ["passport"] }, ...mzigoAugustFactoryUpdate.images.map(media => ({ ...media, group: "assembly" as const, evidenceCategory: "factory-progress" as const, approvedChannels: ["passport", "equipment-gallery"] as GalleryImage["approvedChannels"] })), { ...mzigoAugustFactoryUpdate.video, kind: "video", group: "assembly", capturedAt: "2026-08-31", evidenceCategory: "factory-progress", approvedChannels: ["passport", "equipment-gallery"] as GalleryImage["approvedChannels"] }, ...mzigoFactoryGallery], requirements: [{ title: "Eligibility", detail: "Contractor approval and account eligibility may be required." }, { title: "Inspection", detail: "Checkout and return inspections will apply when rental access launches." }],
  },
  umbaEquipment,
  liftmateEquipment,
  hudumaEquipment,
  bebaUtilityEquipment,
];

export const equipmentByPath = new Map(equipment.map((item) => [item.publicPath, item]));
