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

## Canonical Equipment Passport URLs
- Machines: `https://smashpro.app/equipment/<fleet-id>.html` (e.g. `sp-ardhi-26.html`).
- Attachments: `https://smashpro.app/equipment/attachments/<passport-id>/` (from `publicPath` in `src/data/attachments.ts`).
- **SP-ATT-GRP-001:** `https://smashpro.app/equipment/attachments/sp-att-grp-001/` — verified live 2026-12-04. `…/equipment/sp-att-grp-001.html` returns 404 and must not be encoded in QR labels.

## Revision and approval register (references only)
| Asset | Treatment / item | Revision | Approval | Production | Placement register |
|---|---|---|---|---|---|
| SP-ATT-GRP-001 | RHINO BITE · NEO PROTOCOL character kit | R2 (proposed) | Proposed — owner review | Not authorised | [Placement register](../fleet/SP-ATT-GRP-001-RHINO-BITE-GRAPHICS-PLACEMENT.md) |
| SP-ATT-GRP-001 | Nameplate / attachment ID / Passport QR (templates) | R0 | Proposed | Not authorised (QR blocked on canonical URL update) | same |
| Fleet | Corporate wordmark placement (12 in horizontal, 10 in vertical) | R0 | Proposed | Not authorised | — |

## Passport readiness audit — 2026-12-04
| Finding | Severity | Owner / agent |
|---|---|---|
| SP-ATT-GRP-001 canonical passport is `/equipment/attachments/sp-att-grp-001/`; decal templates corrected away from the 404 `.html` pattern | Fixed in template library | Claude |
| Attachment passport `<link rel="canonical">` / `og:url` resolves to `/equipment/` instead of the attachment's own URL | Medium (SEO, QR landing) | Codex |
| SP-ATT-GRP-001 still states "Mechanical Locking Hold"; the owner reported the grapple commissioned on 2026-12-02. Update only with evidence and owner confirmation | High (public accuracy) | Codex, after owner confirmation |
| No graphics / decal fields existed in passport records | Fixed: `graphics` record + approval-gate test | Claude; Copilot review |
| Passport ID vs asset tag (`SP-GRP-ARDHI-01`): decals use the permanent passport ID; the asset tag stays internal unless the owner decides otherwise | Decision noted | Owner |
