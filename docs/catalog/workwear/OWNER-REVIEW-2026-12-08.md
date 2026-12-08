# Connected Workwear · owner review package (2026-12-08)

Issue #178 · PR #179 (equipment, draft) · digital-hq#416 (private, draft) · SPGo proposal (separate draft PR).
**Nothing here merges, deploys, publishes, pays a supplier or authorizes manufacturing.** Each of those needs separate owner approval.

## 1. Screenshots (draft routes, local preview build)

| Model | Desktop | iPhone 13 |
| --- | --- | --- |
| SP-FieldVest-27 · Founders Edition | [desktop](../../release-captures/connected-workwear-2026-12-08/sp-fieldvest-27-desktop.webp) | [mobile](../../release-captures/connected-workwear-2026-12-08/sp-fieldvest-27-iphone13.jpg) |
| SP-ServiceVest-27 · Technician Standard | [desktop](../../release-captures/connected-workwear-2026-12-08/sp-servicevest-27-desktop.webp) | [mobile](../../release-captures/connected-workwear-2026-12-08/sp-servicevest-27-iphone13.jpg) |

The pages are `noindex`, not in the sitemap and not in the showroom index. Hero images are the owner-selected AI concept renders, labelled as concepts. No manufacturing photo is shown because none exists yet.

## 2. Branding

### Audit of approved sources
| Source | What it says | Status |
| --- | --- | --- |
| Equipment Identity Master Register (Drive) and OVIS-01 · ARDHI and MZIGO graphics | Equipment wordmark: **SMASH in green `#81C342`, PRO in white**, plus black `#231F20` and white `#FFFFFF` | Approved equipment identity |
| Equipment master vectors (`smashPro.pdf`, `Asset 2.pdf`, Drive "01 — Master Logos & Vectors") | Same colour values | Master located; stays private |
| 2027 apparel wordmark (Drive `SP2027_Wordmarks.zip`) | White SMASH with green **PRO**: `#7CE11E` on dark, `#4C9A12` on light | Apparel and Creative system; the register says it is not for equipment |
| ARDHI machine paint | **RAL 6018** (yellow-green) | Physical paint reference only |
| Design-system UI green `#20B96A`, SP-LiveView `#8dff38`, mockup-stated `#9BE300` and purple `#7A00CC` | — | **Not brand sources. Not used** |

### Finding
Your direction is that the green in "Pro" must match equipment branding. **No approved master currently has a green PRO in `#81C342`.** The equipment wordmark puts the green on SMASH, and the green-PRO layout exists only in the 2027 apparel system (`#7CE11E`). I have not created a new artwork or colour standard.

### Options (owner decision)
| Option | Artwork | Pro colour | New standard? |
| --- | --- | --- | --- |
| A | Equipment master unchanged (green SMASH, white PRO) | n/a (PRO stays white) | No |
| B | 2027 apparel master unchanged | `#7CE11E` | No, but this conflicts with your "match equipment" direction |
| **C (recommended)** | 2027 layout with PRO recoloured to equipment green `#81C342` | `#81C342` | **Yes, a variant. Needs your written approval and a master in Drive before the supplier gets artwork** |

**Recommendation:** C, because it is the only option that meets your direction. Until you approve it, the records say "must match `#81C342`, artwork variant pending owner approval." For embroidery or heat transfer, the supplier must match `#81C342` against a physical thread or vinyl swatch. RAL 6018 is a separate paint reference for machines and is not used to match textiles. The fluorescent yellow-green ServiceVest fabric is a hi-vis garment material, not a brand colour.

## 3. Evidence gaps
1. Alibaba screenshots for Dec 6, 7 and 8 (you hold them): attach them to the Digital HQ record. Commercial terms there are recorded as **owner-reported**.
2. Supplier legal entity, ship-from country, certifications and duties: unknown, and origin is not assumed.
3. Supplier reconfirmation of the latest revised configurations for both models.
4. Branding: approve option C, or choose another, and supply the master.
5. Sizes, fabric and materials, and reflective-tape specifications.
6. **Body camera:** confirm that "Snake Eyes" = the Shelleyes S7+ 4G US LTE (the website's SP-LiveView page says so; correspondence never uses the name). The unit has shipped and has not been received, so nothing is measured yet.
7. **Radio and shoulder mic: not identified anywhere.** Confirm whether a separate radio is used or the camera's built-in PTT/speaker is the radio function. This decides the radio pouch and the mic tab placement.
8. Rights to show the supplier's orange MOLLE vest photos as the Founders Edition construction reference.
9. Approval of the `WWR` family code (Catalog Standard §5) and Passport ID allocation.

## 4. Related PRs needing attention
- **#177 (`catalog/workwear-vest-passports-draft`, docs only, another author):** it duplicates these passports and **exposes the sample price and the supplier contact name in a public repository.** I did not edit that branch. Recommended: close #177 without merging, and treat its branch as exposed (delete it, and remember the text stays in git history and PR views). This PR reuses #177's proposed IDs SP-WWR-001/002 so the numbering stays consistent.
- **#163 SP-LiveVest 01** (catalog page, merging deploys): an earlier camera-ready vest concept. Decide whether it is superseded by these models or stays a separate concept.
- **#173 SP-LiveView manufacturer media:** unrelated to the garments; no conflict.

## 5. Cross-ecosystem implementation status
| System | Done in this work | Not done / blocked |
| --- | --- | --- |
| Equipment repo | Two distinct draft Passports via the generic pipeline; `prototype_sample` template; catalog records under `docs/catalog/workwear`; tests | Publication, QR, sitemap and index (all need approval) |
| Digital HQ | Private procurement record with owner-reported terms, prepayment gate (blocked), ID uniqueness check, camera cross-reference | DB rows deferred until an order exists; screenshots pending |
| SPGo | Architecture proposal for company-issued gear (assignment, checkout and return, garment condition checks, maintenance, device associations, replacement history) | No code or schema; deliberately separate from heavy-equipment inspections |
| SP-LiveView | Concept relationship and camera study link | No pairing, streaming or fitment claim |
| Website | Nothing | No article until real evidence exists and you approve |

## 6. Decisions needed from you
1. Branding option (§2).
2. Snake Eyes = Shelleyes S7+ (yes or no), and the radio and shoulder-mic model.
3. `WWR` family code and catalog IDs SP-WWR-001/002.
4. Close #177 and handle its exposure.
5. Whether to merge #179 (draft routes stay noindex) — separate from any publication decision.
6. Any supplier message, order or payment: **none has been sent or made.**

Baseline CI/media failures that existed before this work are documented separately: [BASELINE-MEDIA-FAILURES.md](../../release-captures/connected-workwear-2026-12-08/BASELINE-MEDIA-FAILURES.md).
