import type { FleetLifecycleStage } from "../components/FleetLifecycleProgress";

export const mzigoObservedSpecLabels = new Set(["Platform", "Manufacturer serial number", "Manufacturer plate rated load", "Vehicle weight", "Production year", "Fleet ID", "Manufacturer", "Machine type", "Drive configuration", "Operation", "Dump bed", "Factory finish"]);

export const mzigoRequests = [
  { title: "Bolt-on fenders and mud guards", status: "Future wishlist", detail: "No fender or mud-guard installation is documented on the Founders Edition." },
  { title: "Tow hitch and rated recovery hooks", status: "Future engineering", detail: "Installed tie-down anchors are not represented as rated recovery points. Hitch and recovery hardware require a controlled design and rating." },
  { title: "Lighting and underglow packages", status: "Future wishlist", detail: "Existing work lights are documented; expanded lighting packages remain future options." },
  { title: "Wheel, tire and accessory packages", status: "Future catalog", detail: "Wider tires and repeatable accessory packages remain unbuilt roadmap items." },
];

// Public-safe projection of the canonical procurement record; no invoice or card data.
export const mzigoFinalPayment = {
  status: "complete" as const,
  completedAt: "2026-10-01",
  evidenceId: "mzigo-final-payment-20261001",
  summary: "Final payment completed on October 1, 2026. The remaining machine balance is paid in full.",
};

export const mzigoPublicLocation = {
  label: "Savannah, Georgia · vessel at port, cargo release pending",
  verification: "Public port report for the vessel; unloading of this machine is not confirmed",
  observedAt: "2026-12-04",
  evidenceHref: "#shipping-evidence",
};

/** Date of the newest report used in mzigoStatusDetail. */
export const mzigoStatusAsOf = "2026-12-07";

export const mzigoLifecycle: FleetLifecycleStage[] = [
  { id: "build-approved", label: "Build Approved", status: "complete", progress: 100, href: "#history-mzigo-build-approved" },
  { id: "final-payment", label: "Final Payment", status: mzigoFinalPayment.status, progress: 100, href: "#history-mzigo-final-payment" },
  { id: "shipping-preparation", label: "Packing Preparation", status: "complete", progress: 100, href: "#mzigo-archive-export-journey" },
  { id: "wooden-crate", label: "Wooden Crate", status: "complete", progress: 100, href: "#history-mzigo-packing" },
  { id: "port-arrival", label: "Qingdao Export Staging", status: "complete", progress: 100, href: "#history-mzigo-qingdao-staging" },
  { id: "freight-booking", label: "Freight Booked", status: "complete", progress: 100, href: "#shipping-evidence" },
  { id: "export-inspection", label: "Export Inspection", status: "pending", progress: 0, href: "#documents" },
  { id: "factory-departure", label: "Factory Handoff Record", status: "complete", progress: 100, href: "#shipping-evidence" },
  { id: "container-loading", label: "Container Loading", status: "pending", progress: 0, href: "#mzigo-archive-export-journey" },
  { id: "vessel-assignment", label: "Vessel Assignment", status: "complete", progress: 100, href: "#shipping-evidence" },
  { id: "ocean-departure", label: "Ocean Departure", status: "complete", progress: 100, href: "#mzigo-archive-export-journey" },
  { id: "ocean-tracking", label: "Ocean Transit", status: "current", progress: 70, href: "#mzigo-archive-export-journey" },
  { id: "us-arrival", label: "U.S. Arrival", status: "pending", progress: 0, href: "#mzigo-archive-delivery" },
  { id: "customs", label: "Customs", status: "pending", progress: 0, href: "#mzigo-archive-delivery" },
  { id: "delivery", label: "Delivery", status: "pending", progress: 0, href: "#mzigo-archive-delivery" },
  { id: "commissioning", label: "Commissioning", status: "pending", progress: 0, href: "#service" },
  { id: "field-validation", label: "Field Validation", status: "pending", progress: 0, href: "#service" },
];

const currentIndex = mzigoLifecycle.findIndex(stage => stage.status === "current");
export const mzigoCurrentStage = mzigoLifecycle[currentIndex].label;
export const mzigoNextStage = mzigoLifecycle[currentIndex + 1].label;
export const mzigoStatusLabel = `Shipped · ${mzigoCurrentStage.toLowerCase()}`;
// Vessel position is voyage context. It never completes U.S. Arrival: that stage needs a
// discharge or arrival record for this cargo, or physical receipt by SmashPro.
// Shipment references stay in private records and must not appear in public source.
export const mzigoStatusDetail = "The supplier confirmed departure on October 23, 2026 and named Savannah, Georgia as the destination port, with delivery onward to South Carolina. A public port report shows the vessel reached Savannah on December 3. On December 7 the supplier reported that a truck was waiting at the port for unloading; this is not independently verified. Unloading of this machine, customs release, local delivery, commissioning and field validation are not confirmed and remain pending. Export inspection and container loading have no document yet.";
