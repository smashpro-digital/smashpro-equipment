import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' }, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: 'custom' });
const [domain, data, components, indexModule, equipmentModule, home] = await Promise.all([
  '/src/domain/passportAutomation.ts', '/src/data/passportRecords.ts', '/src/components/EquipmentPassport.tsx', '/src/domain/publicEquipmentIndex.ts', '/src/data/equipment.ts', '/src/pages/HomePage.tsx',
].map(p => server.ssrLoadModule(p)));
await server.close();

const source = data.canonicalPassports.find(p => p.asset.id === 'SP-BEBA-UT-LD-26');
const p = domain.projectPassportPublicRecord(source);
const html = renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(components.EquipmentPassport, { passport: p })));
const item = equipmentModule.equipment.find(e => e.fleetId === 'SP-BEBA-UT-LD-26');
const row = indexModule.publicEquipmentIndexRow(item, p);
const homeHtml = renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(home.HomePage)));
const publicText = [JSON.stringify(p), html, JSON.stringify(item), JSON.stringify(row), readFileSync('sp-beba-ut-ld-26.html', 'utf8'), readFileSync('docs/fleet/SP-BEBA-UT-LD-26-PASSPORT.md', 'utf8')].join('\n');

test('BEBA Utility identity: BEBA family, light-duty utility trailer on the dealer-stock renderer', () => {
  assert.ok(source);
  assert.equal(p.asset.fleet_id, 'SP-BEBA-UT-LD-26');
  assert.equal(p.asset.name, 'BEBA Utility');
  assert.equal(p.build.renderer, 'generic');
  assert.equal(p.asset.build_type, 'dealer_stock');
  assert.equal(p.asset.manufacturer, 'Trailers by Premier');
  assert.equal(p.asset.oem_model, 'T614TA');
  assert.match(html, /Carry the tools\. Carry the load\. Carry the mission\./);
  assert.match(publicText, /provisional/i);
});

test('acquired under rent-to-own; never owned outright, commissioned, dispatchable or rentable', () => {
  for (const stage of ['candidate', 'dealer_review', 'reservation', 'contract', 'delivery']) assert.equal(domain.lifecycleStageStatus(p, stage), 'complete', stage);
  assert.equal(domain.lifecycleStageStatus(p, 'registration'), 'current');
  for (const stage of ['commissioning', 'field_validation', 'service']) assert.equal(domain.lifecycleStageStatus(p, stage), 'pending', stage);
  assert.equal(p.asset.status_label, 'Acquired · Commissioning Pending');
  assert.equal(item.statusLabel, p.asset.status_label);
  assert.match(p.asset.status_detail, /rent-to-own agreement; not owned outright/);
  assert.match(p.asset.status_detail, /not available for customer rental/);
  assert.doesNotMatch(publicText, /owned outright by SmashPro|fully commissioned|(?<!not )available for (customer )?rental/i);
  assert.ok(p.records.filter(r => r.kind === 'field_test').length === 15);
  assert.ok(p.records.filter(r => r.kind === 'field_test').every(r => r.test_state === 'planned'));
  assert.ok(!p.records.some(r => ['installed', 'field_validated', 'approved'].includes(r.evidence_state)));
  assert.ok(!p.records.some(r => r.evidence_classification), 'no commissioned evidence');
});

test('upgrade register UP-001..UP-007 is proposed only and split essential / conditional / optional', () => {
  const ups = p.records.filter(r => /^beba-ut-up-/.test(r.id));
  assert.deepEqual(ups.map(r => r.title.match(/UP-00\d/)[0]), ['UP-001', 'UP-002', 'UP-003', 'UP-004', 'UP-005', 'UP-006', 'UP-007']);
  for (const r of ups.slice(0, 3)) assert.match(r.detail, /^Priority: Critical\./);
  for (const r of ups.slice(3, 5)) assert.match(r.detail, /^Priority: High\./);
  for (const r of ups.slice(5)) assert.match(r.detail, /^Priority: Optional\./);
  for (const r of ups) assert.match(r.detail, /Commissioning class: (essential|conditional|optional)/);
  assert.ok(ups.slice(5).every(r => /not (a|a commissioning) prerequisite|is not a commissioning prerequisite/.test(r.detail)), 'cosmetic and security items never gate commissioning');
  for (const r of ups) { assert.equal(r.evidence_state, 'requested'); assert.match(r.detail, /Proposed, not installed/); }
  assert.doesNotMatch(publicText, /\d+(\.\d+)?\s?(in|inch|")\s?(of\s)?rise/i, 'no invented hitch rise measurement');
  assert.match(publicText, /does not (prove|establish) (working )?electric trailer brakes/);
});

test('manufacturer ratings are unverified and the listed payload is never an approved tow load', () => {
  for (const id of ['gvwr', 'empty', 'payload', 'gawr', 'coupler', 'vin']) assert.equal(source.records.find(r => r.id === 'beba-ut-spec-' + id).evidence_state, 'review_pending', id);
  assert.match(publicText, /not an approved load for any tow vehicle/i);
  assert.equal(row.asset_group, 'trailers-transport');
  assert.ok(!row.quick_specs.some(s => /GVWR|capacity|empty/i.test(s)), 'unverified ratings are not quick specs');
});

test('HUDUMA is an associated, non-exclusive tow vehicle', () => {
  const rel = p.records.find(r => r.id === 'beba-ut-rel-huduma');
  assert.equal(rel.target_id, 'SP-HUDUMA-27');
  assert.match(rel.detail, /not exclusive/);
  assert.match(rel.detail, /only after the combination passes/);
});

test('hero is an actual dealer photograph of the unit, with responsive files present', () => {
  const media = p.records.filter(r => r.kind === 'media');
  assert.equal(media.length, 4);
  assert.equal(p.asset.hero_media_id, 'beba-ut-photo-front');
  for (const r of media) {
    assert.equal(r.media_kind, 'dealer');
    assert.equal(r.productionEvidence || r.factoryEvidence || r.fieldEvidence, false);
    for (const c of r.srcset.split(', ')) assert.ok(existsSync(c.split(' ')[0].replace('/equipment/', '')), c);
  }
  assert.equal(row.hero_image, '/equipment/images/sp-beba-ut-ld-26-dealer-front-three-quarter-2026-12-16-1536.webp');
});

test('no contract number, VIN, financial terms, address, phone or device IDs are public', () => {
  // Private values are checked by SHA-256 only, so this public test never contains them.
  const privateHashes = new Set([ 'afb0d7874ee3f16d6b28ae537c57bdace462aebb19e87d29e0b3e6215e57f953', '4276fa28d7e399c536d8eaf7f914da155ae49891d5dd2bce27898741e46a8efa', 'd8ccdb692bfaf4be9a12c89db59c518353c5f7cd6221eac0ae45d5753ce0fd36', '1d8db3fc1a00eed996d34bbd5363567c15c68755ba190963174358ba97b62334', 'e039578ab6e8b2a77865a74e851e890cded8d28eb5fe05a145a4f6d64544fe2e', '616575e34ba687a459fdf38d3f401be74d0c3d68c3834f4fd375ee4b233795ac', '724d3a2fa91c68a62e23579bf5e390be7516e5b7c0edcb1114adb6567fe5b1d4', '8ce7abe6106916896bdc954dfb375fb89177fb7895133df49b1778f6e247b2e8', '8c563c03233d97f50d3848696055940f7994bcb37cee20f0438d26cb46d3b60a', '7fff7f36f92e783c3c16ad9ead044545dbae399669a7ae5107e316e288313b63', 'da454b02b4700b1f5dc5f9de972a531934ccb666cd00ed832fe6a36ece8b9ec3', '97cbbe864ebd3df7abb1823b06e76774eb1d2c774af61f5aaa62e7c357bf9644', '104eb205286f14f6880b8e71f6af2eee363541b5a55dd2216b521ebc86fb3dd4', '4081727199b4caa09b99c1bf157105d273428d2df093e8d7da3e7af552bb5a1b', '06caed258cc4266f01162848292f0064db7edc65eb3442d064402732ad29d62b', 'c375680491d529f054894c4e7fc9e97d3f7bdad2de391b88e49e7982178537d4',  ]);
  const words = publicText.toLowerCase().split(/[^a-z0-9$.@-]+/).map(w => w.replace(/^[.@-]+|[.@-]+$/g, '')).filter(Boolean);
  const tokens = new Set(words.flatMap(w => [w, ...w.split(/[@/]/)]));
  const hits = [...tokens].filter(t => privateHashes.has(createHash('sha256').update(t).digest('hex')));
  assert.equal(hits.length, 0, hits.length + ' private value(s) in public output');
  assert.doesNotMatch(publicText, /\b[A-HJ-NPR-Z0-9]{17}\b/, 'no 17-character VIN');
  assert.doesNotMatch(publicText, /\$\s?\d/, 'no dollar amounts');
  assert.doesNotMatch(publicText, /contract (number|#|no\.?)\s*\d/i);
  for (const r of source.records.filter(r => r.kind === 'evidence')) assert.equal(r.source_visibility, 'private', r.id);
});

test('listed in Equipment Showcase under Trailers & Transport, index, build entry and sitemap', () => {
  assert.match(homeHtml, /id="trailers-transport"/);
  assert.match(homeHtml, /Trailers &amp; Transport/);
  assert.match(homeHtml, /data-fleet-id="SP-BEBA-UT-LD-26"/);
  assert.equal(row.public_path, '/equipment/sp-beba-ut-ld-26.html');
  assert.match(readFileSync('vite.config.ts', 'utf8'), /sp-beba-ut-ld-26\.html/);
  assert.match(readFileSync('public/sitemap.xml', 'utf8'), /equipment\/sp-beba-ut-ld-26\.html/);
  assert.match(readFileSync('sp-beba-ut-ld-26.html', 'utf8'), /<link rel="canonical" href="https:\/\/smashpro\.app\/equipment\/sp-beba-ut-ld-26\.html"/);
});

test('passports link to the published Garage light-duty pilot project', () => {
  const rel = p.records.find(r => r.id === 'beba-ut-rel-garage-ldl-pilot');
  assert.equal(rel.url, 'https://smashpro.app/project/sp-ldl-pilot-01/', 'absolute URL survives the public projection');
  assert.match(rel.detail, /not a dispatch approval/);
});
