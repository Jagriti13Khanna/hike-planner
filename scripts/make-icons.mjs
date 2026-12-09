// Draws the app icon (two peaks on forest green) and writes PNGs with no
// dependencies, so the repo needs no image tooling. Run: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const BG = [31, 61, 43]
const BACK = [127, 207, 155]
const FRONT = [246, 244, 239]

// Shapes in a 0..1 box; `pad` shrinks them toward the centre (maskable safe zone).
const back = [[0.42, 0.78], [0.66, 0.36], [0.9, 0.78]]
const front = [[0.1, 0.78], [0.38, 0.24], [0.52, 0.5], [0.6, 0.78]]

function inside(poly, x, y) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

function crc32(buf) {
  let c, crc = 0xffffffff
  for (const b of buf) {
    c = (crc ^ b) & 0xff
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    crc = (crc >>> 8) ^ c
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}

function draw(size, pad, file) {
  const S = 4 // supersampling for smooth edges
  const raw = Buffer.alloc(size * (size * 3 + 1))
  const scale = (p) => p.map(([x, y]) => [0.5 + (x - 0.5) * (1 - pad), 0.5 + (y - 0.5) * (1 - pad)])
  const b = scale(back), f = scale(front)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0]
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const u = (x + (sx + 0.5) / S) / size, v = (y + (sy + 0.5) / S) / size
        const c = inside(f, u, v) ? FRONT : inside(b, u, v) ? BACK : BG
        acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]
      }
      const o = y * (size * 3 + 1) + 1 + x * 3
      raw[o] = acc[0] / (S * S); raw[o + 1] = acc[1] / (S * S); raw[o + 2] = acc[2] / (S * S)
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2 // 8-bit RGB
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ])
  writeFileSync(new URL(`../public/${file}`, import.meta.url), png)
}

draw(192, 0, 'pwa-192.png')
draw(512, 0, 'pwa-512.png')
draw(512, 0.25, 'pwa-maskable-512.png')
draw(180, 0.1, 'apple-touch-icon.png')
