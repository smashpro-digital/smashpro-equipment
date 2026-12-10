# SmashPro Workwear · release preparation (2026-12-10)

PRs:
- Equipment issue #178.
- Equipment PR #179.
- smashpro-web PR #238.
- digital-hq PR #416 (private).
- SPGo #84 (proposal).

**Owner approval recorded 2026-12-10** (PR #179 comment 7582709858). `src/workwear/releaseState.ts` is now `public: true` with that approval reference, and the release follows the steps below. The approval does not cover payments, purchase orders, manufacturing, QR codes, the official vector artwork / PRO green, or removing noindex.

## 1. What is released

A **public development-stage release**:
- the Workwear landing page `/equipment/workwear/`;
- the Passports `/equipment/workwear/sp-wrk-vst-001/` (Founders Edition, founder-exclusive) and `/equipment/workwear/sp-wrk-vst-002/` (Technician Standard);
- the single **Workwear** navigation link after Attachments;
- the updated SP-LiveView wearables section.

What the public pages carry:
- **Prototype status:** the accurate prototype procurement status, "Prototype ordered / design review pending".
- **Not shown:** no price, supplier identity, order number, payment detail or procurement key.
- **Indexing:** pages stay `noindex,nofollow` while the vests are prototype samples. Changing that is a separate owner decision.

## 2. Release mechanism (fail-closed)

| Control | Where | Behaviour |
| --- | --- | --- |
| Release state | `src/workwear/releaseState.ts` | Default `public: false`. Releasing means an owner-approved commit that sets `public: true` **and** `approval: { approver: "Owner", approvedOn: "YYYY-MM-DD", reference: "…" }`. The build refuses `public: true` without a dated approval reference |
| Held build | `vite.config.ts`, `scripts/check-passport-artifacts.mjs` | While held: every production build excludes Workwear, and the build hook plus `validate:passports` fail on any leak. Once released: only retired `SP-WWR-*` codes and the private procurement key stay blocked, and the three routes, both IDs, the navigation link and the media must be present |
| Static routes | `vite.config.ts` `closeBundle` | When released, emits physical `workwear/index.html` and `workwear/sp-wrk-vst-00N/index.html`, as for attachments, so direct loads and QR scans work on the static host |
| Deploy confirmation | `.github/workflows/deploy.yml` | New dispatch input `workwear_release` (default `false`). `scripts/verify-workwear-release.mjs` requires the input to match the committed state in both directions. Pull-request and push runs check that the artifact matches the committed state |
| Rehearsal | `npm run rehearse:workwear` | Builds the released variant into `dist-workwear-rehearsal/` and runs the release-mode artifact checks. CI runs it on every validate job. It is never uploaded or deployed |
| Live check | `npm run verify:workwear:live` | Read-only GET checks on smashpro.app: three routes return 200 on the showroom shell; both IDs are in the live bundle; no retired or private code; six WebP media files |
| SP-LiveView links | smashpro-web `SMASHPRO_WORKWEAR_PUBLIC_ENABLED` | Undefined: held note. Defined `true`: Passport links and **Explore Workwear** |

## 3. Release sequence (owner-run, after written approval)

1. **Merge order:** smashpro-web #223, then rebase #238 on it (see `docs/innovation/workwear-release.md` in smashpro-web). Merge equipment #179 and web #238 only on owner approval. Merging #238 changes nothing visible while the constant is undefined.
2. **Release commit (equipment):** set `workwearRelease.public = true` with the approval date and reference. Run `npm run validate` and `npm run rehearse:workwear`; CI must pass on the exact head.
3. **Deploy (equipment):** dispatch *Build and Deploy Equipment Showroom* on `main` with `workwear_release=true`. Leave the other release inputs at their defaults unless separately approved.
4. **Verify destinations:** `npm run verify:workwear:live`. Then check the three pages manually at 390 px and 1440 px.
5. **Enable SP-LiveView links:** define `SMASHPRO_WORKWEAR_PUBLIC_ENABLED` as `true` on smashpro.app, then verify `https://smashpro.app/innovation/sp-liveview/#connected-workwear`.
6. **QR codes:** only after step 4 passes, and only as a separate owner-approved task.

## 4. Validation results (local, 2026-12-10)

| Check | Result |
| --- | --- |
| `npm run validate` (held) | 244/244 tests; typecheck; build; public index (5 records); MZIGO media; Passport artifacts (Workwear held) |
| `verify-workwear-release.mjs auto dist` | Held: no Workwear routes or identifiers in the deploy artifact. A `true` request against the held state is refused |
| `npm run rehearse:workwear` | Release-mode artifact checks pass; three routes, six media files, both identifiers; no retired or private code |
| Rehearsal pages | 1440 and 390 px: HTTP 200, no horizontal overflow, no broken images, no console errors, `noindex,nofollow`, **Workwear** in the navigation |
| smashpro-web `innovation-hub.php` | 273 checks (default, `--workwear`, `--interest`), 7 (`--disabled`); media-field-innovation 57 assertions |

Exact-head CI results are posted on each PR.

## 5. Screenshots (release rehearsal build)

All captures are in [`docs/release-captures/workwear-release-rehearsal-2026-12-10/`](../../release-captures/workwear-release-rehearsal-2026-12-10/).

| Page | Desktop (1440) | Mobile (390) |
| --- | --- | --- |
| Workwear landing | `workwear-landing-desktop.webp` | `workwear-landing-mobile.webp` |
| SP-WRK-VST-001 Passport | `sp-wrk-vst-001-passport-desktop.webp` (60 %) | `sp-wrk-vst-001-passport-mobile.jpg` |
| SP-WRK-VST-002 Passport | `sp-wrk-vst-002-passport-desktop.webp` (60 %) | `sp-wrk-vst-002-passport-mobile.jpg` |
| Navigation | `nav-desktop.webp` | `nav-mobile.webp` |
| SP-LiveView wearables, links held | `sp-liveview-wearables-held-desktop.webp` | `sp-liveview-wearables-held-mobile.webp` |
| SP-LiveView wearables, links released | `sp-liveview-wearables-released-desktop.webp` | `sp-liveview-wearables-released-mobile.webp` |

SP-LiveView captures are a local render of the theme template and stylesheet, not the live WordPress page.

## 6. Imagery

- **What changed.** The public presentation artwork no longer shows the historical "SP-FieldVest-27" title, the "Limited Release" badge or any AI-generated wordmark.
- **Presentations.** Each model now has a text-free presentation of the front and rear views (`sp-wrk-vst-00N-concept-presentation-2026-12-10.webp`). The brand patches are shown **blank**.
- **Identity text.** The identifier, designation and "Founder Exclusive" are carried as live page text.
- **Source renders.** The owner-selected source renders are kept for traceability in `docs/catalog/workwear/source-renders/`. That folder is never copied into a build.
- **Official branding is still pending.** No official SmashPro vector wordmark is stored in any repository; the masters are in Drive (`01 — Master Logos & Vectors`). Applying the master to the patches, and resolving the "PRO" green against the approved equipment branding (OWNER-REVIEW-2026-12-08 §2), needs the master file and an owner-approved artwork decision. An AI-generated logo is never a substitute.

## 7. Rollback

| Stage | Rollback |
| --- | --- |
| Before release | Revert the PR commits. Nothing is live |
| After the equipment deploy | Revert the release commit (`public: false`) and redeploy with `workwear_release=false`. The held build contains no Workwear files. Because FTP deploy is incremental and not a clean slate, delete `/equipment/workwear/` and the six `sp-wrk-vst-*` images from the server, or confirm they are unreachable |
| After the SP-LiveView flag | Remove or unset `SMASHPRO_WORKWEAR_PUBLIC_ENABLED` first. This hides the links immediately; then roll back the equipment deploy if needed |
| QR codes | None exist. Do not create any before the routes are deployed and verified |
