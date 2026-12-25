"""Create two offline friend editions from the verified game without touching the player's files."""
import base64
import json
import re
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '分享包'
GAME = '暮星學院.html'
ALBUM = '暮星學院－星河遊記.html'
LETTER = '00－入學邀請函.html'


def build():
    subprocess.run(['node', 'tools/verify.cjs'], cwd=ROOT, check=True)
    game = (ROOT / GAME).read_bytes()
    if (ROOT / 'vendor/LICENSE').read_bytes() not in game:
        raise ValueError('three.js license missing')
    template = (ROOT / 'tools/invitation.html').read_text('utf-8')
    image = base64.b64encode((ROOT / 'art/長橋上的夜莓貓.jpg').read_bytes()).decode('ascii')
    template = template.replace('CAMPUS_SCENE', 'data:image/jpeg;base64,' + image)
    album = (ROOT / ALBUM).read_text('utf-8')
    movie = '<a href="暮星學院－星河巡禮.mp4">▷　實景短片</a>'
    if album.count(movie) != 1:
        raise ValueError('Review the album navigation before packing')
    album = album.replace(movie, f'<a href="{LETTER}">✧　入學邀請函</a>')
    records = json.loads(album.split('const pages=', 1)[1].split(';\nconst $=', 1)[0])
    if not records or not all(re.fullmatch(r'暮星學院\.html#visit=[a-z]+&x=[\d.-]+&z=[\d.-]+', p['link']) for p in records):
        raise ValueError('Unexpected album destination')
    DEST.mkdir(exist_ok=True)
    for name, with_album in [('輕量版', False), ('遊記版', True)]:
        link = f'<a id="album" href="{ALBUM}">翻開星河遊記 ↗</a>' if with_album else ''
        invite = template.replace('<!-- ALBUM -->', link)
        files = {LETTER: invite.encode('utf-8'), GAME: game}
        if with_album:
            files[ALBUM] = album.encode('utf-8')
        for page in files.values():
            if any(w in page.lower() for w in [b'file:///', b':\\users\\', b':/users/', b'.mp4']):
                raise ValueError('Local path or missing media in release')
            for href in re.findall(r'<a\s[^>]*?href="([^"]+)"', page.decode('utf-8')):
                if href.split('#')[0] not in files:
                    raise ValueError('Missing page ' + href)
        archive = DEST / f'暮星學院－{name}.zip'
        temp = archive.with_suffix('.zip.part')
        with zipfile.ZipFile(temp, 'w', zipfile.ZIP_DEFLATED, compresslevel=7) as z:
            for filename, data in files.items():
                z.writestr(filename, data)
        with zipfile.ZipFile(temp) as z:
            if z.namelist() != list(files) or any(z.read(key) != val for key, val in files.items()):
                raise ValueError('Failed ZIP round trip')
        temp.replace(archive)
        print(archive.name, archive.stat().st_size, 'bytes', list(files))


if __name__ == '__main__':
    build()
