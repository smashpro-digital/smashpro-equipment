// Live Workwear destination check. Run after the equipment deploy and BEFORE enabling
// SMASHPRO_WORKWEAR_PUBLIC_ENABLED on smashpro.app (SP-LiveView links).
//
//   node scripts/verify-workwear-live.mjs [origin]      (default https://smashpro.app)
//
// Read-only: issues GET requests only.
import assert from 'node:assert/strict';

const origin = process.argv[2] ?? 'https://smashpro.app';
const routes = ['/equipment/workwear/', '/equipment/workwear/sp-wrk-vst-001/', '/equipment/workwear/sp-wrk-vst-002/'];
const images = [
  '/equipment/images/sp-wrk-ss27-workwear-poster-2026-12-10.webp',
  ...['001', '002'].flatMap(n => ['presentation', 'front-view', 'rear-view'].map(kind => `/equipment/images/sp-wrk-vst-${n}-concept-${kind}-2026-12-10.webp`)),
];

async function get(path) {
  const response = await fetch(new URL(path, origin), { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, `${path} returned ${response.status}`);
  return response;
}

// The shell loads more than one module script (shared global bundle + app entry), so
// collect every module script on every route, then follow their chunk imports.
const entries = new Set();
for (const route of routes) {
  const html = await (await get(route)).text();
  assert.match(html, /<div id="root"/, `${route} is not the showroom shell`);
  for (const m of html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"/g)) entries.add(m[1]);
}
assert.ok(entries.size, 'Showroom entry script not found');
const scripts = [...entries];
for (const entry of entries) {
  const entryCode = await (await get(entry)).text();
  for (const chunk of entryCode.matchAll(/["'](\/equipment\/assets\/[^"']+\.js|\.\/[^"']+\.js)["']/g)) {
    scripts.push(new URL(chunk[1], new URL(entry, origin)).pathname);
  }
}
let code = '';
for (const script of [...new Set(scripts)]) code += await (await get(script)).text();
for (const id of ['SP-WRK-VST-001', 'SP-WRK-VST-002']) assert.ok(code.includes(id), `Live bundle lacks ${id}`);
assert.ok(!/sp-(?:wwr-00[12]|proc-ww-27-001)/i.test(code), 'Private or retired Workwear identifier in live bundle');
for (const image of images) {
  const response = await get(image);
  assert.match(response.headers.get('content-type') ?? '', /^image\/webp/, `${image} is not served as WebP`);
}
console.log(`Live Workwear destinations verified on ${origin}: landing page, two Passports, media and identifiers. SP-LiveView links may now be enabled.`);
