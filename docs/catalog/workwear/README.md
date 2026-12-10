# SmashPro Workwear (catalog products, draft)

One Workwear category, one collection. Models are **catalog products, not fleet assets**, recorded under the Product Catalog Standard. Category `WRK` (operational workwear and company-issued garments) and product type `VST` (vest) were approved by the owner on 2026-12-10 ([Catalog Standard §5.1](../SMASHPRO-PRODUCT-CATALOG-STANDARD.md)). General apparel and promotional merchandise are separate.

Identifier structure: `SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE]`, matching attachments such as `SP-ATT-FRK-001` and `SP-ATT-GRP-001`. Model identifiers name the design; each issued garment gets its own serial on receipt.

| Model | Designation | Assignment | Historical development reference | Record | Draft Passport route (local review only) |
| --- | --- | --- | --- | --- | --- |
| **SP-WRK-VST-001** | Founders Edition (featured) | Founder-exclusive · one unit planned · not a technician uniform, retail product or fleet ordering option | SP-FieldVest-27 | [Passport record](SP-WRK-VST-001-PASSPORT.md) | `/equipment/workwear/sp-wrk-vst-001/` |
| **SP-WRK-VST-002** | Technician Standard | Company-issued · standard technician fleet model | SP-ServiceVest-27 | [Passport record](SP-WRK-VST-002-PASSPORT.md) | `/equipment/workwear/sp-wrk-vst-002/` |

### SS27 technician uniform (provisional records, concept)

| Model | Designation | Record | Status |
| --- | --- | --- | --- |
| SP-WRK-SHT-001 | Technician Polo | [Provisional record](SP-WRK-SHT-001.md) | Concept Development / Supplier Quotation Pending |
| SP-WRK-PNT-001 | Technician Cargo Pants | [Provisional record](SP-WRK-PNT-001.md) | Concept Development / Supplier Quotation Pending |

Not ordered products: no Passport, route, landing-page card, QR or public page. Candidate additions to `SP-PROC-WW-27-001` only; its two ordered lines are unchanged. Data: `workwearConceptRecords` in `src/data/workwear.ts`. Concept drawings and the supplier-facing package are private (Drive / Creative Cloud).

- Collection landing page: `/equipment/workwear/` (heading *SmashPro Workwear*, collection *Connected Workwear*), with the shared manufacturing journey presented once at `#manufacturing-journey`. Navigation: one link, **Workwear**, after Attachments.
- Publication hold: the routes, navigation link, landing page and media exist only on `npm run dev`. Every `vite build` compiles them out, and both the build hook and `npm run validate:passports` fail if a held identifier or the `/workwear/` route reaches `dist/`.
- Shared procurement: [SP-PROC-WW-27-001 reference](SP-PROC-WW-27-001-PROCUREMENT-REFERENCE.md); authoritative in Digital HQ.
- Identifier migration: [WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md](WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md). Owner reviews: [2026-12-08](OWNER-REVIEW-2026-12-08.md), [2026-12-10](OWNER-REVIEW-2026-12-10.md).
- Data: `src/data/workwear.ts` (collection, models, shared journey, procurement join key) and `src/data/connectedWorkwear.ts` (Passports) · Page: `src/pages/WorkwearPage.tsx` · Tests: `tests/connected-workwear.test.mjs`.

Status: **Prototype ordered / design review pending.** A prototype order was created and an initial payment submitted on 2026-12-09 (owner-recorded; settlement confirmation pending). Nothing is factory approved, manufactured, certified or published, and the final payment is held. Master artwork stays in private Drive and Creative Cloud.
