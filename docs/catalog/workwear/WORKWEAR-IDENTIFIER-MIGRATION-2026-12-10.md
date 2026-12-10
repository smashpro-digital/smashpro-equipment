# Workwear canonical identifier migration report · 2026-12-10

**Decision (owner, 2026-12-10):** `WRK` is the operational Workwear category identifier and `VST` the vest product-type identifier. Structure: `SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE]`, following the attachment identifiers `SP-ATT-FRK-001` (Pallet Forks) and `SP-ATT-GRP-001` (Root Grapple). `WRK` covers operational workwear and company-issued garments; general apparel and promotional merchandise stay separate.

## 1. Identifier map

| Canonical (primary, public) | Designation | Historical development reference (kept as alias) | Retired proposal | Assignment |
| --- | --- | --- | --- | --- |
| `SP-WRK-VST-001` | Founders Edition | `SP-FieldVest-27` (records, order line, REV01 files) | `SP-WWR-001` | Founder-exclusive · one unit planned |
| `SP-WRK-VST-002` | Technician Standard | `SP-ServiceVest-27` (records, REV01 files) | `SP-WWR-002` | Company-issued · technician fleet model |

- Old upper-case asset keys `SP-FIELDVEST-27` / `SP-SERVICEVEST-27` are replaced by the canonical IDs in all typed records.
- `SP-PROC-WW-27-001` is unchanged: one shared procurement record, two linked product lines.
- **Model vs garment identity.** The model identifier names the design. Each garment issued later receives its own serial under Catalog Standard §4.3/§4.4 (for example `SP-WRK-VST-002-A-P001` for the first Rev A prototype garment). No garment serial has been allocated, because no garment has been received.

## 2. What changed, by system

| System | Change | State |
| --- | --- | --- |
| Equipment repo (#179) | Typed records, Passports, routes, media filenames, tests, docs, Catalog Standard §5.1, equipment-identity register | Draft PR; held from production builds |
| Equipment routes | Retired: `/equipment/sp-fieldvest-27.html`, `/equipment/sp-servicevest-27.html` (never deployed). New: `/equipment/workwear/`, `/equipment/workwear/sp-wrk-vst-001/`, `/equipment/workwear/sp-wrk-vst-002/`, mirroring `/equipment/attachments/<id>/` | Local review server only |
| Equipment media | `images/sp-fieldvest-27-concept-render-…webp` → `images/sp-wrk-vst-001-concept-render-…webp`; `sp-servicevest-27-…` → `sp-wrk-vst-002-…`; added front and rear crops of the same owner-selected renders | Concept-labelled; excluded from builds |
| Digital HQ (#416) | Private procurement record lines re-keyed to canonical IDs; aliases kept for order reconciliation | Draft PR |
| SPGo (#84) | Gear proposal uses model IDs vs garment serials, founder-exclusive server-side assignment rule | Draft PR, docs only |
| smashpro-web (SP-LiveView) | Existing wearable section updated to SmashPro Connected Workwear; "Explore Workwear" CTA held behind a release flag until the route is deployed | Draft PR |
| REV01 production package (private Drive) | Not modified. Requires an identifier revision (REV02); see §4 | **Blocked:** needs the private template generator and Illustrator export |

## 3. Search audit (equipment repo, after migration)

- `SP-WWR-00[12]` appears only in historical text (this report, the Dec 8 owner review, `src/data/workwear.ts` identifier history, and the retired-proposal rows of the Passport docs).
- `SP-FieldVest-27` / `SP-ServiceVest-27` appear only as labelled historical development references or in dated history.
- No route, filename, navigation label or Passport title uses a historical name.
- Tests: `tests/connected-workwear.test.mjs` enforces the canonical pattern, single registration, alias status, retired routes and images, and the absence of `WWR` from the Catalog Standard.

## 4. REV01 → REV02 identifier revision (production package, private)

REV01 (`SmashPro-Connected-Workwear-REV01_SUPPLIER-PACKAGE.zip`, Drive `SP-PROC-WW-27-001 Connected Workwear` → `REV01 Supplier Package (not sent)`) carries the development names in its spelling and designation gate. Its readiness report lists the `WWR` family as open owner decision 6, which this decision resolves. Before anything is sent to the supplier, the package owner regenerates it as **REV02** from the private template generator:

| Item | Required change |
| --- | --- |
| Tech packs (2 × 11 pp) | Title block and model field: `SP-WRK-VST-001 · Founders Edition` / `SP-WRK-VST-002 · Technician Standard`; add "Development reference: SP-FieldVest-27 / SP-ServiceVest-27" |
| Product labels and identification patches | Any patch or label text carrying a model ID uses the canonical ID. Wordmark artwork is unchanged (unaltered equipment master) |
| Founders serial patch (P09, optional) | If used, follows the garment serial rule (`SP-WRK-VST-001-A-P001`), not a retail edition number |
| OEM approval sheet | Model lines re-keyed; still unsigned |
| Artwork filenames | `…FieldVest…` / `…ServiceVest…` → `…SP-WRK-VST-001…` / `…SP-WRK-VST-002…` |
| QC checklist and manufacturing documentation checklist | Model references re-keyed |
| Fleet RFQ workbook | Applies to `SP-WRK-VST-002` (technician fleet model) only. `SP-WRK-VST-001` is founder-exclusive and is **removed from fleet quantities** |
| Procurement evidence manifest | Unchanged evidence; add the alias mapping so order records naming the old models reconcile |
| Passport references | `/equipment/workwear/sp-wrk-vst-00N/`, marked "not deployed"; no QR code until the route is deployed and verified |

Machine paint colours (RAL 6018), digital brand colours (`#81C342`) and fluorescent garment materials stay separate. No AI-generated logo replaces production artwork.

## 5. Rollback

Revert the identifier commit on #179 (and the matching commits on digital-hq#416, SPGo#84 and the smashpro-web draft). Nothing was deployed, published, ordered, paid or sent to the supplier, and no database row was written.
