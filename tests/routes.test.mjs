import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const entries = ["index.html", "catalog/index.html", "sp-ardhi-26.html", "sp-mzigo-26.html", "sp-umba-26.html", "sp-nyasi-26.html", "admin.html"];

test("protected HTML entry files exist", () => {
  entries.forEach((entry) => assert.equal(existsSync(entry), true, `${entry} must exist`));
});

test("passport architecture separates public and private records", () => {
  const publicData = readFileSync("src/data/equipment.ts", "utf8");
  const migration = readFileSync("docs/sql/equipment_passport_v1.sql", "utf8");
  assert.doesNotMatch(publicData, /purchase_price_actual|shipping_actual|tax_actual|customs_actual/);
  ["equipment_factory_options", "equipment_upgrades", "equipment_packages", "equipment_package_rules", "equipment_attachments", "equipment_media", "equipment_documents", "equipment_service_history", "equipment_value_history", "equipment_purchase_records", "equipment_receipts", "equipment_timelines"].forEach((table) => assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`)));
});

test("package membership is calculated from installed upgrade tags", () => {
  const engine = readFileSync("src/domain/passport.ts", "utf8");
  assert.match(engine, /upgrade\.status === "installed"/);
  assert.match(engine, /requiredTags\.every/);
  assert.doesNotMatch(readFileSync("src/data/equipment.ts", "utf8"), /currentPackages|assignedPackages/);
});

test("valuation inputs stay in a server-only module not imported by public pages", () => {
  const valuation = readFileSync("src/domain/valuation.ts", "utf8");
  const publicPage = readFileSync("src/pages/EquipmentDetailPage.tsx", "utf8");
  assert.match(valuation, /currentMarketValue/);
  assert.match(valuation, /maintenanceScore/);
  assert.match(valuation, /documentationScore/);
  assert.match(valuation, /operatingHours/);
  assert.match(valuation, /rentalRevenueGenerated/);
  assert.match(valuation, /netAssetRoi/);
  assert.doesNotMatch(publicPage, /domain\/valuation|PrivateValuationInputs/);
});

test("phase two birth certificate features are wired", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  const sticker = readFileSync("src/components/WindowSticker.tsx", "utf8");
  const passport = readFileSync("src/domain/passport.ts", "utf8");
  assert.match(data, /SPP-2026-0001/);
  assert.match(data, /SPP-2026-0002/);
  assert.match(sticker, /QRCode\.toDataURL/);
  assert.match(sticker, /window\.print/);
  assert.match(passport, /generateBuildStory/);
  assert.match(passport, /calculateOwnershipMetrics/);
});

test("passport IDs and upgrade records are immutable in the schema", () => {
  const migration = readFileSync("docs/sql/equipment_passport_v1.sql", "utf8");
  assert.match(migration, /passport_id[^\n]+UNIQUE[^\n]+PERMANENT AND IMMUTABLE/);
  assert.match(migration, /equipment_assets_passport_id_immutable/);
  assert.match(migration, /equipment_assets_no_delete/);
  assert.match(migration, /equipment_upgrades_no_delete/);
  assert.match(migration, /equipment_milestones/);
  assert.match(migration, /equipment_revenue_events/);
});

test("Vite is configured for the equipment base path and physical entries", () => {
  const config = readFileSync("vite.config.ts", "utf8");
  assert.match(config, /base:\s*["']\/equipment\/["']/);
  entries.forEach((entry) => assert.match(config, new RegExp(entry.replace(".", "\\."))));
});

test("protected equipment routes are registered", () => {
  const routes = readFileSync("src/app/App.tsx", "utf8");
  assert.match(routes, /sp-ardhi-26\.html/);
  assert.match(routes, /sp-mzigo-26\.html/);
});

test("product catalog has a physical route, navigation, status model, and sitemap entry", () => {
  const routes = readFileSync("src/app/App.tsx", "utf8");
  const header = readFileSync("src/components/SiteHeader.tsx", "utf8");
  const footer = readFileSync("src/components/SiteFooter.tsx", "utf8");
  const catalogData = readFileSync("src/data/catalog.ts", "utf8");
  const catalogTypes = readFileSync("src/types/catalog.ts", "utf8");
  const catalogPage = readFileSync("src/pages/CatalogPage.tsx", "utf8");
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  assert.match(routes, /path="\/catalog"/);
  assert.match(routes, /path="\/catalog\/"/);
  assert.match(header, /Product Catalog/);
  assert.match(footer, /Product Catalog/);
  assert.match(sitemap, /\/equipment\/catalog\//);
  assert.match(catalogData, /id: "SP-PCM-001"/);
  assert.match(catalogData, /id: "SP-MTC-001"/);
  assert.match(catalogData, /sourceFleetId: "SP-MZIGO-26E"/);
  assert.doesNotMatch(catalogData, /id: "SP-(?:ARDHI|MZIGO)-26E?"/);
  ["concept", "in-development", "prototype", "field-testing", "production-candidate", "available", "archived"].forEach((status) => assert.match(catalogTypes, new RegExp(`"${status}"`)));
  assert.match(catalogPage, /aria-pressed/);
  assert.match(catalogPage, /Product IDs are distinct from SmashPro Fleet asset IDs/);
  const pcmPage = readFileSync("src/pages/PowerControlModulePage.tsx", "utf8");
  assert.match(catalogData, /sp-pcm-001-design-poster\.png/);
  assert.doesNotMatch(catalogData, /sp-pcm-001-detail-closeup\.png/);
  assert.match(pcmPage, /sp-pcm-001-detail-closeup\.png/);
  assert.doesNotMatch(pcmPage, /sp-pcm-001-design-poster\.png/);

  const approvedMedia = [
    ["images/sp-pcm-001-design-poster.png", "57e327b4e30ba8af26239511ebf8bf5c0a9a2c5c2d20b0fa779c5a3d3b5efb92"],
    ["images/sp-pcm-001-detail-closeup.png", "25db25d3959a73b3986fb5c10c80c7431b8f2a363853cf976b9d99439be12cdd"],
  ];
  approvedMedia.forEach(([path, expectedHash]) => {
    const image = readFileSync(path);
    assert.deepEqual([...image.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `${path} must have a valid PNG signature`);
    assert.equal(createHash("sha256").update(image).digest("hex"), expectedHash, `${path} must remain the approved artwork`);
  });
});

test("catalog product specifications and design packages are revision controlled", () => {
  const catalogTypes = readFileSync("src/types/catalog.ts", "utf8");
  const catalogData = readFileSync("src/data/catalog.ts", "utf8");
  const pcmRecord = readFileSync("docs/catalog/electrical/SP-PCM-001/SP-PCM-001.md", "utf8");
  const designManifest = readFileSync("docs/catalog/electrical/SP-PCM-001/drawings/nameplates/rev-a/README.md", "utf8");
  const publicBase = "public/documents/catalog/sp-pcm-001/rev-a/nameplates";
  assert.match(catalogTypes, /interface CatalogSpecification/);
  assert.match(catalogTypes, /interface CatalogDesignPackage/);
  assert.match(catalogTypes, /interface CatalogCustomizationOption/);
  assert.match(catalogData, /verification: "tbd"/);
  assert.match(catalogData, /status: "design-review"/);
  assert.match(catalogData, /build-specific personalization component, not the canonical SP-PCM-001 product data plate/);
  assert.doesNotMatch(catalogData, /\.ai"/);
  assert.match(pcmRecord, /custom battery box plate for the 2018 F-150 Project Rebirth build/);
  assert.match(catalogData, /Custom Battery Box Nameplate/);
  assert.match(catalogData, /availability: "planned"/);
  assert.match(catalogData, /required product identity, electrical, safety, and regulatory markings remain controlled/);
  assert.match(designManifest, /Production data plate: Not released/);
  ["pdf", "png", "svg"].forEach((extension) => assert.equal(existsSync(`${publicBase}/sp-pcm-001-2018-f150-custom-battery-box-plate-rev-a.${extension}`), true));
  assert.equal(existsSync("docs/catalog/electrical/SP-PCM-001/drawings/nameplates/rev-a/source/sp-pcm-001-2018-f150-custom-battery-box-plate-rev-a.ai"), true);
  const preview = readFileSync(`${publicBase}/sp-pcm-001-2018-f150-custom-battery-box-plate-rev-a.png`);
  assert.deepEqual([...preview.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
});

test("golf cart concept remains canonical and is visually subordinate on the showroom", () => {
  const home = readFileSync("src/pages/HomePage.tsx", "utf8");
  const dreamPage = readFileSync("src/pages/GolfCartTechBuildPage.tsx", "utf8");
  const dreamPageStyles = readFileSync("src/styles/dream-build-fixes.css", "utf8");
  const conceptPath = "public/equipment/images/sp-gari-26e-concept.png";
  const publicPath = "/equipment/images/sp-gari-26e-concept.png";
  assert.equal(existsSync(conceptPath), true, `${conceptPath} must exist`);
  assert.equal(home.includes(`src="${publicPath}"`), false);
  assert.equal(dreamPage.includes(`src="${publicPath}"`), true);
  assert.match(home, /href="\/equipment\/golf-cart-tech-build\.html"/);
  assert.match(home, /id="development"/);
  assert.match(home, /Dream-build concept/);
  assert.match(dreamPageStyles, /\.gc-concept img \{[^}]*object-fit:contain/);
  assert.doesNotMatch(`${home}\n${dreamPage}\n${dreamPageStyles}`, /sp-golf-cart-tech-build-concept|golf-cart-dream-project-concept/);
});

test("equipment data does not claim public availability", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  assert.doesNotMatch(data, /available now|rent now|book now/i);
  assert.match(readFileSync("src/components/MzigoPassport.tsx", "utf8"), /Rental availability has not been announced/);
});

test("shared navigation provides an obvious route to the main SmashPro site", () => {
  const header = readFileSync("src/components/SiteHeader.tsx", "utf8");
  const footer = readFileSync("src/components/SiteFooter.tsx", "utf8");
  assert.match(header, /SmashPro Home/);
  assert.match(header, /href="https:\/\/smashpro\.app\/"/);
  assert.match(footer, /href="https:\/\/smashpro\.app\/"/);
});

test("public index and recommendations are metadata driven", () => {
  const config = readFileSync("vite.config.ts", "utf8");
  const detail = readFileSync("src/pages/EquipmentDetailPage.tsx", "utf8");
  const recommendations = readFileSync("src/domain/recommendations.ts", "utf8");
  assert.match(config, /equipment-index\.json/);
  const indexProjection = readFileSync("src/domain/publicEquipmentIndex.ts", "utf8");
  assert.match(config, /publicEquipmentIndexRow\(item/);
  assert.match(indexProjection, /capability_ids/);
  assert.match(indexProjection, /attachment_ids/);
  assert.doesNotMatch(detail, /fleetId\s*===\s*["']SP-ARDHI-26/);
  assert.match(recommendations, /required\.some/);
  assert.match(recommendations, /localeCompare/);
});

test("equipment projects distinguish loading, unavailable, and settled empty states", () => {
  const projects = readFileSync("src/components/EquipmentProjects.tsx", "utf8");
  assert.match(projects, /const \[loaded, setLoaded\] = useState\(false\)/);
  assert.match(projects, /Project recommendations have not been published/);
  assert.match(projects, /Project services are temporarily unavailable/);
  assert.match(projects, /Loading current project services/);
});

test("Ardhi public factory document has a deployable URL and cannot render as an empty document state", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  const detail = readFileSync("src/pages/EquipmentDetailPage.tsx", "utf8");
  assert.match(data, /ardhi-factory-specification-20260816[\s\S]*url: "\/equipment\/documents\/sp-ardhi-26\/yf380-manufacturer-promo-spec-sheet\.pdf"/);
  assert.match(readFileSync("src/components/ArdhiPassportJourney.tsx", "utf8"), /item\.documents/);
});

test("both fleet passports retain identity sections and the current Mzigo evidence structure", () => {
  ["docs/fleet/SP-ARDHI-26-PASSPORT.md", "docs/fleet/SP-MZIGO-26E-PASSPORT.md"].forEach((file) => assert.equal(existsSync(file), true, `${file} must exist`));
  const ardhiPassport = readFileSync("docs/fleet/SP-ARDHI-26-PASSPORT.md", "utf8");
  const mzigoPassport = readFileSync("docs/fleet/SP-MZIGO-26E-PASSPORT.md", "utf8");
  ["# Identity", "# Mission", "# Factory Model", "# Build Summary", "# Specifications", "# Included Attachments", "# Future Attachments", "# Lighting", "# Branding", "# Color Scheme", "# Security", "# Planned Fleet Pairing", "# Primary Services", "# Factory Documentation", "# Shipping", "# Equipment Timeline", "# Maintenance Log", "# Asset Status", "# Motto", "# Fleet Legacy"]
    .forEach((heading) => { assert.match(ardhiPassport, new RegExp(heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))); });
  ["Identity", "Mission", "Factory Model", "Build Summary", "Specifications", "Included Equipment", "Planned Fleet Enhancements", "Engineering", "OEM Product Platform", "OEM Collaboration", "Fleet Pairing", "Primary Services", "Shipping / Readiness", "Equipment Timeline", "Maintenance Log", "Asset Status", "Motto", "Fleet Legacy", "September 9, 2026 Factory Update", "September 14–15, 2026 Approval Update", "Media and System Integration", "SP-MZIGO Roadmap"]
    .forEach(heading => assert.ok(mzigoPassport.includes(`# ${heading}`), heading));
  assert.match(mzigoPassport, /\*\*SP-MZIGO-26E\*\*/);
  assert.match(mzigoPassport, /do \*\*not\*\* by themselves prove/);
  assert.match(mzigoPassport, /Shipped \/ Ocean Transit — Vessel at Savannah, cargo release pending/);
});

test("SP-MZIGO-26E retains historical payload beside physical plate evidence", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  assert.match(data, /fleetId: "SP-MZIGO-26E"/);
  assert.match(data, /powertrain: "Electric 4WD"/);
  assert.match(data, /Earlier supplier-stated: 500 kg \(approximately 1,100 lb\)/);
  assert.match(data, /\["Manufacturer plate rated load", "750 kg"/);
  assert.match(data, /fleetId: "SP-MZIGO-26E", name: "SP-MZIGO-26E"/);
  assert.match(data, /model: "SP-MZIGO-26E", factoryModel: "K600"/);
  const header = readFileSync("src/components/MzigoPassportHeader.tsx", "utf8");
  assert.match(header, /item\.fleetId/);
  assert.match(header, /item\.identity\.factoryModel/);
});

test("public equipment fleet IDs and slugs are unique", () => {
  const module = readFileSync("src/data/equipment.ts", "utf8");
  const fleetIds = [...module.matchAll(/fleetId: "([^"]+)"/g)].map(([, id]) => id);
  const slugs = [...module.matchAll(/slug: "([^"]+)"/g)].map(([, slug]) => slug);
  assert.equal(new Set(fleetIds).size, fleetIds.length, "fleet IDs must be unique");
  assert.equal(new Set(slugs).size, slugs.length, "slugs must be unique");
});

const futureAcquisitionFiles = ["docs/fleet/SP-BEBA-HD-26-PASSPORT.md", "docs/fleet/SP-INAMA-26-PASSPORT.md"];
const futureAcquisitionIds = ["SP-BEBA-HD-26", "SP-INAMA-26"];
const sharedPassportSections = [
  ["Identity", /^# Identity$/m],
  ["Mission", /^# Mission$/m],
  ["Specification Verification", /^# Specification Verification$/m],
  ["Factory Model", /^# Factory Model$/m],
  ["Configuration Summary", /^# Configuration Summary$/m],
  ["Specifications", /^# Specifications$/m],
  ["Included Equipment", /^# Included Equipment$/m],
  ["planned options or explicit exclusions", /^# (?:Planned Options|Explicit Exclusions)$/m],
  ["Lighting", /^# Lighting$/m],
  ["Branding", /^# Branding$/m],
  ["Color Scheme", /^# Color Scheme$/m],
  ["Safety Systems", /^# Safety Systems$/m],
  ["Security", /^# Security$/m],
  ["Planned Fleet Pairing", /^# Planned Fleet Pairing$/m],
  ["Primary Services", /^# Primary Services(?: and Intended Roles)?$/m],
  ["Factory Documentation", /^# Factory Documentation$/m],
  ["Coupler and transport requirements", /^#{1,2} Coupler, Hitch(?:, and Electrical| & Transport Requirements)$/m],
  ["Hydraulic System", /^#{1,2} Hydraulic (?:Loading )?System$/m],
  ["Shipping", /^# Shipping$/m],
  ["Registration and serial information", /^# Registration, Title(?:, Compliance)?(?:, and| &)? Serial Information$/m],
  ["Acquisition Timeline", /^# (?:Acquisition|Equipment) Timeline$/m],
  ["Supplier and Procurement Status", /^# (?:Supplier and Procurement Status|Procurement Snapshot)$/m],
  ["Inspection and Commissioning", /^# Inspection and Commissioning$/m],
  ["Maintenance Log", /^# Maintenance Log$/m],
  ["Parts and Consumables", /^# Parts and Consumables$/m],
  ["Warranty and Support", /^# Warranty and Support$/m],
  ["Asset Status", /^# Asset Status$/m],
  ["Motto", /^# Motto$/m],
  ["Fleet Legacy", /^# Fleet Legacy$/m],
  ["Media and Gallery", /^# Media and Gallery$/m],
  ["Supporting Documents", /^# Supporting Documents$/m],
  ["Valuation and Ownership", /^# Valuation and Ownership$/m],
  ["Open Information Requests", /^# Open Information Requests$/m],
  ["Revision History", /^# Revision History$/m],
];

test("remaining future acquisition passport files exist for BEBA-HD and INAMA", () => {
  futureAcquisitionFiles.forEach((file) => assert.equal(existsSync(file), true, `${file} must exist`));
});

test("future acquisition fleet IDs are not renamed and share the required passport structure", () => {
  futureAcquisitionFiles.forEach((file, index) => {
    const content = readFileSync(file, "utf8");
    assert.match(content, new RegExp(`\\*\\*${futureAcquisitionIds[index]}\\*\\*`));
    sharedPassportSections.forEach(([section, pattern]) => assert.match(content, pattern, `${file} must contain the ${section} section`));
  });
});

test("future acquisitions are represented as planned, not active, owned, or rentable", () => {
  futureAcquisitionFiles.forEach((file) => {
    const content = readFileSync(file, "utf8");
    assert.match(content, /Planned Future Acquisition/);
    assert.doesNotMatch(content, /available now|rent now|book now|status: active/i);
  });
});

test("future acquisitions are not published to the public catalog, sitemap, or equipment data", () => {
  const equipmentData = readFileSync("src/data/equipment.ts", "utf8");
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  futureAcquisitionIds.forEach((id) => {
    assert.doesNotMatch(equipmentData, new RegExp(id));
    assert.doesNotMatch(sitemap, new RegExp(id));
  });
});

test("SP-GARI-26E is a canonical reserved future acquisition and not public fleet inventory", () => {
  const passport = readFileSync("docs/fleet/SP-GARI-26E-PASSPORT.md", "utf8");
  const procurement = readFileSync("docs/fleet/SP-GARI-26E-PROCUREMENT.md", "utf8");
  const legacyPointer = readFileSync("docs/fleet/SMASHPRO-GOLF-CART-TECH-BUILD-PASSPORT.md", "utf8");
  const equipmentData = readFileSync("src/data/equipment.ts", "utf8");
  const sitemap = readFileSync("public/sitemap.xml", "utf8");

  assert.match(passport, /\*\*SP-GARI-26E\*\*/);
  assert.match(passport, /Status: Planned Future Acquisition/);
  assert.match(passport, /DONOR SPECIFICATION/);
  assert.match(passport, /SMASHPRO BUILD SPECIFICATION/);
  assert.match(passport, /Not listed, rentable, bookable, or in service/);
  assert.match(procurement, /No donor has been selected/);
  assert.match(procurement, /Buy \/ Negotiate \/ Pass/);
  assert.match(legacyPointer, /canonical records/);
  assert.doesNotMatch(equipmentData, /SP-GARI-26E/);
  assert.doesNotMatch(sitemap, /SP-GARI-26E/);
});

test("fleet passport index links resolve to existing files", () => {
  const index = readFileSync("docs/fleet/README.md", "utf8");
  const links = [...index.matchAll(/\]\(([^)]+\.md)\)/g)].map(([, link]) => link);
  assert.ok(links.length >= 5, "index should link to all five passport files");
  links.forEach((link) => assert.equal(existsSync(`docs/fleet/${link}`), true, `${link} must resolve`));
});

test("SP-ARDHI-26 export logistics tracker is canonical and media-ready", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  const detail = readFileSync("src/pages/EquipmentDetailPage.tsx", "utf8");
  const passport = readFileSync("src/components/ArdhiPassportJourney.tsx", "utf8");
  assert.match(data, /statusLabel: ardhiDelivery.status/);
  assert.doesNotMatch(data, /shippingStatus: \{ status: "Container Loaded"/);
  assert.match(data, /occurredAt: "2026-08-21"[\s\S]*title: "Shipping Phase Started"/);
  assert.match(data, /occurredAt: "2026-08-20"[\s\S]*title: "Final Successful Payment"[\s\S]*photos: \[\], videos: \[\]/);
  assert.match(data, /title: "Delivered to Freight Forwarder"[\s\S]*photos: \[\], videos: \[\]/);
  assert.match(data, /title: "Factory Departure Documented"[\s\S]*photos: \[\], videos: \[image\("sp-ardhi-26-factory-departure-2026-09-02\.mp4"\)\]/);
  assert.match(data, /title: "Consolidated Container Loading Reported"[\s\S]*ISO container and bill-of-lading identifiers remain pending[\s\S]*photos: \[\], videos: \[\]/);
  assert.match(data, /title: "Chinese Export Customs Released"[\s\S]*freight-forwarder record reports domestic export-customs release/);
  assert.match(data, /title: "Ocean Departure Reported"[\s\S]*EVER MAX voyage 1374-016E[\s\S]*carrier\/BOL\/container confirmation[\s\S]*pending/);
  assert.match(detail, /ArdhiPassportJourney/);
  assert.match(passport, /ShipmentJourney/);
  assert.match(passport, /ardhi-expandable-timeline/);
  assert.match(passport, /<ShipmentJourney result=\{shipment\}/);
  assert.doesNotMatch(passport, /currentStage=".*Ocean Transit"/);
  assert.match(passport, /useShipment/);
  assert.match(passport, /<ArdhiMissionDashboard/);
  assert.match(readFileSync("src/components/ArdhiFlagship.tsx", "utf8"), /Fleet Asset 001/);
  assert.match(passport, /passport-specifications/);
  assert.match(passport, /specificationGroups\.map/);
  assert.doesNotMatch(passport, /const passport = \[/);
  for (const chapter of ["Factory Build", "Finished Machine", "Export Journey", "Delivery", "Operation", "Maintenance"]) {
    assert.match(passport, new RegExp(`label: "${chapter}"`), `${chapter} must remain a curated archive chapter`);
  }
  assert.doesNotMatch(passport, /label: "Overview"/, "the merged passport replaces the duplicate archive overview");
  assert.match(passport, /WindowSticker/);
  assert.match(passport, /Equipment Window Sticker/);
  assert.match(passport, /sticker-viewer-backdrop/);
  assert.match(passport, /aria-modal="true"/);
  assert.match(passport, /event\.key === "Escape"/);
  assert.match(passport, /event\.key !== "Tab"/);
  assert.match(passport, /Download PNG/);
  assert.match(passport, /Download PDF/);
  assert.match(passport, /sp-ardhi-26-yf380-manufacturer-preview\.png/);
  assert.match(passport, /Manufacturer PDF/);
  assert.doesNotMatch(passport, /\["all","All"\],\.\.\.groupLabels/);
  assert.match(passport, /linkedDecisions/);
  assert.doesNotMatch(passport, /Engineering Decisions/);
  assert.match(passport, /Payment History/);
  assert.doesNotMatch(passport, /Approximate Journey Distance|daysUntilArrival|7300/);
  assert.match(passport, /Commissioning approved · November 16, 2026/);
  assert.match(passport, /ArdhiMissionTimeline/);
  assert.doesNotMatch(passport, /2 \/ 7|Stage 2/);
  assert.doesNotMatch(readFileSync("src/pages/ArdhiPassportPage.tsx", "utf8"), /2 \/ 7|Stage 2/);
  assert.match(passport, /IntersectionObserver/);
  assert.match(passport, /scrollIntoView/);
  assert.match(passport, /open=\{expandedRecord === record\.id\}/);
  assert.doesNotMatch(passport, /<summary onClick=/);
  assert.match(passport, /onToggle=\{\(event\) =>/);
  assert.match(passport, /aria-expanded=\{!collapsedHistoryPhases\.has/);
  assert.match(passport, /window\.location\.hash\.match\(\/\^#history-/);
  for (const milestone of ["Fleet Vision Created", "Manufacturer Selected", "Hydraulic Upgrade Approved", "Factory Departure", "Export Crate", "First Job", "Annual Inspection"]) {
    assert.match(passport, new RegExp(milestone), `${milestone} must remain in the permanent history`);
  }
  for (const milestone of ["Jul 15, 2026", "Configuration and Proforma Invoice Approved", "Jul 16 · First stage", "Jul 23 · Second stage", "Aug 6 · Third stage", "Aug 20 · Final stage", "Marketplace Purchase Protection Documented"]) {
    assert.match(passport, new RegExp(milestone.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `${milestone} must remain in the acquisition history`);
  }
  assert.match(passport, /<strong>\$4,259<\/strong>/);
  assert.match(passport, /separate from the \$3,990 signed proforma baseline/);
  assert.doesNotMatch(passport, /date: "Sep 2, 2026"[\s\S]{0,160}title: "Final Payment"/);
  assert.match(passport, /date: "Sep 2, 2026"[\s\S]{0,160}title: "Factory Departure"/);
  for (const suffix of ["01", "02", "03"]) {
    const filename = `sp-ardhi-26-shipping-2026-08-21-${suffix}.png`;
    assert.match(data, new RegExp(filename.replaceAll(".", "\\.")));
    assert.equal(existsSync(`images/${filename}`), true, `${filename} must exist`);
  }
  assert.doesNotMatch(data, /sp-ardhi-26-logistics-(?:infront|ever|max|route)/);
  assert.doesNotMatch(`${data}\n${detail}`, /factory address|warehouse location|container yard|home address/i);
});

test("SP-ARDHI-26 export crate video uses a semantic name and advances the verified story", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  const filename = "sp-ardhi-26-factory-departure-2026-09-02.mp4";
  assert.match(data, new RegExp(filename.replaceAll(".", "\\.")));
  assert.match(data, /title: "Factory Departure Documented"[\s\S]*videos: \[image\("sp-ardhi-26-factory-departure-2026-09-02\.mp4"\)\]/);
  assert.match(data, /group: "export"/);
  assert.equal(existsSync(`images/${filename}`), true, `${filename} must exist`);
  assert.equal(existsSync("images/sp-ardhi-26-factory-departure-poster-2026-09-02.jpg"), true, "departure poster must exist");
  assert.equal(existsSync("images/sp-ardhi-26-export-crate-documentation-2026-09-02.mp4"), false, "tracking-focused source must not remain public");
  assert.equal(existsSync("images/4280678537767.PNM.mp4"), false, "raw phone filename must not remain in source media");
});

test("fleet lifecycle progress initializes once and uses transform-only staged progress", () => {
  const component = readFileSync("src/components/FleetLifecycleProgress.tsx", "utf8");
  const styles = readFileSync("src/styles/ardhi-passport-v2.css", "utf8");
  assert.match(component, /new IntersectionObserver/);
  assert.match(component, /observer\.disconnect\(\)/);
  assert.match(component, /requestAnimationFrame/);
  assert.match(component, /"✓ Complete"/);
  assert.match(component, /"● Current"/);
  assert.match(component, /"○ Pending"/);
  assert.match(styles, /transform:scaleX\(var\(--lifecycle-progress\)\)/);
  assert.match(styles, /--lifecycle-delay/);
  assert.match(styles, /fleet-current-pulse/);
});

test("equipment partners render only public relationship statuses", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  const component = readFileSync("src/components/PartnerFieldSupport.tsx", "utf8");
  const detail = readFileSync("src/pages/EquipmentDetailPage.tsx", "utf8");
  assert.match(component, /\["confirmed", "active", "completed"\]/);
  assert.match(component, /if \(!visiblePartners\.length\) return null/);
  assert.match(readFileSync("src/components/ArdhiPassportJourney.tsx", "utf8"), /<ArdhiFleetConnections item=\{item\} showPartners=\{!expo\} \/>/);
  assert.match(data, /brand: "Shandong Infront Machinery Group Co\., Ltd\."[\s\S]*status: "completed"/);
  for (const outreachOnlyBrand of ["Blue Diamond Attachments", "Skid Steer Solutions", "Eterra Attachments", "Ergodyne", "Radians", "Mechanix Wear", "Pyramex", "Strapinno", "Spytec", "Hapn"]) {
    assert.doesNotMatch(data, new RegExp(outreachOnlyBrand), `${outreachOnlyBrand} must not be published without a confirmed relationship`);
  }
  assert.doesNotMatch(component, /email|phone|pricing negotiation/i);
});

test("SP-PCM-001 prototype story images are deployable originals", () => {
  const page = readFileSync("src/pages/PowerControlModulePage.tsx", "utf8");
  const vite = readFileSync("vite.config.ts", "utf8");
  const workflow = readFileSync(".github/workflows/deploy.yml", "utf8");
  const filenames = [
    "sp-pcm-001-engine-bay-prototype.jpg",
    "sp-pcm-001-cardboard-enclosure-fitment.jpg",
    "sp-pcm-001-terminal-clearance-prototype.jpg",
    "sp-pcm-001-ml-rbs-fitment.jpg",
    "sp-pcm-001-remote-switch-control.jpg",
  ];
  filenames.forEach((filename) => {
    assert.match(page, new RegExp(filename.replaceAll(".", "\\.")));
    const bytes = readFileSync(`public/equipment/images/sp-pcm-001/${filename}`);
    assert.equal(bytes[0], 0xff, `${filename} must begin with a JPEG signature`);
    assert.equal(bytes[1], 0xd8, `${filename} must begin with a JPEG signature`);
    assert.match(workflow, new RegExp(`dist/images/sp-pcm-001/${filename.replaceAll(".", "\\.")}`));
  });
  assert.match(vite, /public\/equipment\/images\/sp-pcm-001"\),[\s\S]*resolve\(output, "sp-pcm-001"\),[\s\S]*recursive: true/);
});

test("SP-MZIGO-26E factory update keeps passport identity, dated media, and manufacturing status in sync", () => {
  const data = readFileSync("src/data/equipment.ts", "utf8");
  const detail = readFileSync("src/pages/EquipmentDetailPage.tsx", "utf8");
  assert.match(data, /\["Platform", "K600", "Identity"/);
  assert.match(data, /\["Fleet ID", "SP-MZIGO-26E", "Identity"/);
  assert.match(data, /\["Manufacturer", "Shandong Kylin Heavy Industry Machinery Co\., Ltd\.", "Identity"/);
  assert.match(data, /statusLabel: mzigoStatusLabel/);
  assert.match(data, /mzigo-black-wheels/);
  assert.match(data, /mzigo-black-battery-boxes/);
  assert.match(data, /mzigo-tie-down-anchors/);
  assert.match(data, /title: "Quality inspection passed and build approved"/);
  const passport = readFileSync("src/components/MzigoPassport.tsx", "utf8");
  const archive = readFileSync("src/components/MzigoMediaArchive.tsx", "utf8");
  assert.match(passport, /<MzigoBuildStory/);
  assert.match(passport, /<FleetPassportJourney/);
  assert.match(archive, /<video/);
  assert.match(archive, /poster=/);
  for (const filename of [
    "sp-mzigo-26e-production-chassis-drivetrain-assembly-2026-08-31.jpg",
    "sp-mzigo-26e-production-battery-electrical-assembly-top-view-2026-08-31.jpg",
    "sp-mzigo-26e-production-chassis-assembly-video-poster-2s-2026-08-31.jpg",
    "sp-mzigo-26e-production-chassis-assembly-video-2026-08-31.mp4",
    "sp-mzigo-26e-raised-bed-engineering-overview-2026-09-14.jpg",
    "sp-mzigo-26e-tie-down-anchor-detail-2026-09-14.jpg",
    "sp-mzigo-26e-black-battery-boxes-hydraulic-power-unit-2026-09-14.jpg",
    "sp-mzigo-26e-black-wheel-drive-motor-2026-09-14.jpg",
    "sp-mzigo-26e-raised-bed-drive-system-overview-2026-09-14.jpg",
    "sp-mzigo-26e-build-approved-left-profile-2026-09-15.jpg",
  ]) {
    assert.match(data, new RegExp(filename.replaceAll(".", "\\.")));
    assert.equal(existsSync(`images/${filename}`), true, `${filename} must exist`);
  }
});

test("equipment media uses standardized fleet-prefixed filenames", () => {
  const mediaFiles = readdirSync("images", { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath.replaceAll("\\", "/")}/${entry.name}`.replace(/^images\//, ""));
  assert.ok(mediaFiles.length >= 26, "the full equipment media set should remain present");
  mediaFiles.forEach((relativePath) => {
    assert.match(relativePath, /^sp-[a-z0-9-]+\.(?:jpg|png|webp|mp4|svg)$/);
    assert.doesNotMatch(relativePath, /Alibaba|PNM|[ ()]|[A-Z]/);
  });
  const repoReferences = ["index.html", "sp-ardhi-26.html", "sp-mzigo-26.html", "src/data/equipment.ts", "src/pages/HomePage.tsx"]
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  assert.doesNotMatch(repoReferences, /ardhibanner|mzigobanner|sideProfile|\.PNM/);
});
