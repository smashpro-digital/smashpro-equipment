# Equipment Passport Cross-Equipment Consistency Audit

> Audit ID: SP-PASSPORT-AUDIT-20261128
> Baseline: `main` @ `fe7af4c` (2026-11-28) plus open PRs #129, #132, #136, #145, #149, #153, #162, #166
> Scope: findings and proposed architecture only. This document changes no renderer, data record, privacy gate, lifecycle state or historical evidence.

---

## 0. Method and limits

- **Source audit** of every public Passport route registered in `src/app/App.tsx`, the renderers they reach, their data modules, their CSS and their static HTML shells.
- **Open-PR review** of the diffs for #129 (Passport v3 history), #166 / #162 / #132 (MZIGO voyage), #153 (public identity remediation), and the titles/scope of #136, #145, #149.
- **Not performed in this pass:** production fetches and 360/390/768/1440 browser captures. The audit workspace could not reach `smashpro.app`, and `node_modules` is not installed (no package network). The local unit run (`node --test tests/*.test.mjs`) gives **61 pass / 22 fail**. All 22 failures are `ERR_MODULE_NOT_FOUND` (`react`, `react-dom`, `typescript`), so they are environmental and say nothing about behaviour. The responsive findings in §6 come from the breakpoint and layout code. Each one names the viewport check that must confirm it.
- Sensitive values (serials, job IDs, freight PROs, invoice numbers, prices, source filenames) are **referred to by field name only** and are not copied here.

Severity:
- **P0**: a public claim that contradicts the evidence, or a public/private boundary that disagrees between surfaces.
- **P1**: a lifecycle, evidence or interaction semantic that diverges between Passports and will cause drift or misreading.
- **P2**: presentation or maintainability debt.

---

## 1. Public Passport route inventory

| Route | Asset | Renderer path | Data source | Renderer class |
| --- | --- | --- | --- | --- |
| `/sp-ardhi-26.html` | SP-ARDHI-26 | `ArdhiPassportPage` → `EquipmentPassportPage` → `ArdhiPassportJourney` (+ DOM-injected Drive history) | `equipment.ts`, `ardhi*.ts`, `ardhiEvidenceHistory.ts` | Protected legacy (mature reference) |
| `/sp-mzigo-26.html` | SP-MZIGO-26E | `MzigoPassportPage` → `EquipmentPassportPage` → **fallthrough** `MzigoPassport` | `mzigoPassport.ts`, `mzigoPlatform.ts`, `mzigoFactoryMedia.ts`, `equipment.ts` | Protected legacy |
| `/sp-nyasi-26.html` | SP-NYASI-26 | `NyasiPassportPage` → `NyasiPassport` (`PassportExperience` kit) | `nyasiEquipment.ts`, `nyasiExperience.ts` | Bespoke editorial |
| `/sp-umba-26.html` | SP-UMBA-26 | `EquipmentPassportPage` → `CommissioningPassport` | `umbaEquipment.ts` + live runtime endpoint | Commissioning template (de facto UMBA-only) |
| `/sp-liftmate-27.html` | SP-LIFTMATE-27 | `GenericPassportRoute` → `EquipmentPassport` | Canonical record → `virtual:passport-public` | Generic projection (`partner_build`) |
| `/sp-beba-dp-hd-26.html` | SP-BEBA-DP-HD-26 | `GenericPassportRoute` → `EquipmentPassport` | `bebaDumpPassport.json` | Generic projection (`dealer_stock`) |
| `/attachments/sp-att-grp-001/` | SP-ATT-GRP-001 (Loflin grapple) | `AttachmentPassportPage` | `attachments.ts` | Attachment template |
| `/attachments/sp-att-bkt-001/` | SP-ATT-BKT-001 | `AttachmentPassportPage` (+ bucket-specific branches) | `attachments.ts` | Attachment template |
| `/attachments/sp-att-frk-001/` | SP-ATT-FRK-001 | `AttachmentPassportPage` | `attachments.ts` | Attachment template |
| `/sp-med-cam-001.html` | SP-MED-CAM-001 (AKASO 360) | `MediaEquipmentPassportPage` (live API, affiliate) | `mediaEquipment.ts` | Media equipment |
| `/shelleyes-s7p-*.html`, `/golf-cart-tech-build.html`, `/catalog/*` | Evaluation and catalog pages | Out of Passport scope; listed for route completeness | — | — |

So there are **six distinct Passport renderers** for nine Passports. Only the generic projection carries machine-enforced lifecycle evidence gates (`hasMilestoneEvidence`, `hasProductionEvidence`).

---

## 2. Consistency matrix by asset

Legend: ● shared or consistent pattern · ◐ present but bespoke or divergent · ○ absent · ⚠ defect (see §3)

| Dimension | ARDHI | MZIGO | NYASI | UMBA | LiftMate | BEBA | ATT-GRP-001 | ATT-BKT-001 | MED-CAM |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hero shell (`PassportHero`) | ● | ● | ● | ◐ own header | ● (only if hero media) ⚠ | ● (only if hero media) ⚠ | ◐ own hero | ◐ own hero + hard-coded facts | ◐ |
| H1 = asset identity | ◐ marketing H1 | ◐ "Electric Material Carrier" + Fleet Asset #002 | ◐ "NYASI" | ● fleet ID | ● fleet ID | ● fleet ID | ◐ product name | ◐ product name | ◐ |
| Hero media evidence label (art vs. documentary) | ● | ● | ● | ● | ◐ via `hero_caption` | ◐ | ● placeholder if missing | ○ | ○ |
| Current status source | ◐ hard-coded ledger strings + data | ● `mzigoStatusLabel` (data) | ⚠ hero hard-coded; data separate | ● `statusLabel` | ● projection | ● projection | ◐ `receiving.statusLabel` | ⚠ hard-coded "Ordered" | ◐ live |
| "As-of" date on status | ○ | ● `observedAt` | ○ | ○ | ○ | ○ | ○ | ○ | ◐ |
| Lifecycle visualization | ◐ Mission timeline + ShipmentJourney | ● `FleetPassportJourney` / `FleetLifecycleProgress` | ◐ `PassportJourney` (filtered subset) | ◐ `commissioning-stages` list | ● `FleetLifecycleProgress` (template-gated) | ● same | ◐ receiving timeline | ◐ milestones | ○ |
| Lifecycle gating in code | ◐ release-policy scripts | ⚠ none; hand-set statuses | ○ hand-set | ○ | ● `lifecycleStageStatus` | ● | ○ | ○ | n/a |
| Next-stage rule | ◐ | ● next *pending* after current | ◐ | ○ | ⚠ `current + 1` | ⚠ `current + 1` | ○ | ○ | n/a |
| Evidence-state vocabulary | ◐ `status` + free-text `confidence` | ◐ complete/current/pending + free text | ◐ free-text "Recorded/Pending/Received" | ◐ upcoming/current/"Recorded" | ● `EvidenceState` enum | ● | ◐ completed/pending, verified/pending, confirmed/pending | ◐ completed/current/upcoming | ◐ |
| Location / Atlas | ◐ legacy `ShipmentJourney` (vessel context) | ⚠ static location panel **and** live `AtlasStatusPanel`, unreconciled | ○ | ○ | ○ | ○ | ◐ city-level delivery location | ○ | ○ |
| Specifications: verified vs pending split | ◐ grouped, not split | ● confirmed + "awaiting manufacturer verification" | ◐ "ordered configuration" | ◐ confirmed only | ● "Published / allocated" vs "Confirmation pending" | ● | ● fitment checklist states | ● | ◐ |
| Manufacturer / OEM identity block | ● `ManufacturerProfile` mount | ● `MzigoOemPlatform` | ◐ inline spec rows | ⚠ OEM text hard-coded in template | ● Identity w/ OEM thumbnail | ● | ● | ● | ◐ |
| Procurement history (public) | ⚠ DOM-injected commercial history (see P0-2) | ● status only, amounts private | ⚠ proforma reference + "Remaining Balance Due" stages public | ○ | ● private by projection | ● | ⚠ fixed by #153 (pending merge) | ◐ | ◐ affiliate |
| Media gallery | ◐ `ArdhiDeliveryMedia` + archive | ● `MzigoMediaArchive` (chaptered, deep-linkable) | ● `PassportFactoryGallery` | ○ none published | ● template media destinations w/ "Awaiting evidence" | ● | ◐ | ○ | ◐ live videos |
| Documents | ● library + window sticker | ● `CanonicalPublicDocuments` + `PassportDocumentRecord` + "still to verify" | ◐ evidence slots in accordion | ◐ design ZIPs | ● document destinations + `PassportDocumentRecord` | ● | ○ | ○ | ○ |
| Maintenance / service | ● `ArdhiMaintenancePlan` + `ArdhiInspections` | ● `MzigoServiceRecord` | ◐ nested accordion | ◐ text only | ○ (field tests) | ○ | ○ | ◐ wear monitoring slot | ○ |
| Attachments / host relationships | ◐ "Attachments" rail → `#capabilities` ⚠ | ◐ dump bed listed; no attachment Passports | ○ | ○ | ○ | ○ | ◐ host text "planned host · fitment pending"; ARDHI link hard-coded | ◐ hard-coded host facts | n/a |
| Commissioning / field validation | ⚠ "Approved (owner-reported)" wording | ● pending, explicit | ● `PassportCommissioning` checks | ● material readiness states | ● field tests w/ `test_state` | ● acceptance checks | ● checklist + video slots | ● | n/a |
| History presentation | ◐ phase-grouped logbook in closed disclosure; includes reserved future slots | ● flat dated `PassportEvidenceRecord` list | ◐ buried in Technical accordion | ◐ unsorted list | ● `PassportEvidenceRecord` (PR #129 adds feed) | ● | ◐ receiving timeline | ◐ | ○ |
| Deep links (`#history-<id>`) | ● custom handler | ◐ handler opens only if target is `<details>` | ● opens all ancestor `<details>` (best) | ○ | ◐ (#129 adds archive reveal) | ◐ | ○ | ○ | ○ |
| Section nav (mobile) | ● sticky `passport-rail` + mini-passport | ◐ hero chapter links + fixed reading status | ◐ non-sticky section nav | ◐ lowercase id labels | ● sticky rail | ● | ○ | ○ | ◐ |
| SEO static shell vs runtime | ⚠ static title is a service-estimate title | ⚠ static description = long status text; runtime = overview | ● | ● | ● | ◐ no og:image | ⚠ homepage shell copied | ⚠ | ⚠ og:image is affiliate pixel |
| JSON-LD | ● `Product` | ● | ● | ● | ● (adapter) | ● | ○ | ○ | ○ |
| Not-found behaviour | n/a | n/a | n/a | n/a | `NotFoundPage` | `NotFoundPage` | ⚠ `Redirect` to `/` (soft 404) | ⚠ | n/a |

---

## 3. Inconsistencies by priority

### P0

**P0-1 · MZIGO contradicts its own lifecycle on the same page.**
- The lifecycle (`mzigoPassport.ts`) marks Freight Booked, Factory Handoff Record, Vessel Assignment and Ocean Departure as complete, with Ocean Transit current.
- Three present-tense surfaces still say those steps are pending:
  - The "Shipping evidence queue" (`mzigoPlatform.ts` L64–68: factory departure, freight booking, vessel and ocean transit all `Pending`).
  - The OEM platform summary (`MzigoOemPlatform.tsx` L22: "Booking, sailing, delivery and commissioning await separate evidence").
  - The export evidence list (`MzigoExportEvidence.tsx` L27: "awaiting freight booking and sailing evidence").
- The October 7 timeline entry in `equipment.ts` is dated history and is correct to keep as written. The queue and the summaries, though, read as current state.
- *Fix direction:* derive every present-tense shipping status from the single lifecycle source. Keep dated history verbatim and give it an explicit "as of" date. Do not remove historical text.

**P0-2 · ARDHI's public/private procurement boundary differs between surfaces.**
- `passportRecords.ts` L453–475 classifies six Drive-history entries as commercially private: vendor quote, DDP benchmark negotiation, competing final package, payment structure, contract drafted, and attachment expansion priced.
- The live ARDHI page injects **all** `DRIVE_EVIDENCE_HISTORY` entries into the DOM (`ArdhiPassportPage.tsx`), including their narratives (which contain prices). It also writes each source reference into a `data-source-reference` attribute (L78).
- The projection and the legacy renderer therefore publish different boundaries for the same records.
- *Decision required by owner:* either (a) confirm these six records are approved public history and align the projection, or (b) gate them in the legacy renderer.
- This audit takes neither action. Removing evidence or changing visibility needs owner authorization.

**P0-3 · Restricted attachment identity is still on `main` (tracked by #153).**
- `AttachmentPassportPage.tsx` L22 and L28 render the grapple serial. The receiving freight and timeline data on `main` still carry identity and payment specifics.
- PR #153 remediates most of this, but its diff **leaves the freight PRO number in the `shipped` timeline `detail` string** of `attachments.ts`.
- Recommend #153 add that string to its identity scan before merge. Do not duplicate the fix here.

**P0-4 · There is no code-level guard against advancing MZIGO to "U.S. Arrival" on voyage-level evidence.**
- MZIGO's stages are hand-set literals. The generic engine's rule ("vessel context cannot satisfy cargo milestones"; `received` requires field, SmashPro or carrier evidence in `hasMilestoneEvidence`) does not apply to the protected MZIGO renderer.
- With TALOS / 1289-045E broadcasting Savannah for Dec 1–3, the risk of a premature flip is highest right now.
- *Fix direction:* see test T-1 in §8. Until cargo-specific evidence (container/B/L, carrier discharge, or SmashPro receipt) exists, `us-arrival` must stay `pending`.

### P1

- **P1-1 · Two lifecycle vocabularies for MZIGO.**
  - The legacy renderer uses `build-approved … ocean-tracking, us-arrival, customs …`.
  - The canonical adapter (`mzigoCanonicalPassport.ts` L9) sets `current_lifecycle_stage = "export_staging"`. That is stale, and it is not a stage in the `factory_import` template.
  - The template has no `us_arrival` or `customs` stages (it has `import_delivery` and `arrival`).
  - MZIGO cannot migrate to the generic engine until the template expresses its 17 public stages.
- **P1-2 · Status triplet sprawl.** At least eight status enums describe the same idea:
  - `complete|current|pending` (lifecycle)
  - `completed|current|upcoming` (factory steps, shipping route, milestones)
  - `completed|pending` (attachment receiving)
  - `verified|pending` (documents, field evidence)
  - `confirmed|pending|not-applicable` (fitment)
  - `pending|verified` (commissioning checks)
  - the 12-value `EvidenceState` (projection)
  - free-text `confidence` strings on ARDHI
- **P1-3 · "Pending" conflates two states.** "Not yet occurred" and "occurred but undocumented" are both shown as `○ Pending`. MZIGO Export Inspection and Container Loading sit as `pending` *behind* the current stage, and `PassportReadingStatus` reports "12 / 17" by index. Readers infer that those steps were skipped.
- **P1-4 · Next-stage rule differs.**
  - `FleetPassportJourney` picks the next *pending* stage after current.
  - The generic `Journey` uses `stages[current + 1]` (`EquipmentPassport.tsx` L252).
  - `mzigoNextStage` uses `current + 1` too.
- **P1-5 · Two unreconciled location sources on MZIGO.**
  - A static `mzigoPublicLocation` ("Current location · last documented").
  - A live `AtlasStatusPanel` that can show a different mode or checkpoint.
  - There is no rule for which one wins, or how disagreement is shown. ARDHI uses a third system (`ShipmentJourney` / `useShipment`).
- **P1-6 · The ocean-transit progress percentage is unexplained.** #166 moves Ocean Transit from 70 to 90%. No record says what the percentage measures: time elapsed, distance, or port calls. Recommend deriving it from a documented formula, or showing an indeterminate bar.
- **P1-7 · NYASI status is duplicated.** The hero hard-codes "Factory Build Complete / Next: Final Configuration Review" (`NyasiPassport.tsx` L30), while `nyasiEquipment.statusLabel` and `nyasiLifecycle` carry the same state separately.
- **P1-8 · NYASI publishes procurement details that other Passports keep private:**
  - a proforma reference number in evidence slots and spec sources;
  - "Remaining Balance Due / Paid" lifecycle stages.
  - The owner should decide whether this matches the MZIGO and ARDHI standard (status only).
- **P1-9 · The UMBA commissioning template is not reusable.** `CommissioningPassport` hard-codes "FlashForge AD5X is the OEM product" (L64) and fallback run counts. It also renders `file_name` values from the live run log publicly. Job filenames can leak customer or project names, so this needs a public allowlist.
- **P1-10 · Attachment SEO and not-found behaviour.**
  - The build copies the homepage shell to each attachment route, so crawlers see the homepage title, description and canonical.
  - There is no `SeoSchema`.
  - An unknown slug gets a `Redirect` to `/` (a soft 404), while other routes use `NotFoundPage`.
- **P1-11 · The ARDHI static `<title>` is a service-estimate title** ("Material Moving & Landscape Preparation | SP-ARDHI-26"), while the runtime title is the Passport title. The MZIGO static description is the 600+ character status paragraph, while the runtime description is the overview.
- **P1-12 · ARDHI commissioning wording.** "Approved November 16, 2026 (owner-reported) · completion sign-offs pending" uses *approved* for an owner report. Elsewhere the vocabulary reserves approval for verified sign-off. Align it to `owner_reported`.
- **P1-13 · The generic renderer can render without an H1.** The hero, and with it the H1, only renders when `hero?.url` exists (`EquipmentPassport.tsx` L512).
- **P1-14 · The `EquipmentPassportPage` dispatcher falls through to `MzigoPassport` for any unmatched slug** (L15). A new protected asset would silently render as MZIGO.
- **P1-15 · The "related Passport" choice is order-dependent** (`equipment.find(entry => entry.slug !== slug)`). Today it always resolves to NYASI because NYASI is first in the array.
- **P1-16 · Hash deep-link handling is implemented four different ways** (ARDHI, MZIGO, NYASI, generic via #129). Only NYASI opens every ancestor `<details>`. MZIGO stage links to `#mzigo-archive-*` depend on `MzigoMediaArchive`'s own handler.

### P2

- **P2-1 · Generic class names are coupled to one asset.** The generic renderer uses `liftmate-*` classes for all assets (BEBA, future assets).
- **P2-2 · ARDHI's history mixes in reserved slots.** It includes reserved future records ("Reserved record" Commissioning … Annual Inspection) and a real delivery record whose ID is the legacy slot ID `future-5`. Keep the IDs for deep links, but move reserved slots to the lifecycle view, and alias `future-5` → `delivery-20261026`.
- **P2-3 · ARDHI rail label mismatch.** The "Attachments" item targets `#capabilities`.
- **P2-4 · UMBA nav labels are section IDs.** They are capitalized by CSS (`identity`, `history`) rather than taken from the IA, and its history list is not sorted by date.
- **P2-5 · Breakpoints are ad hoc.** Each Passport CSS file uses its own set: ARDHI 420/520/700/760/1000, MZIGO 600/620/720/900/950, LiftMate 390/700/1000, NYASI 540/800, attachments 430/760/768.
- **P2-6 · Rail and caption text is 0.62–0.68 rem uppercase** (about 10–11 px) in `ardhi-passport-v2.css`. That is legibility debt at 360 px.
- **P2-7 · BEBA static shell has no `og:image`.** The MED-CAM `og:image` points to an affiliate tracking URL.
- **P2-8 · PR #129's feed CSS hard-codes hex colours** rather than using `global.css` tokens.
- **P2-9 · `docs/fleet/SP-MZIGO-26E-PASSPORT.md` is stale.** Its header status still reads "Ocean Transit — Pacific Crossing", and #166 updates only `Last Updated`.

---

## 4. Shared-component opportunities

Each row names the Passport with the strongest current pattern. Promote the pattern, not the styling.

| Opportunity | Best current pattern | Adopt as | Notes |
| --- | --- | --- | --- |
| Lifecycle + location header | MZIGO `FleetPassportJourney` (current/next/position + "last documented" location w/ verification text and `observedAt`) | **`PassportJourney` standard** for every asset with logistics | Add the explicit `evidenceGap` state (P1-3), a single next-stage rule (P1-4), and Atlas reconciliation (P1-5). |
| Lifecycle gating | Generic `lifecycleStageStatus` / `hasMilestoneEvidence` | **Shared domain rule**, used by protected renderers too | Protected renderers keep their layout but compute status through the gate. |
| Recent history | PR #129 `PassportHistoryFeed` | **Canonical history pattern** (with the changes in §7) | Must be fed by a shared selector, not hand-picked IDs. |
| Evidence record | `PassportEvidenceRecord` | Keep as the archive row | Add `evidenceState` and `source` props instead of a free `label`/`phase`. |
| Hash reveal | NYASI ancestor-`<details>` opener | **`usePassportHashReveal()` hook** | Replace the four implementations. Must also open PR #129's archive. |
| Specification split | MZIGO confirmed vs "awaiting manufacturer verification" | **`PassportSpecifications`** with `verified` / `supplier_stated` / `ordered` groups | NYASI "ordered configuration" and generic "Confirmation pending" map onto it. |
| Documents | Generic document destinations + MZIGO "Documents still to verify" | **`PassportDocuments`** with published / photographed / pending slots | ARDHI's library and window sticker stay as ARDHI-specific extensions. |
| Media evidence labelling | `heroMedia.mediaType/evidenceClass` + MZIGO archive chapters | **`PassportMediaArchive` contract** (chapter, capturedAt, evidenceClass) | Every hero needs an art-vs-evidence caption (UMBA already does this well). |
| Attachment ↔ host | Attachment `fitmentChecklist` + `hostFleetId` | **`PassportRelationship`** (host, attachment, status: planned / fitment_pending / verified / retired) rendered on **both** sides | ARDHI's attachment list should link to attachment Passports. Hard-coded host URLs should go. |
| Commissioning checks | NYASI `PassportCommissioning` + UMBA material readiness | **`PassportCommissioning`** with per-check evidence | Removes the hard-coded OEM text from UMBA's template. |
| SEO | `SeoSchema` | **Build-time static meta** generated from the same record, plus runtime `SeoSchema` | Fixes P1-10 and P1-11 and covers attachments. |
| Section rail | ARDHI/generic sticky `passport-rail` | **`PassportRail`** fed by the canonical section list | MZIGO, NYASI, UMBA and attachments adopt it. Labels come from the IA in §9. |

Patterns that **stay asset-specific**, because they are part of each machine's personality:
- ARDHI: mission dashboard, window sticker, Expo/sponsor entry, Drive negotiation story (subject to P0-2).
- MZIGO: Founders Edition configuration, OEM collaboration and roadmap, build story.
- NYASI: editorial "Meet NYASI", capabilities with classifications, watch.
- UMBA: runtime odometer and material readiness.
- LiftMate and BEBA: partner and dealer gates.
- Attachments: fitment contract.

---

## 5. Evidence and provenance inconsistencies

### 5.1 Proposed single vocabulary

Two orthogonal fields: **lifecycle status** (what stage is the asset in) and **evidence state** (how well a record is supported). Every existing enum maps onto them. Nothing is promoted.

| Canonical `stageStatus` | Meaning | Maps from |
| --- | --- | --- |
| `complete` | Supported by qualifying evidence | complete, completed, "Recorded" (when evidence-backed) |
| `current` | Active stage | current, "In progress" |
| `evidence_gap` | Later stages advanced, but this stage's own evidence is missing | MZIGO Export Inspection, Container Loading (today shown as pending) |
| `pending` | Not yet occurred | pending, upcoming, "Reserved record" |
| `not_applicable` | Will not occur for this asset | fitment `not-applicable` |

| Canonical `evidenceState` (existing `EvidenceState` + 2) | Display label |
| --- | --- |
| `verified` | Verified |
| `submitted` | Supplier / partner reported |
| **`owner_reported`** *(new)* | Owner report, not independently verified |
| **`voyage_context`** *(new)* | Vessel-level context, not cargo-specific |
| `review_pending` | Under review |
| `requested` / `concept` / `partner_proposed` | Requested / Concept / Proposed |
| `approved` / `installed` / `in_production` / `field_validated` | as named |
| `superseded` / `rejected` | Retained for history |

`owner_reported` covers ARDHI's "Owner report", "Operator report" and "Approved (owner-reported)", and attachment "Owner reports … installed". `voyage_context` covers MZIGO's TALOS / Savannah observations and ARDHI's historical EVER MAX corroboration. `hasMilestoneEvidence` must never accept either as `received`.

### 5.2 Observed inconsistencies

| # | Observation | Where |
| --- | --- | --- |
| E-1 | The same commissioning concept is labelled "Approved (owner-reported)", "Owner report – evidence pending", "Operator report · Media review pending", "Owner-reported installation". | ARDHI ledger, ARDHI history, #129 feed, BKT-001 |
| E-2 | Free-text `confidence` / `status` strings feed PR #129's `state` directly. | `ArdhiPassportJourney` → `PassportHistoryFeed` |
| E-3 | Specification provenance captions differ: "Manufacturer verification pending" (MZIGO), "Confirmation pending" / "Published / allocated" (generic), "<source> / ordered configuration" (NYASI), none (ARDHI, UMBA). | §2 |
| E-4 | Status-as-of dates exist only on MZIGO location. | §2 |
| E-5 | Source references sit in public DOM attributes (`data-source-reference`) on ARDHI, while the projection removes private `source_ref`. | P0-2 |
| E-6 | Static and live location sources may disagree with no precedence rule. | P1-5 |
| E-7 | Hero art vs documentary photo is labelled on MZIGO, NYASI, UMBA and ARDHI, but not on BKT-001 or MED-CAM, and the generic renderer depends on optional `hero_caption`. | §2 |

### 5.3 MZIGO current-state rule set (for #166 and every later voyage update)

1. **Current:** Ocean Transit. **Presentation:** "Ocean Transit · Caribbean / Savannah Next".
2. TALOS / 1289-045E departed Colón on Nov 27 and is underway in the Caribbean, broadcasting Savannah. This evidence is `voyage_context`. It may change the location label and the vessel schedule window (Dec 1–3), and nothing else.
3. **U.S. Arrival stays `pending`** until at least one cargo-specific record exists: container/B/L tied to QDOH26100023, a carrier or forwarder discharge or arrival notice for the cargo, or SmashPro physical receipt.
4. A vessel arriving at Savannah is a `voyage_context` checkpoint. It does not advance Customs, Delivery, Commissioning or Field Validation.
5. The supplier ETA of Nov 28 remains historical supplier evidence and is never overwritten.
6. Export Inspection and Container Loading should render as `evidence_gap`, not as future `pending`.

---

## 6. Mobile and responsive inconsistencies

| # | Finding | Viewports to verify |
| --- | --- | --- |
| R-1 | Section navigation differs per Passport: ARDHI and generic use a sticky horizontal rail; MZIGO uses hero chapter links plus a fixed bottom reading status; NYASI uses a non-sticky nav; UMBA uses raw IDs; attachments have none. | 360, 390 |
| R-2 | ARDHI has two fixed overlays (`mini-passport`, `now-viewing` at `bottom: 72px`). Check for content occlusion and focus order. | 360, 390 |
| R-3 | MZIGO `passport-reading-status` is fixed bottom-right on wide screens (it becomes static or hidden at narrow widths), and the legacy `ardhi-passport-compact-overrides.css` is also imported on MZIGO. Check for overlap with content and the ARDHI-derived overrides. | 768, 1440 |
| R-4 | The 17-stage MZIGO lifecycle list and the 15-stage ARDHI/`factory_import` lists grow vertically; there is no collapsed "completed" group on mobile. | 360, 390 |
| R-5 | `AttachmentSpecGrid` renders up to 15 rows, including empty fields, at mobile widths. Hide `undefined` values consistently. | 360 |
| R-6 | Breakpoint sets don't align (P2-5), so 768 px lands on a different layout tier per Passport (attachments switch at 768, ARDHI at 760, MZIGO at 720). | 768 |
| R-7 | The #129 feed uses `minmax(min(100%, 250px), 1fr)`: three columns at 1440, one at 390. Check that ARDHI's wide `shell` doesn't produce a 2+1 orphan at 768. | 768, 1440 |
| R-8 | 0.62–0.68 rem uppercase rail text (P2-6). `.passport-rail a` reaches about 44 px only through padding. NYASI `.nyasi-section-nav a` (0.55 rem block padding, 0.82 rem text) measures about 37 px, below the 44 px target that `.showroom-jump` sets explicitly. | 360, 390 |

---

## 7. PR #129 assessment: `PassportHistoryFeed`

**Verdict:** adopt `PassportHistoryFeed` and the "three recent items inline + one archive control" contract as the **canonical history pattern** for MZIGO and future equipment, **subject to the changes below**.

The PR is currently `dirty`: it is 51 commits behind and 8 ahead of `main`, and conflicts with later ARDHI renderer and fixture-hash refreshes. It should be rebased by its owner, not merged as-is.

What #129 gets right:
- It is presentation-only and public-only.
- It preserves every existing record ID and the full archive.
- Its generic implementation reveals the archive on `#history-*` hash navigation.
- Its documentation (`docs/passport-v3-history.md`) sets the right ownership boundary between Digital HQ, the Passport, WordPress and the Media Center.

Required before it becomes canonical:

1. **Typed state.** Replace `state: string` with `evidenceState: PassportEvidenceState` and `source: SourceType`, and render the label from the shared map in §5.1. This removes the free-text `confidence` passthrough (E-2).
2. **Shared selector, not hand-picked IDs.** ARDHI's feed is hard-coded to `dirt-day-20261031`, `future-5` and `production-complete`. It is already stale: later events such as the Nov 16 inspection, BDI teeth and Nov 28 ramps are not reflected. Add `selectRecentHistory(records, { limit: 3 })` that:
   - excludes `pending`, reserved and `concept` records;
   - sorts by `occurredAt` descending;
   - allows one pinned item per asset.
3. **Semantic dates.** Emit `<time dateTime="YYYY-MM-DD">` and format centrally. ARDHI currently passes "Oct 31, 2026" strings and generic passes ISO.
4. **Archive control accessibility.** Add `aria-expanded` and `aria-controls` to the button, move focus to the archive summary on open (generic currently opens without scrolling or focus; ARDHI scrolls), and use one behaviour everywhere.
5. **Hash reveal through the shared hook** (§4). The ARDHI archive must also open for the DOM-injected Drive records, which #129 does not touch.
6. **Heading level as a prop.** The feed's `h3`/`h4` are correct inside an `h2` section, but MZIGO and NYASI nest history differently.
7. **Tokens, not hex** (P2-8). Light-theme or print is not currently possible.
8. **Header copy.** "Latest verified or reported milestones" is correct only if `owner_reported` and `submitted` items carry their badge. Point 1 guarantees that.

MZIGO adoption (after the PR lands):
- Feed the Ocean Transit / Colón departure / build-approval records through `selectRecentHistory`.
- Keep the existing `history-<id>` IDs.
- Put the current flat `PassportEvidenceRecord` list behind the archive control.

---

## 8. Tests required to enforce consistency

Tests marked † need browser tooling (`@playwright/test` is already a dev dependency).

| ID | Test | Guards |
| --- | --- | --- |
| T-1 | **MZIGO cargo gate**: `us-arrival`, `customs` and `delivery` cannot be `complete` or `current` unless a public record with classification `received` and source in {carrier, field, smashpro} exists. `voyage_context` records must fail the gate. | P0-4 |
| T-2 | **Single present-tense shipping state**: every MZIGO surface that renders a present-tense shipping status (queue, OEM summary, export evidence) derives from `mzigoLifecycle`. No `Pending` item may correspond to a `complete` stage. | P0-1 |
| T-3 | **Boundary parity**: for every asset in `canonicalPassports`, the set of record IDs reachable in the protected renderer's DOM equals the projection's public set. Explicit, owner-approved exceptions live in a reviewed allowlist. | P0-2, E-5 |
| T-4 | **Identity scan**: extend #153's `check-public-identity` to scan timeline `detail` strings and attachment data. | P0-3 |
| T-5 | **Status vocabulary**: every rendered status chip resolves through the shared label map. Unit-test that each legacy enum maps, and fail on unknown strings. | P1-2, E-1 |
| T-6 | **Next-stage rule**: one function and one test, used by `FleetPassportJourney`, the generic `Journey` and `mzigoNextStage`. | P1-4 |
| T-7 | **Evidence gap**: a `pending` stage before `current` renders as `evidence_gap`. | P1-3 |
| T-8 | **Dispatcher exhaustiveness**: every `equipment` slug has an explicit renderer; there is no MZIGO fallthrough. | P1-14 |
| T-9 | **Static SEO parity**: every Passport route's built HTML has a Passport-specific title, a description of 160 characters or less, a self canonical and a non-tracking `og:image`. Attachments are included. | P1-10, P1-11, P2-7 |
| T-10 | **Not-found parity**: an unknown attachment slug renders `NotFoundPage`. | P1-10 |
| T-11 | **H1 presence**: every Passport renders exactly one `h1` containing the fleet or passport ID, with or without hero media. | P1-13 |
| T-12 | **History feed contract**: at most 3 items, no reserved, pending or concept items, `<time dateTime>` present, and the archive button toggles `aria-expanded`. | §7 |
| T-13 † | **Deep-link reveal**: for each Passport, load `#history-<first-id>` and assert the target and all ancestor `<details>` are open and in view. | P1-16 |
| T-14 † | **Responsive matrix**: at 360, 390, 768 and 1440 there is no horizontal overflow, fixed overlays don't occlude the focused element, rail tap targets are at least 44 px, and the lifecycle current stage is visible without expanding. | R-1 to R-8 |
| T-15 | **Location precedence**: when Atlas and the static location disagree, the rendered label follows the documented rule and shows both `observedAt` values. | P1-5 |
| T-16 | **Relationship symmetry**: every attachment with `hostFleetId` appears on the host Passport, linked to the attachment route. | §4 |

---

## 9. Recommended canonical Passport information architecture

The **roles and order are fixed**. Headline copy, art direction and asset-specific chapters stay free. A section with no public evidence uses its `emptyStatePolicy`: either it is omitted, or it shows an explicit "Awaiting evidence" slot that is never rendered as history.

| # | Canonical section | Anchor | Required content | Asset-specific extensions (examples) |
| --- | --- | --- | --- | --- |
| 1 | **Identity & current status** | `#passport` | H1 with fleet ID, OEM model, edition, hero media evidence label, status chip with as-of date, next milestone | ARDHI mission dashboard; MZIGO "Fleet Asset #002" |
| 2 | **Journey** | `#journey` | Gated lifecycle (`complete/current/evidence_gap/pending`), location panel (static + Atlas, with precedence) | ARDHI ShipmentJourney (historical) |
| 3 | **Configuration & specifications** | `#specifications` | Verified / supplier-stated / ordered groups with source captions | MZIGO Founders configuration; NYASI capability classes; UMBA material readiness |
| 4 | **Manufacturer & partners** | `#manufacturer` | OEM identity, factory/partner relationship, public procurement *status* only | MZIGO OEM platform; LiftMate partnership; BEBA dealer |
| 5 | **Attachments & relationships** | `#attachments` | Host ↔ attachment links, with status from the `PassportRelationship` contract | ARDHI grapple and bucket; attachment fitment contract |
| 6 | **Commissioning & field validation** | `#commissioning` | Per-check evidence, `owner_reported` vs verified | ARDHI inspections; generic field tests |
| 7 | **Service & maintenance** | `#service` | Completed vs scheduled; verified hours, or "meter not verified" | ARDHI maintenance plan; UMBA runtime odometer |
| 8 | **Media** | `#media` | Chaptered archive with capture date and evidence class | MZIGO chapters; NYASI factory gallery; MED-CAM live footage |
| 9 | **Documents** | `#documents` | Published / photographed / pending slots | ARDHI window sticker; UMBA design ZIPs |
| 10 | **History** | `#history` | `PassportHistoryFeed` (3 recent) + full archive (`#history-<id>` stable) | ARDHI phase-grouped logbook; MZIGO build story |

Rules that come with this IA:
- Anchors are stable public API. Existing anchors stay as aliases, for example ARDHI `#capabilities` → `#attachments`, NYASI `#technical`, and MZIGO `#identity`/`#overview`.
- The rail is generated from the section list, so labels and targets can't drift (P2-3).
- Present-tense statements live only in section 1 and section 2 and derive from the lifecycle. History records are dated and immutable.
- The public projection is the boundary for every renderer, protected ones included. Exceptions require an owner-approved allowlist (T-3).

### Proposed shared contracts (illustrative, not implemented)

```ts
type PassportStageStatus = "complete" | "current" | "evidence_gap" | "pending" | "not_applicable";
type PassportEvidenceState = EvidenceState | "owner_reported" | "voyage_context";

interface PassportStage { id: string; label: string; status: PassportStageStatus; href?: string; evidenceIds: string[]; asOf?: string; }
interface PassportStatusSummary { label: string; detail: string; asOf: string; currentStageId: string; nextStageId?: string; }
interface PassportLocation { label: string; mode: AtlasMode; evidenceState: PassportEvidenceState; observedAt: string; source: "static" | "atlas"; evidenceHref?: string; }
interface PassportHistoryItem { id: string; occurredAt?: string; title: string; summary: string; evidenceState: PassportEvidenceState; source: SourceType; href?: string; pinned?: boolean; }
interface PassportRelationship { hostId: string; attachmentId: string; status: "planned" | "fitment_pending" | "verified" | "retired"; evidenceIds: string[]; }
```

---

## 10. Migration plan per Passport

The order follows risk. Each step is a separate, reviewable PR with its own validation and release approval. None of them deletes historical records or changes privacy visibility without owner sign-off.

| Order | Passport | Steps | Depends on |
| --- | --- | --- | --- |
| 1 | **MZIGO** | (a) Land #166 and close #162 as superseded (both edit the same lines; #166 is newer). Update the doc header status line (P2-9). (b) Add T-1 and T-2. Derive the shipping queue, OEM summary and export-evidence present-tense text from `mzigoLifecycle`, keeping dated history (P0-1). (c) Render `evidence_gap` (P1-3). (d) Document Atlas vs static precedence (P1-5) and the progress-percentage formula (P1-6). (e) After #129 lands: `PassportHistoryFeed` via the shared selector. (f) Long-term: extend the `factory_import` template with MZIGO's stage IDs (P1-1), fix `normalizeMzigo`'s stale `export_staging`, and route status through `lifecycleStageStatus` while keeping the protected layout. | #166, #129, #132 (reconcile or close: its Nov 10 content is already superseded on `main`) |
| 2 | **ARDHI** (reference) | (a) Owner decision on P0-2, then implement T-3 for whichever boundary is chosen. (b) Rebase #129 and adopt §7 changes 1–7. (c) Align the commissioning wording to `owner_reported` (P1-12) and reconcile with #149 reviewed hours. (d) Rail: `Attachments` → `#attachments`, keeping `#capabilities` as an alias. (e) Move reserved future slots from history to the lifecycle (P2-2) and add the `future-5` alias. (f) Fix the static `<title>` (P1-11). | #129, #149, #145, #140, #123, #119, #117 (content PRs, which should land before the structural rebase) |
| 3 | **ATT-GRP-001 / BKT-001 / FRK-001** | (a) Land #153 with the residual freight-reference fix (P0-3, T-4). (b) Emit static per-route meta plus `SeoSchema`, and `NotFoundPage` for unknown slugs (P1-10). (c) Use the `PassportRelationship` contract on both host and attachment (T-16). (d) Replace the hard-coded BKT/GRP branches with data. (e) Use the shared lifecycle for receiving and commissioning. | #153, #136, #145 |
| 4 | **NYASI** | (a) Hero status from `statusLabel` / `nyasiLifecycle` (P1-7). (b) Owner decision on the public procurement detail (P1-8). (c) Promote `#history` out of the Technical accordion and adopt the feed. (d) Contribute its hash-reveal as the shared hook. | — |
| 5 | **UMBA** | (a) Make `CommissioningPassport` data-driven: OEM text from data, no fallback literals (P1-9). (b) Add an allowlist or redaction for run-log `file_name`. (c) Sort history and adopt the feed. (d) Nav labels from the IA. | — |
| 6 | **LiftMate / BEBA (generic)** | (a) Shared next-stage rule (P1-4). (b) Guaranteed H1 (P1-13). (c) Rename `liftmate-*` classes to `passport-*` with aliases (P2-1). (d) BEBA `og:image`. | #129 |
| 7 | **MED-CAM** | Replace the affiliate `og:image` with first-party media. Adopt the Identity/status section only. The live-affiliate experience stays bespoke. | — |
| 8 | **Future equipment** | Start on the generic projection, with build types extended as needed. Protected renderers are an exception and require T-3 parity. | 1–6 |

---

## 11. Related open PRs

| PR | Relationship to this audit |
| --- | --- |
| #129 | Passport v3 history. Recommended canonical with the §7 changes. Needs a rebase (dirty). |
| #166 | MZIGO Caribbean / Savannah Next. Consistent with §5.3. Also needs P2-9. |
| #162 | MZIGO Panama arrival. Superseded by #166 on the same lines. |
| #132 | MZIGO Pacific crossing (Nov 10 context). `main` already carries newer (Nov 15) text. Reconcile non-voyage content (payment evidence doc, validator) or close. |
| #153 | Public identity remediation. Covers P0-3 except the residual timeline freight reference. |
| #149 | ARDHI reviewed fleet hours. Interacts with P1-12 and section 7 of the IA. |
| #145, #140, #136, #123, #119, #117 | ARDHI and attachment content updates. Land them before structural migration to avoid hash-fixture churn. |

No change from those PRs is duplicated here.

---

## 12. Guardrails observed

- No merge, deploy, data edit, renderer edit, privacy-gate change or historical-evidence removal.
- No inferred state promoted to verified. In particular, **SP-MZIGO-26E remains Ocean Transit; U.S. Arrival stays pending** until cargo-specific evidence exists.
- Personality is preserved: §4 lists the asset-specific chapters that stay bespoke. Standardization covers roles, order, semantics, evidence and interaction, not visual sameness.
