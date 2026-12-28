import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'vite';
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false},appType:'custom'});
// Usage: node scripts/check-passport-artifacts.mjs [outputDirectory]   (default: dist)
const out=process.argv[2]??'dist';
try {
  const {currentWorkwearRelease}=await server.ssrLoadModule('/src/workwear/releaseState.ts');
  const {workwearModels,workwearCategory}=await server.ssrLoadModule('/src/data/workwear.ts');
  const release=currentWorkwearRelease();
  if(out!=='dist'&&!release.rehearsal) throw Error(`Non-default output ${out} is only valid for the Workwear rehearsal build`);
  const {canonicalPassports}=await server.ssrLoadModule('/src/data/passportRecords.ts');
  const {projectPassportPublicRecord}=await server.ssrLoadModule('/src/domain/passportAutomation.ts');
  const {publicEquipmentIndexRow}=await server.ssrLoadModule('/src/domain/publicEquipmentIndex.ts');
  const {equipment}=await server.ssrLoadModule('/src/data/equipment.ts');
  const index=JSON.parse(readFileSync(`${out}/equipment-index.json`,'utf8'));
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
  const bundle=readdirSync(`${out}/assets`).filter(p=>p.endsWith('.js')).map(p=>readFileSync(`${out}/assets/${p}`,'utf8')).join('\n');
  for(const value of ['SP-TEST-PARTNER-27','private-canary@example.invalid','private-phone-canary','partner_price','deposit_amount','refund_amount','PRIVATE SECTION CANARY']) {
    assert.ok(!bundle.includes(value),`Client bundle contains ${value}`);
    assert.ok(!JSON.stringify(index).includes(value),`Public index contains ${value}`);
  }
  // Independently verify the finished production artifact, not only the Vite
  // build hook. While held, proposed catalog and shared procurement aliases must
  // stay absent even if a generated file lacks the canonical product slug. Once
  // released (or in the rehearsal build), the retired WWR proposals and the private
  // procurement key must still never appear, and every Workwear route must exist.
  const heldWorkwearIdentifiers = release.public
    ? /sp-(?:wwr-00[12]|proc-ww-27-001)/i
    : /sp-(?:fieldvest-27|servicevest-27|wrk-vst-\d{3}|wwr-00[12]|proc-ww-27-001)|\/equipment\/workwear\/|"\/workwear\/?"/i;
  if (release.public) {
    const routes = [workwearCategory.landingPath, ...workwearModels.map(m=>m.publicPath)];
    for (const route of routes) assert.ok(existsSync(`${out}${route}index.html`), `Released Workwear route missing: ${route}`);
    for (const m of workwearModels) {
      assert.ok(bundle.includes(m.id), `Released bundle lacks ${m.id}`);
      for (const image of [m.image.url, m.frontView.url]) assert.ok(existsSync(`${out}/${image.replace(/^\/equipment\//,'')}`), `Released Workwear image missing: ${image}`);
    }
    assert.ok(bundle.includes('"/equipment/workwear/"'), 'Released navigation link missing');
  }
  // Do not reject legitimate fleet lifecycle labels in shared assets (e.g. NYASI).
  const uniqueWorkwearCommercial = /(?:Prototype order created; initial payment submitted|Order placed; final payment held|Supplier confirmed two colours without extra colour charge|Supplier confirmed two colours at no extra colour charge|Prototype order and initial payment record)/i;
  const workwearRouteArtifact = /^workwear(?:[\/\\\\]|$)/i;
  const workwearCommercial = /\b(?:payment|settlement|Alibaba|sample credit|extra colour charge|commercial quotation)\b/i;
  const privateWorkwearCommercialWording = (artifact, contents) =>
    uniqueWorkwearCommercial.test(contents) ||
    (workwearRouteArtifact.test(artifact) && workwearCommercial.test(contents));
  // Guard both the positive and negative branches before inspecting built output.
  assert.equal(privateWorkwearCommercialWording('assets/catalog.js', 'Alibaba Order Created'), false, 'NYASI lifecycle must not block catalog validation');
  assert.equal(privateWorkwearCommercialWording('sp-nyasi-26.html', 'Final payment has not been made'), false);
  assert.equal(privateWorkwearCommercialWording('workwear/sp-wrk-vst-001/index.html', 'Alibaba order created'), true);
  assert.equal(privateWorkwearCommercialWording('workwear/index.html', 'Payment settlement confirmation'), true);
  assert.equal(privateWorkwearCommercialWording('assets/catalog.js', 'Prototype order and initial payment record'), true);
  assert.equal(privateWorkwearCommercialWording('workwear/index.html', 'Prototype order recorded'), false);
  const inspectTextArtifact = /(?:\.(?:html?|json|js|mjs|cjs|css|map|svg|xml|txt|webmanifest)|(?:^|[/\\])\.htaccess)$/i;
  for (const artifact of readdirSync(out, {recursive:true, encoding:'utf8'})) {
    assert.ok(!heldWorkwearIdentifiers.test(artifact), 'Held workwear filename in production output');
    const file = `${out}/${artifact}`;
    if (inspectTextArtifact.test(artifact) && statSync(file).isFile()) {
      const contents = readFileSync(file,'utf8');
      assert.ok(!heldWorkwearIdentifiers.test(contents), 'Held workwear identifier in production artifact: ' + artifact);
      // Unique historical Workwear phrases can be checked in shared bundles. Generic
      // commercial words are checked only on Workwear route artifacts; the separate
      // connected-workwear test checks projected records, journey and rendered views.
      assert.ok(!privateWorkwearCommercialWording(artifact, contents), 'Private Workwear commercial wording in public artifact: ' + artifact);
    }
  }
  assert.match(bundle,/data-passport-renderer/);
  console.log(`Passport artifacts passed (${out}, Workwear ${release.public ? (release.rehearsal ? 'release rehearsal' : 'released') : 'held'}): shared projection/index consistency; test fixture and procurement fields absent from public bundle/index.`);
} finally { await server.close(); }
