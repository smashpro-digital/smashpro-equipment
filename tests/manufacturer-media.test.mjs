import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

const root = new URL('..', import.meta.url).pathname;
const library = readFileSync(new URL('../src/data/manufacturerMedia.ts', import.meta.url), 'utf8');
const components = readFileSync(new URL('../src/components/ManufacturerMedia.tsx', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/pages/ShelleyesEvaluationPages.tsx', import.meta.url), 'utf8');
const missing = readFileSync(new URL('../docs/media-equipment/shelleyes-missing-official-assets.md', import.meta.url), 'utf8');
const domains = readFileSync(new URL('../docs/liveview/external-domains-desktop-approval.md', import.meta.url), 'utf8');

const entries = [...library.matchAll(/\{\s*id: "([^"]+)",[\s\S]*?privateStorage: PRIVATE_LIBRARY,\s*\}/g)].map((m) => ({ id: m[1], body: m[0] }));

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (['node_modules', '.git', 'dist'].includes(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

test('every library asset records source, integrity, attribution and usage permission', () => {
  assert.ok(entries.length >= 3);
  const ids = new Set();
  for (const { id, body } of entries) {
    assert.ok(!ids.has(id), `duplicate id ${id}`); ids.add(id);
    assert.match(body, /sha256: "[0-9a-f]{64}"/, `${id} sha256`);
    assert.match(body, /channel: "(gmail-attachment|gmail-attachment-embedded|manufacturer-website|wordpress-media)"/, `${id} channel`);
    assert.match(body, /receivedOn: "\d{4}-\d{2}-\d{2}"/, `${id} receivedOn`);
    assert.match(body, /attribution: "[^"]+"/, `${id} attribution`);
    assert.match(body, /status: "(approved|pending-written-approval|reference-only)"/, `${id} usage`);
    assert.match(body, /alt: "[^"]{8,}"/, `${id} alt text`);
  }
});

test('no asset is approved or published without a written approval reference', () => {
  for (const { id, body } of entries) {
    if (/status: "approved"/.test(body)) {
      assert.match(body, /approvalReference: "[^"]+"/, `${id} needs approvalReference`);
      assert.match(body, /publicPath: "\/equipment\/images\/manufacturers\//, `${id} needs publicPath`);
    } else {
      assert.doesNotMatch(body, /publicPath:/, `${id} is not approved and must not have a public path`);
    }
  }
  assert.match(library, /asset\.usage\.status !== "approved"/);
  assert.match(library, /asset\.usage\.approvalReference\.trim\(\)/);
});

const hasPendingHash = (contents, pendingHashes) => pendingHashes.has(createHash('sha256').update(contents).digest('hex'));

test('pending original bytes are recognized regardless of filename', () => {
  const fixture = Buffer.from('synthetic pending manufacturer asset');
  const pendingHashes = new Set([createHash('sha256').update(fixture).digest('hex')]);
  assert.equal(hasPendingHash(fixture, pendingHashes), true);
  assert.equal(hasPendingHash(Buffer.from(fixture), pendingHashes), true);
  assert.equal(hasPendingHash(Buffer.from('unrelated public asset'), pendingHashes), false);
});

function mediaFileDifferences(files, expected) {
  const found = new Set(files);
  return {
    unexpected: files.filter((file) =>
      (/^images\/manufacturers\//i.test(file)
        || (/\.(png|jpe?g|webp|svg|gif|pdf)$/i.test(file) && /shelleyes|s7p|s7-plus|s7plus/i.test(file.split('/').pop())))
      && !expected.has(file)),
    missing: [...expected].filter((file) => !found.has(file)),
  };
}

test('manufacturer file boundary permits only registered approved derivatives', () => {
  const approved = new Set(['images/manufacturers/shelleyes/camera-480.webp', 'images/manufacturers/shelleyes/camera-480.jpg']);
  assert.deepEqual(mediaFileDifferences([], new Set()), { unexpected: [], missing: [] });
  assert.deepEqual(mediaFileDifferences([...approved], approved), { unexpected: [], missing: [] });
  assert.deepEqual(mediaFileDifferences([...approved, 'images/manufacturers/shelleyes/unapproved.webp'], approved).unexpected,
    ['images/manufacturers/shelleyes/unapproved.webp']);
  assert.deepEqual(mediaFileDifferences(['images/s7plus.jpg'], new Set()).unexpected, ['images/s7plus.jpg']);
  assert.deepEqual(mediaFileDifferences([...approved].slice(0, 1), approved).missing, ['images/manufacturers/shelleyes/camera-480.jpg']);
  assert.deepEqual(mediaFileDifferences(['images/manufacturers/shelleyes/renamed.bin'], new Set()).unexpected,
    ['images/manufacturers/shelleyes/renamed.bin']);
  assert.deepEqual(mediaFileDifferences(['images/other-camera.jpg'], new Set()), { unexpected: [], missing: [] });
});

test('pending manufacturer files are not committed to this public repository', async () => {
  const { outputText } = ts.transpileModule(library, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const { manufacturerMedia, isPubliclyDisplayable } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
  const expected = new Set();
  const pendingHashes = new Set();
  for (const asset of manufacturerMedia) {
    if (asset.usage.status !== 'approved') {
      pendingHashes.add(asset.sha256);
      continue;
    }
    assert.ok(isPubliclyDisplayable(asset), 'approved asset must pass the public media gate: ' + asset.id);
    for (const variant of asset.variants) {
      for (const name of [variant.webp, variant.fallback]) {
        expected.add(asset.publicPath.slice('/equipment/'.length) + '/' + name);
      }
    }
  }
  const files = walk(root);
  const relativeFiles = files.map((p) => relative(root, p).split(sep).join('/'));
  const { unexpected, missing } = mediaFileDifferences(relativeFiles, expected);
  assert.deepEqual(unexpected, [], 'unregistered manufacturer files must stay private');
  assert.deepEqual(missing, [], 'every approved derivative must exist');
  // Keep the original-byte guard even when another asset has been approved.
  const pendingOriginals = files.filter((p) => /\.(png|jpe?g|webp|svg|gif|pdf)$/i.test(p)
    && hasPendingHash(readFileSync(p), pendingHashes));
  assert.deepEqual(pendingOriginals, [], 'pending manufacturer original bytes must stay private even when renamed');
});

test('library holds no private contacts, message identifiers, prices or shipment details', () => {
  for (const text of [library, missing, domains]) {
    assert.doesNotMatch(text, /[\w.+-]+@shelleyes\.com|\bSEL\d+[A-Z]\d+\b|Payoneer|\$\s?\d|\b1[a-f0-9]{15}\b|ANGjdJ/i);
    assert.doesNotMatch(text, /\b(?:\d[ -]?){11,21}\d\b|\b\d{3}[- ]\d{3}[- ]\d{4}\b|\b\d+\s+(?:[A-Za-z]+\s+){1,4}(?:Ln|Lane|Street|St|Rd|Road|Ave|Avenue)\b/i);
    assert.doesNotMatch(text, /drive\.google\.com\/(file|drive)/);
  }
});

test('gallery only renders approved assets and never substitutes stand-in imagery', () => {
  assert.match(components, /publicMediaFor\(manufacturer, \{ product, kinds: \["product", "packaging"\] \}\)/);
  assert.match(components, /if \(!isPubliclyDisplayable\(asset\)/);
  assert.match(components, /Stand-in or unrelated product photos are never used/);
  assert.match(components, /<source type="image\/webp"/);
  assert.match(components, /loading=\{eager \? "eager" : "lazy"\}/);
  assert.match(components, /width=\{largest\.width\}/);
  assert.doesNotMatch(components, /akaso|gopro|unsplash|pexels|stock/i);
});

test('logo badge falls back to a text badge until the logo is approved', () => {
  assert.match(components, /approvedLogoFor\(manufacturer\)/);
  assert.match(components, /mfr-badge--text/);
  assert.match(components, /rel="noopener noreferrer"/);
});

test('evaluation passport mounts the gallery and badge and keeps the disclaimer truthful', () => {
  assert.match(page, /<ManufacturerProductGallery manufacturer=\{manufacturer\} product=\{productName\}/);
  assert.match(page, /<ManufacturerLogoBadge manufacturer=\{manufacturer\}/);
  assert.match(page, /approvedLogoFor\(manufacturer\) \? 'The manufacturer logo is shown with written permission\.' : 'No supplier logo is displayed\.'/);
  assert.match(page, /publicMediaFor\(manufacturer, \{ product: productName, kinds: \['product', 'packaging'\] \}\)\.length \? 'Manufacturer product imagery is shown with written permission\.' : 'No supplier product imagery is displayed\.'/);
  assert.match(page, /Any displayed manufacturer media is attributed to Shenzhen Shelleyes Technology Co\., Ltd\. No field-test result is represented here\./);
  assert.doesNotMatch(page, /partner(ship)? with Shelleyes|sponsored by|authorized dealer/i);
});

test('missing official assets and external domains are documented separately', () => {
  assert.match(missing, /High-resolution/i);
  assert.match(missing, /SVG/);
  assert.match(missing, /written permission/i);
  for (const host of ['shelleyes.com', 'www.hologram.io', 'cdn.sanity.io', 'smashpro.app']) assert.ok(domains.includes(host), host);
});

test('manufacturer presentation retains receipt, limited telemetry and no readiness claim', () => {
  assert.match(page, /Received · Intake pending · Telemetry in testing/);
  assert.match(page, /Historical carrier scans were not independently verified/i);
  assert.match(page, /clarified on December 7.*consolidated international air freight/i);
  assert.match(page, /FedEx handoff follows US customs clearance/i);
  assert.match(page, /Video, audio, location and remote commands remain off at the integration gateway/i);
  assert.match(page, /not been commissioned, deployed or field-tested/i);
  assert.doesNotMatch(page, /awaiting delivery|delivery is pending|not yet received|not yet here|testing has not begun/i);
});

test('public media gate rejects malformed approvals and unsafe image paths', async () => {
  const { outputText } = ts.transpileModule(library, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const { isPubliclyDisplayable } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
  const base = {
    kind: 'product',
    alt: 'Example camera', caption: 'Manufacturer camera', attribution: 'Example manufacturer',
    usage: { status: 'approved', approvalReference: 'written approval', scope: 'web', publicWebApproved: true },
    publicPath: '/equipment/images/manufacturers/example',
    variants: [{ width: 480, height: 320, webp: 'camera-480.webp', fallback: 'camera-480.jpg' }],
  };
  const cases = [
    [{}, true],
    [{ kind: 'document' }, false],
    [{ kind: 'unknown' }, false],
    [{ usage: null }, false],
    [{ alt: ' ' }, false],
    [{ caption: null }, false],
    [{ attribution: '' }, false],
    [{ variants: new Array(1) }, false],
    [{ variants: [base.variants[0], ,] }, false],
    [{ usage: { ...base.usage, status: 'pending-written-approval' } }, false],
    [{ usage: { ...base.usage, approvalReference: ' ' } }, false],
    [{ usage: { ...base.usage, scope: ' ' } }, false],
    [{ usage: { status: 'approved', approvalReference: 'written approval', scope: 'print only' } }, false],
    [{ usage: { status: 'approved', approvalReference: 'written approval', scope: 'social only' } }, false],
    [{ usage: { ...base.usage, publicWebApproved: undefined } }, false],
    [{ usage: { ...base.usage, publicWebApproved: false } }, false],
    [{ usage: { ...base.usage, publicWebApproved: 'true' } }, false],
    [{ usage: { ...base.usage, publicWebApproved: 1 } }, false],
    [{ publicPath: 'https://example.com' }, false],
    [{ publicPath: '//example.com' }, false],
    [{ publicPath: '/equipment/images/manufacturers/../private' }, false],
    [{ publicPath: '/equipment/images/manufacturers/example?x=1' }, false],
    [{ variants: [] }, false],
    [{ variants: [{ ...base.variants[0], width: 0 }] }, false],
    [{ variants: [{ ...base.variants[0], height: NaN }] }, false],
    [{ variants: [{ ...base.variants[0], webp: '../private.webp' }] }, false],
    [{ variants: [{ ...base.variants[0], fallback: 'x.svg' }] }, false],
    [{ variants: [base.variants[0], base.variants[0]] }, false],
    [{ variants: [...base.variants, { width: 960, height: 640, webp: 'camera-960.webp', fallback: 'camera-960.png' }] }, true],
  ];
  for (const [patch, expected] of cases) {
    assert.equal(isPubliclyDisplayable({ ...base, ...patch }), expected, JSON.stringify(patch));
  }
});
