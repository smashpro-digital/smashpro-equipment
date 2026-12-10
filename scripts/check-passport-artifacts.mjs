import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'vite';
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false},appType:'custom'});
try {
  const {canonicalPassports}=await server.ssrLoadModule('/src/data/passportRecords.ts');
  const {projectPassportPublicRecord}=await server.ssrLoadModule('/src/domain/passportAutomation.ts');
  const {publicEquipmentIndexRow}=await server.ssrLoadModule('/src/domain/publicEquipmentIndex.ts');
  const {equipment}=await server.ssrLoadModule('/src/data/equipment.ts');
  const index=JSON.parse(readFileSync('dist/equipment-index.json','utf8'));
  for(const canonical of canonicalPassports.filter(p=>p.build.renderer==='generic')) {
    const item=equipment.find(e=>e.fleetId===canonical.asset.id);
    if(!item){
      // Pre-acquisition passports without a showroom entry must stay out of the public index.
      assert.ok(!index.equipment.some(e=>e.fleet_id===canonical.asset.id),`Public index lists non-showroom passport ${canonical.asset.id}`);
      continue;
    }
    const row=publicEquipmentIndexRow(item,projectPassportPublicRecord(canonical));
    assert.deepEqual(index.equipment.find(e=>e.fleet_id===row.fleet_id),row);
  }
  const bundle=readdirSync('dist/assets').filter(p=>p.endsWith('.js')).map(p=>readFileSync(`dist/assets/${p}`,'utf8')).join('\n');
  for(const value of ['SP-TEST-PARTNER-27','private-canary@example.invalid','private-phone-canary','partner_price','deposit_amount','refund_amount','PRIVATE SECTION CANARY']) {
    assert.ok(!bundle.includes(value),`Client bundle contains ${value}`);
    assert.ok(!JSON.stringify(index).includes(value),`Public index contains ${value}`);
  }
  // Independently verify the finished production artifact, not only the Vite
  // build hook. Proposed catalog and shared procurement aliases must also stay
  // absent while the prototypes are held, even if a generated file lacks the
  // canonical product slug.
  const heldWorkwearIdentifiers = /sp-(?:fieldvest-27|servicevest-27|wrk-vst-\d{3}|wwr-00[12]|proc-ww-27-001)|\/equipment\/workwear\/|"\/workwear\/?"/i;
  const inspectTextArtifact = /(?:\.(?:html?|json|js|mjs|cjs|css|map|svg|xml|txt|webmanifest)|(?:^|[/\\])\.htaccess)$/i;
  for (const artifact of readdirSync('dist', {recursive:true, encoding:'utf8'})) {
    assert.ok(!heldWorkwearIdentifiers.test(artifact), 'Held workwear filename in production output');
    const file = `dist/${artifact}`;
    if (inspectTextArtifact.test(artifact) && statSync(file).isFile()) {
      assert.ok(!heldWorkwearIdentifiers.test(readFileSync(file,'utf8')), 'Held workwear identifier in production artifact: ' + artifact);
    }
  }
  assert.match(bundle,/data-passport-renderer/);
  console.log('Passport artifacts passed: shared projection/index consistency; test fixture and procurement fields absent from public bundle/index.');
} finally { await server.close(); }
