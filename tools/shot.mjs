// Turns the newest screenshot the browser tool saved as JSON into a picture: node tools/shot.mjs name
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
const dir = 'C:/Users/Vince/.cursor/browser-logs'
const newest = readdirSync(dir).filter(f => f.startsWith('cdp-response-Page.captureScreenshot')).map(f => join(dir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0]
const j = JSON.parse(readFileSync(newest, 'utf8')), data = j.data ?? j.result?.data
const out = new URL(`../shots/${process.argv[2] ?? 'shot'}.jpg`, import.meta.url)
writeFileSync(out, Buffer.from(data, 'base64'))
console.log(out.pathname, Buffer.from(data, 'base64').length)
