import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' }, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: 'custom' });
const [domain, data, components, indexModule, equipmentModule] = await Promise.all([
  '/src/domain/passportAutomation.ts', '/src/data/passportRecords.ts', '/src/components/EquipmentPassport.tsx', '/src/domain/publicEquipmentIndex.ts', '/src/data/equipment.ts',
].map(p => server.ssrLoadModule(p)));
await server.close();

const source = data.canonicalPassports.find(p => p.asset.id === 'SP-HUDUMA-27');
const p = domain.projectPassportPublicRecord(source);
const html = renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(components.EquipmentPassport, { passport: p })));
const item = equipmentModule.equipment.find(e => e.fleetId === 'SP-HUDUMA-27');
const row = indexModule.publicEquipmentIndexRow(item, p);
const publicText = [JSON.stringify(p), html, JSON.stringify(item), JSON.stringify(row), readFileSync('sp-huduma-27.html', 'utf8'),
  readFileSync('docs/fleet/SP-HUDUMA-27-PASSPORT.md', 'utf8'), readFileSync('docs/fleet/SP-HUDUMA-27-ACQUISITION.md', 'utf8')].join('\n');

test('HUDUMA is Mobile Service Unit 001 on the generic dealer-stock renderer', () => {
  assert.ok(source, 'canonical record exists');
  assert.equal(p.build.renderer, 'generic');
  assert.equal(p.asset.build_type, 'dealer_stock');
  assert.equal(p.asset.passport_id, 'SPP-2027-0002');
  assert.equal(item.identity.passportId, 'SPP-2027-0002');
  assert.equal(p.asset.status_label, 'Acquisition Scheduled');
  assert.equal(item.statusLabel, 'Acquisition Scheduled');
  assert.match(html, /data-build-type="dealer_stock"/);
  assert.match(html, /Mobile Service Unit 001/);
  assert.match(html, /2020 Honda Odyssey EX-L|Odyssey EX-L/);
});

test('acquisition stays scheduled: reservation complete, possession and later stages pending', () => {
  for (const stage of ['candidate', 'dealer_review', 'reservation']) assert.equal(domain.lifecycleStageStatus(p, stage), 'complete', stage);
  assert.equal(domain.lifecycleStageStatus(p, 'contract'), 'current');
  for (const stage of ['delivery', 'registration', 'commissioning', 'field_validation', 'service']) assert.equal(domain.lifecycleStageStatus(p, stage), 'pending', stage);
  assert.ok(!p.records.some(r => r.evidence_classification), 'no shipped, received or commissioned evidence');
  assert.doesNotMatch(p.asset.status_label, /acquired|delivered|commissioned|in service/i);
  assert.match(p.asset.status_detail, /not acquired, delivered or commissioned until physical possession is confirmed/);
  assert.ok(p.records.filter(r => r.kind === 'field_test').every(r => r.test_state === 'planned'));
});

test('every modification and capability is proposed, never installed', () => {
  const mods = p.records.filter(r => r.id.startsWith('huduma-mod-'));
  assert.equal(mods.length, 8);
  for (const r of mods) {
    assert.equal(r.evidence_state, 'requested', r.id);
    assert.match(r.title, /^Proposed modification: /);
    assert.match(r.detail, /Proposed, not installed/);
  }
  const uses = p.records.filter(r => r.id.startsWith('huduma-use-'));
  assert.equal(uses.length, 7);
  for (const r of uses) { assert.equal(r.evidence_state, 'requested', r.id); assert.match(r.detail, /Planned, not in service/); }
  assert.ok(!p.records.some(r => ['installed', 'field_validated', 'approved'].includes(r.evidence_state)));
  assert.match(html, /RAL 6018 green brake calipers/);
  assert.match(html, /subject to engineering and fitment validation/i);
});

test('media is an identity graphic only: no dealer photograph or render shown as the vehicle', () => {
  const media = p.records.filter(r => r.kind === 'media');
  assert.deepEqual(media.map(r => r.id), ['huduma-identity-graphic']);
  assert.equal(media[0].media_kind, 'concept');
  assert.equal(media[0].fieldEvidence, false);
  assert.ok(existsSync('images/sp-huduma-27-identity.svg'));
  assert.match(readFileSync('images/sp-huduma-27-identity.svg', 'utf8'), /not a vehicle photograph or concept render/i);
  assert.equal(row.hero_image, '/equipment/images/sp-huduma-27-identity.svg');
});

test('no financial terms, full VIN, insurance references, pickup hour or correspondence are public', () => {
  for (const secret of ['5FNRL6H71LB038247', 'LB038247', '038247', '$500', '500.00', 'State Farm', '10 AM', '10:00', 'drivelugoff', 'Caroline', 'Branham'])
    assert.ok(!publicText.includes(secret), secret);
  assert.match(publicText, /ends 8247/);
  for (const r of source.records.filter(r => /deposit|insurance|financing/i.test(r.id))) assert.equal(r.source_visibility, 'private', r.id);
  for (const r of p.records.filter(r => /deposit|insurance|financing/i.test(r.id))) assert.equal(r.source_ref, undefined, `${r.id}: private source stripped from projection`);
});

test('HUDUMA is registered in the showroom, index, build entry and sitemap', () => {
  assert.ok(item, 'equipment entry exists');
  assert.equal(row.fleet_id, 'SP-HUDUMA-27');
  assert.equal(row.public_path, '/equipment/sp-huduma-27.html');
  assert.equal(row.status_label, 'Acquisition Scheduled');
  assert.match(readFileSync('vite.config.ts', 'utf8'), /sp-huduma-27\.html/);
  assert.match(readFileSync('public/sitemap.xml', 'utf8'), /equipment\/sp-huduma-27\.html/);
  assert.match(readFileSync('sp-huduma-27.html', 'utf8'), /<link rel="canonical" href="https:\/\/smashpro\.app\/equipment\/sp-huduma-27\.html"/);
});
