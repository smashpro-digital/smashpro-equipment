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

test('in-transit unit keeps its existing identity and is not given a fleet or passport ID early', () => {
  assert.doesNotMatch(source, /SP-MED-CAM-0\d\d|SPP-\d{4}-\d{4}/);
  assert.match(source, /allocated at intake/);
  const entries = readdirSync(new URL('..', import.meta.url)).filter((name) => /shelleyes|s7p/i.test(name) && name.endsWith('.html'));
  assert.deepEqual(entries.sort(), ['shelleyes-s7p-evaluation.html', 'shelleyes-s7p-field-study.html']);
});

test('public lifecycle reads purchased, dispatched and awaiting delivery', () => {
  assert.match(source, /Purchased · Dispatched · Awaiting delivery/);
  assert.match(source, /Purchased \/ In transit/);
  assert.match(source, /Awaiting delivery/);
  assert.match(source, /FedEx/);
  assert.match(source, /USPS/);
  assert.match(source, /360-degree metal clip/);
  assert.doesNotMatch(source, /Pre-purchase|pre-acquisition|Questions before acquisition|has not purchased/i);
  assert.doesNotMatch(passportHtml, /pre-purchase|No camera has been acquired/i);
  assert.match(passportHtml, /purchased and dispatched/i);
});

test('public text does not disclose private commercial or shipment details', () => {
  assert.doesNotMatch(source, /\$148|\$232\.50|\$84\.50|\$239|SEL26K098|Payoneer|Leon|leon@shelleyes\.com/);
  // Tracking numbers, recipient address, phone and ZIP stay in private operations views.
  const privateShipment = /\d{4}\s?\d{4}\s?\d{4}|9261\s?2904|Willow Grove|Hopkins|29061|803-215/;
  assert.doesNotMatch(source, privateShipment);
  assert.doesNotMatch(passportHtml, privateShipment);
  assert.doesNotMatch(editorialRules, privateShipment);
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
