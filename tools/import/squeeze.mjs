#!/usr/bin/env node
// Makes models in files/ smaller to load, looking the same: Meshopt for the shapes, webp for the pictures, and half the size for the
// pictures in HALF. A model that is squeezed already is left alone. node tools/import/squeeze.mjs name...   (npm ci in this folder first)
// The model scripts write plain files: run this after them, last of all.
import { readFileSync, writeFileSync } from 'node:fs'
import { NodeIO, Logger } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { weld, meshopt } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'

/** Grain that is finer than anyone can see: these come back every 42 to 180 cm. The same in every model, as the game keeps a picture that
 *  several models share only once. */
const HALF = new Set(['velvet', 'mahogany', 'felt', 'wood', 'carpet'])

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
let before = 0, after = 0
for (const name of process.argv.slice(2)) {
  const at = new URL(`../../files/${name}.glb`, import.meta.url), was = readFileSync(at), doc = await io.readBinary(new Uint8Array(was)), root = doc.getRoot()
  doc.setLogger(new Logger(Logger.Verbosity.ERROR))
  if (root.listExtensionsUsed().some(e => /meshopt/.test(e.extensionName))) { console.log(name.padEnd(15), 'squeezed already'); continue }
  for (const t of root.listTextures()) {
    const [w, h] = t.getSize(), half = HALF.has(t.getName()), pic = sharp(Buffer.from(t.getImage()))
    const small = await (half ? pic.resize(w / 2, h / 2) : pic).webp({ quality: 82, alphaQuality: 95 }).toBuffer()
    if (half || small.length < t.getImage().length) t.setImage(new Uint8Array(small)).setMimeType('image/webp')
  }
  await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  const now = await io.writeBinary(doc)
  writeFileSync(at, now)
  before += was.length; after += now.length
  console.log(name.padEnd(15), String(Math.round(was.length / 1024)).padStart(5), '->', String(Math.round(now.length / 1024)).padStart(4), 'KB', process.env.LIST ? root.listTextures().map(t => `${t.getName()} ${t.getSize()}`).join(' | ') : '')
}
console.log('together', Math.round(before / 1024), '->', Math.round(after / 1024), 'KB')
