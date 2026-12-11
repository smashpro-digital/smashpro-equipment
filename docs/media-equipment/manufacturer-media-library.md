# Manufacturer media library

**Registry:** `src/data/manufacturerMedia.ts` (single source of truth for manufacturer logos, product imagery and supplier documents).
**Components:** `src/components/ManufacturerMedia.tsx`: `ManufacturerProductGallery`, `ManufacturerLogoBadge`, `ResponsiveManufacturerImage`.
**Tests:** `tests/manufacturer-media.test.mjs`.
**First consumer:** SP-LiveView / Shelleyes S7+ evaluation passport (`/equipment/shelleyes-s7p-evaluation.html`).

## How it works

1. Every manufacturer asset SmashPro receives is registered with a SHA-256 hash, source channel, receive date, supplier, attribution and a usage status.
2. Originals and responsive derivatives (WebP plus JPEG/PNG at 240–1600 px) are kept in **private storage** until usage is approved: Google Drive › SP-LiveView › Manufacturer Media Library. Brand/logo masters move to Creative Cloud once a vector master is received.
3. Public components render an asset only when `usage.status` is `approved`, an `approvalReference` (the written permission record) is set, `usage.publicWebApproved` is exactly `true`, and the files exist under `images/manufacturers/<manufacturer>/`. Until then:
   - the gallery shows a "pending usage approval" placeholder and never substitutes stand-in or unrelated photos;
   - the logo badge renders the manufacturer name as text.
4. This repository is public. Pending files, private contacts, message identifiers, prices and shipment details never go in the repo; the test suite enforces this.

## Publishing an approved asset

1. Save the written permission (email reply or licence) to the private library; note its date and scope. Confirm explicitly that it covers public SmashPro web publication; permission for print, social, internal use or evaluation alone is insufficient. The structured web approval flag must reflect that evidence, not be inferred from a nonempty scope description.
2. Copy the derivatives from the private library to `images/manufacturers/<manufacturer>/`.
3. In the registry set `usage.status: "approved"`, `usage.approvalReference` (for example `Written approval, 2026-12-05, email`), `usage.scope`, `usage.publicWebApproved: true` (only after the web scope is verified), `publicPath: "/equipment/images/manufacturers/<manufacturer>"` and `variants`.
4. Run `npm run validate`. The manufacturer-file regression derives its exact allowed derivative paths from the approved registry; do not relax its rules to publish an asset. Missing declared derivatives and unregistered files under `images/manufacturers/` fail validation. Keep the pending-original hash guard and independently verify actual derivative bytes, permission scope and public build artifacts before release.

## Current Shelleyes holdings (2026-12-02)

| Asset | Kind | Source | Size | Usage |
| --- | --- | --- | --- | --- |
| Shelleyes horizontal logo | logo | Embedded in manufacturer email, 2026-11-30 | 319 × 66 PNG | Pending written approval |
| S7+ three-quarter product render | product | Extracted from manufacturer spec PDF, 2026-11-10 | 479 × 493 PNG | Pending written approval |
| SmashPro unit packed for dispatch | packaging | Manufacturer photo of SmashPro's own unit, 2026-11-30 | 1702 × 1276 JPEG | Pending written approval |
| S7+ Body Camera Spec | document | Manufacturer PDF, 2026-11-10 | PDF | Reference only |

Audit results from the other sources:

- **Gmail:** the S7+ evaluation thread is the only manufacturer source; Hologram threads hold no image attachments.
- **Google Drive:** SP-LiveView holds the integration API document and the Hologram order form; no image files.
- **WordPress media library (smashpro.app, 890 images):** no Shelleyes, S7+ or Hologram media. Related SmashPro-owned field-study photos (AKASO 360 views, chest harness) show different equipment and are not used in the S7+ gallery.
- **Repositories:** `smashpro-equipment`, `digital-hq`, `spgo`, `smashpro-home-services` contain no manufacturer media for SP-LiveView. `smashpro-web` could not be searched (no access granted to this session).

See `shelleyes-missing-official-assets.md` for what is still needed.
