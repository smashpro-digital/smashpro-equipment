import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: "custom" });
const { attachments } = await server.ssrLoadModule("/src/data/attachments.ts");
const { equipment } = await server.ssrLoadModule("/src/data/equipment.ts");
await server.close();

const withGraphics = [...attachments, ...equipment].filter(item => item.graphics).map(item => ({ passportId: item.passportId ?? item.fleetId, graphics: item.graphics }));

test("OVIS-01 gate: nothing is production-ready without production approval", () => {
  for (const { passportId, graphics } of withGraphics) {
    if (graphics.productionReady) assert.equal(graphics.approval, "production-approved", passportId);
    if (graphics.installed) assert.equal(graphics.productionReady, true, `${passportId} installed without production approval`);
  }
});

test("graphics records reference committed standards and placement registers, never master files", () => {
  for (const { passportId, graphics } of withGraphics) {
    assert.ok(existsSync(graphics.standardDoc), `${passportId}: ${graphics.standardDoc}`);
    assert.ok(existsSync(graphics.placementRegister), `${passportId}: ${graphics.placementRegister}`);
    assert.ok(graphics.placementIds.length > 0);
    for (const key of ["film", "laminate", "colours", "substrate"]) assert.ok(graphics.material[key], `${passportId} material.${key}`);
    assert.match(graphics.mastersLocation, /Private/);
    assert.doesNotMatch(JSON.stringify(graphics), /\.(ai|aic|psd|svg|pdf)\b/i, `${passportId} must not point at master artwork files`);
  }
});

test("RHINO BITE is a treatment of SP-ATT-GRP-001, R2 revision requested, not installed", () => {
  const grapple = attachments.find(item => item.passportId === "SP-ATT-GRP-001");
  assert.equal(grapple.publicPath, "/equipment/attachments/sp-att-grp-001/");
  assert.equal(grapple.graphics.standard, "OVIS-01");
  assert.equal(grapple.graphics.approval, "revision-requested");
  assert.match(grapple.graphics.artworkRevision, /^R2 revision requested/);
  assert.equal(grapple.graphics.productionReady, false);
  assert.equal(grapple.graphics.installed, false);
  assert.match(grapple.graphics.treatment, /RHINO BITE/);
});

test("the master-artwork guard rejects file references", () => {
  const guard = /\.(ai|aic|psd|svg|pdf)\b/i;
  for (const ref of ["Private: artwork/master.ai", "https://example.com/master.svg", "cut.PDF"]) assert.match(ref, guard);
  assert.doesNotMatch("Private: Google Drive Equipment Identity archive", guard);
});
