import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/pages/ShelleyesEvaluationPages.tsx', import.meta.url), 'utf8');
const editorialRules = readFileSync(new URL('../docs/media-equipment/shelleyes-s7p-evaluation.md', import.meta.url), 'utf8');
const routing = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
const buildConfig = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
const passportHtml = readFileSync(new URL('../shelleyes-s7p-evaluation.html', import.meta.url), 'utf8');
const legacy = readFileSync(new URL('../shelleyes-s7p-field-study.html', import.meta.url), 'utf8');
// Guard labeled identifier values; this is not a general-purpose secret scanner.
const privateDevice = /\b(?:imei|imsi|iccid|eid|(?:device[ _-]?|camera[ _-]?)?serial(?:[ _-]?(?:number|no))?|activation[ _-]?code)["']?\s*[:=]\s*["']?(?=[a-z0-9-]*\d)[a-z0-9][a-z0-9-]{5,}/i;

test('research reference is visibly distinct from assigned fleet and passport IDs', () => {
  assert.match(source, /SP-MED-S7P-EVAL-26/);
  assert.match(source, /Permanent passport ID/);
  assert.match(source, /Fleet asset/);
  assert.match(source, /Not assigned/);
  assert.match(editorialRules, /SPP-YYYY-NNNN/);
  assert.match(editorialRules, /SP-MED-CAM-001.*AKASO/);
});

test('received unit pending intake keeps its existing identity and is not given a fleet or passport ID early', () => {
  assert.doesNotMatch(source, /SP-MED-CAM-0\d\d|SPP-\d{4}-\d{4}/);
  assert.match(source, /allocated at intake/);
  const entries = readdirSync(new URL('..', import.meta.url)).filter((name) => /shelleyes|s7p/i.test(name) && name.endsWith('.html'));
  assert.deepEqual(entries.sort(), ['shelleyes-s7p-evaluation.html', 'shelleyes-s7p-field-study.html']);
});

test('public lifecycle records receipt and limited telemetry without inferring shipment scans or readiness', () => {
  assert.match(source, /Received · Intake pending · Telemetry in testing/);
  assert.match(source, /Received \/ Intake pending/);
  assert.match(source, /December 11, 2026/);
  assert.match(source, /First cellular connection and physical telemetry received in Digital HQ/);
  assert.match(source, /Historical carrier scans were not independently verified/);
  assert.match(source, /360-degree metal clip/);
  assert.match(source, /Video, audio, location and remote commands remain off/);
  assert.match(source, /interruptions occurred, and reported battery, storage and signal accuracy are not yet validated/i);
  for (const publicContent of [source, passportHtml, editorialRules]) {
    assert.doesNotMatch(publicContent, /awaiting delivery|delivery is pending|not yet received|not yet here|testing has not begun/i);
  }
  assert.match(passportHtml, /received; intake pending/i);
  assert.match(passportHtml, /telemetry in testing/i);
  assert.match(legacy, /<meta name="description"[^>]*Evaluation unit received; formal intake pending\. Initial cellular telemetry is in testing; field validation remains pending\./i);
  assert.doesNotMatch(legacy, /testing has not started|awaiting delivery|delivery is pending|not yet received/i);
  assert.match(editorialRules, /Do not claim current online status/);
});

test('public text does not disclose private commercial or shipment details', () => {
  const privateCommercial = /\$\s?\d+(?:\.\d{2})?|\bSEL\d+[A-Z]\d+\b|Payoneer|[\w.+-]+@shelleyes\.com/i;
  const privateShipment = /\b(?:\d[ -]?){11,21}\d\b|\b\d{3}[- ]\d{3}[- ]\d{4}\b|\b\d+\s+(?:[A-Za-z]+\s+){1,4}(?:Ln|Lane|Street|St|Rd|Road|Ave|Avenue)\b/i;
  for (const publicContent of [source, passportHtml, editorialRules, legacy]) {
    assert.doesNotMatch(publicContent, privateCommercial);
    assert.doesNotMatch(publicContent, privateShipment);
    assert.doesNotMatch(publicContent, privateDevice);
  }
});

test('labeled device identifiers are rejected without blocking status placeholders', () => {
  // Deliberately synthetic values, not supplier or inventory data.
  for (const value of [
    'device_serial: SYN-123ABC', '"cameraSerial":"SYN-456ABC"',
    'activation_code = "TEST-9876"', 'serialNumber: SYN-12AB34',
    'IMEI: 123456789012345', 'ICCID: 12345678901234567890',
    '"IMSI":"123456789012345"', 'EID: 12345678901234567890123456789012',
  ]) assert.match(value, privateDevice);
  for (const value of [
    'serial/IMEI control', 'serial: pending', 'Device serial number: Not assigned',
    'SP-MED-S7P-EVAL-26', 'RTMP is not yet tested',
  ]) assert.doesNotMatch(value, privateDevice);
});

test('no field testing, commissioning or operational readiness is claimed', () => {
  assert.match(source, /not been commissioned, deployed or field-tested/i);
  assert.match(source, /not currently offered for sale or deployment/i);
  assert.match(source, /manufacturer-reported/i);
  assert.doesNotMatch(source, /\b(field-proven|field-ready|operational(ly)? ready|commissioned and|in service)\b/i);
  const results = [...source.matchAll(/result: '([^']+)'/g)].map(m => m[1]);
  assert.deepEqual(results, ['Not tested', 'In testing', 'Not tested', 'Not tested', 'Not tested', 'Not tested']);
});

test('streaming claim follows the manufacturer integration documentation', () => {
  assert.match(source, /value: 'RTMP'/);
  assert.match(source, /RTMPS is reserved/);
});

test('equipment passport points to the standalone WordPress case study', () => {
  assert.match(source, /https:\/\/smashpro\.app\/smashpro-live-view-contractor-camera-case-study\//);
  const target = 'https://smashpro.app/smashpro-live-view-contractor-camera-case-study/';
  assert.deepEqual([...legacy.matchAll(/<meta\s+http-equiv="refresh"\s+content="([^"]+)"\s*\/?>/gi)].map(m => m[1]), ['0; url=' + target]);
  assert.deepEqual([...legacy.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?>/gi)].map(m => m[1]), [target]);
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
