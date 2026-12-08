// Connected Workwear (issue #178): privacy, status, relationships, routes and approval gates.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const server = await createServer({ configFile: false, esbuild: { jsx: "automatic" }, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, appType: "custom" });
const ww = await server.ssrLoadModule("/src/data/connectedWorkwear.ts");
const { canonicalPassports } = await server.ssrLoadModule("/src/data/passportRecords.ts");
const domain = await server.ssrLoadModule("/src/domain/passportAutomation.ts");
const { passportTemplates } = await server.ssrLoadModule("/src/domain/passportTemplates.ts");
const { EquipmentPassport } = await server.ssrLoadModule("/src/components/EquipmentPassport.tsx");
const { equipment } = await server.ssrLoadModule("/src/data/equipment.ts");
await server.close();

const ids = ["SP-FIELDVEST-27", "SP-SERVICEVEST-27"];
const passports = ids.map(id => canonicalPassports.find(p => p.asset.id === id));
const projected = passports.map(p => domain.projectPassportPublicRecord(p));
const render = p => renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(EquipmentPassport, { passport: p })));

test("both passports are registered exactly once, generic-rendered, with distinct routes", () => {
  for (const id of ids) assert.equal(canonicalPassports.filter(p => p.asset.id === id).length, 1, id);
  const paths = projected.map(p => p.asset.public_path);
  assert.deepEqual(paths, ["/sp-fieldvest-27.html", "/sp-servicevest-27.html"]);
  for (const p of projected) {
    assert.equal(p.build.renderer, "generic");
    assert.equal(p.asset.build_type, "prototype_sample");
    assert.equal(p.asset.passport_id, "Pending allocation", "Passport IDs come from Digital HQ, not this repo");
  }
});

test("routes are physical noindex entries, built by Vite, and kept out of the sitemap and showroom index", () => {
  const vite = readFileSync("vite.config.ts", "utf8");
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  for (const slug of ["sp-fieldvest-27", "sp-servicevest-27"]) {
    const html = readFileSync(`${slug}.html`, "utf8");
    assert.match(html, /<meta name="robots" content="noindex,nofollow"/);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://smashpro.app/equipment/${slug}.html"`));
    assert.match(vite, new RegExp(`"${slug}.html"`));
    assert.doesNotMatch(sitemap, new RegExp(slug), `${slug} must not be in sitemap before owner approval`);
  }
  for (const id of ids) assert.ok(!equipment.some(e => e.fleetId === id), `${id} must not enter the fleet showroom index`);
});

test("public state is design review; no future gate is complete or claimed", () => {
  for (const p of projected) {
    assert.equal(p.asset.current_lifecycle_stage, "design_review");
    assert.equal(p.asset.status_label, "Prototype development / design review pending");
    for (const stage of passportTemplates.prototype_sample.lifecycleStages) {
      assert.notEqual(domain.lifecycleStageStatus(p, stage.id), "complete", `${p.asset.id}: ${stage.id}`);
    }
    const forbidden = ["proof_received", "proof_approved", "authorization", "deposit_paid", "production_started", "completion"];
    assert.ok(!p.records.some(r => forbidden.includes(r.event_type)), "no factory, payment or production event");
    assert.ok(!p.records.some(r => ["approved", "in_production", "installed", "verified", "field_validated"].includes(r.evidence_state)), "nothing is approved or verified");
    assert.ok(p.records.filter(r => r.kind === "field_test").every(r => r.test_state === "planned"));
    assert.equal(domain.hasProductionEvidence(p), false);
  }
});

test("dated events: Dec 6 outreach, Dec 7 quotation, Dec 8 colours and owner selection (not factory approval)", () => {
  for (const p of projected) {
    const events = p.records.filter(r => r.kind === "lifecycle_event").map(r => [r.occurred_at, r.stage_id]);
    assert.deepEqual(events, [["2026-12-06", "concept"], ["2026-12-07", "concept"], ["2026-12-08", "design_review"], ["2026-12-08", "design_review"]]);
    const selection = p.records.find(r => r.id.endsWith("-event-selection"));
    assert.equal(selection.source_type, "smashpro");
    assert.match(selection.detail, /not factory approval/);
    assert.equal(selection.evidence_state, "review_pending");
  }
});

test("concept render is labelled as concept and cannot carry factory, production or field evidence", () => {
  for (const p of projected) {
    const media = p.records.filter(r => r.kind === "media");
    assert.equal(media.length, 1);
    const [hero] = media;
    assert.equal(p.asset.hero_media_id, hero.id);
    assert.equal(hero.media_kind, "concept");
    assert.equal(hero.evidence_classification, "conceptual_render");
    assert.match(hero.detail, /Not a supplier photo, not a factory proof and not manufactured product/);
    assert.equal(hero.productionEvidence || hero.factoryEvidence || hero.fieldEvidence, false);
    assert.ok(existsSync(hero.url.replace("/equipment/", "")), hero.url);
  }
});

test("privacy: no vendor identity, money, credit amounts, contacts or private source references are public", () => {
  const source = readFileSync("src/data/connectedWorkwear.ts", "utf8");
  for (const p of passports) assert.equal(p.procurement, undefined, "no procurement object in the public repo");
  const blobs = [source, ...projected.map(p => JSON.stringify(p)), ...projected.map(render)];
  for (const blob of blobs) {
    assert.doesNotMatch(blob, /(\$|USD|US\$|¥|RMB|CNY)\s?\d/i, "no prices");
    assert.doesNotMatch(blob, /\b\d+(\.\d+)?\s?%\s?(off|credit|deposit|discount)/i, "no negotiated percentages");
    assert.doesNotMatch(blob, /[\w.+-]+@[\w-]+\.[\w.]+/, "no email addresses");
    assert.doesNotMatch(blob, /(\+\d{1,3}[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|\+86|\+1\s?\d/, "no phone numbers");
    assert.doesNotMatch(blob, /alibaba\.com|1688\.com|made-in-china/i, "no supplier storefront links");
  }
  for (const p of projected) {
    assert.ok(!p.records.some(r => r.source_ref?.startsWith("digital-hq:")), "private HQ references are stripped");
    assert.ok(!JSON.stringify(p).includes("China"), "origin is not assumed");
  }
  // An injected private record and procurement canary never reach the projection.
  const c = structuredClone(passports[0]);
  c.procurement = { partner_price: 987654, internal_notes: "WW_PRIVATE_CANARY" };
  c.records.push({ ...c.records[0], id: "ww-private", visibility: "private", detail: "WW_PRIVATE_CANARY" });
  const out = JSON.stringify(domain.projectPassportPublicRecord(c));
  assert.ok(!out.includes("WW_PRIVATE_CANARY") && !out.includes("987654"));
});

test("shared procurement: one ID, two linked lines, no cost split, no bulk commitment", () => {
  const proc = ww.workwearProcurement;
  assert.equal(proc.lines.length, 2);
  assert.deepEqual(proc.lines.map(l => l.fleetId), ids);
  assert.ok(proc.lines.every(l => l.quantity === 1 && !("unitPrice" in l) && !("lineTotal" in l)));
  assert.equal(proc.costAllocation, "not_allocated");
  assert.equal(proc.bulkCommitment, false);
  for (const p of projected) {
    const spec = p.records.find(r => r.title === "Shared procurement");
    assert.match(spec.value, new RegExp(proc.id));
  }
});

test("relationships: sibling passports link both ways; LiveView is concept-only; camera study does not identify the device", () => {
  const [fv, sv] = projected;
  assert.equal(fv.records.find(r => r.id === "fv-rel-sibling").url, "/equipment/sp-servicevest-27.html");
  assert.equal(sv.records.find(r => r.id === "sv-rel-sibling").url, "/equipment/sp-fieldvest-27.html");
  for (const p of projected) {
    const live = p.records.find(r => r.id.endsWith("-rel-liveview"));
    assert.equal(live.evidence_state, "concept");
    assert.match(live.detail, /No device pairing, streaming or LiveView availability is claimed/);
    assert.match(p.records.find(r => r.id.endsWith("-rel-camera-study")).detail, /does not identify the Snake Eyes device/);
  }
});

test("branding gate: official vectors required, render colours not approved, no certification or readiness claims", () => {
  for (const p of projected) {
    const value = title => p.records.find(r => r.kind === "specification" && r.title === title)?.value ?? "";
    assert.match(value("Wordmark source"), /Official SmashPro vector master required/);
    assert.match(value("Colour values"), /not approved/);
    assert.match(value("Safety certification"), /None claimed/);
    assert.match(value("Operational readiness"), /Not ready/);
    assert.ok(p.build.gates.some(g => g.id === "official-artwork"));
    assert.ok(p.build.gates.some(g => g.id === "payment" && /No order, deposit or payment/.test(g.detail)));
    const html = render(p);
    assert.doesNotMatch(html, /#9BE300|#7A00CC/i, "render-stated hex values are not published as brand colours");
    assert.doesNotMatch(html, /\b(certified|ANSI 107 compliant|ready for (field|operational) use)\b/i);
  }
});

test("design specifics from the owner direction are present per model", () => {
  const [fv, sv] = projected;
  const titles = p => p.records.filter(r => r.kind === "configuration").map(r => r.title).join("|");
  for (const t of ["Three front utility pouches", "Rear zippered MOLLE pouch", "Snake Eyes body-camera mount", "Founders branding"]) assert.match(titles(fv), new RegExp(t));
  for (const t of ["Fluorescent yellow-green primary", "ID / credential window", "Reinforced camera mount", "Technician branding"]) assert.match(titles(sv), new RegExp(t));
  assert.ok(fv.records.some(r => r.kind === "field_test" && /seated work/.test(r.title)));
});
