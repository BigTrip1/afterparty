# Makes the pictures inside a .glb smaller. python tools/shrink-picture.py files/mark.glb 512
import io, json, struct, sys
from PIL import Image
path, most = sys.argv[1], int(sys.argv[2])
b = open(path, 'rb').read()
n = struct.unpack_from('<I', b, 12)[0]
j, data = json.loads(b[20:20 + n]), b[28 + n:]
images = {i['bufferView']: i for i in j.get('images', [])}
out = b''
for k, v in enumerate(j['bufferViews']):
    part = data[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    if k in images:
        im = Image.open(io.BytesIO(part)); was = im.size
        if max(was) > most:
            im = im.convert('RGB'); im.thumbnail((most, most), Image.LANCZOS)
            s = io.BytesIO(); im.save(s, 'JPEG', quality=90); part = s.getvalue(); images[k]['mimeType'] = 'image/jpeg'
        print(path, images[k].get('name'), was, '->', im.size, len(part) // 1024, 'KB')
    v['byteOffset'], v['byteLength'] = len(out), len(part)
    out += part + b'\0' * (-len(part) % 4)
j['buffers'][0]['byteLength'] = len(out)
t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(out)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(out), 0x004E4942) + out)
