"""Runs tools/release/equipment_sftp.py against a local SFTP server and a made-up site, with made-up photos. Needs paramiko."""
import base64, hashlib, http.server, json, os, pathlib, shutil, socket, struct, subprocess, sys, tempfile, threading
import paramiko

REPO = pathlib.Path(__file__).resolve().parents[3]; tmp = pathlib.Path(tempfile.mkdtemp()); site = tmp / 'site'; build = tmp / 'build'; snap = tmp / 'snap'
key = paramiko.RSAKey.generate(2048); PASSWORD = 'made-up-password'; seen = {'logins': 0, 'writes': 0}; fail = {}; counts = {}; web_state = {'code': 200, 'body': b'fine'}; count = 0
LIVE = site / 'public_html/smashpro.app/equipment'; STATE = '.ftp-deploy-sync-state-v2.json'

def ok(condition, text):
    global count
    if not condition: print('FAIL', text, flush=True); os._exit(1)
    count += 1; print('PASS', text, flush=True)

class Auth(paramiko.ServerInterface):
    def check_auth_password(self, user, password): seen['logins'] += 1; return paramiko.AUTH_SUCCESSFUL if (user, password) == ('release', PASSWORD) else paramiko.AUTH_FAILED
    def check_channel_request(self, kind, chanid): return paramiko.OPEN_SUCCEEDED
    def get_allowed_auths(self, user): return 'password'

class Files(paramiko.SFTPServerInterface):
    def p(self, path): return str(site) + path
    def attempt(self, act, write=False):
        if write: seen['writes'] += 1
        try: return act() or paramiko.SFTP_OK
        except OSError as e: return paramiko.SFTPServer.convert_errno(e.errno)
    def stat(self, path): return self.attempt(lambda: paramiko.SFTPAttributes.from_stat(os.stat(self.p(path))))
    lstat = stat
    def chattr(self, path, attr): return paramiko.SFTP_OK
    def mkdir(self, path, attr): return self.attempt(lambda: os.mkdir(self.p(path)), True)
    def remove(self, path): return self.attempt(lambda: os.remove(self.p(path)), True)
    def posix_rename(self, a, b):
        name = b.split('/smashpro.app/equipment/')[1]; counts[name] = counts.get(name, 0) + 1
        if counts[name] in fail.get(name, ()): return paramiko.SFTP_FAILURE
        return self.attempt(lambda: os.replace(self.p(a), self.p(b)), True)
    def open(self, path, flags, attr):
        h = paramiko.SFTPHandle(flags)
        try: h.readfile = h.writefile = open(self.p(path), 'wb' if flags & os.O_WRONLY else 'rb')
        except OSError as e: return paramiko.SFTPServer.convert_errno(e.errno)
        return h

def serve(sock):
    while True:
        t = paramiko.Transport(sock.accept()[0]); t.add_server_key(key); t.set_subsystem_handler('sftp', paramiko.SFTPServer, Files)
        try: t.start_server(server=Auth())
        except (paramiko.SSHException, EOFError, OSError): pass

class Web(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        broken = b'broken' in (LIVE / 'index.html').read_bytes()
        self.send_response(web_state['code']); self.end_headers(); self.wfile.write(b'PHP Fatal error: made up' if broken else web_state['body'])
    def log_message(self, *a): pass

sock = socket.create_server(('127.0.0.1', 0)); threading.Thread(target=serve, args=(sock,), daemon=True).start()
web = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Web); threading.Thread(target=web.serve_forever, daemon=True).start()
sha = lambda d: hashlib.sha256(d).hexdigest()
def fill(root, files):
    shutil.rmtree(root, ignore_errors=True)
    for p, d in files.items(): q = root / p; q.parent.mkdir(parents=True, exist_ok=True); q.write_bytes(d)
def state(): return {p.relative_to(site).as_posix(): p.read_bytes() for p in site.rglob('*') if p.is_file()}
def exif(value, e='<'):
    """An EXIF block whose latitude is value/1 degrees (made up), or empty when value is None."""
    parts = (0,) * 6 if value is None else (value, 1, 0, 1, 0, 1); head = b'II*\0' if e == '<' else b'MM\0*'
    return head + struct.pack(e + 'IHHHIII', 8, 1, 0x8825, 4, 1, 26, 0) + struct.pack(e + 'HHHIII', 1, 2, 5, 3, 44, 0) + struct.pack(e + '6I', *parts)
def jpeg(*blocks, tail=b''): return b''.join(b'\xff\xd8\xff\xe1' + struct.pack('>H', 8 + len(b)) + b'Exif\0\0' + b + b'\xff\xda\0\2pixels\xff\xd9' for b in blocks) + tail
MOTION = b'\0\0\0\x1e\xa9xyz\0\x12\x15\xc7+11.1111-011.1111/'
EXPOSED = jpeg(exif(None), exif(11)); CLEAN = jpeg(exif(None), exif(None))
OLD = {'index.html': b'old page', 'equipment-index.json': b'{}', 'a/index.html': b'a', 'assets/gone.js': b'gone', 'images/x.png': b'\x89PNG\r\n\x00same', 'images/photo.jpg': EXPOSED}
NEW = {'index.html': b'new page\r\n', 'equipment-index.json': b'{}', 'a/index.html': b'a', 'images/x.png': b'\x89PNG\r\n\x00same', 'images/photo.jpg': CLEAN, 'assets/new/deep/b.js': b'let b;'}
def reset(new=NEW):
    fail.clear(); counts.clear(); web_state.update(code=200, body=b'fine'); shutil.rmtree(snap, ignore_errors=True); fill(build, new)
    fill(LIVE, {**OLD, 'left-alone.txt': b'not in any release', STATE: json.dumps({'description': 'd', 'version': '1.0.0', 'generatedTime': 1, 'data': [{'type': 'folder', 'name': 'a'}] + [{'type': 'file', 'name': p, 'size': len(d), 'hash': sha(d)} for p, d in OLD.items()]}).encode()})

# The real script, with the test server's key in place of the production one.
tool = tmp / 'tool'; tool.mkdir(); [shutil.copy(REPO / 'tools/release' / f, tool) for f in ('equipment_sftp.py', 'media_location.py')]
right = 'SHA256:' + base64.b64encode(hashlib.sha256(key.asbytes()).digest()).decode().rstrip('=')
def run(*args, fingerprint=right, password=PASSWORD):
    (tool / 'host_key.txt').write_text(fingerprint + '\nnote', encoding='utf-8')
    extra = ['--snapshot', str(snap)] + (['--site', str(build)] if args[0] != 'rollback' else [])
    r = subprocess.run([sys.executable, str(tool / 'equipment_sftp.py'), *args, *extra], capture_output=True, text=True, timeout=120, env={**os.environ, 'SFTP_HOST': '127.0.0.1', 'SFTP_PORT': str(sock.getsockname()[1]), 'SFTP_USERNAME': 'release', 'SFTP_PASSWORD': password, 'SITE_URL': f'http://127.0.0.1:{web.server_port}', 'RETRY_SECONDS': '0'})
    out = r.stdout + r.stderr; assert PASSWORD not in out, 'the password is never printed'; return r.returncode, out

reset(); before = state()
code, out = run('check', fingerprint='SHA256:another'); ok(code and 'No password was sent' in out and seen['logins'] == 0, 'a server with another key never gets the password')
code, out = run('check', password='wrong'); ok(code and 'refused the sign-in' in out, 'a refused sign-in stops')
seen['writes'] = 0; code, out = run('check'); ok(code == 0 and state() == before and seen['writes'] == 0 and 'old page' not in out, 'check changes nothing and shows no content')
ok('3 to upload, 1 to delete' in out, 'and finds exactly what changed')
saved = b''.join(p.read_bytes() for p in snap.rglob('*') if p.is_file()); ok(exif(11) not in saved and 'not saved because they contain a location: 1 files' in out and (snap / 'files/index.html').exists(), 'a live photo with a location is never put in the saved files')
code, out = run('release'); live = {p.relative_to(LIVE).as_posix(): p.read_bytes() for p in LIVE.rglob('*') if p.is_file()}; left = live.pop('left-alone.txt'); new_state = json.loads(live.pop(STATE))
ok(code == 0 and live == NEW and left == b'not in any release', 'release makes the live site equal to the build and leaves unknown files alone')
ok({f['name']: (f['hash'], f['size']) for f in new_state['data'] if f['type'] == 'file'} == {p: (sha(d), len(d)) for p, d in NEW.items()} and {'type': 'folder', 'name': 'assets/new/deep'} in new_state['data'], 'the state file describes the new release')
uploads = [l.split()[1] for l in out.splitlines() if l.startswith('uploaded')]; ok(uploads[-1] == 'index.html', 'the index page goes last')
shutil.move(str(snap), str(tmp / 'first')); code, out = run('check'); ok(code == 0 and '0 to upload, 0 to delete' in out, 'a second check finds nothing to do')
shutil.rmtree(snap); shutil.move(str(tmp / 'first'), str(snap)); code, out = run('rollback'); photo = 'public_html/smashpro.app/equipment/images/photo.jpg'
ok(code == 0 and state() == {**before, photo: CLEAN}, 'rollback restores every file except the photo with a location, which stays clean')
shutil.rmtree(snap); code, out = run('check'); ok(code == 0 and 'images/photo.jpg: live file already as released' in out, 'and the next release still works')
reset(); run('check'); run('release'); (LIVE / 'index.html').write_bytes(b'a later release'); now = state(); code, out = run('rollback'); ok(code and 'A later release' in out and state() == now, 'rollback never overwrites a later release')
reset(); run('check'); run('release'); (snap / 'files/index.html').write_bytes(b'damaged'); now = state(); code, out = run('rollback'); ok(code and 'damaged' in out and state() == now, 'damaged saved files are refused')
reset(); (LIVE / 'index.html').write_bytes(b'edited on the server'); now = state(); code, out = run('check'); ok(code and 'index.html' in out.splitlines()[-1] and state() == now, 'a file edited on the server stops the release')
LF = {**OLD, 'a/index.html': b'one\ntwo\n'}; reset({**NEW, 'a/index.html': b'one\n2\n'}); s0 = json.loads((LIVE / STATE).read_bytes()); [f.update(hash=sha(LF['a/index.html'])) for f in s0['data'] if f['name'] == 'a/index.html']; (LIVE / STATE).write_bytes(json.dumps(s0).encode())
(LIVE / 'a/index.html').write_bytes(b'one\r\ntwo\r\n'); now = state(); code, out = run('check'); ok(code == 0 and state() == now, 'other line ends from the old FTP releases do not stop a release')
code, out = run('release'); code2, out = run('rollback'); ok(code == 0 == code2 and state() == {**now, photo: CLEAN}, 'and a rollback puts back exactly those bytes')
reset(); run('check'); (LIVE / 'index.html').write_bytes(NEW['index.html']); now = state(); code, out = run('release'); ok(code and 'changed after the check' in out and state() == now, 'a change between check and release stops it')
reset({**NEW, 'index.html': b'broken'}); before = {**state(), photo: CLEAN}; run('check'); code, out = run('release'); ok(code and 'with a PHP error' in out and state() == before, 'a release that breaks the site is undone, without putting a location back')
reset(); before = {**state(), photo: CLEAN}; run('check'); fail[STATE] = (1,); code, out = run('release'); ok(code and state() == before, 'a failed state file is undone too')
reset(); run('check'); fail.update({'index.html': (1,), 'assets/new/deep/b.js': ()}); code, out = run('release'); ok(code and not (LIVE / 'assets/new/deep/b.js').exists() and (LIVE / 'assets/gone.js').exists(), 'a failed upload is undone')
reset({**NEW, 'index.html': b'broken'}); run('check'); fail['index.html'] = (2,); code, out = run('release'); ok(code and 'manual recovery required for: index.html' in out, 'a file that cannot be restored is named')
reset(); (LIVE / STATE).unlink(); now = state(); code, out = run('check'); ok(code and 'state file' in out and state() == now, 'a missing state file stops the release')
reset(); web_state['code'] = 502; code, out = run('check'); ok(code and 'answers 502' in out, 'a site that is already down stops before any upload')
reset(); (build / 'equipment-index.json').unlink(); code, out = run('check'); ok(code and 'incomplete' in out, 'an incomplete build is refused')
reset({**NEW, 'images/new.jpg': EXPOSED}); now = state(); code, out = run('check'); ok(code and 'contain a location: images/new.jpg' in out and '11' not in out.split('location:')[1] and state() == now, 'a build with a location in a photo is refused')

sys.path.insert(0, str(REPO / 'tools/release')); from media_location import has_location
ok(has_location(jpeg(exif(11))) and has_location(jpeg(exif(11, '>'))), 'finds a location in a photo, in both byte orders')
ok(has_location(EXPOSED) and not has_location(CLEAN), 'and in a second picture stored inside it, but not in empty fields')
ok(has_location(jpeg(exif(None), tail=MOTION)) and has_location(MOTION), 'and in the short video inside a motion photo, or a video')
loci = lambda point: b'loci\0\0\0\0\x15\xc7\0\0' + point + b'\0\0\0\0earth\0'; gopro = lambda point: b'GPS5l\x14\0\x01' + point + b'\0' * 12
ok(all(has_location(f(b'\0\x0b\x1c\x71\0\x0b\x1c\x71')) and not has_location(f(b'\0' * 8)) for f in (loci, gopro)) and has_location(b'[latitude: 11.1111] [longitude: -11.1111]'), 'and in other video boxes, action camera telemetry and drone text, but not when it is empty')
ok(has_location(b'RIFF....WEBPEXIF' + exif(11)) and has_location(b'<x:xmpmeta exif:GPSLatitude="11,1.1N"/>') and not has_location(b'GPSLatitude=""'), 'and in WebP and XMP')
gate = lambda: subprocess.run([sys.executable, str(REPO / 'tools/release/media_location.py'), str(build)], capture_output=True, text=True)
g = gate(); ok(g.returncode == 1 and 'new.jpg' in g.stdout and '1 with a location' in g.stdout, 'the repository check fails and names the file'); (build / 'images/new.jpg').unlink(); ok(gate().returncode == 0, 'and passes without it')
flows = {p.name: p.read_text(encoding='utf-8') for p in (REPO / '.github/workflows').glob('*.yml')}; deploy = flows['deploy.yml']
ok(not any(w in deploy for w in ('ftplib', 'FTP-Deploy-Action', 'protocol: ftp', 'secrets.FTP_PORT', 'lftp')), 'the workflow has no plain FTP left')
ok([n for n, f in flows.items() if '/smashpro.app/equipment' in f and 'FTP' in f and n != 'deploy.yml'] == [], 'and no other workflow uploads to the equipment folder')
print(f'{count} checks passed', flush=True); os._exit(0)
