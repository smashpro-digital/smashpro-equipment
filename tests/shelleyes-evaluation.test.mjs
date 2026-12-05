import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/pages/ShelleyesEvaluationPages.tsx', import.meta.url), 'utf8');
const editorialRules = readFileSync(new URL('../docs/media-equipment/shelleyes-s7p-evaluation.md', import.meta.url), 'utf8');
const routing = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
const buildConfig = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
const passportHtml = readFileSync(new URL('../shelleyes-s7p-evaluation.html', import.meta.url), 'utf8');

test('research reference is visibly distinct from assigned fleet and passport IDs', () => {
  assert.match(source, /SP-MED-S7P-EVAL-26/);
  assert.match(source, /Permanent passport ID/);
  assert.match(source, /Fleet asset/);
  assert.match(source, /Not assigned/);
  assert.match(editorialRules, /SPP-YYYY-NNNN/);
  assert.match(editorialRules, /SP-MED-CAM-001.*AKASO/);
});

test('unit awaiting delivery keeps its existing identity and is not given a fleet or passport ID early', () => {
  assert.doesNotMatch(source, /SP-MED-CAM-0\d\d|SPP-\d{4}-\d{4}/);
  assert.match(source, /allocated at intake/);
  const entries = readdirSync(new URL('..', import.meta.url)).filter((name) => /shelleyes|s7p/i.test(name) && name.endsWith('.html'));
  assert.deepEqual(entries.sort(), ['shelleyes-s7p-evaluation.html', 'shelleyes-s7p-field-study.html']);
});

test('public lifecycle attributes dispatch to the supplier and awaits delivery', () => {
  assert.match(source, /Purchased · Dispatch reported · Awaiting delivery/);
  assert.match(source, /Purchased \/ Dispatch reported/);
  assert.match(source, /Awaiting delivery/);
  assert.match(source, /FedEx/);
  assert.match(source, /USPS/);
  assert.match(source, /360-degree metal clip/);
  assert.doesNotMatch(source, /Pre-purchase|pre-acquisition|Questions before acquisition|has not purchased/i);
  assert.doesNotMatch(passportHtml, /pre-purchase|No camera has been acquired/i);
  assert.match(passportHtml, /supplier reports dispatch/i);
  assert.match(source, /Carrier possession remains unverified/i);
  assert.doesNotMatch(source, /Handed to carrier|With carrier|In transit|Supplier confirmed handoff/i);
  assert.doesNotMatch(passportHtml, /in transit|purchased and dispatched/i);
});

test('public text does not disclose private commercial or shipment details', () => {
  const privateCommercial = /\$\s?\d+(?:\.\d{2})?|\bSEL\d+[A-Z]\d+\b|Payoneer|[\w.+-]+@shelleyes\.com/i;
  const privateShipment = /\b(?:\d[ -]?){11,21}\d\b|\b\d{3}[- ]\d{3}[- ]\d{4}\b|\b\d+\s+(?:[A-Za-z]+\s+){1,4}(?:Ln|Lane|Street|St|Rd|Road|Ave|Avenue)\b/i;
  for (const publicContent of [source, passportHtml, editorialRules]) {
    assert.doesNotMatch(publicContent, privateCommercial);
    assert.doesNotMatch(publicContent, privateShipment);
  }
});

test('no field testing, commissioning or operational readiness is claimed', () => {
  assert.match(source, /not been received, commissioned, deployed or field-tested/i);
  assert.match(source, /not currently offered for sale or deployment/i);
  assert.match(source, /manufacturer-reported/i);
  assert.doesNotMatch(source, /\b(field-proven|field-ready|operational(ly)? ready|commissioned and|in service)\b/i);
  for (const result of source.matchAll(/result: '([^']+)'/g)) assert.equal(result[1], 'Not tested');
});

test('streaming claim follows the manufacturer integration documentation', () => {
  assert.match(source, /value: 'RTMP'/);
  assert.match(source, /RTMPS is reserved/);
});

test('equipment passport points to the standalone WordPress case study', () => {
  assert.match(source, /https:\/\/smashpro\.app\/smashpro-live-view-contractor-camera-case-study\//);
  const legacy = readFileSync(new URL('../shelleyes-s7p-field-study.html', import.meta.url), 'utf8');
  assert.match(legacy, /http-equiv="refresh"/);
  assert.match(legacy, /rel="canonical" href="https:\/\/smashpro\.app\/smashpro-live-view-contractor-camera-case-study\//);
});

test('both study routes have physical production HTML entries', () => {
  for (const file of ['shelleyes-s7p-evaluation.html', 'shelleyes-s7p-field-study.html']) {
    assert.ok(routing.includes(file));
    assert.ok(buildConfig.includes(file));
    const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.match(html, /<link rel="canonical"/);
    assert.match(html, /<div id="root"><\/div>/);
  }
});
