import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { verifyArdhiArrivalPolicy } from '../scripts/ardhi-release-policy.mjs';
const code = ts.transpileModule(readFileSync('src/data/ardhiPortArrival.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { ardhiPortArrival, ardhiJourneyStages } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

test('offline artifact policy retains actual evidence guards without a shipment response', () => {
  assert.equal(verifyArdhiArrivalPolicy(ardhiPortArrival, ardhiJourneyStages).currentStage, 'Awaiting Customs Clearance');
  assert.throws(() => verifyArdhiArrivalPolicy({ ...ardhiPortArrival, confidence: 'Pending' }, ardhiJourneyStages));
  assert.throws(() => verifyArdhiArrivalPolicy(ardhiPortArrival, ardhiJourneyStages.map(s => ({ ...s, state: s.id === 'delivery' ? 'complete' : s.state }))));
});

test('frontend deployment keeps mandatory safeguards without depending on shipment monitoring', () => {
  const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8');
  assert.match(workflow, /needs: validate/);
  assert.match(workflow, /if: github.event_name == 'workflow_dispatch' && \(inputs.mode == 'check' \|\| \(inputs.mode == 'release' && github.ref == 'refs\/heads\/main'\)\)/);
  assert.match(workflow, /if: inputs.mode == 'release'\s+env:\s+SFTP_PASSWORD: .*\s+run: python3 release-source\/tools\/release\/equipment_sftp.py release/);
  assert.match(workflow, /if: inputs.shipment_release\s+run: node --experimental-strip-types release-source\/scripts\/verify-ardhi-release.mjs/);
  assert.match(workflow, /if: inputs.akaso_release\s+run: node --experimental-strip-types release-source\/scripts\/verify-akaso-catalog.mjs/);
  assert.match(workflow, /run: node --experimental-strip-types release-source\/scripts\/verify-ardhi-artifact.mjs/);
  for (const check of ['npm run typecheck','npm test','npm run build','npm run validate:index','media_location.py images public docs','equipment_sftp.py check --site dist','equipment_sftp.py rollback']) assert.ok(workflow.includes(check), check);
  assert.ok(!workflow.includes('continue-on-error'), 'Do not blanket-ignore validation failures');
  assert.ok(!/FTP-Deploy-Action|protocol: ftp|secrets\.FTP_PORT/.test(workflow), 'SFTP only');
  assert.ok(!workflow.includes('needs: shipment'));
  const monitor = readFileSync('.github/workflows/shipment-health.yml', 'utf8');
  assert.match(monitor, /schedule:/);
  assert.match(monitor, /run: node --experimental-strip-types scripts\/check-shipment-health.mjs/);
  assert.ok(!monitor.includes('continue-on-error'), 'Service outage must remain visible as failed monitoring');
});


test('scoped delivery gate rejects missing/changed photos and conflicting public status', async () => {
  const { verifyDeliveryArtifact } = await import('../scripts/verify-ardhi-delivery.mjs');
  // Real reviewed source photographs; this gate is repeated on the built artifact.
  const snapshot = { equipment: [{ fleet_id: 'SP-ARDHI-26', status_label: 'Inspection passed / Commissioning approved' }] };
  const read = path => path === 'equipment-index.json' ? Buffer.from(JSON.stringify(snapshot)) : readFileSync(path);
  assert.equal(verifyDeliveryArtifact(read).photos, 5);
  assert.throws(() => verifyDeliveryArtifact(path => path.endsWith('.jpg') ? Buffer.from('changed') : read(path)));
  snapshot.equipment[0].rental_available = true;
  assert.throws(() => verifyDeliveryArtifact(read));
  delete snapshot.equipment[0].rental_available;
  snapshot.equipment[0].status_label = 'Delivered / Commissioning and field evaluation underway';
  assert.throws(() => verifyDeliveryArtifact(read));
  snapshot.equipment[0].status_label = 'Delivered / Receiving inspection';
  assert.throws(() => verifyDeliveryArtifact(read));
  snapshot.equipment[0].status_label = 'Operational';
  assert.throws(() => verifyDeliveryArtifact(read));
  snapshot.equipment = [];
  assert.throws(() => verifyDeliveryArtifact(read));
  const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8');
  assert.match(workflow, /if: inputs.delivery_release\s+run: node release-source\/scripts\/verify-ardhi-delivery.mjs/);
});
