// Deploy-time Workwear release policy (run from the deploy job's release-source checkout).
//
//   node --experimental-strip-types scripts/verify-workwear-release.mjs <requested> [distDirectory]
//
// <requested> is the workflow_dispatch input `workwear_release` ("true" / "false"), or
// "auto" outside a dispatch (pull requests, pushes): the artifact must then simply match
// the committed release state.
// The committed release state and the dispatch input must agree, so Workwear can only
// reach production through a dispatch that explicitly asks for it, and a dispatch that
// asks for it fails unless an owner-approved release commit is on main.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { workwearRelease, assertWorkwearReleaseState } from '../src/workwear/releaseState.ts';

assert.match(process.argv[2] ?? '', /^(?:true|false|auto)$/, 'First argument must be true, false or auto');

const requested = process.argv[2] === 'auto' ? workwearRelease.public : process.argv[2] === 'true';
const dist = resolve(process.argv[3] ?? 'dist');
assertWorkwearReleaseState(workwearRelease);

const models = ['sp-wrk-vst-001', 'sp-wrk-vst-002'];
const routes = ['workwear/index.html', ...models.map(slug => `workwear/${slug}/index.html`)];
const bundle = readdirSync(resolve(dist, 'assets')).filter(f => f.endsWith('.js')).map(f => readFileSync(resolve(dist, 'assets', f), 'utf8')).join('\n');

if (!workwearRelease.public) {
  assert.equal(requested, false, 'workwear_release was requested, but the committed Workwear release state is still held. Merge the owner-approved release commit first.');
  for (const route of routes) assert.ok(!existsSync(resolve(dist, route)), `Held Workwear route present in artifact: ${route}`);
  assert.ok(!/SP-WRK-VST-\d{3}/.test(bundle), 'Held Workwear identifier present in artifact bundle');
  console.log('Workwear held: no Workwear routes or identifiers in the deploy artifact.');
} else {
  assert.equal(requested, true, 'The committed Workwear release state is public. Dispatch the deploy with workwear_release=true to confirm the release.');
  for (const route of routes) assert.ok(existsSync(resolve(dist, route)), `Released Workwear route missing from artifact: ${route}`);
  for (const id of ['SP-WRK-VST-001', 'SP-WRK-VST-002']) assert.ok(bundle.includes(id), `Released bundle lacks ${id}`);
  assert.ok(!/sp-(?:wwr-00[12]|proc-ww-27-001)/i.test(bundle), 'Private or retired Workwear identifier in artifact bundle');
  console.log(`Workwear development-stage release confirmed (owner approval ${workwearRelease.approval.approvedOn}, ${workwearRelease.approval.reference}).`);
}
