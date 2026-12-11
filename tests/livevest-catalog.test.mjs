import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const options = { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } };
const domainSource = readFileSync("src/domain/liveviewCommerce.ts", "utf8");
const domainUrl = "data:text/javascript;base64," + Buffer.from(ts.transpileModule(domainSource, options).outputText).toString("base64");
const lv = await import(domainUrl);
const dataCode = ts.transpileModule(readFileSync("src/data/liveviewProducts.ts", "utf8"), options).outputText.replace("../domain/liveviewCommerce", domainUrl);
const dataUrl = "data:text/javascript;base64," + Buffer.from(dataCode).toString("base64");
const { liveViewProducts, liveViewPartners } = await import(dataUrl);

const page = readFileSync("src/pages/LiveVestCatalogPage.tsx", "utf8");
const components = readFileSync("src/components/LiveViewCommerce.tsx", "utf8");
const app = readFileSync("src/app/App.tsx", "utf8");
const vite = readFileSync("vite.config.ts", "utf8");
const catalog = readFileSync("src/data/catalog.ts", "utf8");
const shelleyes = readFileSync("src/pages/ShelleyesEvaluationPages.tsx", "utf8");

test("the six explicit availability states exist and map onto catalog lifecycle", () => {
  assert.deepEqual(Object.keys(lv.availabilityLabels), ["CONCEPT", "PARTNER_EVALUATION", "PROTOTYPE", "FIELD_TESTING", "COMING_SOON", "AVAILABLE"]);
  for (const s of Object.keys(lv.availabilityLabels)) assert.ok(lv.availabilityToCatalogStatus[s], s);
});

test("product line covers the requested catalog and nothing is purchasable", () => {
  const names = liveViewProducts.map((p) => p.name).join("|");
  for (const n of ["SP-LiveVest 01", "Premium partner safety vests", "Snake Eyes", "QuickDock", "transport case", "Charging", "starter kit"]) assert.match(names, new RegExp(n, "i"));
  for (const p of liveViewProducts) {
    assert.notEqual(p.availability, "AVAILABLE", p.sku);
    assert.equal(lv.callToActionFor(p, true).kind, "interest", p.sku);
    assert.ok(!("priceCents" in p) && !("affiliateUrl" in p), p.sku);
  }
  assert.equal(liveViewProducts.find((p) => p.sku === "SP-LIVEVEST-01").availability, "CONCEPT");
});

test("checkout needs AVAILABLE, every readiness gate and the checkout flag", () => {
  const ready = { pricingApproved: true, inventoryConfirmed: true, fulfillmentDefined: true, partnerTermsSigned: "not-applicable", productApproved: true };
  const p = { ...liveViewProducts[0], availability: "AVAILABLE", readiness: ready };
  assert.equal(lv.callToActionFor(p, true).kind, "checkout");
  assert.equal(lv.callToActionFor(p, false).kind, "interest");
  for (const gate of Object.keys(ready)) assert.equal(lv.callToActionFor({ ...p, readiness: { ...ready, [gate]: false } }, true).kind, "interest", gate);
  assert.equal(lv.callToActionFor({ ...p, availability: "COMING_SOON" }, true).kind, "interest");
  assert.match(components, /const checkoutEnabled = false/);
});

test("checkout rejects malformed runtime approval evidence and flags", () => {
  const ready = { pricingApproved: true, inventoryConfirmed: true, fulfillmentDefined: true, partnerTermsSigned: true, productApproved: true };
  const product = { ...liveViewProducts[0], availability: "AVAILABLE", readiness: ready };
  const invalid = [undefined, null, false, 0, 1, "false", "true", {}, []];
  for (const gate of Object.keys(ready)) {
    for (const value of invalid) {
      assert.equal(lv.callToActionFor({ ...product, readiness: { ...ready, [gate]: value } }, true).kind, "interest", gate);
    }
  }
  for (const readiness of [undefined, null]) {
    assert.equal(lv.callToActionFor({ ...product, readiness }, true).kind, "interest");
  }
  for (const flag of invalid) {
    assert.equal(lv.callToActionFor(product, flag).kind, "interest");
  }
  assert.equal(lv.callToActionFor(product, true).kind, "checkout");
  assert.equal(lv.callToActionFor({ ...product, readiness: { ...ready, partnerTermsSigned: "not-applicable" } }, true).kind, "checkout");
});

test("partners never imply sponsorship, endorsement or unapproved logos", () => {
  for (const p of liveViewPartners) {
    assert.notEqual(p.status, "confirmed", p.id);
    assert.equal(p.approvedLogo, undefined, p.id);
    assert.match(lv.partnerDisclosure(p), /not a sponsor, endorser or confirmed partner/);
  }
  const hologram = liveViewPartners.find((p) => p.id === "hologram");
  assert.equal(hologram.status, "poc-evaluation");
  assert.equal(lv.partnerStatusLabels[hologram.status], "Proof of concept evaluation");
  assert.match(hologram.relationship, /agreement has been completed/);
  assert.match(hologram.relationship, /extension has not been executed/);
  assert.match(hologram.relationship, /SIM provisioning and field readiness remain unverified/);
  assert.doesNotMatch(hologram.relationship, /terms are not signed|confirmed partner|sponsor/i);
  assert.match(lv.partnerDisclosure(hologram), /not a sponsor, endorser or confirmed partner/);
  assert.equal(hologram.agreementRef, undefined);
  assert.doesNotMatch(page + components, /discount code|coupon|promo code|amzn\.to|\?tag=/i);
});

test("interest payload follows the Digital HQ equipment_preorder contract with category and campaign", () => {
  const payload = lv.buildInterestPayload({ sku: "SP-LIVEVEST-01", category: "fleet-manager", productInterest: "SP-LiveVest 01", fullName: " A ", email: "a@b.co", phone: "", postalCode: "", quantity: 99, notes: "crew of 12", consentTerms: true, consentMarketing: false, website: "", search: "?utm_source=linkedin&utm_campaign=vest-launch", defaultCampaign: "sp-livevest-01-catalog" });
  for (const k of ["product_sku", "full_name", "email", "phone", "postal_code", "quantity_interest", "intended_use", "consent_terms", "consent_marketing", "deposit_interest", "utm_source", "utm_medium", "utm_campaign"]) assert.ok(k in payload, k);
  assert.equal(payload.deposit_interest, false);
  assert.equal(payload.quantity_interest, 20);
  assert.equal(payload.utm_campaign, "vest-launch");
  assert.equal(payload.utm_medium, "catalog");
  assert.match(payload.intended_use, /^\[fleet-manager\] \[SP-LiveVest 01\] crew of 12$/);
  assert.equal(lv.buildInterestPayload({ ...payload, sku: "SP-LIVEVIEW", category: "bogus", productInterest: "x", fullName: "", email: "", phone: "", postalCode: "", quantity: 1, notes: "", consentTerms: true, consentMarketing: false, website: "", search: "", defaultCampaign: "c" }).intended_use.startsWith("[early-access]"), true);
  assert.match(components, /fetch\("\/api\/equipment_preorder\.php"/);
  for (const label of ["Home-service customer", "Contractor", "Equipment operator", "Safety workwear manufacturer", "Fleet manager", "Technology partner", "Product early access"]) assert.ok(Object.values(lv.interestCategoryLabels).includes(label), label);
});

test("interest notes preserve Unicode code points at the 255-character boundary", () => {
  const input = { sku: "SP-LIVEVIEW", category: "early-access", productInterest: "Camera", fullName: "", email: "test@example.invalid", phone: "", postalCode: "", quantity: 1, consentTerms: true, consentMarketing: false, website: "", search: "", defaultCampaign: "test" };
  const prefix = "[early-access] [Camera] ";
  for (const notes of ["x".repeat(254 - prefix.length) + "😀tail", "x".repeat(255 - prefix.length) + "😀", "😀".repeat(300), "normal notes", "é".repeat(300)]) {
    const payload = lv.buildInterestPayload({ ...input, notes });
    assert.equal(payload.intended_use, Array.from(prefix + notes).slice(0, 255).join(""));
    assert.doesNotMatch(payload.intended_use, /[\uD800-\uDFFF]/u);
    assert.equal(payload.deposit_interest, false);
    assert.equal(payload.consent_marketing, false);
  }
});

test("interest categories reject inherited keys and normalize both preselection and payload", () => {
  const input = { sku: "SP-LIVEVIEW", productInterest: "Camera", fullName: "", email: "a@b.co", phone: "", postalCode: "", quantity: 1, notes: "", consentTerms: true, consentMarketing: false, website: "", search: "", defaultCampaign: "test" };
  for (const category of ["constructor", "toString", "hasOwnProperty", "__proto__", "valueOf", "bogus", "", null, undefined, 42, {}]) {
    assert.equal(lv.normalizeInterestCategory(category), "early-access");
    assert.match(lv.buildInterestPayload({ ...input, category }).intended_use, /^\[early-access\]/);
  }
  for (const category of Object.keys(lv.interestCategoryLabels)) {
    assert.equal(lv.normalizeInterestCategory(category), category);
    assert.ok(lv.buildInterestPayload({ ...input, category }).intended_use.startsWith("[" + category + "]"));
  }
  assert.match(components, /category: normalizeInterestCategory\(category\)/);
});

test("interest success acknowledges receipt without asserting marketing enrollment or a new order", () => {
  assert.match(components, /Your interest request was received\. This is not an order\./);
  assert.doesNotMatch(components, /registered for SmashPro development updates/i);
  assert.match(components, /consentMarketing: v\.get\("consent_marketing"\) === "1"/);
  assert.doesNotMatch(components, /name="consent_marketing"[^>]*\b(?:checked|defaultChecked)\b/);
});

test("interest form is feature-flagged and falls back to the existing contact pattern", () => {
  assert.match(components, /import\.meta\.env\.VITE_LIVEVIEW_PRODUCT_INTEREST === "1"/);
  assert.match(components, /if \(!liveViewInterestEnabled\)/);
  assert.match(lv.interestMailto("SP-LIVEVEST-01", "c"), /^mailto:smashprohq@gmail\.com\?subject=SP-LIVEVEST-01%20interest/);
  assert.match(components, /not a preorder, reservation, deposit or purchase/);
  assert.doesNotMatch(components + page, /woocommerce|add.to.cart|payment_intent|stripe/i);
});

test("LiveVest page covers every required section and labels concept media", () => {
  for (const s of ["The concept", "Camera mounting requirements", "Field evaluation plan", "Development status", "Partnership opportunities", "Related products and accessories", "Interest registration"]) assert.match(page, new RegExp(s), s);
  assert.match(page, /Concept · In product development · Not for sale/);
  assert.match(page, /Concept illustration only\. Not a product render or photograph\./);
  assert.match(page, /Stay Visible\. Stay Connected\./);
  assert.match(readFileSync("images/sp-livevest-01-concept.svg", "utf8"), /CONCEPT ILLUSTRATION/);
  assert.doesNotMatch(page, /<main/);
});

test("route follows the existing catalog convention with a static entry for direct loads", () => {
  assert.match(app, /path="\/catalog\/sp-livevest-01"/);
  assert.match(app, /path="\/catalog\/sp-livevest-01\/"/);
  assert.match(vite, /catalog\/sp-livevest-01\/index\.html/);
  assert.ok(existsSync("catalog/sp-livevest-01/index.html"));
  const shell = readFileSync("catalog/sp-livevest-01/index.html", "utf8");
  assert.match(shell, /https:\/\/smashpro\.app\/equipment\/catalog\/sp-livevest-01\//);
  assert.match(catalog, /id: "SP-LIVEVEST-01"[\s\S]*status: "concept"[\s\S]*availability: "not-for-sale"/);
  assert.doesNotMatch(app, /\/technology\//);
});

test("public camera evaluation no longer advertises RTMPS or hardware push-to-talk", () => {
  assert.doesNotMatch(shelleyes, /value: 'RTMP \/ RTMPS'/);
  assert.match(shelleyes, /RTMPS is reserved/);
  assert.doesNotMatch(page + components, /push.to.talk|two.way audio is (live|available)|encrypted (video|stream)/i);
});

// ---- Sprint 2: commercial readiness guards ----
const confirmedPartner = { id: "maker", name: "Example Workwear", category: "safety-workwear", status: "confirmed", agreementRef: "AGR-2027-001", relationship: "Manufacturing partner." };
const approvedImage = { src: "/equipment/images/x.webp", alt: "Vest front", kind: "render", stage: "concept", approvalRef: "EMAIL-1", approvedBy: "Owner", approvedAt: "2027-01-05" };
const base = () => ({ ...liveViewProducts[0] });

test("shipped LiveView data has no unbacked commercial claims", () => {
  for (const p of liveViewProducts) assert.deepEqual(lv.commercialRecordErrors(p, liveViewPartners), [], p.sku);
  for (const p of liveViewPartners) assert.deepEqual(lv.partnerRecordErrors(p), [], p.id);
  for (const p of liveViewProducts) for (const k of ["images", "manufacturer", "affiliate", "pricing"]) assert.equal(p[k], undefined, `${p.sku}.${k}`);
});

test("partner confirmation, sponsorship and logos need recorded approvals", () => {
  assert.ok(lv.partnerRecordErrors({ ...confirmedPartner, agreementRef: undefined }).length);
  assert.ok(lv.partnerRecordErrors({ ...liveViewPartners[0], sponsorship: { approvalRef: "X", description: "d" } }).length, "sponsorship needs confirmed partner");
  assert.ok(lv.partnerRecordErrors({ ...confirmedPartner, approvedLogo: { ...approvedImage, kind: "logo", approvalRef: "" } }).length);
  assert.deepEqual(lv.partnerRecordErrors({ ...confirmedPartner, approvedLogo: { ...approvedImage, kind: "logo" } }), []);
  assert.match(lv.partnerDisclosure({ ...confirmedPartner, agreementRef: undefined }), /not a sponsor, endorser or confirmed partner/);
  assert.match(lv.partnerDisclosure(confirmedPartner), /confirmed SmashPro partner\. Not a sponsorship\./);
});

test("manufacturer attribution depends on a signed agreement", () => {
  const info = { partnerId: "shelleyes", productName: "S7+", specs: [], verified: false };
  assert.match(lv.manufacturerAttribution(info, liveViewPartners), /^Candidate supplier: Shelleyes \(under evaluation\)$/);
  assert.equal(lv.manufacturerAttribution({ ...info, partnerId: "maker" }, [confirmedPartner]), "Manufactured by Example Workwear");
  assert.equal(lv.manufacturerAttribution({ ...info, partnerId: "ghost" }, liveViewPartners), null);
});

test("images, specs, pricing and affiliate links are rejected without evidence", () => {
  const partners = [...liveViewPartners, confirmedPartner];
  assert.deepEqual(lv.commercialRecordErrors({ ...base(), images: [approvedImage] }, partners), []);
  assert.ok(lv.commercialRecordErrors({ ...base(), images: [{ ...approvedImage, approvalRef: "" }] }, partners).length);
  assert.ok(lv.commercialRecordErrors({ ...base(), manufacturer: { partnerId: "maker", productName: "V", specs: [{ label: "Class", value: "3", source: "" }], verified: true } }, partners).length, "verified spec needs source");
  assert.ok(lv.commercialRecordErrors({ ...base(), pricing: { display: "$149", approvalRef: "PRICE-1" } }, partners).length, "pricing needs pricingApproved gate");
  const aff = { partnerId: "maker", url: "https://retailer.example/vest?ref=smashpro", programTermsRef: "AFF-TERMS-1", disclosure: "SmashPro may earn an affiliate commission." };
  assert.deepEqual(lv.commercialRecordErrors({ ...base(), affiliate: aff }, partners), []);
  assert.ok(lv.commercialRecordErrors({ ...base(), affiliate: { ...aff, partnerId: "shelleyes" } }, partners).length, "unconfirmed partner");
  assert.ok(lv.commercialRecordErrors({ ...base(), affiliate: { ...aff, url: aff.url + "&coupon=SAVE10" } }, partners).length, "no discount codes");
  assert.ok(lv.commercialRecordErrors({ ...base(), affiliate: { ...aff, programTermsRef: "" } }, partners).length);
  assert.ok(lv.commercialRecordErrors({ ...base(), affiliate: { ...aff, disclosure: "Great deal!" } }, partners).length);
  assert.ok(lv.commercialRecordErrors({ ...base(), availability: "AVAILABLE" }, partners).length, "AVAILABLE needs gates");
});

test("cards fail closed and affiliate links are marked sponsored", () => {
  assert.match(components, /commercialRecordErrors\(product, partners\)\.length === 0/);
  assert.match(components, /rel="sponsored nofollow noopener"/);
  assert.match(components, /partnerRecordErrors\(partner\)\.length === 0/);
});

test("fleet inquiries route to interest registration with fleet-manager preselected", () => {
  assert.equal(lv.fleetInquiryHref("SP-LiveVest 01"), "?interest=fleet-manager&product=SP-LiveVest%2001#interest");
  assert.ok(liveViewProducts.filter((p) => p.fleetInquiry).every((p) => p.plannedModels.includes("b2b-fleet-inquiry")));
  assert.match(components, /q\.get\("interest"\)/);
});

test("production build never enables the interest form or checkout implicitly", () => {
  const deploy = readFileSync(".github/workflows/deploy.yml", "utf8");
  assert.doesNotMatch(deploy, /VITE_LIVEVIEW_PRODUCT_INTEREST/);
  assert.doesNotMatch(readFileSync(".env.example", "utf8"), /VITE_LIVEVIEW_PRODUCT_INTEREST=1/);
  assert.match(components, /const checkoutEnabled = false/);
});


// Render the real component in Node rather than testing validation helpers alone.
// Replace only the Vite environment access with its disabled preview default.
const componentCode = ts.transpileModule(components, {
  compilerOptions: { ...options.compilerOptions, jsx: ts.JsxEmit.ReactJSX },
}).outputText
  .replace('"react/jsx-runtime"', JSON.stringify(import.meta.resolve("react/jsx-runtime")))
  .replace('"react"', JSON.stringify(import.meta.resolve("react")))
  .replace('"../data/liveviewProducts"', JSON.stringify(dataUrl))
  .replace('"../domain/liveviewCommerce"', JSON.stringify(domainUrl))
  .replace('import.meta.env.VITE_LIVEVIEW_PRODUCT_INTEREST', 'undefined');
const { LiveViewProductGrid, PartnerCard } = await import("data:text/javascript;base64," + Buffer.from(componentCode).toString("base64"));
const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");

test("invalid AVAILABLE product renders no availability, claim or inquiry CTA", () => {
  const invalid = { ...base(), availability: "AVAILABLE", summary: "UNVERIFIED_PRODUCT_CLAIM", sourcing: "UNVERIFIED_SOURCE_CLAIM", fleetInquiry: true };
  assert.ok(lv.commercialRecordErrors(invalid, liveViewPartners).length);
  const html = renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [invalid], partners: liveViewPartners }));
  assert.match(html, /Unverified concept/);
  assert.match(html, /Not for sale/);
  assert.doesNotMatch(html, />Available<|UNVERIFIED_PRODUCT_CLAIM|UNVERIFIED_SOURCE_CLAIM|Register interest|Fleet inquiry|<a /);
});

test("unapproved partner renders no confirmed relationship, sponsorship or case-study link", () => {
  const invalid = { ...confirmedPartner, agreementRef: undefined, relationship: "UNVERIFIED_PARTNER_CLAIM", sponsorship: { approvalRef: "", description: "UNVERIFIED_SPONSOR_CLAIM" }, caseStudyHref: "/example" };
  assert.ok(lv.partnerRecordErrors(invalid).length);
  const html = renderToStaticMarkup(createElement(PartnerCard, { partner: invalid }));
  assert.match(html, /Relationship unverified/);
  assert.doesNotMatch(html, />Confirmed partner<|UNVERIFIED_PARTNER_CLAIM|UNVERIFIED_SPONSOR_CLAIM|<a /);
});

test("valid concept and confirmed partner retain their existing presentation", () => {
  const html = renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [base()], partners: liveViewPartners }));
  assert.match(html, />Concept</);
  assert.match(html, /Register interest/);
  const partnerHtml = renderToStaticMarkup(createElement(PartnerCard, { partner: confirmedPartner }));
  assert.match(partnerHtml, /Confirmed partner/);
  assert.match(partnerHtml, /Not a sponsorship/);
});


test("partner logo needs complete approval metadata, including renderable source and alt", () => {
  const logo = { ...approvedImage, kind: "logo" };
  const partner = { ...confirmedPartner, approvedLogo: logo };
  for (const key of ["src", "alt", "approvalRef", "approvedBy", "approvedAt"]) {
    for (const value of [undefined, null, "", "  ", 42]) {
      const invalid = { ...partner, approvedLogo: { ...logo, [key]: value } };
      assert.ok(lv.partnerRecordErrors(invalid).length, key);
      const html = renderToStaticMarkup(createElement(PartnerCard, { partner: invalid }));
      assert.match(html, /Relationship unverified/);
      assert.doesNotMatch(html, /<img|>Confirmed partner</);
    }
  }
  for (const approvedAt of ["2026/12/07", "yesterday"]) {
    assert.ok(lv.partnerRecordErrors({ ...partner, approvedLogo: { ...logo, approvedAt } }).length);
  }
  assert.deepEqual(lv.partnerRecordErrors(partner), []);
  assert.match(renderToStaticMarkup(createElement(PartnerCard, { partner })), /<img/);
});


test("product image needs complete approval metadata before any image or claim renders", () => {
  const partners = [...liveViewPartners, confirmedPartner];
  for (const key of ["src", "alt", "approvalRef", "approvedBy", "approvedAt"]) {
    for (const value of [undefined, null, "", "  ", 42]) {
      const invalid = { ...base(), images: [{ ...approvedImage, [key]: value }] };
      assert.ok(lv.commercialRecordErrors(invalid, partners).length, key);
      const html = renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [invalid], partners }));
      assert.match(html, /Unverified concept/);
      assert.doesNotMatch(html, /<img|Register interest|Fleet inquiry/);
    }
  }
  for (const image of [null, undefined, { ...approvedImage, approvedAt: "2026/12/07" }]) {
    assert.ok(lv.commercialRecordErrors({ ...base(), images: [image] }, partners).length);
  }
  const valid = { ...base(), images: [approvedImage] };
  assert.deepEqual(lv.commercialRecordErrors(valid, partners), []);
  assert.match(renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [valid], partners })), /<img/);
});


test("commercial disclosures share nonblank signed agreement and sponsorship evidence", () => {
  const info = { partnerId: "maker", productName: "V", specs: [], verified: false };
  const affiliate = { partnerId: "maker", url: "https://retailer.example/vest", programTermsRef: "TERMS", disclosure: "SmashPro may earn an affiliate commission." };
  for (const agreementRef of [undefined, null, "", "  ", 42, true]) {
    const partner = { ...confirmedPartner, agreementRef };
    assert.ok(lv.partnerRecordErrors(partner).length);
    assert.match(lv.partnerDisclosure(partner), /not a sponsor, endorser or confirmed partner/);
    assert.match(lv.manufacturerAttribution(info, [partner]), /^Candidate supplier:/);
    const product = { ...base(), affiliate };
    assert.ok(lv.commercialRecordErrors(product, [partner]).length);
    assert.doesNotMatch(renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [product], partners: [partner] })), /View at retailer/);
  }
  for (const key of ["approvalRef", "description"]) {
    for (const value of [undefined, null, "", "  ", 42, true]) {
      const partner = { ...confirmedPartner, sponsorship: { approvalRef: "SPONSOR-1", description: "Example support", [key]: value } };
      assert.ok(lv.partnerRecordErrors(partner).length);
      assert.match(lv.partnerDisclosure(partner), /Not a sponsorship/);
      assert.doesNotMatch(renderToStaticMarkup(createElement(PartnerCard, { partner })), /Example support|Confirmed partner/);
    }
  }
  const approved = { ...confirmedPartner, sponsorship: { approvalRef: "SPONSOR-1", description: "Example support" } };
  assert.deepEqual(lv.partnerRecordErrors(approved), []);
  assert.match(lv.partnerDisclosure(approved), /partner and sponsor/);
  assert.deepEqual(lv.commercialRecordErrors({ ...base(), affiliate }, [confirmedPartner]), []);
});

test("price display requires exact affirmative approval and nonblank evidence", () => {
  const product = { ...base(), pricing: { display: "$149", approvalRef: "PRICE-1" } };
  for (const pricingApproved of [undefined, null, false, "true", 1, "false"]) {
    const invalid = { ...product, readiness: { ...product.readiness, pricingApproved } };
    assert.ok(lv.commercialRecordErrors(invalid, liveViewPartners).length);
    assert.doesNotMatch(renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [invalid] })), /\$149/);
  }
  const approved = { ...product, readiness: { ...product.readiness, pricingApproved: true } };
  for (const key of ["approvalRef", "display"]) {
    for (const value of [undefined, null, "", "  ", 42, true]) {
      assert.ok(lv.commercialRecordErrors({ ...approved, pricing: { ...approved.pricing, [key]: value } }, liveViewPartners).length);
    }
  }
  assert.deepEqual(lv.commercialRecordErrors(approved, liveViewPartners), []);
  assert.match(renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [approved] })), /\$149/);
});


test("malformed partner response evidence renders the fallback without throwing", () => {
  const maker = confirmedPartner;
  const manufacturer = { partnerId: maker.id, productName: "Synthetic vest", verified: true, specs: [{ label: "Size", value: "Example", source: "Written document" }] };
  const affiliate = { partnerId: maker.id, url: "https://example.invalid/vest", programTermsRef: "TERMS", disclosure: "SmashPro may earn an affiliate commission." };
  const invalid = [
    { images: {} }, { images: null }, { manufacturer: null },
    { manufacturer: { ...manufacturer, specs: null } },
    { manufacturer: { ...manufacturer, specs: [null] } },
    { manufacturer: { ...manufacturer, specs: [{ label: "Size", value: "Example", source: 42 }] } },
    { manufacturer: { ...manufacturer, specs: [{ label: " ", value: "Example", source: "Written document" }] } },
    { manufacturer: { ...manufacturer, verified: "true" } },
    { manufacturer: { ...manufacturer, specSheetHref: 42 } },
    { affiliate: null }, { affiliate: { ...affiliate, programTermsRef: null } },
    { affiliate: { ...affiliate, programTermsRef: 42 } },
    { affiliate: { ...affiliate, url: ["https://example.invalid/vest"] } },
    { affiliate: { ...affiliate, disclosure: ["affiliate"] } },
    { pricing: null }, { availability: "constructor" }, { availability: 42 },
  ];
  for (const patch of invalid) {
    const product = { ...base(), ...patch, summary: "UNVERIFIED_PRODUCT_CLAIM" };
    assert.ok(lv.commercialRecordErrors(product, [maker]).length, JSON.stringify(patch));
    const html = renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [product], partners: [maker] }));
    assert.match(html, /Unverified concept/);
    assert.doesNotMatch(html, /UNVERIFIED_PRODUCT_CLAIM|View at retailer|Register interest|Fleet inquiry|<img/);
  }
  for (const patch of [{}, { manufacturer }, { affiliate }, { manufacturer: { ...manufacturer, verified: false, specs: [] } }, { pricing: { display: "$149", approvalRef: "PRICE-1" }, readiness: { ...base().readiness, pricingApproved: true } }]) {
    assert.deepEqual(lv.commercialRecordErrors({ ...base(), ...patch }, [maker]), []);
  }
});

test("asset kind, stage and real calendar approval date are required before publication", () => {
  const invalid = [
    { kind: undefined }, { kind: null }, { kind: "video" }, { kind: 42 },
    { stage: undefined }, { stage: null }, { stage: "field-testing" }, { stage: 42 },
    { approvedAt: "2026-02-29" }, { approvedAt: "2026-02-30" },
    { approvedAt: "2026-13-01" }, { approvedAt: "2026-04-31" },
  ];
  for (const patch of invalid) {
    const product = { ...base(), images: [{ ...approvedImage, ...patch }] };
    assert.ok(lv.commercialRecordErrors(product, liveViewPartners).length);
    const html = renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [product] }));
    assert.match(html, /Unverified concept/);
    assert.doesNotMatch(html, /<img|Register interest|Fleet inquiry/);
  }
  for (const patch of [{ stage: undefined }, { stage: "field-testing" }, { approvedAt: "2026-02-30" }]) {
    const partner = { ...confirmedPartner, approvedLogo: { ...approvedImage, kind: "logo", ...patch } };
    assert.ok(lv.partnerRecordErrors(partner).length);
    const html = renderToStaticMarkup(createElement(PartnerCard, { partner }));
    assert.match(html, /Relationship unverified/);
    assert.doesNotMatch(html, /<img|>Confirmed partner</);
  }
  for (const patch of [
    { kind: "render", stage: "concept" },
    { kind: "photo", stage: "prototype" },
    { kind: "logo", stage: "production", approvedAt: "2024-02-29" },
  ]) {
    const product = { ...base(), images: [{ ...approvedImage, ...patch }] };
    assert.deepEqual(lv.commercialRecordErrors(product, liveViewPartners), []);
    assert.match(renderToStaticMarkup(createElement(LiveViewProductGrid, { products: [product] })), /<img/);
  }
});

test("evaluation records reject nonlocal links and unrecognized partner status", () => {
  const partner = { ...liveViewPartners[0] };
  for (const caseStudyHref of ["//external.example/path", "/\\external.example", "https://external.example", "javascript:alert(1)", "/x\n", " /equipment/x", "/x\\y", null, 42, ""]) {
    const invalid = { ...partner, caseStudyHref };
    assert.ok(lv.partnerRecordErrors(invalid).length, String(caseStudyHref));
    const html = renderToStaticMarkup(createElement(PartnerCard, { partner: invalid }));
    assert.match(html, /Relationship unverified/);
    assert.doesNotMatch(html, /<a /);
  }
  for (const status of ["constructor", "toString", "__proto__", "unknown", "", null, undefined, 42]) {
    const invalid = { ...partner, status };
    assert.ok(lv.partnerRecordErrors(invalid).length, String(status));
    const html = renderToStaticMarkup(createElement(PartnerCard, { partner: invalid }));
    assert.match(html, /Relationship unverified/);
    assert.doesNotMatch(html, /<a /);
  }
  for (const caseStudyHref of [partner.caseStudyHref, "/equipment/x?mode=preview#evidence", undefined]) {
    assert.deepEqual(lv.partnerRecordErrors({ ...partner, caseStudyHref }), []);
  }
  assert.match(renderToStaticMarkup(createElement(PartnerCard, { partner })), /href="\/equipment\/shelleyes-s7p-evaluation.html"/);
});
