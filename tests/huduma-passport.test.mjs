import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
  assert.equal(p.asset.status_label, 'Acquired · Commissioning Pending');
  assert.equal(item.statusLabel, 'Acquired · Commissioning Pending');
  assert.match(html, /data-build-type="dealer_stock"/);
  assert.match(html, /Mobile Service Unit 001/);
  assert.match(html, /2020 Honda Odyssey EX-L|Odyssey EX-L/);
});

test('acquired December 17: possession complete, registration current, commissioning pending', () => {
  for (const stage of ['candidate', 'dealer_review', 'reservation', 'contract', 'delivery']) assert.equal(domain.lifecycleStageStatus(p, stage), 'complete', stage);
  assert.equal(domain.lifecycleStageStatus(p, 'registration'), 'current');
  for (const stage of ['commissioning', 'field_validation', 'service']) assert.equal(domain.lifecycleStageStatus(p, stage), 'pending', stage);
  assert.ok(!p.records.some(r => r.evidence_classification), 'no commissioned evidence');
  assert.doesNotMatch(p.asset.status_label, /\bcommissioned\b|in service/i);
  assert.match(p.asset.status_detail, /Acquired December 17, 2026/);
  assert.match(p.asset.status_detail, /not commissioned or in service/);
  assert.equal(source.records.find(r => r.id === 'huduma-pickup-scheduled').evidence_state, 'superseded');
  const rel = p.records.find(r => r.id === 'huduma-rel-beba-utility');
  assert.equal(rel.target_id, 'SP-BEBA-UT-LD-26');
  assert.match(rel.detail, /not an exclusive assignment/);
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

test('primary image is a labelled proposed rendering; identity graphic is the hero fallback', () => {
  const media = p.records.filter(r => r.kind === 'media');
  assert.deepEqual(media.map(r => r.id), ['huduma-concept-render-r02', 'huduma-trailer-campaign-2027-concept', 'huduma-identity-graphic']);
  for (const r of media) {
    assert.equal(r.media_kind, 'concept', r.id);
    assert.equal(r.evidence_state, 'concept', r.id);
    assert.equal(r.productionEvidence || r.factoryEvidence || r.fieldEvidence, false, r.id);
  }
  // Renderings say so in title, alt and detail, and never claim to be photographs or installed work.
  for (const r of media.slice(0, 2)) {
    assert.match(r.title, /^Proposed concept rendering/, r.id);
    assert.match(r.alt, /rendering.*not a photograph/i, r.id);
    assert.match(r.detail, /not a photograph|Rendering only/i, r.id);
    assert.match(r.detail, /QR code is obscured/, r.id);
    for (const c of r.srcset.split(', ')) assert.ok(existsSync(c.split(' ')[0].replace('/equipment/', '')), c);
  }
  assert.match(media[1].detail, /no partner, sponsor or supplier relationship is confirmed or implied/);
  assert.match(media[1].detail, /trailer is planned, not acquired/);
  assert.equal(p.asset.hero_media_id, 'huduma-concept-render-r02');
  assert.equal(p.asset.hero_fallback_media_id, 'huduma-identity-graphic');
  assert.match(p.build.hero_caption, /^Proposed concept rendering.*not a photograph/);
  assert.match(html, /srcSet="\/equipment\/images\/sp-huduma-27-concept-render-r02-1536\.webp 1536w/i);
  assert.match(html, /Proposed concept rendering · 2027 trailer campaign/);
  assert.ok(existsSync('images/sp-huduma-27-identity.svg'));
  assert.equal(row.hero_image, '/equipment/images/sp-huduma-27-concept-render-r02-1536.webp');
  assert.equal(item.cardMedia.src, '/equipment/images/sp-huduma-27-showroom-custom-v1-1586.webp');
  assert.match(item.cardMedia.alt, /rendering.*not a photograph/i);
  for (const c of item.cardMedia.srcSet.split(', ')) assert.ok(existsSync(c.split(' ')[0].replace('/equipment/', '')), c);
  assert.equal(item.showroomCard.imageLabel, 'Proposed rendering');
});

test('public srcset candidates pass the same URL checks as url', () => {
  const bad = structuredClone(source);
  bad.records.find(r => r.id === 'huduma-concept-render-r02').srcset = '/equipment/images/a.webp 960w, /private/b.webp 640w';
  assert.equal(domain.projectPassportPublicRecord(bad).records.find(r => r.id === 'huduma-concept-render-r02').srcset, undefined);
  const missing = structuredClone(source); missing.asset.hero_fallback_media_id = 'no-such-media';
  assert.equal(domain.projectPassportPublicRecord(missing).asset.hero_fallback_media_id, undefined);
});

test('no financial terms, full VIN, insurance references, pickup hour or correspondence are public', () => {
  // Private values are checked by SHA-256 only, so this public test never contains them.
  const privateHashes = new Set([
    'b330f6e7b587ce4728a3b4efb1e1677bb03881158d5c378af39be1db4ca57727', '342f7be96137014a4ea45f4dbb52d7be423121f20af2d1760d953cbf80a01785',
    '6a9ebbc9d5644e415e8558cdced61d15407633c2bbdb7e98b51501f222de332e', '15aebe143a3514d046ba2ba2236f53f3c0599dcc3a9a77ca2d312cad6e661831',
    '2c72e5643dc8a46dd3a7f18543e8dfd997089391fcaf42979df32233df615521', '67933135042afcb5d9b1f95f05e3413ea43559c756a8a666efdd2473c4d25fb3',
    '05c5f6ef21bb02be3db6d066c4e822e07ef75b2f85241333a7cba5dec74e2d33', 'b62a909a79f8a56ff62a17d5576711281ec7d205138211a8656c3fb066521aef',
    '948defe6f84075f89d7c85fb17080bcf35256a38e20f3453a97a52fec57e8688',
  ]);
  const words = publicText.toLowerCase().split(/[^a-z0-9$.@-]+/).map(w => w.replace(/^[.@-]+|[.@-]+$/g, '')).filter(Boolean);
  const tokens = new Set(words.flatMap((w, i) => {
    const out = [w, ...w.split(/[@/]/)];
    if (i + 1 < words.length) out.push(`${w} ${words[i + 1]}`);
    for (let k = 6; k <= w.length; k++) out.push(w.slice(-k)); // VIN suffixes embedded in longer strings
    return out;
  }));
  const hits = [...tokens].filter(t => privateHashes.has(createHash('sha256').update(t).digest('hex')));
  assert.deepEqual(hits.length, 0, `${hits.length} private acquisition value(s) found in public output`);
  assert.doesNotMatch(publicText, /\b[A-HJ-NPR-Z0-9]{17}\b/, 'no 17-character VIN');
  assert.doesNotMatch(publicText, /\$\s?\d/, 'no dollar amounts');
  assert.doesNotMatch(publicText, /\b\d{1,2}(:\d{2})?\s?(a\.?m\.?|p\.?m\.?)(?![a-z])/i, 'no clock times');
  assert.match(publicText, /ends 8247/);
  for (const r of source.records.filter(r => /deposit|insurance|financing/i.test(r.id))) assert.equal(r.source_visibility, 'private', r.id);
  for (const r of p.records.filter(r => /deposit|insurance|financing/i.test(r.id))) assert.equal(r.source_ref, undefined, `${r.id}: private source stripped from projection`);
});

test('HUDUMA is registered in the showroom, index, build entry and sitemap', () => {
  assert.ok(item, 'equipment entry exists');
  assert.equal(row.fleet_id, 'SP-HUDUMA-27');
  assert.equal(row.public_path, '/equipment/sp-huduma-27.html');
  assert.equal(row.status_label, 'Acquired · Commissioning Pending');
  assert.match(readFileSync('vite.config.ts', 'utf8'), /sp-huduma-27\.html/);
  assert.match(readFileSync('public/sitemap.xml', 'utf8'), /equipment\/sp-huduma-27\.html/);
  assert.match(readFileSync('sp-huduma-27.html', 'utf8'), /<link rel="canonical" href="https:\/\/smashpro\.app\/equipment\/sp-huduma-27\.html"/);
});
