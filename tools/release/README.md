# Releasing the equipment site

Transfers use **SFTP only** (port 2222), through `equipment_sftp.py`. There is no plain FTP fallback. The conventions are the same as for the website and Home Services.

Merging to `main` builds and tests, but does not publish. To publish, run **Build and Deploy Equipment Showroom** by hand:

| Mode | What it does |
|---|---|
| `check` (default) | Read only, and may run from a branch. Shows what would change and whether the live files are as the last release left them |
| `release` | From `main` only. Saves the files it replaces, uploads, reads everything back and opens the site. Any failure puts every file back |
| `rollback` | From `main` only. Puts back the files saved by an earlier release. Give the run ID (the number in the address of that run). Later releases must be rolled back first, newest first |

Choose the feature inputs as before, for example `workwear_release` while Workwear is public. See [docs/deployment.md](../../docs/deployment.md).

- **Server identity:** the server must show the key in `host_key.txt`, or the run stops before it sends the password. Change that file only in a reviewed pull request, after confirming the new key with the hosting company
- **Files changed on the server** by anything else stop the release. Bring the change into the repository, or put the released file back
- The saved files are kept for 90 days as `equipment-rollback` on each run. After that, revert the change in Git
- Files on the server that no release put there are left alone

## Photos and videos

This repository, its run logs and its saved files are public.

- `media_location.py` refuses photos and videos that contain a location, in every pull request and before every upload. It also reads pictures and short videos that phones store inside a photo
- To add a photo, remove its location first. Keep the original outside this repository
- A live file that contains a location is never saved for rollback, named in a log or put back

## Secrets

`SFTP_HOST`, `SFTP_USERNAME` and `SFTP_PASSWORD`. Until they exist, the stored `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD` are used, over SFTP. `FTP_PORT` is never used. After the password is changed, add the three `SFTP_*` secrets and **delete** the `FTP_*` ones.

## Tests

`python3 tools/release/tests/equipment-sftp-release.test.py` runs the real script against a local server with made-up files.
