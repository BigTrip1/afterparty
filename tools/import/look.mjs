// node look.mjs <out.jpg> name...: the body pictures of people, side by side, with a grid in tenths.
import { readFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
const [out, ...names] = process.argv.slice(2), S = 400, tiles = []
for (const [i, n] of names.entries()) {
  const d = await io.readBinary(new Uint8Array(readFileSync(new URL(`./source/${n}.glb`, import.meta.url))))
  const m = d.getRoot().listMaterials().find(m => /body/i.test(m.getName())) ?? d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).sort((a, b) => b.getIndices().getCount() - a.getIndices().getCount())[0].getMaterial()
  const t = m.getBaseColorTexture(); console.log(n, m.getName(), t.getSize().join('x'))
  const lines = Array.from({ length: 9 }, (_, k) => `<path d="M${(k + 1) * 40} 0V400M0 ${(k + 1) * 40}H400" stroke="#0f0" stroke-width="${k === 4 ? 1.5 : 0.4}"/>`).join('')
  tiles.push({ input: await sharp(Buffer.from(t.getImage())).resize(S, S, { fit: 'fill' }).removeAlpha().composite([{ input: Buffer.from(`<svg width="400" height="400">${lines}<text x="6" y="16" fill="#ff0" font-size="16">${n}</text></svg>`) }]).png().toBuffer(), left: (i % 4) * S, top: Math.floor(i / 4) * S })
}
await sharp({ create: { width: S * 4, height: S * Math.ceil(names.length / 4), channels: 3, background: '#222' } }).composite(tiles).jpeg({ quality: 86 }).toFile(out)
