// SmashPro Workwear (issue #178 + Dec 10 owner architecture direction): canonical
// identifiers, collection routes, held navigation, privacy, lifecycle accuracy,
// relationships and approval gates.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const server = await createServer({ configFile: false, esbuild: { jsx: "automatic" }, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, appType: "custom" });
const ww = await server.ssrLoadModule("/src/data/workwear.ts");
const cw = await server.ssrLoadModule("/src/data/connectedWorkwear.ts");
const wp = await server.ssrLoadModule("/src/data/workwearProcurement.ts");
const rs = await server.ssrLoadModule("/src/workwear/releaseState.ts");
const { canonicalPassports } = await server.ssrLoadModule("/src/data/passportRecords.ts");
const domain = await server.ssrLoadModule("/src/domain/passportAutomation.ts");
const { passportTemplates } = await server.ssrLoadModule("/src/domain/passportTemplates.ts");
const { EquipmentPassport } = await server.ssrLoadModule("/src/components/EquipmentPassport.tsx");
const { SiteHeader } = await server.ssrLoadModule("/src/components/SiteHeader.tsx");
const { default: WorkwearPage } = await server.ssrLoadModule("/src/pages/WorkwearPage.tsx");
const { equipment } = await server.ssrLoadModule("/src/data/equipment.ts");
const { attachments } = await server.ssrLoadModule("/src/data/attachments.ts");
await server.close();

const ids = ["SP-WRK-VST-001", "SP-WRK-VST-002"];
const historical = ["SP-FieldVest-27", "SP-ServiceVest-27"];
const passports = ids.map(id => canonicalPassports.find(p => p.asset.id === id));
const projected = passports.map(p => domain.projectPassportPublicRecord(p));
const wrap = el => renderToStaticMarkup(React.createElement(MemoryRouter, null, el));
const render = p => wrap(React.createElement(EquipmentPassport, { passport: p }));
const landing = wrap(React.createElement(WorkwearPage));
const publicBlobs = () => [
  readFileSync("src/data/connectedWorkwear.ts", "utf8"),
  readFileSync("src/data/workwear.ts", "utf8"),
  readFileSync("src/pages/WorkwearPage.tsx", "utf8"),
  ...projected.map(p => JSON.stringify(p)),
  ...projected.map(render),
  landing,
];

test("canonical identifiers: SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE], WRK + VST, each registered once", () => {
  for (const id of ids) {
    assert.match(id, /^SP-WRK-VST-\d{3}$/);
    assert.equal(canonicalPassports.filter(p => p.asset.id === id).length, 1, id);
  }
  assert.deepEqual(ww.workwearModels.map(m => m.id), ids);
  assert.equal(ww.workwearCategory.code, "WRK");
  assert.deepEqual(ww.workwearCategory.productTypes.map(t => t.code), ["VST"]);
  assert.equal(ww.workwearCategory.identifierPattern, "SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE]");
  for (const p of projected) {
    assert.equal(p.asset.fleet_id, p.asset.id, "the public identifier is the canonical model ID");
    assert.equal(p.build.renderer, "generic");
    assert.equal(p.asset.build_type, "prototype_sample");
    assert.equal(p.asset.passport_id, "Pending allocation", "Passport IDs come from Digital HQ, not this repo");
  }
  // Mirrors the attachment architecture (SP-ATT-FRK-001, SP-ATT-GRP-001).
  for (const id of ["SP-ATT-FRK-001", "SP-ATT-GRP-001"]) assert.ok(attachments.some(a => a.passportId === id));
});

test("migration: historical names are development references only; WWR proposals are retired", () => {
  const history = ww.workwearIdentifierHistory;
  assert.deepEqual(history.filter(h => h.status === "historical_development_reference").map(h => [h.identifier, h.canonical]), [["SP-FieldVest-27", "SP-WRK-VST-001"], ["SP-ServiceVest-27", "SP-WRK-VST-002"]]);
  assert.deepEqual(history.filter(h => h.status === "retired_proposal").map(h => h.identifier), ["SP-WWR-001", "SP-WWR-002"]);
  for (const [i, p] of projected.entries()) {
    assert.ok(!/SP-WWR-\d/.test(JSON.stringify(p)), "no WWR identifier in a public passport");
    assert.ok(!/FIELDVEST|SERVICEVEST/.test(JSON.stringify(p)), "old upper-case asset IDs are gone");
    const ref = p.records.find(r => r.title === "Historical development reference");
    assert.match(ref.value, new RegExp(`^${historical[i]} · retained for procurement traceability only · not a public product identifier`));
    assert.equal(ref.evidence_state, "superseded");
    assert.doesNotMatch(p.asset.name + p.asset.fleet_id + p.asset.public_path, /FieldVest|ServiceVest/i, "historical names are not primary identifiers");
  }
  assert.ok(!/SP-WWR/.test(landing));
  assert.ok(!existsSync("sp-fieldvest-27.html") && !existsSync("sp-servicevest-27.html"), "retired draft routes are removed");
  assert.ok(!existsSync("images/sp-fieldvest-27-concept-render-owner-selected-2026-12-08.webp"));
  const standard = readFileSync("docs/catalog/SMASHPRO-PRODUCT-CATALOG-STANDARD.md", "utf8");
  assert.doesNotMatch(standard, /\| WWR \|/, "WWR never enters the catalog standard");
  assert.match(standard, /\| WRK \| VST \|/, "WRK/VST is registered before first use");
});

test("routes: one Workwear collection, nested passports that follow /equipment/attachments/<id>/", () => {
  assert.equal(ww.workwearCategory.landingPath, "/workwear/");
  assert.deepEqual(projected.map(p => p.asset.public_path), ["/workwear/sp-wrk-vst-001/", "/workwear/sp-wrk-vst-002/"]);
  for (const p of projected) assert.deepEqual(p.build.collection, { label: "Workwear", path: "/workwear/" });
  for (const a of attachments) assert.match(a.publicPath, /^\/equipment\/attachments\/sp-att-[a-z]{3}-\d{3}\/$/);
  const app = readFileSync("src/app/App.tsx", "utf8");
  assert.match(app, /path="\/workwear\/"/);
  assert.doesNotMatch(app, /FieldVest|ServiceVest|Founders|Technician/i, "no separate per-model categories or routes");
  for (const html of projected.map(render)) assert.match(html, /href="\/workwear\/">Workwear<\/a>/, "breadcrumb returns to the collection");
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  assert.doesNotMatch(sitemap, /workwear|wrk-vst/i, "not in the sitemap before owner approval");
  for (const id of ids) assert.ok(!equipment.some(e => e.fleetId === id), `${id} is not a Field Fleet asset`);
});

test("navigation: one single-word Workwear link after Attachments, held out of production builds", () => {
  const header = readFileSync("src/components/SiteHeader.tsx", "utf8");
  assert.match(header, /\["Attachments", "\/equipment\/#attachments"\],\s*\/\/[^\n]*\n\s*\.\.\.\(workwearPreviewEnabled \? \[\["Workwear", "\/equipment\/workwear\/"\]\] : \[\]\)/);
  assert.doesNotMatch(header, /"(FieldVest|ServiceVest|Founders|Technician)/, "no per-model navigation");
  // Rendered without the build-time define (tests, production): no Workwear link.
  assert.doesNotMatch(wrap(React.createElement(SiteHeader)), /Workwear/);
  const vite = readFileSync("vite.config.ts", "utf8");
  assert.match(vite, /__SP_WORKWEAR_PREVIEW__: JSON\.stringify\(command !== "build" \|\| workwearRelease\.public\)/, "dev always; builds only once released");
  assert.match(vite, /: \/sp-\(\?:fieldvest-27\|servicevest-27\|wrk-\|wwr-\|proc-ww-\)\|\\\/workwear\\\/\/i;/, "held-mode guard unchanged");
  assert.match(vite, /const alwaysPrivateWorkwear = \/sp-\(\?:wwr-\|proc-ww-\)\/i;/, "retired and private keys blocked even when released");
  assert.doesNotMatch(vite, /sp-fieldvest-27\.html|sp-servicevest-27\.html/);
  assert.match(readFileSync("scripts/check-passport-artifacts.mjs", "utf8"), /wrk-vst-\\d\{3\}/, "the independent artifact check rejects SP-WRK identifiers");
});

test("landing page: SmashPro Workwear, Connected Workwear collection, Founders Edition featured, Technician Standard listed", () => {
  assert.match(landing, /<h1[^>]*>SmashPro Workwear<\/h1>/);
  assert.match(landing, /<h2[^>]*>Connected Workwear<\/h2>/);
  assert.match(landing, /<p class="attachment-feature__kicker">SP-WRK-VST-001<\/p><h3[^>]*>Founders Edition<\/h3>/);
  assert.match(landing, /Founder-exclusive · one unit planned/);
  assert.match(landing, /Not a technician uniform, retail product or fleet ordering option/);
  const listing = landing.slice(landing.indexOf("workwear-models-title"));
  assert.match(listing, /href="\/equipment\/workwear\/sp-wrk-vst-002\/"/);
  assert.match(listing, /Technician Standard/);
  assert.doesNotMatch(listing.slice(0, listing.indexOf("workwear-ids-title")), /SP-WRK-VST-001/, "the featured model is not repeated in the listing");
  assert.match(landing, /Conceptual render · not manufactured product/);
  assert.doesNotMatch(landing, /\b(buy|add to cart|order now|shop|limited release|in stock)\b/i, "not a retail page");
});

test("shared manufacturing journey: presented once, reconciled, and no future milestone is complete", () => {
  const journey = ww.workwearJourney;
  assert.deepEqual(journey.map(j => j.label), [
    "Product concept development", "OEM supplier selection", "Prototype design selection",
    "Prototype order recorded", "Official production artwork",
    "Factory design approval", "Manufacturing", "Quality inspection", "Shipping", "Delivery", "Field testing", "Commissioning",
  ]);
  const completed = journey.filter(j => j.status === "completed").map(j => j.id);
  assert.deepEqual(completed, ["concept", "supplier-selection", "design-selection", "order"]);
  assert.deepEqual(journey.filter(j => j.status === "in_progress").map(j => j.id), ["artwork"]);
  const firstOpen = journey.findIndex(j => j.status !== "completed");
  assert.ok(journey.slice(firstOpen).every(j => j.status !== "completed"), "no later milestone is complete");
  for (const j of journey) if (j.date) assert.ok(j.date >= "2026-12-06" && j.date <= "2026-12-09", j.id);
  assert.match(journey.find(j => j.id === "order").basis, /Written confirmation/);
  assert.equal((landing.match(/id="manufacturing-journey"/g) ?? []).length, 1);
  assert.equal((landing.match(/class="workwear-journey__step/g) ?? []).length, 12);
  for (const p of projected) {
    assert.ok(!render(p).includes("workwear-journey__step"), "passports reference the shared journey instead of duplicating it");
    assert.equal(p.records.find(r => r.id.endsWith("-rel-journey")).url, "/equipment/workwear/#manufacturing-journey");
  }
});

test("public state is ordered / design review; no future gate is complete or claimed", () => {
  for (const p of projected) {
    assert.equal(p.asset.current_lifecycle_stage, "design_review");
    assert.equal(p.asset.status_label, "Prototype ordered / design review pending");
    for (const stage of passportTemplates.prototype_sample.lifecycleStages) {
      assert.notEqual(domain.lifecycleStageStatus(p, stage.id), "complete", `${p.asset.id}: ${stage.id}`);
    }
    const forbidden = ["proof_received", "proof_approved", "authorization", "deposit_paid", "production_started", "completion"];
    assert.ok(!p.records.some(r => forbidden.includes(r.event_type)), "no factory, payment or production event");
    assert.ok(!p.records.some(r => ["approved", "in_production", "installed", "verified", "field_validated"].includes(r.evidence_state)), "nothing is approved or verified");
    assert.ok(p.records.filter(r => r.kind === "field_test").every(r => r.test_state === "planned"));
    assert.equal(domain.hasProductionEvidence(p), false);
    assert.ok(p.build.gates.some(g => g.id === "publication" && /not a product launch, a retail listing or a manufacturing release/.test(g.detail) && /QR codes follow only after these routes are deployed and verified/.test(g.detail)));
  }
});

test("dated events: Dec 6 outreach, Dec 7 quotation, Dec 8 colours/selection/REV01, Dec 9 order, Dec 10 identifier and model designation", () => {
  for (const p of projected) {
    const events = p.records.filter(r => r.kind === "lifecycle_event").map(r => [r.occurred_at, r.stage_id]);
    assert.deepEqual(events, [["2026-12-06", "concept"], ["2026-12-07", "concept"], ["2026-12-08", "design_review"], ["2026-12-08", "design_review"], ["2026-12-08", "design_review"], ["2026-12-09", "order_placed"], ["2026-12-10", "design_review"], ["2026-12-10", "design_review"], ["2026-12-26", "partner_proof"]]);
    assert.match(p.records.find(r => r.id.endsWith("-event-package-rev01")).detail, /not factory approved/);
    // Dec 26: first physical prototype evidence is a proof-stage event, never production, QC or acceptance.
    const proto = p.records.find(r => r.id.endsWith("-event-prototype"));
    assert.match(proto.title, /First physical prototype production evidence received — design verification and QC pending/);
    assert.match(proto.detail, /not confirmation of finished production, final branding, fit, certification or factory acceptance/);
    assert.deepEqual([proto.source_type, proto.evidence_state, proto.event_type], ["supplier", "submitted", "planning"]);
    const ev = p.records.find(r => r.id.endsWith("-ev-prototype"));
    assert.match(ev.detail, /archived privately/);
    assert.doesNotMatch(JSON.stringify(p), /drive\.google\.com|whatsapp|wa\.me|\+1 ?803/i, "no private links or channel identifiers in the public projection");
    assert.match(ev.detail, /Not published/);
    for (const g of ["quality-acceptance", "device-fitment", "official-artwork", "media-release"]) assert.ok(p.build.gates.some(x => x.id === g), g);
    assert.ok(!p.records.some(r => r.kind === "media" && r.media_kind !== "concept"), "prototype media is not published");
    assert.match(p.records.find(r => r.id.endsWith("-event-selection")).detail, /not factory approval/);
    const identifier = p.records.find(r => r.id.endsWith("-event-identifier"));
    assert.match(identifier.detail, /not a product, artwork or factory approval/);
    assert.equal(identifier.evidence_state, "submitted");
  }
  assert.ok(projected[0].records.some(r => r.id === "fv-event-founder-designation" && /one unit planned/.test(r.detail)));
  assert.ok(projected[1].records.some(r => r.id === "sv-event-technician-standard" && /No issue quantity, bulk order or fleet rollout is authorized/.test(r.detail)));
});

test("assignment: Founders Edition is founder-exclusive (one unit); Technician Standard is the fleet model", () => {
  const [founders, technician] = ww.workwearModels;
  assert.equal(founders.featured, true);
  assert.equal(technician.featured, false);
  assert.deepEqual([founders.assignment.kind, founders.assignment.plannedUnits], ["founder_exclusive", 1]);
  assert.equal(technician.assignment.kind, "technician_fleet");
  assert.equal(technician.assignment.plannedUnits, undefined, "no fleet quantity is invented");
  const [fv, sv] = projected;
  assert.ok(fv.build.restrictions[0].startsWith("Founder-exclusive: one unit planned"));
  assert.match(fv.asset.overview, /not a technician uniform, retail product or fleet ordering option/);
  assert.match(sv.asset.overview, /future technician fleet expansion/);
  for (const html of projected.map(render)) assert.doesNotMatch(html, /limited release|for sale|order now/i);
});

test("media: conceptual presentation with front and rear views, AI lettering removed, all labelled concept, none claiming evidence", () => {
  // Public artwork carries no retired title, edition badge or AI wordmark; the owner-selected source
  // renders are kept for traceability under docs/ only, which is never copied into a build.
  for (const n of ["001", "002"]) {
    assert.ok(existsSync(`docs/catalog/workwear/source-renders/sp-wrk-vst-${n}-concept-render-owner-selected-2026-12-08.webp`));
    assert.ok(!existsSync(`images/sp-wrk-vst-${n}-concept-render-owner-selected-2026-12-08.webp`), "AI-lettered source render must not be a public image");
  }
  for (const p of projected) {
    const media = p.records.filter(r => r.kind === "media");
    assert.deepEqual(media.map(r => r.title), ["Conceptual presentation · front and rear", "Front view · conceptual render", "Rear view · conceptual render"]);
    assert.match(media[0].detail, /AI-generated wordmarks, historical title and edition badge were removed/);
    assert.match(media[0].detail, /official SmashPro rounded badge vector master \(2026-07-24\) was then placed digitally/);
    assert.equal(p.asset.hero_media_id, media[0].id);
    for (const m of media) {
      assert.equal(m.media_kind, "concept");
      assert.equal(m.evidence_classification, "conceptual_render");
      assert.match(m.detail, /Not a supplier photo, not a factory proof and not manufactured product/);
      assert.equal(m.productionEvidence || m.factoryEvidence || m.fieldEvidence, false);
      assert.match(m.url, /^\/equipment\/images\/sp-wrk-vst-00[12]-concept-(presentation|front-view|rear-view)-2026-12-10\.webp$/);
      assert.ok(existsSync(m.url.replace("/equipment/", "")), m.url);
      assert.match(m.alt, /Concept only/);
    }
  }
});

test("passport content covers every required section", () => {
  const groups = ["identity", "construction", "mounting", "camera", "radio", "storage", "quality", "delivery", "liveview", "care"];
  for (const p of projected) {
    const specGroups = new Set(p.records.filter(r => r.kind === "specification").map(r => r.group_id));
    for (const g of groups) assert.ok(specGroups.has(g), `${p.asset.id} is missing ${g}`);
    assert.ok(p.records.some(r => r.title === "Official product identifier" && r.value.startsWith(p.asset.id)));
    assert.ok(p.records.some(r => r.title === "Designation"));
    assert.ok(p.records.some(r => r.kind === "relationship" && /field study/i.test(r.title)));
    assert.ok(p.records.some(r => r.kind === "relationship" && r.title === "SP-LiveView relationship"));
    const html = render(p);
    for (const label of ["Equipment mounting", "Body camera integration", "Radio and shoulder microphone", "Storage and accessories", "Quality inspection", "Delivery and commissioning", "SP-LiveView integration", "Maintenance and care", "Materials and construction"]) {
      assert.match(html, new RegExp(label), `${p.asset.id} renders ${label}`);
    }
    assert.match(html, /Development history/);
  }
});

test("garment identity: model IDs are distinct from individually issued garment serials", () => {
  for (const p of projected) {
    assert.match(p.records.find(r => r.title === "Issued garment IDs").value, /each issued garment receives its own serial on receipt.*none allocated/);
    assert.doesNotMatch(JSON.stringify(p), /SP-WRK-VST-00[12]-[A-Z]-(P\d{3}|\d{4})/, "no garment serial is allocated before receipt");
  }
});

test("privacy: no vendor identity, money, credit amounts, contacts, order data or private references are public", () => {
  for (const p of passports) assert.equal(p.procurement, undefined, "no procurement object in the public repo");
  for (const blob of publicBlobs()) {
    assert.doesNotMatch(blob, /(\$|USD|US\$|¥|RMB|CNY)\s?\d/i, "no prices");
    assert.doesNotMatch(blob, /\b\d+(\.\d+)?\s?%\s?(off|credit|deposit|discount)/i, "no negotiated percentages");
    assert.doesNotMatch(blob, /[\w.+-]+@[\w-]+\.[\w.]+/, "no email addresses");
    assert.doesNotMatch(blob, /(\+\d{1,3}[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|\+86|\+1\s?\d/, "no phone numbers");
    assert.doesNotMatch(blob, /alibaba\.com|1688\.com|made-in-china/i, "no supplier storefront links");
    assert.doesNotMatch(blob, /Golden Weather|Areeba|Pakistan|Hopkins/i, "no seller, contact, origin or delivery address");
    assert.doesNotMatch(blob, /\b\d{9,}\b/, "no order or transaction numbers");
    assert.doesNotMatch(blob, /\b(Discover|Visa|Mastercard|Amex|PayPal|Payoneer)\b/i, "no payment method");
    assert.doesNotMatch(blob, /\b(DDP|DAP|FOB|EXW|CIF)\b/, "no trade terms");
    assert.doesNotMatch(blob, /ship(s|ped)?[- ]from|shipping origin/i, "ship-from stays private");
    assert.doesNotMatch(blob, /\bsales tax\b|\bsubtotal\b|\bbalance due\b/i, "no order arithmetic");
    assert.doesNotMatch(blob, /SEL26K|invoice/i, "no camera invoice references");
  }
  for (const p of projected) {
    assert.ok(!p.records.some(r => r.source_ref?.startsWith("digital-hq:")), "private HQ references are stripped");
    assert.ok(!JSON.stringify(p).includes("China"), "origin is not assumed");
  }
  const c = structuredClone(passports[0]);
  c.procurement = { partner_price: 987654, internal_notes: "WW_PRIVATE_CANARY" };
  c.records.push({ ...c.records[0], id: "ww-private", visibility: "private", detail: "WW_PRIVATE_CANARY" });
  const out = JSON.stringify(domain.projectPassportPublicRecord(c));
  assert.ok(!out.includes("WW_PRIVATE_CANARY") && !out.includes("987654"));
});

test("shared procurement: one ID, two linked lines with canonical IDs and aliases, no cost split, no bulk commitment", () => {
  const proc = wp.workwearProcurement;
  assert.deepEqual(cw.workwearProcurement, proc, "one procurement record, re-exported, not redefined");
  assert.doesNotMatch(readFileSync("src/data/connectedWorkwear.ts", "utf8"), /export const workwearProcurement/);
  assert.equal(proc.status, ww.workwearProcurementStatus);
  assert.equal(proc.id, "SP-PROC-WW-27-001");
  assert.deepEqual(proc.lines.map(l => [l.productId, l.developmentReference]), [["SP-WRK-VST-001", "SP-FieldVest-27"], ["SP-WRK-VST-002", "SP-ServiceVest-27"]]);
  assert.ok(proc.lines.every(l => l.quantity === 1 && !("unitPrice" in l) && !("lineTotal" in l) && !("proposedCatalogId" in l)));
  assert.equal(proc.costAllocation, "not_allocated");
  assert.equal(proc.bulkCommitment, false);
  // The join key is private: it never reaches a public projection, the landing page or client code.
  for (const p of projected) {
    assert.match(p.records.find(r => r.title === "Shared procurement").value, /private Digital HQ procurement record/);
    assert.doesNotMatch(JSON.stringify(p), /PROC-WW/i);
  }
  assert.doesNotMatch(landing, /PROC-WW/i);
  for (const file of ["src/pages/WorkwearPage.tsx", "src/data/workwear.ts", "src/components/SiteHeader.tsx", "src/app/App.tsx"]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /PROC-WW|workwearProcurement["']|from "\.\/workwearProcurement"|data\/workwearProcurement/, `${file} must not carry the private procurement key`);
  }
});

test("release state: owner-approved release committed; public requires a dated owner approval; rehearsal is never the committed state", () => {
  assert.deepEqual(rs.workwearRelease, { public: true, stage: "development", approval: { approver: "Owner", approvedOn: "2026-12-10", reference: "smashpro-equipment#179 issuecomment-7582709858" } }, "committed state is the owner-approved development-stage release");
  assert.deepEqual(rs.currentWorkwearRelease(), { public: true, rehearsal: false }, "the approved state is a real release, not a rehearsal");
  const held = { public: false, stage: "development", approval: null };
  assert.deepEqual(rs.resolveWorkwearRelease(held, false), { public: false, rehearsal: false });
  assert.deepEqual(rs.resolveWorkwearRelease(held, true), { public: true, rehearsal: true });
  assert.deepEqual(rs.resolveWorkwearRelease(rs.workwearRelease, true), { public: true, rehearsal: false }, "rehearsal flag is inert once released");
  assert.throws(() => rs.resolveWorkwearRelease({ public: true, stage: "development", approval: null }, false), /owner approval record/);
  assert.throws(() => rs.resolveWorkwearRelease({ public: true, stage: "development", approval: { approver: "Owner", approvedOn: "soon", reference: "x" } }, false), /owner approval record/);
  assert.deepEqual(rs.resolveWorkwearRelease({ public: true, stage: "development", approval: { approver: "Owner", approvedOn: "2026-12-11", reference: "smashpro-equipment#179" } }, false), { public: true, rehearsal: false });
  // Released publication gate in the committed state; the wording never claims a product launch.
  for (const p of projected) assert.equal(p.build.gates.find(g => g.id === "publication").title, "Development-stage record");
  const source = readFileSync("src/data/connectedWorkwear.ts", "utf8");
  assert.match(source, /Owner release approval required/, "held gate wording kept for rollback");
  assert.match(source, /Development-stage record/);
  assert.match(source, /not a product launch, a retail listing or a manufacturing release/);
  // Deploy wiring: the dispatch input must match the committed state; the rehearsal output is not deployed.
  const deploy = readFileSync(".github/workflows/deploy.yml", "utf8");
  assert.match(deploy, /workwear_release:[\s\S]*?default: false/);
  assert.match(deploy, /release-source\/scripts\/verify-workwear-release\.mjs "\$\{\{ inputs\.workwear_release \}\}" dist/);
  assert.match(deploy, /npm run rehearse:workwear/);
  assert.match(deploy, /equipment_sftp\.py release --site dist /);
  assert.doesNotMatch(deploy, /dist-workwear-rehearsal/);
  assert.match(readFileSync(".gitignore", "utf8"), /^dist-workwear-rehearsal\/$/m);
});

test("relationships: sibling passports link both ways; LiveView is concept-only; camera study does not identify the device", () => {
  const [fv, sv] = projected;
  assert.equal(fv.records.find(r => r.id === "fv-rel-sibling").url, "/equipment/workwear/sp-wrk-vst-002/");
  assert.equal(fv.records.find(r => r.id === "fv-rel-sibling").target_id, "SP-WRK-VST-002");
  assert.equal(sv.records.find(r => r.id === "sv-rel-sibling").url, "/equipment/workwear/sp-wrk-vst-001/");
  assert.equal(sv.records.find(r => r.id === "sv-rel-sibling").target_id, "SP-WRK-VST-001");
  for (const p of projected) {
    const live = p.records.find(r => r.id.endsWith("-rel-liveview"));
    assert.equal(live.evidence_state, "concept");
    assert.match(live.detail, /No device pairing, streaming or LiveView availability is claimed/);
    assert.match(p.records.find(r => r.id.endsWith("-rel-camera-study")).detail, /Owner confirmation of the name mapping is pending/);
  }
  for (const system of ["SP-LiveView", "Radio communications", "SPGo", "Workwear", "Digital HQ"]) assert.ok(ww.workwearEcosystem.some(e => e.system === system), system);
  assert.match(ww.workwearEcosystem.find(e => e.system === "SP-LiveView").state, /not operational/);
});

test("no operational claims: streaming, radio integration and commissioning are not presented as working", () => {
  for (const blob of [landing, ...projected.map(render)]) {
    assert.doesNotMatch(blob, /\b(certified|ANSI 107 compliant|ready for (field|operational) use)\b/i);
    assert.doesNotMatch(blob, /\b(live streaming is (available|operational)|now streaming|radio integration is (available|operational)|commissioned and)\b/i);
  }
  for (const p of projected) {
    assert.match(p.records.find(r => r.group_id === "liveview" && r.title === "Streaming").value, /^Not operational/);
    assert.match(p.records.find(r => r.group_id === "delivery" && r.title === "Commissioning").value, /^Not commissioned/);
  }
});

test("branding gate: official vectors required, render colours not approved, machine paint and fabric colours kept separate", () => {
  for (const p of projected) {
    const value = title => p.records.find(r => r.kind === "specification" && r.title === title)?.value ?? "";
    assert.match(value("Wordmark source"), /Official SmashPro vector master required/);
    assert.match(value('"Pro" wordmark colour'), /SMASH #81C342, PRO white/);
    assert.match(value('"Pro" wordmark colour'), /needs owner approval/);
    assert.match(value("RAL 6018"), /not a digital wordmark value or a garment fabric standard/);
    assert.match(value("Garment fabric colours"), /fluorescent fabric is not a brand colour/);
    assert.match(value("Safety certification"), /None claimed/);
    assert.match(value("Operational readiness"), /Not ready/);
    assert.ok(p.build.gates.some(g => g.id === "official-artwork" && /SP-WRK-VST identifiers/.test(g.detail)));
  }
  for (const html of [landing, ...projected.map(render)]) assert.doesNotMatch(html, /#9BE300|#7A00CC|#20B96A|#7CE11E/i, "no UI, 2027-apparel or AI-render colour substitutes the equipment green");
});

test("body camera: Snake Eyes mapping is attributed and pending; dimensions are manufacturer-reported; radio unidentified", () => {
  for (const p of projected) {
    const spec = t => p.records.find(r => r.kind === "specification" && r.title === t);
    assert.match(spec("Body camera").value, /working name for the Shelleyes S7\+.*owner confirmation pending.*received 2026-12-11.*commissioning pending/);
    assert.match(spec("Camera size and mount (manufacturer-reported)").value, /83 × 55 × 29 mm · 155 g.*not measured/);
    assert.match(spec("Radio and shoulder mic").value, /^Not identified/);
    assert.equal(spec("Radio and shoulder mic").evidence_state, "requested");
  }
});

test("Founders Edition keeps the supplier orange MOLLE vest as its physical manufacturing reference", () => {
  const [fv, sv] = projected;
  const config = fv.records.filter(r => r.kind === "configuration").map(r => `${r.title} ${r.detail}`).join("|");
  for (const t of ["Physical manufacturing reference: supplier's orange MOLLE vest", "center chest panel", "three front utility pouches", "rear zippered MOLLE storage"]) assert.match(config, new RegExp(t));
  const ref = fv.records.find(r => r.id === "fv-supplier-reference");
  assert.equal(ref.document_kind, "supplier_reference");
  assert.equal(ref.url, undefined, "no supplier photo is published before rights are documented");
  assert.ok(!sv.records.some(r => r.document_kind === "supplier_reference"));
});

test("Dec 9 order milestone completes no stage", () => {
  for (const p of projected) {
    const ev = p.records.find(r => r.id.endsWith("-event-order"));
    assert.equal(ev.stage_id, "order_placed");
    assert.equal(ev.event_type, "planning");
    assert.equal(ev.evidence_state, "submitted");
    assert.match(ev.detail, /one sample per model/);
    assert.match(p.asset.status_detail, /Prototype order recorded December 9, 2026/);
    assert.ok(p.build.gates.some(g => g.id === "model-confirmation"));
    assert.ok(p.build.restrictions.some(r => /Not design-verified, quality accepted, received or field evaluated/.test(r)));
  }
});

test("SS27 campaign poster: present, labelled concept, no safety claim, only VST-001 linked", () => {
  const { workwearCampaign } = ww;
  assert.ok(existsSync(workwearCampaign.image.url.replace("/equipment/", "")), workwearCampaign.image.url);
  assert.match(workwearCampaign.image.alt, /Concept only/);
  assert.match(workwearCampaign.disclosure, /AI-generated/);
  assert.match(workwearCampaign.disclosure, /No high-visibility or safety standard is claimed/);
  assert.deepEqual(workwearCampaign.pieces.filter(p => "publicPath" in p).map(p => p.id), ["SP-WRK-VST-001"]);
});

test("SS27 campaign poster renders on the Workwear collection page", () => {
  const html = renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(WorkwearPage)));
  assert.match(html, /sp-wrk-ss27-workwear-poster-2026-12-10\.webp/);
  assert.match(html, /Built for the field\./);
});


test("public Workwear journey, projections and rendered pages exclude commercial settlement state", () => {
  const forbidden = /\b(?:payment|settlement|Alibaba|sample credit|extra colour charge|commercial quotation)\b/i;
  for (const surface of [JSON.stringify(ww.workwearJourney), landing, ...projected.map(p => JSON.stringify(p)), ...projected.map(render)]) {
    assert.doesNotMatch(surface, forbidden);
  }
});
