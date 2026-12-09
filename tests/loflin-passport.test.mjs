import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const server = await createServer({ configFile: false, esbuild: { jsx: "automatic" }, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, appType: "custom" });
const { attachments } = await server.ssrLoadModule("/src/data/attachments.ts");
const { AttachmentPassportPage } = await server.ssrLoadModule("/src/pages/AttachmentPassportPage.tsx");
const { AttachmentShowroom } = await server.ssrLoadModule("/src/components/AttachmentShowroom.tsx");
const { AttachmentReceiving } = await server.ssrLoadModule("/src/components/AttachmentReceiving.tsx");
await server.close();
const grapple = attachments.find(item => item.passportId === "SP-ATT-GRP-001");
const render = (component, props) => renderToStaticMarkup(React.createElement(MemoryRouter, {}, React.createElement(component, props)));

test("one received serial-numbered grapple with distinct weight and lifecycle records", () => {
  assert.equal(attachments.filter(item => item.passportId === grapple.passportId || item.assetTag === grapple.assetTag).length, 1);
  assert.equal(grapple.assetTag, "SP-GRP-ARDHI-01");
  assert.equal(grapple.model, "SMPRMINIRG");
  assert.equal(grapple.receiving.serialNumber, "2459685");
  assert.equal(grapple.receiving.manufacturedAt, "2026-10-22");
  assert.equal(grapple.receiving.manufacturerJobId, "16486-0001-001");
  assert.equal(grapple.receiving.nameplateMount, "TORODINGO");
  assert.match(grapple.receiving.nameplateWeight, /^Not specified.*blank/);
  assert.match(grapple.weight, /370 lbs.*specification, not measured/);
  assert.match(grapple.receiving.freight.shipment, /390 lbs freight shipment weight/);
  assert.match(grapple.hydraulicRequirement.pressure, /Max 3,200 PSI/);
  assert.equal(grapple.receiving.factoryTest, "TESTED 3200 PSI");
  assert.equal(grapple.receiving.freight.deliveredAt, "2026-11-11");
  assert.equal(grapple.status, "active");
  assert.deepEqual(grapple.verifiedFleetIds, ["SP-ARDHI-26"]);
  assert.equal(grapple.receiving.hostFleetId, "SP-ARDHI-26");
  assert.equal(grapple.serviceUrl, undefined);
});

test("December 9 owner confirmation is the current state; physical completion date is not invented", () => {
  const current = grapple.receiving.currentState;
  assert.equal(grapple.receiving.statusLabel, "Fully Commissioned · Fitment Verified");
  assert.equal(grapple.receiving.showroomStatusLabel, "Fully Commissioned · Fitment Verified");
  assert.equal(current.confirmedAt, "2026-12-09");
  assert.equal(current.note, "Owner confirmation recorded December 9, 2026: Final grinding and cutting are complete, proper fitment on SP-ARDHI-26 is verified, and the grapple is fully commissioned. Rust-Oleum application remains as the final finish task.");
  // The confirmation date is not the physical completion date; neither is a photo filename.
  assert.equal(current.completedAt, undefined);
  assert.equal(grapple.commissionedAt, undefined);
  assert.match(current.completionDateNote, /not independently established/);
  assert.deepEqual(current.pendingTasks.map(task => task.task), ["Apply Rust-Oleum to the reworked steel."]);
  // No invented inspector, approval, measurements or formal test report.
  assert.match(current.evidenceBoundary, /No independent inspector, manufacturer engineering approval, certified mounting dimensions, individually witnessed leak test or formal test report/);
  // Nameplate limit preserved over preliminary 3,500 PSI guidance.
  assert.doesNotMatch(JSON.stringify(grapple.hydraulicRequirement), /3,500/);
});

test("checklist states derive from data: correction, fitment and commissioning complete; only Rust-Oleum pending", () => {
  const checks = grapple.receiving.commissioningChecklist;
  assert.deepEqual(checks.filter(check => check.status === "pending").map(check => check.label), ["Apply Rust-Oleum to the reworked steel."]);
  for (const id of ["fitment-correction", "fitment-verified", "commissioned", "hydraulic-function"]) assert.equal(checks.find(check => check.id === id).status, "completed", id);
  assert.equal(checks.find(check => check.id === "commissioned").date, "2026-12-09");
  const html = render(AttachmentReceiving, { item: grapple });
  const list = html.slice(html.indexOf('<ul class="attachment-commissioning-list">'), html.indexOf("</ul>", html.indexOf('<ul class="attachment-commissioning-list">')));
  assert.equal((list.match(/attachment-status--active">Complete</g) ?? []).length, checks.length - 1);
  assert.equal((list.match(/attachment-status--commissioning">Pending</g) ?? []).length, 1);
  assert.match(html, /Commissioned\. Finish work remains\./);
  // A pending item flips the rendered badge without code changes.
  const reopened = { ...grapple, receiving: { ...grapple.receiving, commissioningChecklist: checks.map(check => ({ ...check, status: "pending" })) } };
  assert.equal((render(AttachmentReceiving, { item: reopened }).match(/attachment-status--commissioning">Pending</g) ?? []).length, checks.length);
});

test("no contradictory current hold, blocked or untested language on the passport or showroom", () => {
  const passport = render(AttachmentPassportPage, { slug: grapple.slug });
  const showroom = render(AttachmentShowroom, { attachments: [{ ...grapple, featured: true }] });
  // Dated history entries ("Complete · history") may name the superseded hold; current-state text may not.
  const withoutHistory = html => html.replace(/<li class="is-completed"><span class="attachment-receiving-timeline__status">Complete · history<\/span>[\s\S]*?<\/li>/g, "").replace(/This supersedes the November 16 mechanical locking hold\./g, "");
  for (const html of [withoutHistory(passport), showroom]) {
    assert.doesNotMatch(html, /Mechanical Locking Hold|locking hold|grapple hold|Commissioning is blocked|commissioning blocked|fitment pending|Received does not mean ready|Not operational or customer-ready|remains unresolved|No test performed|no operating observations/i);
    assert.match(html, /Fully Commissioned · Fitment Verified/);
    assert.match(html, /attachment-status--active/);
  }
  assert.match(passport, /Verified host · fitment verified/);
  assert.match(passport, /Apply Rust-Oleum to the reworked steel\./);
  assert.match(passport, /Physical completion date<\/dt><dd>Not independently established/);
});

test("passport renders verified identity, paid delivery, commissioning state and documented field use", () => {
  const html = render(AttachmentPassportPage, { slug: grapple.slug });
  assert.match(html, /Fully Commissioned · Fitment Verified/);
  for (const value of ["2459685", "SMPRMINIRG", "2026-10-22", "16486-0001-001", "3,200 PSI", "ACME Logistics", "0178760094", "Front Door Service", "Hopkins, South Carolina", "$0 balance"]) {
    assert.ok(html.includes(value), `Missing ${value}`);
  }
  assert.equal(grapple.receiving.commissioningChecklist.length, 6);
  // Field Study 001 is linked and bounded; it is not a completed "Field Test 001" report.
  assert.match(html, /Documented field use · Field Study 001/);
  assert.match(html, /href="https:\/\/smashpro\.app\/ardhi-grapple-fence-removal-field-study\/"/);
  assert.match(html, /does not show that the earlier fitment issue was resolved at that date/);
  assert.doesNotMatch(html, /Field Test 001 · Planned|Field Test 001 report/);
  assert.doesNotMatch(html, /Awaiting Shipment|In transit|shipment pending|balance due|ZIP 29061|803-217|estes\.delivery|Discover|card number/i);
});

test("approved mounted hero preserves delivery and secondary mounting evidence", () => {
  assert.equal(grapple.image, "https://smashpro.app/wp-content/uploads/2026/11/20261113_152010.jpg");
  assert.equal(grapple.imageMetadata.wordpressMediaId, 1067);
  assert.equal(grapple.imageMetadata.width / grapple.imageMetadata.height, 0.75);
  assert.equal(grapple.fieldEvidence.length, 11);
  assert.equal(new Set(grapple.fieldEvidence.map(entry => entry.id)).size, 11);
  assert.equal(grapple.fieldEvidence[0].image, "https://smashpro.app/wp-content/uploads/2026/11/20261111_092910.jpg");
  const secondary = grapple.fieldEvidence.find(entry => entry.wordpressMediaId === 1063);
  assert.equal(secondary.evidenceDate, "2026-11-13");
  assert.match(secondary.image, /20261113_152047.jpg$/);
  assert.ok(grapple.fieldEvidence.every(entry => entry.status === "verified" && entry.image && entry.imageAlt));
  assert.equal(new Set(grapple.fieldEvidence.map(entry => entry.image)).size, 11);
  assert.match(grapple.fieldEvidence.find(entry => entry.wordpressMediaId === 1023).description, /factory pressure testing, not commissioning/);
  const html = render(AttachmentReceiving, { item: grapple });
  assert.equal((html.match(/Public photograph missing/g) ?? []).length, 0);
  assert.match(html, /<details class="attachment-manufacturer-reference">/);
  assert.match(html, /not the delivered serial-numbered SmashPro attachment/);
  assert.equal((html.match(/<img /g) ?? []).length, 12);
});

test("approved receiving image uses existing gallery; unapproved or missing-alt media stays a slot", () => {
  const entry = grapple.fieldEvidence[0];
  const approved = { ...entry, status: "verified", image: grapple.receiving.manufacturerReference.src, imageAlt: "Test fixture for gallery wiring" };
  const html = render(AttachmentReceiving, { item: { ...grapple, fieldEvidence: [approved] } });
  assert.match(html, /Enlarge Delivery and receiving photograph/);
  assert.match(html, /Test fixture for gallery wiring/);
  assert.doesNotMatch(html, /Public photograph missing/);
  for (const invalid of [{ ...approved, status: "pending" }, { ...approved, imageAlt: undefined }]) {
    assert.match(render(AttachmentReceiving, { item: { ...grapple, fieldEvidence: [invalid] } }), /Public photograph missing/);
  }
});

test("showroom links the existing grapple once in both featured and category positions", () => {
  for (const items of [[grapple, ...attachments.filter(item => item !== grapple)], [...attachments.filter(item => item !== grapple), grapple]]) {
    const html = render(AttachmentShowroom, { attachments: items.map((item, index) => ({ ...item, featured: index === 0 })) });
    assert.equal((html.match(/href="\/equipment\/attachments\/sp-att-grp-001\/"/g) ?? []).length, 1);
    assert.match(html, /LOFLIN 42&quot; MINI ROOT GRAPPLE/);
    assert.ok(html.includes(grapple.image));
    assert.match(html, /Fully Commissioned · Fitment Verified/);
    assert.match(html, /attachment-status attachment-status--active/);
    assert.doesNotMatch(html, /Mechanical Locking Hold|In transit · Estes freight/);
  }
});

test("dated history is preserved alongside the completed correction; only the Rust-Oleum finish is pending", () => {
  const completed = grapple.receiving.timeline.filter(event => event.status === "completed");
  assert.deepEqual(completed.map(event => [event.id, event.date]), [
    ["order", "2026-09-09"], ["manufacture", "2026-10-22"], ["fabrication", "2026-10-28"],
    ["paid", "2026-11-05"], ["shipped", "2026-11-05"], ["handoff", "2026-11-09"], ["received", "2026-11-11"],
    ["hydraulic-verification", "2026-11-16"], ["locking-hold", "2026-11-16"], ["field-study-001", "2026-11-28"],
    ["fitment-correction", undefined], ["commissioning", "2026-12-09"],
  ]);
  assert.deepEqual(grapple.receiving.timeline.filter(event => event.historical).map(event => event.id), ["locking-hold", "field-study-001"]);
  assert.deepEqual(grapple.receiving.timeline.filter(event => event.status === "pending").map(event => event.id), ["rust-oleum-finish"]);
  const markup = render(AttachmentReceiving, { item: grapple });
  const html = markup.slice(markup.indexOf('<ol class="attachment-receiving-timeline"'), markup.indexOf("</ol>"));
  assert.equal((html.match(/class="is-completed"/g) ?? []).length, 12);
  assert.equal((html.match(/class="is-pending"/g) ?? []).length, 1);
  assert.match(html, /Complete · history<\/span><time dateTime="2026-11-16">November 16, 2026<\/time><h3>Mechanical locking hold recorded/);
  assert.match(html, /November 9, 2026/);
});

test("four requested receiving groups preserve approved media and label preliminary measurements", () => {
  const html = render(AttachmentReceiving, { item: grapple });
  for (const category of ["Delivery", "Equipment Overview", "Manufacturer Identification", "Mounting and Fitment"]) {
    assert.ok(html.includes(`<h3>${category}</h3>`), `Missing ${category}`);
  }
  assert.match(html, /preliminary physical observations, not certified mounting dimensions/i);
  // Historical photographs carry their own capture context, never the current status label.
  assert.ok(grapple.fieldEvidence.every(entry => entry.lifecycleContext && !/Fully Commissioned/.test(entry.lifecycleContext)));
  assert.equal((html.match(/Initial fitment evaluation · before correction · historical/g) ?? []).length, 4);
  assert.doesNotMatch(html.slice(html.indexOf('id="attachment-receiving-gallery"'), html.indexOf('id="attachment-commissioning"')), /Fully Commissioned · Fitment Verified/);
  assert.match(html, /width="2000" height="1500"/);
});

test("two unpublished videos render working titles but no fake player or publication metadata", () => {
  assert.equal(grapple.receiving.videoSlots.length, 2);
  assert.ok(grapple.receiving.videoSlots.every(slot => !slot.publication));
  const html = render(AttachmentReceiving, { item: grapple });
  assert.match(html, /\$2,297 Later\.\.\. ARDHI&#x27;s New Grapple Is HERE!/);
  assert.match(html, /Can ARDHI Handle This Brush Pile\?/);
  assert.equal((html.match(/Video production pending/g) ?? []).length, 2);
  assert.doesNotMatch(html, /Field test pending|No test or video results recorded/);
  assert.doesNotMatch(html, /<iframe|<video|youtube\.com\/watch|youtube-nocookie\.com/);
});

test("future reviewed video reuses consent player; private, future or wrong-asset publication is hidden", () => {
  const video = {
    equipmentId: grapple.passportId, videoId: "abc123DEF45", title: "Synthetic reviewed video",
    description: "Test fixture only", category: "Delivery", lifecycleStage: "Received",
    publishedAt: "2026-11-11", verifiedAt: "2026-11-11", visibility: "public",
  };
  const withVideo = publication => ({
    ...grapple, receiving: { ...grapple.receiving, videoSlots: [{ ...grapple.receiving.videoSlots[0], publication }] },
  });
  const html = render(AttachmentReceiving, { item: withVideo({ video, duration: "4:20", thumbnail: grapple.receiving.manufacturerReference }) });
  assert.match(html, /Load Synthetic reviewed video/);
  assert.match(html, /Duration: 4:20/);
  assert.match(html, /youtube\.com\/watch\?v=abc123DEF45/);
  assert.doesNotMatch(html, /<iframe/);
  for (const invalid of [{ ...video, visibility: "private" }, { ...video, publishedAt: "2099-01-01" }, { ...video, equipmentId: "SP-ARDHI-26" }]) {
    const markup = render(AttachmentReceiving, { item: withVideo({ video: invalid }) });
    assert.doesNotMatch(markup, /Synthetic reviewed video|4:20|youtube\.com\/watch|Load video|<iframe/);
    assert.match(markup, /Video production pending/);
  }
});

test("ARDHI's grapple references match the commissioned state and keep dated history", async () => {
  const { readFileSync } = await import("node:fs");
  const equipmentSource = readFileSync("src/data/equipment.ts", "utf8");
  const grappleEntry = equipmentSource.match(/\{ id: "ardhi-grapple"[^\n]*\}/)[0];
  assert.match(grappleEntry, /status: "installed"/);
  assert.match(grappleEntry, /Fully commissioned and fitment verified on SP-ARDHI-26 per owner confirmation recorded December 9, 2026/);
  assert.match(grappleEntry, /apply Rust-Oleum to the reworked steel/);
  // The November 16 ARDHI milestone is dated history and stays verbatim.
  assert.match(equipmentSource, /id: "ardhi-inspection-passed-20261116"[^\n]*quick-attach mechanical locking remains on a separate hold/);
  const postDelivery = JSON.parse(readFileSync("src/data/ardhiPostDelivery.json", "utf8"));
  const flagship = readFileSync("src/components/ArdhiFlagship.tsx", "utf8");
  for (const text of [postDelivery.summary, postDelivery.upgradeSummary, flagship, grappleEntry]) {
    assert.doesNotMatch(text, /mechanical-locking hold|grapple hold|remains on hold|Not released for work/i);
  }
  assert.match(postDelivery.summary, /approved for commissioning on November 16, 2026/);
  assert.match(postDelivery.summary, /fully commissioned with fitment verified on SP-ARDHI-26 per owner confirmation recorded December 9, 2026/);
  assert.match(flagship, /'Fleet Status', 'Approved for commissioning · grapple commissioned Dec 9'/);
});
