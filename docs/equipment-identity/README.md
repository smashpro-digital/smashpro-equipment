# Equipment Identity — standards, templates and approval register

This folder tracks the SmashPro **equipment** graphics system in GitHub: standards, revision references and approval status. **Master creative assets stay private** in Google Drive (Brand & Creative Assets › 01 — Master Logos & Vectors › Equipment Identity) and Adobe Creative Cloud. Do not commit master vectors, production cut files, vendor proofs or pricing.

The equipment and apparel systems are separate but complementary. The apparel S emblem is not an equipment element.

## Standards
| ID | Document | Status |
|---|---|---|
| OVIS-01 | [Operational Visual Identity Standard](OVIS-01.md) | Proposed R1 — pending owner approval |

## Template library (private)
The *Equipment Graphics Template Library v0.1* is kept in the private Equipment Identity archive under "Template Library (PROPOSED - pending owner approval)". It contains:
- unaltered components extracted from the original wordmark and badge masters;
- a JSON → editable SVG generator with a validation gate;
- templates: nameplate, asset ID, wordmark placement, attachment ID, Equipment Passport QR, partner recognition (≤ 5 × 1 in), equipment character frame, vendor production spec sheet;
- font-accurate previews (Eurostile Extended via Creative Cloud) and vector PDFs of the font-free art;
- the Equipment Graphics Register (Google Sheet).

Typography: Eurostile Extd Black (`EurostileExt-Bla`) and Eurostile Extd Medium (`EurostileExt-Med`), URW, active in the SmashPro Creative Cloud account. Colours: `#81C342`, `#231F20`, `#FFFFFF`; equipment purple pending material approval.

## Illustrator export workflow
1. Open `<id>_R<n>_EDITABLE.svg` (or the `.ai` saved from it) with Eurostile Extd activated.
2. Run `SmashPro_Export_Production.jsx` (in the library's `illustrator/` folder). It saves an editable `.ai` master, then a separate production copy with all text outlined, guide layers removed and CutContour kept as a spot colour. The production copy is saved as `<id>_R<n>_PRODUCTION_OUTLINED.ai` and `.pdf` (PDF/X-4).
3. For cut-vinyl wordmarks, subtract the `#231F20` knockouts in the production copy only (Pathfinder › Minus Front). Never edit the master.
4. Record the revision in the register. Production starts only after validated dimensions and written owner approval.

## Identifier structure (canonical)
Category-based records use `SP-[CATEGORY]-[PRODUCT TYPE]-[SEQUENCE]`:

| Category | Product types | Examples | Passport path pattern |
| --- | --- | --- | --- |
| `ATT` Attachments | `BKT`, `FRK`, `GRP`, `BRC`, `RAK` | `SP-ATT-FRK-001` Pallet Forks · `SP-ATT-GRP-001` Root Grapple | `/equipment/attachments/<id>/` |
| `WRK` Workwear (operational workwear and company-issued garments; owner-approved 2026-12-10) | `VST` Vest | `SP-WRK-VST-001` Founders Edition · `SP-WRK-VST-002` Technician Standard | `/equipment/workwear/<id>/` (held; not deployed) |

The identifier names the model or Passport. Individually issued units carry their own tag or serial: attachments use fleet assignment tags (for example `SP-GRP-ARDHI-01`), and issued garments use Catalog Standard §4.3/§4.4 serials allocated on receipt. General apparel and promotional merchandise are not `WRK`. Historical workwear names `SP-FieldVest-27` / `SP-ServiceVest-27` are development references only; the proposed `WWR` codes are retired ([migration](../catalog/workwear/WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md)).

## Canonical Equipment Passport URLs
Use the stored `publicPath` as the source of truth. **Never derive the path from the fleet ID.** The two record types need different prefixes:
- **Machines** (`src/data/equipment.ts`): `https://smashpro.app/equipment` + `publicPath`. Machine paths are relative to the `/equipment` deployment base, which is how `WindowSticker.tsx` and `SeoSchema.tsx` build them. Example: SP-MZIGO-26E → `https://smashpro.app/equipment/sp-mzigo-26.html` (not `sp-mzigo-26e.html`).
- **Attachments** (`src/data/attachments.ts`): `https://smashpro.app` + `publicPath`. Attachment paths already include `/equipment/attachments/<passport-id>/`.
- **SP-ATT-GRP-001:** `https://smashpro.app/equipment/attachments/sp-att-grp-001/` — verified live 2026-12-04. `…/equipment/sp-att-grp-001.html` returns 404 and must not be encoded in QR labels.

## Revision and approval register (references only)
| Asset | Treatment / item | Revision | Approval | Production | Placement register |
|---|---|---|---|---|---|
| SP-ATT-GRP-001 | RHINO BITE · NEO PROTOCOL character kit | R2 revision requested 2026-12-04 | Owner-approved revision direction (design only) | Not authorised (no cutting, production or balance payment) | [Placement register](../fleet/SP-ATT-GRP-001-RHINO-BITE-GRAPHICS-PLACEMENT.md) |
| SP-ATT-GRP-001 | Nameplate / attachment ID / Passport QR (templates) | R0 | Proposed | Not authorised (QR blocked on canonical URL update) | same |
| Fleet | Corporate wordmark placement (12 in horizontal, 10 in vertical) | R0 | Proposed | Not authorised | — |
| SP-WRK-VST-001 / SP-WRK-VST-002 (Workwear, Connected Workwear; formerly SP-FieldVest-27 / SP-ServiceVest-27) | Apparel branding: "Pro" green to match equipment green `#81C342` (owner direction 2026-12-08). Not OVIS-01; RAL 6018 is a paint reference only | Concept renders only | Owner direction recorded; no approved master has a green PRO in `#81C342` (equipment master: green SMASH / white PRO; 2027 apparel master: green PRO `#7CE11E`). Variant needs owner approval | Not authorised | [Owner review](../catalog/workwear/OWNER-REVIEW-2026-12-08.md#branding) |

## Passport readiness audit — 2026-12-04
| Finding | Severity | Owner / agent |
|---|---|---|
| SP-ATT-GRP-001 canonical passport is `/equipment/attachments/sp-att-grp-001/`; decal templates corrected away from the 404 `.html` pattern | Fixed in template library | Claude |
| Attachment passport `<link rel="canonical">` / `og:url` resolves to `/equipment/` instead of the attachment's own URL | Medium (SEO, QR landing) | Codex |
| SP-ATT-GRP-001 still states "Mechanical Locking Hold". **Owner decision 2026-12-04:** change the status only from documented mechanical fitment and locking-pin verification, never inferred from field-use photographs | **Resolved 2026-12-09:** owner confirmation that fitment is verified and the grapple fully commissioned; passport now reads *Fully Commissioned · Fitment Verified*, with Rust-Oleum finish pending ([record](../fleet/SP-ATT-GRP-001-COMMISSIONING-20261209.md)). Graphics approval/production unchanged. | Claude, issue #175 |
| No graphics / decal fields existed in passport records | Fixed: `graphics` record + approval-gate test | Claude; Copilot review |
| Passport ID vs asset tag: **owner decision 2026-12-04**: `SP-ATT-GRP-001` (permanent identifier) appears on the physical decal; `SP-GRP-ARDHI-01` stays an internal fleet assignment tag | Decided | Owner |
