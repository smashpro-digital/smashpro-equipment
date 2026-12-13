"""Guarded release of the equipment site over SFTP. Used by .github/workflows/deploy.yml. Same conventions as the website release (smashpro-web, tools/release/theme_sftp.py).

check     read only. Compares the built site with the last release and the live files. Saves the live files it would replace.
release   the same check, then uploads what changed. Any failure puts every file back exactly as it was.
rollback  puts back the files saved by an earlier release.

The server must show the key in host_key.txt. Otherwise this stops before the password is sent. There is no FTP fallback.
The state file on the server keeps the name and format of the earlier deployment, so it continues from the last release.
This repository is public and so are its saved files and logs: a live photo or video that contains a location is never saved, named or put back.
"""
import argparse, base64, hashlib, json, os, pathlib, posixpath, stat, sys, time, urllib.error, urllib.request
import paramiko
from media_location import has_location, is_media

HERE = pathlib.Path(__file__).resolve().parent
ROOT = os.environ.get('SITE_ROOT', '/public_html/smashpro.app'); SITE = os.environ.get('SITE_URL', 'https://smashpro.app')
TARGET = ROOT + '/equipment'
STATE = '.ftp-deploy-sync-state-v2.json'
PAGES = ('/equipment/', '/equipment/sp-ardhi-26.html', '/equipment/catalog/', '/equipment/equipment-index.json')

def stop(text): raise SystemExit('Stopped. ' + text)
def digest(data): return None if data is None else hashlib.sha256(data).hexdigest()
def safe(path):
    if not path or path.startswith('/') or '\\' in path or any(p in ('', '.', '..') for p in path.split('/')): stop('Unsafe path in the file list.')
    return path
def remote(path): return posixpath.join(TARGET, safe(path))

def connect():
    want = (HERE / 'host_key.txt').read_text(encoding='utf-8').split()[0]
    for name in ('SFTP_HOST', 'SFTP_USERNAME', 'SFTP_PASSWORD'):
        if not os.environ.get(name): stop(f'The setting {name} is missing.')
    for attempt in range(3):
        try: t = paramiko.Transport((os.environ['SFTP_HOST'], int(os.environ.get('SFTP_PORT', '2222')))); t.start_client(timeout=30); break
        except (OSError, EOFError, paramiko.SSHException) as e:
            if attempt == 2: stop(f'No connection to the server ({type(e).__name__}).')
            time.sleep(float(os.environ.get('RETRY_SECONDS', '5')))
    got = 'SHA256:' + base64.b64encode(hashlib.sha256(t.get_remote_server_key().asbytes()).digest()).decode().rstrip('=')
    if got != want: t.close(); stop('The server key is not the one in host_key.txt. No password was sent.')
    print('server key verified')
    try: t.auth_password(os.environ['SFTP_USERNAME'], os.environ['SFTP_PASSWORD'])
    except paramiko.AuthenticationException: t.close(); stop('The server refused the sign-in.')
    s = paramiko.SFTPClient.from_transport(t); s.get_channel().settimeout(60); return t, s

def read(s, path):
    try:
        with s.open(remote(path), 'rb') as f: f.prefetch(s.stat(remote(path)).st_size); return f.read()   # without it every 32 KB waits for an answer
    except FileNotFoundError: return None

def folders(s, path):
    """Creates missing parent folders inside the equipment folder."""
    at = TARGET
    for part in safe(path).split('/')[:-1]:
        at += '/' + part
        try: s.stat(at)
        except FileNotFoundError: s.mkdir(at, 0o755)

def write(s, path, data):
    """Under another name first, so a visitor never gets half a file."""
    folders(s, path); folder, name = posixpath.split(remote(path)); part = f'{folder}/.release-part-{name}'
    try: mode = stat.S_IMODE(s.stat(remote(path)).st_mode)
    except FileNotFoundError: mode = 0o644
    try:
        with s.open(part, 'wb') as f: f.set_pipelined(True); f.write(data)
        s.chmod(part, mode); s.posix_rename(part, remote(path))
    except Exception:
        try: s.remove(part)
        except OSError: pass
        raise

def remove(s, path):
    try: s.remove(remote(path))
    except FileNotFoundError: pass

def put(s, path, data): remove(s, path) if data is None else write(s, path, data)

def location(path, data): return data is not None and is_media(path) and has_location(data)

def local_files(site):
    """Digests only. The build is about 700 MB, so a file is read again when it is uploaded."""
    if not (site / 'index.html').is_file() or not (site / 'equipment-index.json').is_file(): stop('The built site is incomplete.')
    files, bad = {}, []
    for p in sorted(site.rglob('*')):
        if p.is_file(): name = p.relative_to(site).as_posix(); data = p.read_bytes(); files[name] = digest(data); bad += [name] * location(name, data)
    if STATE in files: stop('The built site contains a state file.')
    if bad: stop('These files contain a location: ' + ', '.join(bad))
    return files

def order(path):
    """Media and bundles first, then the pages that load them, the index last."""
    return (path == 'index.html', path.endswith(('.html', '.json')), path)

def plan(s, site):
    """Returns the old state, what to upload, what to delete and the live bytes of both. Every live file must be what the last release left."""
    raw = read(s, STATE)
    if raw is None: stop('The state file of the last release is missing on the server.')
    files = local_files(site); was = {f['name']: f['hash'] for f in json.loads(raw)['data'] if f['type'] == 'file'}
    changed = sorted((p for p, d in files.items() if was.get(p) != d), key=order); gone = sorted(p for p in was if p not in files)
    live, bad = {}, []
    for p in changed + gone:
        live[p] = read(s, p); d = digest(live[p]); new = files.get(p)
        # The earlier FTP releases changed the line ends of some text files. The text is the same, so that is not a foreign change.
        if d not in (None, new, was.get(p)) and digest(live[p].replace(b'\r\n', b'\n')) == was.get(p): d = was[p]
        state = 'already as released' if d == new else 'absent' if d is None else 'as expected' if d == was.get(p) else 'DIFFERENT'
        print(f"{'delete' if p in gone else 'upload' if p in was else 'add'} {p}: live file {state}"); bad += [p] * (state == 'DIFFERENT')
    print(f'{len(files)} files in the site, {len(changed)} to upload, {len(gone)} to delete')
    if bad: stop('These live files were changed outside the last release: ' + ', '.join(bad))
    if len(gone) > max(20, len(was) // 10): stop(f'This would delete {len(gone)} files. That is not a normal release.')
    return raw, files, changed, gone, live

def save(snapshot, raw, files, live):
    info = {}
    for p, d in live.items():
        info[p] = {'before': digest(d), 'after': files.get(p)}
        if location(p, d): info[p]['withheld'] = True
    for p, d in {**{p: d for p, d in live.items() if 'withheld' not in info[p]}, STATE: raw}.items():
        if d is not None: q = snapshot / 'files' / p; q.parent.mkdir(parents=True, exist_ok=True); q.write_bytes(d)
    held = sum('withheld' in f for f in info.values())   # a number only: the logs are public too
    if held: print('not saved because they contain a location:', held, 'files')
    (snapshot / 'snapshot.json').write_text(json.dumps({'source': os.environ.get('GITHUB_SHA'), 'files': info}, indent=1), encoding='utf-8')

def new_state(raw, files, size):
    dirs = sorted({posixpath.join(*p.split('/')[:i]) for p in files for i in range(1, p.count('/') + 1)}); old = json.loads(raw)
    data = [{'type': 'folder', 'name': d} for d in dirs] + [{'type': 'file', 'name': p, 'size': size(p), 'hash': d} for p, d in files.items()]
    return json.dumps({'description': old.get('description', ''), 'version': old.get('version', '1.0.0'), 'generatedTime': int(time.time() * 1000), 'data': sorted(data, key=lambda f: f['name'])}, indent=4).encode()

def visitors():
    """The site must still answer. Feature checks are in the workflow."""
    for page in PAGES:
        for attempt in range(5):
            try:
                with urllib.request.urlopen(urllib.request.Request(f'{SITE}{page}?release_check={time.time_ns()}', headers={'User-Agent': 'SmashPro-Release/1.0'}), timeout=60) as r: code, body = r.status, r.read()
            except urllib.error.HTTPError as e: code, body = e.code, e.read()
            except OSError: code, body = 0, b''
            fatal = b'Fatal error' in body or b'There has been a critical error' in body
            if code == 200 and body and not fatal: break
            time.sleep(float(os.environ.get('RETRY_SECONDS', '5')))
        else: stop(f'{page} answers {code} to a visitor{", with a PHP error" if fatal else ""}.')
    print('verified: the site answers visitors')

def apply(s, want, live, after=None):
    """Uploads or deletes, reads everything back, checks the site. Any failure restores the live bytes, except a file that contained a location."""
    touched = []
    try:
        for p, data in want:
            if digest(live[p]) == digest(data): continue
            touched.append(p); put(s, p, data); print('deleted' if data is None else 'uploaded', p)
        wrong = [p for p, data in want if digest(read(s, p)) != digest(data)]
        if wrong: stop('Not live as uploaded: ' + ', '.join(wrong))
        visitors()
        if after is not None: write(s, STATE, after)
    except BaseException:
        print('A step failed. Restoring.'); failed = []
        for p in reversed(touched):
            if location(p, live[p]): print('one file not put back: it contained a location'); continue
            try:
                put(s, p, live[p])
                if digest(read(s, p)) != digest(live[p]): raise RuntimeError
                print('restored', p)
            except Exception: failed.append(p); print('NOT RESTORED:', p)
        if failed: raise RuntimeError('Incomplete restoration; manual recovery required for: ' + ', '.join(failed))
        raise
    return len(touched)

def rollback(s, snapshot):
    info = json.loads((snapshot / 'snapshot.json').read_text(encoding='utf-8'))['files']; want, live, bad = [], {}, []
    for p, f in info.items():
        if f.get('withheld'): print('one file kept as released: the earlier one contained a location'); continue
        data = (snapshot / 'files' / safe(p)).read_bytes() if f['before'] else None
        if digest(data) != f['before']: stop('The saved files are damaged.')
        live[p] = read(s, p); want.append((p, data)); bad += [p] * (digest(live[p]) not in (f['before'], f['after']))
    if bad: stop('A later release changed these files. Roll that one back first: ' + ', '.join(bad))
    print('rollback finished:', apply(s, sorted(want, key=lambda w: (w[1] is None, order(w[0]))), live, (snapshot / 'files' / STATE).read_bytes()), 'files')

def main():
    a = argparse.ArgumentParser(); a.add_argument('mode', choices=['check', 'release', 'rollback'])
    a.add_argument('--site', type=pathlib.Path); a.add_argument('--snapshot', type=pathlib.Path, required=True); a = a.parse_args()
    if a.mode != 'rollback' and not a.site: stop('Missing --site.')
    t, s = connect()
    try:
        if a.mode == 'rollback': return rollback(s, a.snapshot)
        raw, files, changed, gone, live = plan(s, a.site)
        if a.mode == 'check': save(a.snapshot, raw, files, live); visitors(); print('check passed: nothing was changed'); return
        # The live files must still be the ones saved by the check, or the saved copy could not undo this release.
        saved = json.loads((a.snapshot / 'snapshot.json').read_text(encoding='utf-8'))['files']
        if {p: digest(d) for p, d in live.items()} != {p: f['before'] for p, f in saved.items()}: stop('The live files changed after the check.')
        want = [(p, (a.site / p).read_bytes()) for p in changed] + [(p, None) for p in gone]
        print('release finished:', apply(s, want, live, new_state(raw, files, lambda p: (a.site / p).stat().st_size)), 'files')
    finally: t.close()

if __name__ == '__main__': main()
