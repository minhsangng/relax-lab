// Sprite 32x32 vẽ bằng code: hình khối -> đổ sáng/tối -> viền tự động
const OUT = '#0b1020'
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const sh = (c, k) => '#' + hx(c).map(v => Math.max(0, Math.min(255, v + k)).toString(16).padStart(2, '0')).join('')

function make(d) {
  const p = Array(1024).fill(null)
  const set = (x, y, c) => { if (x >= 0 && x < 32 && y >= 0 && y < 32) p[y * 32 + x] = c }
  d((x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c) },
    (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / (rx * rx) + y * y / (ry * ry) <= 1) set(cx + x, cy + y, c) })
  let a = 32, b = 0
  p.forEach((c, i) => { if (c) { a = Math.min(a, i % 32); b = Math.max(b, i % 32) } })
  const q = p.map((c, i) => { if (!c) return null; const t = (i % 32 - a) / Math.max(1, b - a); return t < .25 ? sh(c, 18) : t > .78 ? sh(c, -26) : c })
  const cv = document.createElement('canvas'); cv.width = cv.height = 32
  const g = cv.getContext('2d')
  for (let i = 0; i < 1024; i++) {
    const x = i % 32, y = i / 32 | 0
    let c = q[i]
    if (!c) {
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && X < 32 && Y >= 0 && Y < 32 && q[Y * 32 + X] })
      if (!near) continue
      c = OUT
    }
    g.fillStyle = c; g.fillRect(x, y, 1, 1)
  }
  return cv
}
const cache = {}
const mk = (k, d) => () => cache[k] || (cache[k] = make(d))

export const tech = mk('tech', (r, e) => { e(16, 8, 6, 6, '#d8b898'); r(10, 2, 12, 5, '#2a1a1a'); r(12, 9, 8, 4, '#cfe8f0'); r(13, 7, 2, 2, '#111111'); r(18, 7, 2, 2, '#111111'); r(9, 15, 14, 13, '#f2f2f2'); r(6, 17, 3, 10, '#f2f2f2'); r(23, 17, 3, 10, '#f2f2f2'); r(14, 16, 4, 1, '#8fb8d8'); r(6, 26, 3, 3, '#6fb4e0'); r(23, 26, 3, 3, '#6fb4e0'); r(12, 28, 3, 3, '#33405a'); r(17, 28, 3, 3, '#33405a') })
export const desk = mk('desk', (r, e) => { r(2, 12, 28, 6, '#8a6a4a'); r(4, 18, 3, 12, '#5a3a22'); r(25, 18, 3, 12, '#5a3a22'); r(8, 6, 3, 6, '#d03030'); r(13, 5, 3, 7, '#7a4ac0'); r(18, 6, 3, 6, '#3a7ad0'); r(23, 7, 3, 5, '#e0c040') })
export const cent = mk('cent', (r, e) => { r(5, 10, 22, 18, '#c8d0d8'); e(16, 12, 10, 5, '#9aa4b0'); r(5, 26, 22, 3, '#70788a'); e(16, 10, 5, 3, '#4a5060'); r(21, 20, 4, 3, '#40c070') })
export const an = mk('an', (r, e) => { r(3, 6, 26, 22, '#d8dce4'); r(6, 9, 14, 9, '#2a3a50'); r(8, 11, 10, 2, '#6fd3c0'); r(6, 21, 20, 5, '#a8b0bc'); r(22, 10, 4, 3, '#d04040'); r(22, 15, 4, 3, '#40c070') })
export const sink = mk('sink', (r, e) => { r(4, 16, 24, 12, '#b8c0cc'); e(16, 19, 8, 3, '#6a8ab0'); r(14, 6, 4, 10, '#8a96a8'); r(14, 6, 9, 2, '#8a96a8'); r(26, 6, 3, 6, '#e0a040') })
export const board = mk('board', (r, e) => { r(4, 4, 24, 24, '#5a3a22'); r(6, 6, 20, 20, '#e8e0c0'); r(9, 9, 14, 2, '#6a5a4a'); r(9, 14, 14, 2, '#6a5a4a'); r(9, 19, 9, 2, '#6a5a4a'); r(20, 3, 5, 4, '#c9a84e') })
export const tube = (cap, mode) => { const k = 't' + cap + mode; return cache[k] || (cache[k] = make((r, e) => { r(12, 3, 8, 5, cap); r(11, 8, 10, 21, '#dbe6ee'); e(16, 29, 4, 2, '#dbe6ee'); if (mode) { r(12, 12, 8, 7, '#e8d080'); r(12, 19, 8, 2, '#8a8a90'); r(12, 21, 8, 8, '#a02020') } else r(12, 12, 8, 17, '#a02020'); r(12, 9, 8, 4, '#f4f4f4'); r(13, 10, 1, 2, '#111111'); r(15, 10, 1, 2, '#111111'); r(17, 10, 2, 2, '#111111') })) }
