# SmashPro Workwear · owner review package (2026-12-10)

Issue #178 · PR #179 (equipment, draft) · digital-hq#416 (private, draft) · SPGo #84 (proposal, draft) · smashpro-web SP-LiveView draft (`feat/liveview-connected-workwear`).
**Nothing here merges, deploys, publishes, pays a supplier, authorizes manufacturing or creates a QR code.** Each of those needs separate owner approval.

Scope: the owner-approved architecture decision *"SmashPro Workwear | Official Passport and SP-LiveView Integration"*. It covers canonical identifiers `SP-WRK-VST-001` / `SP-WRK-VST-002`, one **Workwear** category and navigation link, the collection landing page, Passports, the shared manufacturing journey, and the SP-LiveView wearable update. Identifier details are in [WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md](WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md).

## 1. Screenshots (local review server, `npm run dev`)

Captures are in [`docs/release-captures/workwear-category-2026-12-10/`](../../release-captures/workwear-category-2026-12-10/). Desktop is 1440 px wide; mobile is 390 px.

| Page | Desktop | Mobile |
| --- | --- | --- |
| Workwear landing `/equipment/workwear/` | [desktop](../../release-captures/workwear-category-2026-12-10/workwear-landing-desktop.webp) | [mobile](../../release-captures/workwear-category-2026-12-10/workwear-landing-mobile.webp) |
| Passport `SP-WRK-VST-001` · Founders Edition | [desktop](../../release-captures/workwear-category-2026-12-10/sp-wrk-vst-001-passport-desktop.webp) (60 % scale) | [mobile](../../release-captures/workwear-category-2026-12-10/sp-wrk-vst-001-passport-mobile.jpg) |
| Passport `SP-WRK-VST-002` · Technician Standard | [desktop](../../release-captures/workwear-category-2026-12-10/sp-wrk-vst-002-passport-desktop.webp) (60 % scale) | [mobile](../../release-captures/workwear-category-2026-12-10/sp-wrk-vst-002-passport-mobile.jpg) |
| Navigation (dev preview only) | [header](../../release-captures/workwear-category-2026-12-10/nav-desktop-dev-preview.webp) | — |
| SP-LiveView `#wearables`, links **held** (default) | [desktop](../../release-captures/workwear-category-2026-12-10/sp-liveview-wearables-held-desktop.webp) | [mobile](../../release-captures/workwear-category-2026-12-10/sp-liveview-wearables-held-mobile.webp) |
| SP-LiveView `#wearables`, links **released** (flag on) | [desktop](../../release-captures/workwear-category-2026-12-10/sp-liveview-wearables-released-desktop.webp) | [mobile](../../release-captures/workwear-category-2026-12-10/sp-liveview-wearables-released-mobile.webp) |

The SP-LiveView captures come from a local render of the theme template and stylesheet, not from the live WordPress site.

## 2. Route and navigation verification

| Check | Result |
| --- | --- |
| Route convention | `/equipment/workwear/` and `/equipment/workwear/sp-wrk-vst-00N/`, following the Attachments pattern (`/equipment/attachments/:slug/`). Model routes use the lower-case identifier. |
| Navigation | One single-word link, **Workwear**, directly after Attachments. Present only on the review server. |
| HTTP status (dev) | 200 for the landing page and both Passports, at 1440 and 390 px. |
| Layout | No horizontal overflow and no unloaded or broken images on any page or viewport. |
| Indexing | Landing page and Passports set `robots: noindex,nofollow`. They are not in the sitemap or the public showroom index. |
| Breadcrumbs | Equipment / Workwear / Passport SP-WRK-VST-00N. |
| Production build | `vite build` compiles out the link, routes, page chunk and media. `dist/` contains no `workwear`, `wrk-vst`, `fieldvest` or `servicevest` text. The build hook and `npm run validate:passports` both fail if any held identifier or `/workwear/` route leaks. |
| QR codes | None created. They wait until the routes are approved, deployed and verified. |

## 3. Validation (local)

| Repo | Command | Result |
| --- | --- | --- |
| smashpro-equipment | `npm run validate` | 243/243 tests, typecheck, production build, public index (5 records), MZIGO media and Passport artifact checks pass. |
| smashpro-web | `php tests/innovation-hub.php` (default, `--workwear`, `--interest`) and `--disabled` | 252 / 252 / 252 checks and 7 checks pass. `media-field-innovation`: 57 assertions pass. |
| digital-hq | `php tests/procurement-supplier-evidence-gate-contract.php` | 11 checks pass. |
| SPGo | Documentation only | No code changed. |

The workwear suite (`tests/connected-workwear.test.mjs`, 20 tests) covers:
- **Identity and routes:** canonical IDs, retired-alias handling, routes, held navigation and the landing page.
- **Lifecycle:** future gates never shown as complete; every event dated; founder-exclusive assignment.
- **Media and content:** concept labelling of front and rear views; garment serials kept separate from model IDs.
- **Privacy:** no prices, contacts, supplier identity, payment methods, trade terms or order numbers.
- **Claims and branding:** no operational claims for streaming, radio or commissioning; branding sources.

Exact-head CI results are reported on each PR.

## 4. Decisions needed from the owner

1. **Release.** Approve publishing the Workwear routes and navigation link. In smashpro-web, define `SMASHPRO_WORKWEAR_PUBLIC_ENABLED` only after the equipment routes are deployed and verified. Until then, SP-LiveView shows the held note in place of Passport links and the *Explore Workwear* CTA.
2. **SP-LiveVest 01.** The SP-LiveView wearables card for the earlier SP-LiveVest 01 concept was replaced by the Connected Workwear section, and the capability note records the replacement. Confirm, or ask to keep both.
3. **Copy deviations.** The existing SP-LiveView guard bans the word "operational" anywhere in the record. To pass it, three phrases from the approved copy were reworded. For example, SPGo now reads "day-to-day field workflows" and Digital HQ reads "operations coordination". Meaning is unchanged.
4. **Passport hero render.** The Founders Edition Passport hero is the owner-selected composite concept render. It still shows the historical title "SP-FieldVest-27 – Founders Edition" and a "Limited Release" badge baked into the image. The landing page uses clean front-view crops instead. Options: keep it (labelled *conceptual render · not manufactured product*), or supply an updated render without the old title and badge.
5. **Branding.** The open decision on the *PRO* colour variant in [OWNER-REVIEW-2026-12-08](OWNER-REVIEW-2026-12-08.md) §2 still stands. No artwork was created or substituted.

## 5. Blockers

- **REV01 production package.** Tech packs, labels, patches, approval sheets, QC docs, RFQ and evidence manifest still carry the retired codes. They must be regenerated as REV02 from the private generator and official vector masters ([migration §4](WORKWEAR-IDENTIFIER-MIGRATION-2026-12-10.md)). The binary package was not edited.
- **Body camera.** The Snake Eyes model mapping and the radio and shoulder-mic identity are still unconfirmed.
- **Passport IDs.** Permanent Passport IDs are pending allocation in Digital HQ. Garment serials are allocated only on receipt.
- **Overlapping PRs.** smashpro-web drafts #223 and #182 also touch SP-LiveView, so check for overlap before merging any of them.
- **Order status.** Settlement confirmation, supplier written confirmation of one sample per model, and factory approval are all pending.

## 6. Rollback

- **Equipment:** revert the Workwear commit on PR #179. Nothing is in production; the build already excludes every Workwear artifact.
- **SP-LiveView:**
  - If the flag is enabled later, remove or set false `SMASHPRO_WORKWEAR_PUBLIC_ENABLED` to hide the links again.
  - Otherwise, revert the smashpro-web commit to restore the previous wearables section.
- **Digital HQ #416 and SPGo #84:** revert the identifier commits. Both are documentation only, and no database row was written.
- **No external effects:** nothing was deployed, published, sent to the supplier or paid by this change.
