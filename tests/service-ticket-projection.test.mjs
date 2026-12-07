import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const compiled = ts.transpileModule(readFileSync('src/data/serviceTicketProjection.ts','utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { parsePublicServiceFeed, serviceTicketFeedUrl, isServiceFeedStale } = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
// Synthetic fixture only: no real ARDHI service record is asserted here.
const feed = (records, extra = {}) => ({ ok: true, asset_code: 'SPGO-TEST-PASSPORT', source: 'spgo_fleet_service_tickets', generated_at: '2026-12-07T12:00:00Z', records, ...extra });
const record = { reference: 'SVC-00042', category: 'Track / undercarriage', status: 'in_service_review', reported_on: '2026-12-01', summary: 'Fixture summary.', approved_at: '2026-12-02 10:00:00', photo_ids: [7, 'x', -1] };
test('feed URL targets the public SPGo projection for one asset code', () => {
  assert.equal(serviceTicketFeedUrl('SP-ARDHI-26'), '/api/fleet_service.php?action=public&asset_code=SP-ARDHI-26');
});
test('only approved photo IDs become public media URLs; invalid IDs are dropped', () => {
  const parsed = parsePublicServiceFeed(feed([record]), 'SPGO-TEST-PASSPORT');
  assert.deepEqual(parsed.records[0].photoUrls, ['/api/fleet_service.php?action=public_media&id=7']);
});
test('private fields are never carried into the public record', () => {
  const parsed = parsePublicServiceFeed(feed([{ ...record, description: 'private', reporter: 'x', finance: { final_cost: 1 } }]), 'SPGO-TEST-PASSPORT');
  assert.deepEqual(Object.keys(parsed.records[0]).sort(), ['approvedAt', 'category', 'photoUrls', 'reference', 'reportedOn', 'status', 'summary']);
});
test('a feed for another asset, an error, or a malformed shape is rejected (rendered as unavailable)', () => {
  assert.throws(() => parsePublicServiceFeed(feed([record], { asset_code: 'SP-OTHER' }), 'SPGO-TEST-PASSPORT'));
  assert.throws(() => parsePublicServiceFeed({ ok: false, error: { code: 'x' } }, 'SPGO-TEST-PASSPORT'));
  assert.throws(() => parsePublicServiceFeed(feed('nope'), 'SPGO-TEST-PASSPORT'));
  assert.equal(parsePublicServiceFeed(feed([{ ...record, reference: 'DEF-003' }]), 'SPGO-TEST-PASSPORT').records.length, 0);
});
test('freshness is reported from the server generation time', () => {
  const parsed = parsePublicServiceFeed(feed([]), 'SPGO-TEST-PASSPORT');
  assert.equal(isServiceFeedStale(parsed, Date.parse('2026-12-07T12:05:00Z')), false);
  assert.equal(isServiceFeedStale(parsed, Date.parse('2026-12-07T13:00:00Z')), true);
});
test('passport component consumes the feed without credentials and keeps DEF-003 and the lifecycle feed', () => {
  const source = readFileSync('src/components/ArdhiProduction.tsx', 'utf8');
  assert.match(source, /serviceTicketFeedUrl\('SP-ARDHI-26'\)/);
  assert.match(source, /credentials: 'omit'[^)]*\)\s*\.then[\s\S]*parsePublicServiceFeed/);
  assert.match(source, /public_fleet_lifecycle\.php\?asset=SP-ARDHI-26/);
  assert.match(source, /DEF-003/);
});
