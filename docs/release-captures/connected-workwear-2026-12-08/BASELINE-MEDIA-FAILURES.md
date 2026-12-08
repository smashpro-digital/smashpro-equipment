# Baseline media failures (pre-existing, not caused by #179)

Recorded 2026-12-08 while verifying PR #179. Each failure below reproduces identically on `main` (commit 2cc13aa) in a checkout **without Git LFS media**. None involves Connected Workwear files.

| Check | Failure | Cause |
| --- | --- | --- |
| `npm test`: three media tests in `tests/mzigo-factory-media.test.mjs` and `tests/nyasi-factory-media.test.mjs` ("September photographs are real JPEGs…", "October provenance preserves original bytes…", "imported originals match recorded hashes…") | Assertions on media bytes and hashes fail | LFS pointer files are present instead of media in this environment |
| `npm run validate:index` → `scripts/validate-mzigo-media.mjs` | `sp-mzigo-26e-export-skid-loading-video-2026-10-07.mp4` hash `ac166f1a…` ≠ expected `c994d323…` | Same LFS pointer, not the real file |

CI ("Validate production build") checks out with LFS and **passes** on #179. No workaround, skip or quarantine was added. Fix path: run with `git lfs pull` locally, or leave as is (CI is authoritative).
