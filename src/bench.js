// Bàn thao tác: người chơi tự kéo ống, xếp rotor, đảo ống, nạp giá mẫu vào máy
import { tube } from './spritegen.js'
const W = 256, H = 160, CX = 128, CY = 62, RR = 36
let B = null, dr = null
export const active = () => !!B
export const state = () => B
export const clear = () => { B = null; dr = null }
export const setlid = v => { B.lid = v }
export const pull = () => { B.rack.in = 0; B.rack.x = 30 }
export const placed = () => B.tubes.filter(t => t.slot >= 0).length
export const inrotor = () => [0, 1, 2, 3, 4, 5].map(i => { const t = B.tubes.find(o => o.slot === i); return t ? (t.cw ? 2 : 1) : 0 })
export const rackids = () => B.tubes.filter(t => t.slot >= 0 && !t.qc).map(t => t.id)
export const hasqc = () => B.tubes.some(t => t.slot >= 0 && t.qc)
const rs = i => { const a = (i * 60 - 90) * Math.PI / 180; return { x: CX + RR * Math.cos(a) - 16, y: CY + RR * Math.sin(a) - 17 } }
const as = i => ({ x: B.rack.x + 10 + i * 21 - 16, y: B.rack.y - 26 })
const sp = i => B.k === 'cent' ? rs(i) : as(i)
const pos = t => { const p = t.slot >= 0 ? sp(t.slot) : { x: t.hx, y: t.hy }; t.x = p.x; t.y = p.y }
const hit = (t, x, y) => x >= t.x + 8 && x <= t.x + 24 && y >= t.y && y <= t.y + 30
const rm = t => B.tubes.splice(B.tubes.indexOf(t), 1)

export function setup(k, specs, o = {}) {
  B = { k, cb: o.cb, lid: o.lid || 0, run: o.run || 0, rack: { x: o.rin ? 128 : 30, y: 102, w: 115, in: o.rin || 0 }, tubes: [] }
  let ti = 0
  specs.forEach(s => { const t = { mix: 0, slot: -1, ...s }; if (t.slot < 0) { t.hx = 8 + ti++ * 30; t.hy = k === 'cent' ? 122 : 20 } B.tubes.push(t); pos(t) })
}

export function mount(c) {
  const p = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
  c.onpointerdown = e => { if (!B || B.run || (B.k === 'cent' && B.lid)) return; const [x, y] = p(e); c.setPointerCapture(e.pointerId); down(x, y) }
  c.onpointermove = e => { if (dr) { const [x, y] = p(e); move(x, y) } }
  c.onpointerup = c.onpointercancel = e => { if (dr) { const [x, y] = p(e); up(x, y) } }
}
function down(x, y) {
  for (let i = B.tubes.length - 1; i >= 0; i--) {
    const t = B.tubes[i]
    if (hit(t, x, y)) { if (B.k === 'an' && B.rack.in && t.slot >= 0) return; dr = { t, ox: x - t.x, oy: y - t.y, sx: x, sy: y }; return }
  }
  if (B.k === 'cent' && x > 192 && y > 118) { const t = { id: 'ĐT', cap: '#888888', cw: 1, mix: 0, slot: -1, hx: 0, hy: 0, x: x - 16, y: y - 16 }; B.tubes.push(t); dr = { t, ox: 16, oy: 16, sx: x, sy: y, fresh: 1 }; return }
  const r = B.rack
  if (B.k === 'an' && !r.in && x > r.x && x < r.x + r.w && y > r.y && y < r.y + 22) dr = { rack: 1, ox: x - r.x, sx: x, sy: y }
}
function move(x, y) {
  if (!dr.moved && Math.hypot(x - dr.sx, y - dr.sy) < 5) return
  dr.moved = 1
  if (dr.rack) B.rack.x = Math.max(0, Math.min(150, x - dr.ox)); else { dr.t.slot = -1; dr.t.x = x - dr.ox; dr.t.y = y - dr.oy }
}
function up(x, y) {
  const d = dr; dr = null; const c = B.cb
  if (d.rack) { if (B.rack.x > 100) { B.rack.x = 128; B.rack.in = 1 } return c.chg() }
  const t = d.t
  if (!d.moved) {
    if (d.fresh) return rm(t)
    if (t.slot >= 0) { t.slot = -1; if (t.cw) rm(t); return c.chg() }
    if (B.k === 'an' && t.need) { t.mix++; return c.chg() }
    return
  }
  let best = -1, bd = 24
  for (let i = 0; i < (B.k === 'cent' ? 6 : 5); i++) {
    if (B.tubes.some(o => o !== t && o.slot === i)) continue
    const q = sp(i), dd = Math.hypot(q.x - t.x, q.y - t.y); if (dd < bd) { bd = dd; best = i }
  }
  if (best < 0) { if (t.cw) rm(t); return c.chg() }
  if (B.k === 'an' && t.need && t.mix < t.need) { t.slot = -1; return c.err('Ống #' + t.id + ' chưa đảo đủ ' + t.need + ' lần; mẫu lắng sẽ cho kết quả sai.') }
  t.slot = best; c.chg()
}

export function draw(g, t) {
  g.fillStyle = '#26354d'; g.fillRect(0, 0, W, H); g.font = '8px monospace'
  const T = (s, x, y, c = '#cfe0f0') => { g.fillStyle = c; g.fillText(s, x, y) }
  B.tubes.forEach(o => { if (!(dr && dr.t === o)) pos(o) })
  const top = dr && dr.t, all = B.tubes.filter(o => o !== top)
  const spr = o => {
    const im = tube(o.cap, o.spun ? 1 : 0)
    if (o.mix % 2) { g.save(); g.translate(o.x + 16, o.y + 16); g.rotate(Math.PI); g.drawImage(im, -16, -16); g.restore() } else g.drawImage(im, o.x, o.y)
    T(o.qc ? 'QC' : o.cw ? 'ĐT' : '#' + o.id, o.x + 8, o.y - 1, '#ffffff')
    if (o.need && o.slot < 0) T(o.mix + '/' + o.need, o.x + 8, o.y + 40, o.mix >= o.need ? '#6fd3a0' : '#e0b050')
  }
  if (B.k === 'cent') {
    g.fillStyle = '#c8d0d8'; g.fillRect(36, 2, 184, 114); g.fillStyle = '#9aa4b0'; g.fillRect(36, 2, 184, 4)
    g.fillStyle = '#1a2030'; g.beginPath(); g.arc(CX, CY, 54, 0, 7); g.fill()
    for (let i = 0; i < 6; i++) { const q = rs(i); g.fillStyle = '#2f3850'; g.beginPath(); g.arc(q.x + 16, q.y + 17, 12, 0, 7); g.fill() }
    all.forEach(o => o.slot >= 0 && spr(o))
    if (B.lid) {
      g.fillStyle = '#aab4c2'; g.beginPath(); g.arc(CX, CY, 54, 0, 7); g.fill(); g.fillStyle = '#7a8496'; g.fillRect(CX - 4, CY - 4, 8, 8)
      if (B.run) { g.strokeStyle = '#7a8496'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = t / 90 + i * 2.09; g.beginPath(); g.moveTo(CX, CY); g.lineTo(CX + 46 * Math.cos(a), CY + 46 * Math.sin(a)); g.stroke() } }
    }
    g.fillStyle = '#33445e'; g.fillRect(0, 117, 190, 43); g.fillStyle = '#3d2f4a'; g.fillRect(192, 117, 64, 43)
    T('Khay mẫu', 136, 156); T('Ống đối trọng', 196, 128); T('(kéo ra dùng)', 196, 138); g.drawImage(tube('#888888', 0), 222, 122)
    all.forEach(o => o.slot < 0 && spr(o))
  } else {
    g.fillStyle = '#33445e'; g.fillRect(4, 12, 160, 48); T('Khay mẫu', 8, 10)
    const r = B.rack
    const rack = () => { g.fillStyle = '#7a8aa0'; g.fillRect(r.x, r.y, r.w, 22); g.fillStyle = '#566478'; g.fillRect(r.x, r.y + 18, r.w, 4); for (let i = 0; i < 5; i++) { g.fillStyle = '#1a2030'; g.fillRect(r.x + 4 + i * 21, r.y + 2, 12, 5) } all.forEach(o => o.slot >= 0 && spr(o)) }
    const mach = () => { g.fillStyle = '#cfd6de'; g.fillRect(172, 8, 84, 120); g.fillStyle = '#1d2b3d'; g.fillRect(178, 14, 72, 30); T(B.run ? 'Đang chạy...' : r.in ? 'Sẵn sàng' : 'Chờ nạp mẫu', 182, 32, B.run ? '#ffcc55' : '#6fd3a0'); g.fillStyle = '#8a96a8'; g.fillRect(172, 96, 84, 32); g.fillStyle = '#1a2030'; g.fillRect(176, 100, 76, 22); T('KHAY NẠP', 190, 92, '#33445e') }
    if (r.in) { rack(); mach() } else { mach(); rack() }
    all.forEach(o => o.slot < 0 && spr(o))
  }
  if (top) spr(top)
}
