# SP-PROC-WW-27-001 · Connected Workwear prototype procurement (public-safe reference)

> **Canonical status:** Digital HQ owns this procurement. This is the equipment repository's public-safe reference, structured like the ARDHI, MZIGO and LIFTMATE procurement records. It holds **no** vendor identity, prices, sample credit, correspondence, quotation, order or payment details.
> Issue: [#178](https://github.com/smashpro-digital/smashpro-equipment/issues/178) · Last updated: 2026-12-08
> Private counterpart: Digital HQ `docs/equipment-procurement/SP-PROC-WW-27-001-connected-workwear.md` (private repository, draft PR).

## 1. Procurement summary

| Field | Value |
| --- | --- |
| Procurement ID | `SP-PROC-WW-27-001` (proposed join key; Digital HQ allocates and owns it) |
| Line 1 | `SP-FIELDVEST-27` · Founders Edition · 1 prototype sample · [Passport](SP-FIELDVEST-27-PASSPORT.md) |
| Line 2 | `SP-SERVICEVEST-27` · Technician Standard · 1 prototype sample · [Passport](SP-SERVICEVEST-27-PASSPORT.md) |
| Acquisition model | Supplier prototype sample (`prototype_sample` Passport template) |
| Supplier | Selected by the owner for prototype development. Identity held in Digital HQ only |
| Current public state | **Prototype development / design review pending** |
| Bulk commitment | None |
| Passport IDs | Pending allocation (`SPP-YYYY-NNNN` allocator in Digital HQ) |

### Cost boundary
The supplier quoted the two samples as **one combined package including shipping**. The package is not divided between the two models, and no per-model cost is assumed. Package costs appear once, on the private procurement header. Per-line allocation is recorded only if the supplier's own documents break it down.

## 2. Quotation and invoice
No quotation, invoice, order or payment is reproduced here. The December 7 quotation and revised offer are in the private Digital HQ record.

## 3. Specifications
See the two Passports. Size range, materials, fabric weights, colour standards, device dimensions and certifications are **pending** and shown as pending, not estimated.

## 4. Included items
None verified. Electronics (Snake Eyes body camera, radio and shoulder mic) are **owner-supplied** and are not part of this procurement.

## 5. Customization (owner-selected direction, 2026-12-08)
| SP-FieldVest-27 · Founders Edition | SP-ServiceVest-27 · Technician Standard |
| --- | --- |
| Supplier orange MOLLE platform adapted to purple primary fabric | Fluorescent yellow-green primary |
| Machine-green accents | Purple accents |
| Black front and rear MOLLE | Black edging and front zipper |
| Three front utility pouches | Front and side utility pockets |
| Rear zippered MOLLE pouch, preferably removable | Rear MOLLE panel |
| Adjustable straps | Reinforced camera mount |
| Snake Eyes body-camera mount | Radio pouch and shoulder mic |
| Radio pouch and shoulder mic | ID window |
| Reflective silver | Reflective silver |
| Founders branding | Technician branding |

The latest revised configurations **require supplier reconfirmation**. The December 8 colour confirmation predates them.

## 6. Supplier selection
The owner selected the supplier for prototype development. There is no competing-vendor comparison, and none is invented here. Supplier legal identity, country of origin, duties and certifications are **unverified**. Do not assume China or any other origin.

Supplier evidence-visibility flag under Digital HQ's Supplier Evidence & Payment Gate (`docs/equipment-procurement/supplier-evidence-and-payment-gate.md`): **`mixed` (provisional)**. The supplier offered production and QC photos and videos. Answers to the other prepayment questions are `unknown`, and an `unknown` blocks payment.

## 7. Pricing
Private (Digital HQ). Includes the sample credit toward a possible future bulk order. That credit is an offer, not a commitment.

## 8. Payment structure
No order and no payment. A Trade Assurance (or equivalent protected) order is a future gate. Payment needs separate written owner approval. Clearing the HQ prepayment gate does not authorize payment.

## 9. Production authorization and build evidence
Keep these separate: owner design selection → official artwork → material and size approval → factory proofs → owner proof approval → protected order → payment → cutting, sewing and branding → QC. **Owner selection on December 8 is not factory approval and not manufacturing authorization.**

## 10. Delivery
Shipment, delivery and receiving inspection are pending. The carrier, route and origin are unknown.

## 11. Warranty, returns and certifications
None verified. **No safety certification, high-visibility standard (for example ANSI/ISEA 107) or operational readiness is claimed.**

## 12. Lifecycle timeline (evidence-aware)

| Date | Event | Stage | Source | Evidence state | Evidence location |
| --- | --- | --- | --- | --- | --- |
| 2026-12-06 | Initial concept and supplier outreach | concept | SmashPro | submitted | HQ private correspondence (not attached yet) |
| 2026-12-07 | Combined two-sample quotation incl. shipping; revised commercial offer with sample credit and production/QC media agreement | concept | Supplier | submitted | HQ private record (quotation not attached yet) |
| 2026-12-08 | Supplier confirmed two colours, no extra colour charge | design_review | Supplier | submitted | HQ private correspondence |
| 2026-12-08 | Owner design selection (latest mockups supersede earlier concepts) | design_review | SmashPro | review_pending | Owner-supplied renders (public, concept-labelled) |

No stage is shown as complete. The public Passport marks a stage complete only when a verified completion event has attached evidence. The HQ owner can attach the dated correspondence to close `concept`.

### Future gates (none complete)
Official artwork · material and size approval · factory proofs · owner proof approval · protected order (Trade Assurance) · payment · cutting/sewing/branding · QC · packing · shipment · delivery · receiving inspection · device fitment and field evaluation · commissioning.

## 13. Brand verification (findings, 2026-12-08)

| Check | Result |
| --- | --- |
| Official vector wordmark in an approved repository source | **Not found.** `smashpro-design-system/logos` holds only a README ("added only from a verified brand master"). Masters are in private Drive / Creative Cloud. Not committed here. |
| "Machine green" | **Conflict.** The OVIS-01 equipment green is `#81C342`. Design-system UI green is `#20B96A`. The mockups state `#9BE300`. No approved source defines "machine green". Not inferred. |
| Purple | **Unapproved.** OVIS-01: "equipment purple pending material approval". The mockups state `#7A00CC`. |
| Apparel standard | Apparel identity is separate from OVIS-01 (equipment). No apparel standard document exists. |
| AI-rendered logos in mockups | Not production artwork. The render letterforms are not the official wordmark. |

## 14. Cross-system coordination

| System | Role for this procurement | What exists today | What this change does |
| --- | --- | --- | --- |
| Digital HQ | Authoritative procurement, asset and passport-ID record | `docs/equipment-procurement/` records; `spd_inventory_purchases` + `spd_inventory_purchase_items` (one header, many lines); `spd_tech_equipment` assets; prepayment gate `domains/procurement/prepayment-gate.php` | Draft private procurement record (separate PR). DB rows only once an order exists: 1 purchase header, 2 item lines, line prices only from supplier breakdown. |
| SPGo | Technician assignment and inspection | Fleet reservations, checkout/return inspections (8-photo, hour meter, fuel) for rentable machines; contractor-owned equipment catalog | **No change.** No wearable or company-issued gear assignment workflow exists, and fleet inspections do not fit garments. Proposed follow-up only, not built. |
| SP-LiveView | Device relationship (camera mount) | Concept and 60-day POC record in Digital HQ (2026-11-17); website innovation page. Not a launched service | Concept-only relationship on both Passports. No pairing, streaming or availability claim. |
| Website / WordPress | Published articles | LiveView innovation project page; published camera case study | No change. No WordPress post or published article exists for Connected Workwear, so no link. |
| Equipment showroom | Public projection | Generic Passport renderer | Two **noindex** draft routes; excluded from the sitemap and `equipment-index.json` |

## 15. Lineage map

```
Owner direction (#178, 2026-12-08) ─┬─> Digital HQ SP-PROC-WW-27-001 (private, authoritative)
                                    │      ├─ line 1 ─> SP-FIELDVEST-27   (asset + Passport ID: pending)
                                    │      └─ line 2 ─> SP-SERVICEVEST-27 (asset + Passport ID: pending)
                                    └─> smashpro-equipment (public projection)
                                           src/data/connectedWorkwear.ts ─> passportRecords.ts ─> virtual:passport-public
                                           ─> /equipment/sp-fieldvest-27.html, /equipment/sp-servicevest-27.html (noindex)
Owner-supplied devices: Snake Eyes camera, radio ─(fitment pending)─> both vests ─(concept)─> SP-LiveView
Brand masters (private Drive / CC) ─(official artwork gate)─> factory proofs
```

## 16. Evidence manifest

| ID | Item | Class | Location | Public? | State |
| --- | --- | --- | --- | --- | --- |
| E1 | SP-FieldVest-27 owner-selected mockup | Conceptual render (AI) | `images/sp-fieldvest-27-concept-render-owner-selected-2026-12-08.webp` | Yes, labelled concept | Owner-supplied 2026-12-08 |
| E2 | SP-ServiceVest-27 owner-selected mockup | Conceptual render (AI) | `images/sp-servicevest-27-concept-render-owner-selected-2026-12-08.webp` | Yes, labelled concept | Owner-supplied 2026-12-08 |
| E3 | Supplier orange MOLLE reference photos | Supplier reference photo | Not provided | No (rights unknown) | **Missing** |
| E4 | Dec 6 outreach | Correspondence | Not located in Gmail or Drive (2026-12-08 search); probably on the supplier platform | No | **Missing** |
| E5 | Dec 7 quotation and revised offer | Quotation | Not located | No | **Missing** |
| E6 | Dec 8 colour confirmation | Correspondence | Not located | No | **Missing** |
| E7 | Earlier concepts (superseded) | Conceptual render | Owner / private Drive | No | Superseded; originals not received |
| E8 | Official vector wordmark and Pro wordmark | Brand master | Private Drive / Creative Cloud | No (never commit) | Not accessed |
| E9 | Factory proofs, production/QC media, packing, shipment, receiving | Factory / carrier / field | — | Later, after review | Not yet created |

## 17. Missing evidence and blockers
1. Supplier legal identity, origin, duties and certifications.
2. Quotation, revised offer, sample-credit terms and colour confirmation (attach to the HQ record).
3. Supplier reconfirmation of the latest revised configurations.
4. Official vector artwork and an approved "machine green" and purple. The three conflicting greens above need an owner decision.
5. Size range, materials and fabric/colour standards.
6. Snake Eyes device identity. The name appears nowhere in any SmashPro repository. Its model, dimensions and mount interface are needed, as are the radio and shoulder-mic model and dimensions.
7. Passport ID allocation (Digital HQ).
8. Supplier reference photos, with usage rights, for the "supplier reference" media class.

## 18. Change control and rollback
- Public routes stay `noindex` and out of the sitemap and showroom index until the owner approves publication. Do not generate a QR code until production returns HTTP 200 and the owner approves.
- Rollback: revert the PR. It is additive (two data records, one template type, two HTML entries, two images, docs, tests). No database, HQ or WordPress state changes.
- Update Digital HQ first when new evidence arrives, then reconcile this reference and the Passport data with public-safe facts only.
