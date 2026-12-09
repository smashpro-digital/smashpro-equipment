# SP-ATT-GRP-001 — commissioning confirmation, December 9, 2026

Passport: `SP-ATT-GRP-001` (internal asset tag `SP-GRP-ARDHI-01`) · Loflin SMPRMINIRG serial 2459685 · host `SP-ARDHI-26`
Public passport: https://smashpro.app/equipment/attachments/sp-att-grp-001/

## Current state (authoritative)

**Fully Commissioned · Fitment Verified**

> Owner confirmation recorded December 9, 2026: Final grinding and cutting are complete, proper fitment on SP-ARDHI-26 is verified, and the grapple is fully commissioned. Rust-Oleum application remains as the final finish task.

| Item | Status | Basis |
| --- | --- | --- |
| Fitment correction: final grinding and cutting | Complete | Owner confirmation, December 9, 2026 |
| Proper attachment fitment on SP-ARDHI-26 | Verified | Owner confirmation, December 9, 2026 |
| Commissioning | Complete | Owner confirmation, December 9, 2026 |
| Apply Rust-Oleum to the reworked steel. | **Pending** | Finish / corrosion-protection task; does not reopen commissioning |

- **Confirmation date:** December 9, 2026.
- **Physical completion date:** not independently established. Owner photographs uploaded December 9 carry December 7 camera capture times, but they have not been visually reviewed (see below), and capture time alone does not date completion.
- **Evidence boundary:** current operational status rests on the owner's overall commissioning confirmation. No independent inspector, manufacturer engineering approval, certified mounting dimensions, individually witnessed leak test or formal test report is recorded.
- **Nameplate pressure limit:** 3,200 PSI (actual unit plate and TESTED 3200 PSI sticker). It supersedes the preliminary 3,500 PSI vendor guidance.

### Superseded

- The November 16, 2026 **"Hydraulic Function Verified · Mechanical Locking Hold"** status. It stays in the passport timeline as dated history ("Mechanical locking hold recorded").
- An earlier December 2 owner report of commissioning (draft PR #172, issue #175) was never merged. It predates the December 7-captured final-work photographs, so this record does not use it as a completion date. PR #172 should be closed as superseded by this release.

## Documented field use (history, not a commissioning test)

[Fence Line to Load-Out: ARDHI's First Grapple Field Study](https://smashpro.app/ardhi-grapple-fence-removal-field-study/) (WordPress post 1045, published 2026-11-12, modified 2026-11-30). On November 28, 2026, the grapple gripped, carried, lifted and released sectioned 2×6 fence lumber into a dump trailer. The article itself says this demonstrates material handling. It does not establish payload capacity, timed productivity, a rated result, or validated mechanical/hydraulic compatibility, and it is not evidence that the fitment issue was resolved on that date. No separate "Field Test 001" report exists.

## New owner photographs: register and blocker

The authenticated WordPress connector (`wpcom-mcp-media-list`, site smashpro.app) returned these records on 2026-12-09. All ten are Galaxy S25 Ultra originals with empty title metadata, alt text and caption.

| Media ID | File | Upload (WP) | Camera capture (EXIF) | Pixels | Visual review |
| --- | --- | --- | --- | --- | --- |
| 1593 | `20261207_121721.jpg` | 2026-12-09 22:03:43 | 2026-12-07 12:17:21 | 1500×2000 | Blocked |
| 1594 | `20261207_122546.jpg` | 2026-12-09 22:03:48 | 2026-12-07 12:25:46 | 2000×1500 | Blocked |
| 1595 | `20261207_122530.jpg` | 2026-12-09 22:03:51 | 2026-12-07 12:25:31 | 2000×1500 | Blocked |
| 1596 | `20261207_125208.jpg` | 2026-12-09 22:03:58 | 2026-12-07 12:52:08 | 2000×1500 | Blocked |
| 1597 | `20261207_125200.jpg` | 2026-12-09 22:03:58 | 2026-12-07 12:52:00 | 2000×1500 | Blocked |
| 1598 | `20261207_125215.jpg` | 2026-12-09 22:03:59 | 2026-12-07 12:52:15 | 2000×1500 | Blocked |
| 1599 | `20261207_140026.jpg` | 2026-12-09 22:04:03 | 2026-12-07 14:00:26 | 2000×1500 | Blocked |
| 1600 | `20261207_140024.jpg` | 2026-12-09 22:04:05 | 2026-12-07 14:00:24 | 2000×1500 | Blocked |
| 1601 | `20261207_140035.jpg` | 2026-12-09 22:04:06 | 2026-12-07 14:00:35 | 1500×2000 | Blocked |
| 1602 | `20261207_140050.jpg` | 2026-12-09 22:04:09 | 2026-12-07 14:00:50 | 2000×1500 | Blocked |

Source URL pattern: `https://smashpro.app/wp-content/uploads/2026/12/<file>`. WordPress generated the standard sizes (150, 300, 768, 1024, 1536, `smashpro-card` 720×480, `smashpro-hero` 1600/1500×900).

**Blocker:** the connector returns metadata only, not image bytes. A direct download of the original was refused in this session's tooling and was not retried through another route. Without seeing the images, none could be confirmed to show the grapple, completed cuts, ground surfaces, the mounting interface or final fitment, so **none was added to the public gallery, and the hero image was not changed.** Titles, captions and alt text were not written to WordPress, because doing so would mean guessing the content.

**To finish:** open the ten images (or give an agent permission to download them), pick the clearest ones, and add them to `fieldEvidence` in `src/data/attachments.ts` with `category: "Mounting and Fitment"`, `wordpressMediaId`, `evidenceDate: "2026-12-07"` (capture), `lifecycleContext: "Fitment correction · final work · captured December 7, 2026"`, factual `title`/`imageAlt`/`description`, and `width`/`height` from the table. Then update the photo counts in `tests/loflin-passport.test.mjs` and `tests/browser/loflin.spec.mjs`. If one of them is a good overall view, consider it for the hero (`image` + `imageMetadata` with ID and srcSet).

## Records outside this repository

This release changes the static public passport only. It does **not** update production fleet databases, backend incident records or attachment-eligibility records. [Digital HQ issue #311](https://github.com/smashpro-digital/digital-hq/issues/311) remains the reconciliation authority. Any backend record that still shows the grapple in a hold or commissioning state now disagrees with this public passport, and needs an audited update through the established gateway workflow.

ARDHI's own machine readiness is unchanged by this record ("inspection passed / commissioning approved", November 16, 2026). Rhino Bite artwork approval (R2 revision requested), decal production and decal installation are unchanged and remain separate from mechanical commissioning.
