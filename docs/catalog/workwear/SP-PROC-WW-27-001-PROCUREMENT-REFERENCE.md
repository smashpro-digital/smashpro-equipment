# SP-PROC-WW-27-001 · Connected Workwear prototype procurement (public-safe reference)

> **Canonical status:** Digital HQ owns this procurement. This public reference carries **no** prices, sample-credit terms, supplier contact, correspondence, quotation, order or payment details.
> Issue [#178](https://github.com/smashpro-digital/smashpro-equipment/issues/178) · Last updated 2026-12-10 · Private counterpart: Digital HQ `docs/equipment-procurement/SP-PROC-WW-27-001-connected-workwear.md` (digital-hq#416, draft).

## 1. Summary

| Field | Value |
| --- | --- |
| Procurement ID | `SP-PROC-WW-27-001`. Owner-approved as the proposed shared reference (2026-12-08). Digital HQ has no procurement-ID allocator or format rule, and the ID is unused in every SmashPro repository checked (uniqueness check, 2026-12-08). |
| Line 1 | **SP-WRK-VST-001** · Founders Edition (founder-exclusive) · 1 prototype sample · historical development reference SP-FieldVest-27 |
| Line 2 | **SP-WRK-VST-002** · Technician Standard (company-issued) · 1 prototype sample · historical development reference SP-ServiceVest-27 |
| Taxonomy | Workwear category `WRK`, vest product type `VST`, Connected Workwear collection (owner-approved 2026-12-10; Product Catalog Standard §5.1). **Not fleet assets** (§1, §4.5). The proposed `WWR` code is retired. |
| Aliases | `SP-FieldVest-27` / `SP-ServiceVest-27` remain on the prototype order and in dated history; they map 1:1 to the canonical IDs for order reconciliation. See [identifier migration](WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md) |
| Supplier | Owner-selected supplier on an online B2B marketplace. Identity and contact are held in Digital HQ only. |
| Public state | **Prototype ordered / design review pending** |
| Bulk commitment | None |

**Cost boundary:** the revised quotation is a combined package that includes shipping. It is recorded once, privately, and is not divided between the two models.

## 2. Lifecycle (evidence-aware)

| Date | Event | Source | State | Evidence |
| --- | --- | --- | --- | --- |
| 2026-12-06 | Initial concept and supplier outreach; first single-vest prototype quotation | Owner / supplier | Owner-reported | Supplier-platform screenshots (owner holds; not yet attached) |
| 2026-12-07 | Combined two-sample quotation, then revised combined quotation including shipping; sample credit toward a later bulk order; manufacturing and QC photo/video agreement | Supplier | Owner-reported | Screenshots (not yet attached) |
| 2026-12-08 | Supplier confirmed both colour schemes with no extra colour charge | Supplier | Owner-reported | Screenshots (not yet attached) |
| 2026-12-08 | Owner design selection (latest mockups supersede earlier concepts, including the Rev A package in #177) | SmashPro | Recorded | Owner-selected renders (concept) |
| 2026-12-10 | Owner approved `WRK`/`VST` and the canonical identifiers SP-WRK-VST-001/002; Founders Edition designated founder-exclusive (one unit planned); Technician Standard designated the technician fleet model | SmashPro | Owner-recorded | Equipment #179 owner direction |
| 2026-12-09 | Prototype order created; initial payment submitted. Both concept references attached to the order. Settlement confirmation and written confirmation of one sample per model are pending | Owner | Owner-recorded | Order and payment records held privately in Digital HQ |

No gate after design review is complete. Owner selection is **not** factory approval or manufacturing authorization. The Dec 9 order came before factory design approval; placing it does **not** complete official artwork, material and size approval or factory proofs. Payment follows a deposit → completed-prototype photo and video proof → final payment sequence; the final payment is held until that proof is reviewed and the owner approves it in Digital HQ. Future gates: official artwork → material and size approval → factory proofs → owner proof approval → protected order → payment → cutting, sewing and branding → QC → packing → shipment → delivery → receiving inspection → device fitment and field evaluation → commissioning.

## 3. Founders Edition physical manufacturing reference

The supplier's **orange MOLLE vest** is the physical construction reference for SP-FieldVest-27. It retains:
- the center chest panel;
- three front utility pouches;
- rear zippered MOLLE storage (removability for seated work to be confirmed).

Colourway, branding and device provisions change. Reference photos come from supplier screenshots and are **not** product photography of this model. They are published only once usage rights are documented. SP-ServiceVest-27 has its own design and does not use the orange vest as its reference.

## 4. Media classes (kept separate)

| Class | Exists? | Public? |
| --- | --- | --- |
| Conceptual render (AI, owner-selected) | Yes, two | Yes, labelled "concept · not manufactured product" |
| Supplier reference photo (orange MOLLE vest) | Owner holds screenshots | Not yet (rights) |
| Factory proof | No | — |
| Manufacturing / QC photo or video | No (supplier agreed to provide) | After review |
| Receiving / field photo | No | After review |

## 5. Body camera and radio (investigation 2026-12-08)

| Question | Finding | Source | Status |
| --- | --- | --- | --- |
| Is "Snake Eyes" the Shelleyes camera? | The SP-LiveView project page source says: "Snake Eyes is our working name for the Shelleyes S7+ 4G US LTE body camera." | `smashpro-web` `inc/innovation/projects/sp-liveview.php` | **Documented working name; owner confirmation requested.** Not assumed from the similar spelling. |
| Exact camera | Shelleyes S7+ 4G, US LTE version, 32 GB; one unit invoiced, paid and dispatched 2026-12-02; **not yet received** | Supplier correspondence (private); Digital HQ `docs/partnerships/shelleyes-s7p-live-view-evaluation-20261110.md` | Purchased / in transit |
| Size and weight | 83 × 55 × 29 mm, 155 g | Manufacturer spec sheet | Manufacturer-reported; not measured |
| Mounting interface | Metal clip with 360° rotation (standard); magnetic connector supported; crocodile clip included. Optional magnet mount, lock clip, harness | Manufacturer spec sheet | Mount fit on the vest untested |
| Audio / PTT | Built-in mic and speaker; physical PTT button; 3.5 mm earphone in/out | Manufacturer spec sheet; supplier reply | Manufacturer-reported |
| Separate radio and shoulder mic | **Not identified.** No radio or speaker-mic procurement found in Gmail, Drive or any repository | — | **Blocker:** owner to confirm whether a separate radio is used or the camera's PTT is the radio function |

The "QuickDock" mount and shoulder docks named in #177 do not appear in the manufacturer's accessory list. Treat them as unverified.

## 6. Branding

See [Owner review §Branding](OWNER-REVIEW-2026-12-08.md#branding). In summary: the "Pro" green must match equipment green `#81C342` (owner direction). RAL 6018 is the ARDHI paint reference only. Fluorescent fabric is a garment material, not a brand colour. No new colour standard is created here.

## 7. Cross-ecosystem status

| System | Role | Status |
| --- | --- | --- |
| Digital HQ | Authoritative procurement record | Draft private record, digital-hq#416. Owner-reported commercial terms recorded there; screenshots pending attachment |
| Equipment repo (catalog) | Product records and noindex draft Passports | This PR (#179). Supersedes the earlier docs-only draft #177 (see the owner review) |
| SPGo | Gear assignment, checkout, return, inspection, maintenance, device associations | Architecture proposal only (SPGo #84, draft); nothing built; garments kept out of heavy-equipment inspections |
| SP-LiveView | Camera relationship | Concept relationship. SP-LiveVest 01 (#163) is the earlier camera-ready vest concept; the relationship to these models is an owner decision |
| Website / WordPress | Articles | None published; nothing linked |

## 8. Evidence gaps
1. Supplier-platform screenshots for Dec 6, 7 and 8 (owner holds them; attach to Digital HQ).
2. Supplier legal identity, origin, duties and certifications.
3. Supplier reconfirmation of the latest revised configurations.
4. Approved artwork for a green "Pro" in `#81C342` (no current master has it).
5. Size range, materials, fabric and reflective-tape certificates.
6. Owner confirmation of the Snake Eyes mapping; received-camera measurements; radio and shoulder-mic identity.
7. Supplier reference-photo rights.
8. Passport ID allocation. (The family-code question is resolved: `WRK`/`VST`, 2026-12-10.)
9. REV01 production files still carry the development names; an identifier revision (REV02) is required before the package is sent to the supplier.

## 9. Change control and rollback
Routes (`/equipment/workwear/`, `/equipment/workwear/sp-wrk-vst-001/`, `/equipment/workwear/sp-wrk-vst-002/`) and the Workwear navigation link exist only on the local review server. Every production build compiles them out and fails if a held identifier, the procurement reference or the `/workwear/` route reaches the output. They stay `noindex`, out of the sitemap and out of the showroom index until the owner approves publication. No QR code until the route is approved, deployed and returns 200. Rollback: revert #179 (additive only; no database, HQ, SPGo or WordPress changes).
