export type EquipmentStatus = "commissioning" | "fleet-build" | "shipping" | "planned" | "request-only";
export type EquipmentShowroomGroup = "field-fleet" | "trailers-transport" | "fabrication";
export type RecordVisibility = "public" | "private";
export type TimelineKind = "factory-build" | "purchase" | "delivery" | "upgrade" | "maintenance" | "attachment" | "media" | "rental" | "revenue" | "hours" | "state" | "status";

export interface EquipmentSpecification { id?: string; groupId?: string; label: string; value: string; confirmed: boolean; group?: string; source?: string; sortOrder?: number; }
export type GalleryGroup = "factory" | "assembly" | "branding" | "hydraulics" | "testing" | "completed-machine" | "export" | "shipping" | "arrival" | "delivery" | "commissioning" | "jobs" | "maintenance";
export type EvidenceCategory = "exterior" | "interior" | "hydraulics" | "electrical" | "controls" | "branding" | "factory-progress" | "qc" | "shipping";
export type MediaPublicationChannel = "passport" | "equipment-gallery" | "marketing-library" | "product-brochure" | "social-media" | "launch-timeline" | "qr-pages";
export interface GalleryImage { id?: string; src: string; alt: string; caption: string; kind?: "image" | "video"; poster?: string; capturedAt?: string; width?: number; height?: number; group?: GalleryGroup; evidenceCategory?: EvidenceCategory; approvedChannels?: MediaPublicationChannel[]; }
export interface FactoryUpdateStep { label: string; status: "completed" | "current" | "upcoming"; }
export interface FactoryUpdate {
  date: string;
  heading: string;
  description: string[];
  images: GalleryImage[];
  video: GalleryImage;
  timeline: FactoryUpdateStep[];
}
export interface RentalRequirement { title: string; detail: string; }
export interface FactoryFinish { paintColor: string; colorStandard: string; coatingProcess: string; factoryCure: string; summary: string; }
export interface FactoryOption { id: string; name: string; description: string; publicDisplay: boolean; installationSource: "factory"; evidenceMediaId?: string; evidenceObjectPosition?: string; }
export interface EquipmentUpgrade {
  id: string; name: string; category: string; description: string; installDate?: string; installedBy?: string; vendor?: string;
  estimatedAddedValue?: number; youtubeUrl?: string; imageUrls: string[]; vendorUrl?: string; warranty?: string;
  status: "planned" | "ordered" | "in-transit" | "installed" | "removed"; notes?: string; tags: string[];
}
export interface PackageRule { id: string; packageName: string; description: string; requiredTags: string[]; }
export interface CalculatedPackage { id: string; name: string; description: string; qualifyingUpgradeIds: string[]; }
export interface EquipmentAttachment { id: string; name: string; category: string; status: "installed" | "available" | "planned" | "ordered" | "removed"; addedAt?: string; description?: string; }
export interface IncludedItem { id: string; name: string; category: "accessory" | "spare-part"; }
export interface EquipmentDocument { id: string; title: string; kind: "manual" | "brochure" | "spec-sheet" | "warranty" | "invoice" | "receipt" | "other"; description?: string; source?: string; revision?: string; verificationStatus?: "verified" | "pending"; dateReceived?: string; downloadName?: string; url?: string; publicDisplay: boolean; }
export interface ServiceRecord { id: string; performedAt: string; serviceType: string; summary: string; provider?: string; operatingHours?: number; status: "completed" | "scheduled"; }
export interface TimelineEvent { id: string; occurredAt?: string; kind: TimelineKind; title: string; detail?: string; publicDisplay: boolean; photos?: string[]; videos?: string[]; notes?: string; milestone?: "first-machine" | "first-rental" | "first-100-hours" | "first-revenue" | "first-state" | "first-youtube" | "first-major-upgrade" | "completed-build" | "final-payment" | "freight-forwarder" | "export-crate" | "container-loaded" | "customs-released" | "ocean-transit" | "500-hours" | "1000-hours"; }
export interface MediaRecord { id: string; title: string; kind: "image" | "video" | "youtube"; role?: "installation" | "walkaround" | "review" | "maintenance" | "short" | "build"; url: string; publishedAt?: string; description?: string; upgradeId?: string; }
export interface EquipmentHeroMedia {
  src: string; srcSet?: string; width: number; height: number; alt: string;
  mediaType: "promotional_artwork" | "documentary_photo" | "dealer_listing";
  evidenceClass: "concept_or_identity_art" | "factory_evidence" | "production_evidence" | "field_evidence" | "dealer_reference";
  productionEvidence: boolean; factoryEvidence: boolean; fieldEvidence: boolean; public: boolean;
}
export interface PassportScores { documentation: number; maintenance: number; }
export interface PublicValuation { amount?: number; currency: "USD"; calculatedAt?: string; status: "current" | "pending"; }
export interface EquipmentIdentity { passportId: string; model: string; factoryModel?: string; edition: string; finish?: string; serialNumberPublic?: string; assetClass: string; powertrain?: string; modelYear?: number; fleetEntryDate?: string; operatingHours?: number; }
export interface EquipmentShippingStatus { status: string; vessel: string; voyage: string; nextMilestone: string; estimatedArrival: string; trackingReference?: string; }
export interface EquipmentShippingRouteStep { label: string; status: "completed" | "current" | "upcoming"; }
export interface EquipmentLifecycleMilestone { id: string; label: string; status: "completed" | "current" | "upcoming"; date?: string; photos: string[]; videos: string[]; notes?: string; }
export interface EquipmentFleetStat { label: string; value: string; detail?: string; }
export interface EquipmentLogisticsGraphic { id: string; title: string; eyebrow: string; description: string; src: string; alt: string; caption: string; width: number; height: number; sourceNote?: string; }
export type EquipmentPartnerStatus = "prospect" | "contacted" | "discussing" | "confirmed" | "active" | "completed" | "declined";
export interface EquipmentPartner {
  id: string; brand: string; category: string; relationship: string; description: string; status: EquipmentPartnerStatus;
  logo?: string; website?: string; storyUrl?: string;
}

export interface CommissioningRecord {
  materials: { material: string; status: string }[];
  enclosureStatus: string; modificationStatus: string; maintenanceStatus: string;
}

export interface EquipmentPublicRuntime {
  label: string;
  verifiedRuntimeMinutes?: number;
  verifiedRuntimeHours?: number;
  verifiedRuntimeSource?: string;
  verifiedRuntimeRecordedAt?: string;
  verifiedBaselineMinutes: number;
  verifiedBaselineHours: number;
  verifiedBaselineSource: string;
  verifiedBaselineRecordedAt?: string;
  additionalRuntimeStatus: string;
  trackingStatus: string;
  endpoint?: string;
}

export interface Equipment {
  manufacturer?: string; operationalAssetId?: string; division?: string; showroomGroup: EquipmentShowroomGroup; showroomOrder: number; commissioning?: CommissioningRecord; publicRuntime?: EquipmentPublicRuntime;
  slug: string; publicPath: string; fleetId: string; name: string; category: string; pronunciation?: string; meaning: string; slogan: string;
  overview: string; capabilityStatement: string; heroImage: string; heroMedia?: EquipmentHeroMedia; cardMedia?: EquipmentHeroMedia;
  showroomCard?: { name?: string; role?: string; specLabels?: string[]; imageLabel?: string }; status: EquipmentStatus; statusLabel: string; statusDetail?: string; identity: EquipmentIdentity;
  specifications: EquipmentSpecification[]; factoryFinish?: FactoryFinish; factoryUpdate?: FactoryUpdate; factoryOptions: FactoryOption[]; upgrades: EquipmentUpgrade[];
  packageRules: PackageRule[]; attachments: EquipmentAttachment[]; includedItems: IncludedItem[]; documents: EquipmentDocument[]; serviceHistory: ServiceRecord[];
  timeline: TimelineEvent[]; media: MediaRecord[]; scores: PassportScores; valuation: PublicValuation;
  shippingStatus?: EquipmentShippingStatus; shippingRoute?: EquipmentShippingRouteStep[]; lifecycleMilestones?: EquipmentLifecycleMilestone[]; fleetStats?: EquipmentFleetStat[]; logisticsGraphics?: EquipmentLogisticsGraphic[]; passportExplanation?: string; partners?: EquipmentPartner[];
  capabilities: string[]; capabilityIds?: string[]; attachmentIds?: string[]; attachmentPlateStandards?: string[]; idealUses: string[]; restrictions: string[]; gallery: GalleryImage[]; requirements: RentalRequirement[];
  /** Equipment Identity graphics record (OVIS-01); references and approval state only. */
  graphics?: EquipmentGraphicsRecord;
}

export type AttachmentPassportStatus = "documented" | "selected" | "ordered" | "in-transit" | "commissioning" | "active" | "retired" | "planned";
export interface AttachmentPlateRequirement {
  standard: string;
  label: string;
  geometryNotes?: string;
  latchNotes?: string;
  notes?: string;
}
export interface AttachmentHydraulicRequirement {
  circuit?: string;
  couplers?: string;
  couplerSize?: string;
  hoseSpec?: string;
  pressure?: string;
  flow?: string;
  cylinder?: string;
  notes?: string;
}
export interface AttachmentConstructionProfile {
  overallWidth?: string;
  finishedWeight?: string;
  jawOpening?: string;
  tineConstruction?: string;
  steelThickness?: string;
  cylinderProtection?: string;
  hingeServiceability?: string;
  visibilityNotes?: string;
}
export interface AttachmentProcurementProfile {
  unitPrice?: string;
  freight?: string;
  deliveredSubtotal?: string;
  taxOrFees?: string;
  stockStatus?: string;
  leadTime?: string;
  paymentStructure?: string;
  paymentMethods?: string[];
  warranty?: string;
  replacementParts?: string;
  serviceability?: string;
  finish?: string;
  branding?: string;
  pickupOption?: string;
  partnershipValue?: string;
}
export interface AttachmentFitmentChecklistItem {
  key: string;
  question: string;
  answer?: string;
  status: "confirmed" | "pending" | "not-applicable";
  source?: string;
}
export interface AttachmentFieldEvidence {
  id: string;
  title: string;
  description: string;
  status: "verified" | "pending";
  image?: string;
  imageAlt?: string;
  projectUrl?: string;
  evidenceDate?: string;
  wordpressMediaId?: number;
  category?: "Delivery" | "Equipment Overview" | "Manufacturer Identification" | "Mounting and Fitment";
  /** Lifecycle context at capture time, e.g. "Receiving · historical". Never the current status label. */
  lifecycleContext?: string;
  width?: number;
  height?: number;
}
export interface AttachmentReadinessItem {
  id: string;
  label: string;
  status: "completed" | "pending";
  /** Date the item was completed or confirmed; omit when no reliable date exists. */
  date?: string;
  /** Evidence basis, e.g. owner-reported or owner confirmation. */
  basis?: string;
}
export interface AttachmentCurrentState {
  /** Date the current status was confirmed (not necessarily the physical completion date). */
  confirmedAt: string;
  confirmationSource: string;
  note: string;
  /** Physical completion date when reliable evidence supports it; otherwise explained in completionDateNote. */
  completedAt?: string;
  completionDateNote?: string;
  evidenceBoundary: string;
  /** Remaining finish or maintenance tasks that do not reopen commissioning. */
  pendingTasks: { id: string; task: string; category: string }[];
}
export interface AttachmentUpgradeRecord {
  id: string;
  name: string;
  status: "planned" | "ordered" | "installed" | "removed";
  description: string;
  procurementDocument?: string;
  manufacturer?: string;
  partNumber?: string;
  quantity?: number;
  purchasedAt?: string;
  costs?: { subtotal: string; tax: string; shipping: string; total: string };
  specifications?: { label: string; value: string }[];
  fitmentRequirements?: string[];
  coatingPlan?: string;
  installationStatus?: string;
  fieldTestStatus?: string;
  milestones?: EquipmentLifecycleMilestone[];
  articleUrl?: string;
}
export interface AttachmentPassport {
  receiving?: {
    statusLabel: string;
    showroomStatusLabel: string;
    serialNumber: string;
    manufacturedAt: string;
    manufacturerJobId: string;
    nameplateMount: string;
    nameplateWeight: string;
    factoryTest: string;
    hostFleetId: string;
    freight: {
      carrier: string;
      finalMileCarrier: string;
      pro: string;
      shippedAt: string;
      deliveredAt: string;
      location: string;
      service: string;
      shipment: string;
    };
    currentState?: AttachmentCurrentState;
    timeline: { id: string; label: string; date?: string; detail: string; status: "completed" | "pending"; historical?: boolean }[];
    commissioningChecklist: AttachmentReadinessItem[];
    fieldUse: {
      eyebrow: string;
      title: string;
      date?: string;
      summary: string;
      boundary: string;
      articleUrl?: string;
      articleTitle?: string;
    };
    videoSlots: {
      id: string;
      title: string;
      status: "Video production pending" | "Field test pending";
      description: string;
      topics: string[];
      publication?: {
        video: import("./passportExperience").EquipmentVideo;
        thumbnail?: GalleryImage;
        duration?: string;
      };
    }[];
    manufacturerReference: GalleryImage;
  };
  fieldEvidence?: AttachmentFieldEvidence[];
  upgrades?: AttachmentUpgradeRecord[];
  passportId: string;
  assetTag: string;
  slug: string;
  publicPath: string;
  type: string;
  typeLabel: string;
  name: string;
  category: string;
  status: AttachmentPassportStatus;
  plateRequirement?: AttachmentPlateRequirement;
  hydraulicRequirement?: AttachmentHydraulicRequirement;
  construction?: AttachmentConstructionProfile;
  procurement?: AttachmentProcurementProfile;
  fitmentChecklist?: AttachmentFitmentChecklistItem[];
  verifiedFleetIds?: string[];
  manufacturer?: string;
  model?: string;
  description: string;
  capabilities: string[];
  width?: string;
  weight?: string;
  image?: string;
  imageAlt?: string;
  serviceUrl?: string;
  featured?: boolean;
  acquiredAt?: string;
  imageMetadata?: { wordpressMediaId: number; width: number; height: number; srcSet: string; caption: string };
  commissionedAt?: string;
  /** Equipment Identity graphics record (OVIS-01). Masters stay private; this records references and approval state only. */
  graphics?: EquipmentGraphicsRecord;
}

/** OVIS-01 approval states. Only "production-approved" may carry productionReady: true. */
export type EquipmentGraphicsApproval = "concept" | "proposed" | "revision-requested" | "owner-approved-design" | "production-approved";

export interface EquipmentGraphicsRecord {
  /** Governing standard, e.g. "OVIS-01". */
  standard: string;
  standardDoc: string;
  /** Graphic treatment name; never a separate passport identity. */
  treatment: string;
  artworkRevision: string;
  approval: EquipmentGraphicsApproval;
  productionReady: boolean;
  installed: boolean;
  /** Repository path of the placement / measurement register. */
  placementRegister: string;
  /** Placement IDs from the register, e.g. RB-EYE-L. */
  placementIds: string[];
  material: { film: string; laminate: string; colours: string; substrate: string };
  /** Private Drive / Creative Cloud location label. Master files are never committed. */
  mastersLocation: string;
  templateLibrary: string;
  specialistPartner?: string;
  openItems: string[];
}
