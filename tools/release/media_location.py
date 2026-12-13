"""Finds real coordinates in photos and videos, including pictures stored inside a photo (Samsung dual lens, previews).

python3 media_location.py FOLDER...   lists the affected files, never the coordinates. Exit 1 when there are any.
Empty location fields, which phones write when location is off, are not reported. Compressed PNG text is not read.
"""
import pathlib, re, struct, sys

MEDIA = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.avif', '.tif', '.tiff', '.gif', '.mp4', '.mov', '.m4v', '.pdf', '.ai', '.svg'}
TEXT = re.compile(rb'GPSL(?:at|ong)itude\s*[=>]\s*["\']?\s*[-+]?\d', re.I)   # XMP
# The location box of a video, the one of a QuickTime file, and the text track of a drone.
VIDEO = re.compile(rb'\xa9xyz....[-+]\d|com\.apple\.quicktime\.location\.ISO6709.{0,400}?[-+]\d{2}\.\d+[-+]\d|\[latitude ?: ?[-+]?\d', re.S)
LOCI = re.compile(rb'loci\0{4}..[^\0]{0,200}\0[\0-\x02](.{8})', re.S)   # 3GPP box: name, role, longitude, latitude
GOPRO = re.compile(rb'GPS[59][l?].{3}(.{8})', re.S)   # telemetry: latitude, longitude

def entries(d, base, at, e):
    n, = struct.unpack_from(e + 'H', d, base + at)
    return [struct.unpack_from(e + 'HHII', d, base + at + 2 + 12 * i) for i in range(n)] if n < 400 else []

def tiff(d, base):
    """True when the EXIF block at base holds a latitude or longitude other than zero."""
    e = '<' if d[base:base + 2] == b'II' else '>'
    try: where = [v for tag, _, _, v in entries(d, base, struct.unpack_from(e + 'I', d, base + 4)[0], e) if tag == 0x8825]
    except struct.error: return False
    for at in where:
        try:
            for tag, kind, count, value in entries(d, base, at, e):
                if tag in (2, 4) and kind in (5, 10) and count <= 3:
                    parts = struct.unpack_from(f'{e}{2 * count}I', d, base + value)
                    if any(a and b for a, b in zip(parts[::2], parts[1::2])): return True
        except struct.error: return True   # a location block that cannot be read is treated as a location
    return False

def has_location(d):
    for head in (b'II*\0', b'MM\0*'):
        at = d.find(head)
        while at >= 0:
            if tiff(d, at): return True
            at = d.find(head, at + 4)
    return bool(TEXT.search(d) or VIDEO.search(d) or any(any(m[1]) for p in (LOCI, GOPRO) for m in p.finditer(d)))

def is_media(path): return pathlib.PurePosixPath(path).suffix.lower() in MEDIA

def main(folders):
    files = [p for f in folders for p in sorted(pathlib.Path(f).rglob('*')) if p.is_file() and is_media(p.name)]
    if not files: raise SystemExit('No media found. Check the folder names.')
    bad = [p for p in files if has_location(p.read_bytes())]
    for p in bad: print(f'::error title=Location in a public file::{p.as_posix()}')
    print(f'{len(files)} media files read, {len(bad)} with a location'); return 1 if bad else 0

if __name__ == '__main__': raise SystemExit(main(sys.argv[1:] or ['.']))
