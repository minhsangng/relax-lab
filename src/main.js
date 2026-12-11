import './style.css'
import { S, ui, init, tick, view, open, dept, newgame, setstate, badge, light, clock } from './gamecore.js'
import { tech, desk, cent, an, sink, board } from './spritegen.js'
import * as bench from './bench.js'
import { exportcode, importcode, wipe } from './savedata.js'

const $ = id => document.getElementById(id)
const W = 256, H = 160, cv = $('sc'), g = cv.getContext('2d')
cv.width = W; cv.height = H; g.imageSmoothingEnabled = false
const ST = [['recv', 'Nhận mẫu', 0, desk], ['cent', 'Ly tâm', 2, cent], ['an', 'Máy', 4, an], ['clean', 'Vệ sinh', 6, sink], ['hand', 'Bàn giao', 7, board]]
const bn = $('bn'); bn.width = W; bn.height = H; const gb = bn.getContext('2d'); gb.imageSmoothingEnabled = false; bench.mount(bn)
let x = 0, tgt = null

const bg = document.createElement('canvas'); bg.width = W; bg.height = H
  ; (() => {
    const b = bg.getContext('2d')
    b.fillStyle = '#2a3550'; b.fillRect(0, 0, W, 64); b.fillStyle = '#34425f'; for (let i = 0; i < W; i += 32) b.fillRect(i, 0, 1, 64)
    b.fillStyle = '#5a7a9a'; b.fillRect(0, 60, W, 4)
    for (let ty = 2; ty < 5; ty++) for (let tx = 0; tx < 8; tx++) { b.fillStyle = (tx + ty) % 2 ? '#262c3f' : '#2c3349'; b.fillRect(tx * 32, ty * 32, 32, 32) }
    b.fillStyle = '#e0e8f0'; b.fillRect(100, 8, 56, 18); b.fillStyle = '#1b2438'; b.fillRect(102, 10, 52, 14)
  })()

function frame(t) {
  if (bench.active()) { bench.draw(gb, t); requestAnimationFrame(frame); return }
  g.drawImage(bg, 0, 0)
  g.fillStyle = '#6fd3a0'; g.font = '10px monospace'; g.fillText(clock(), 108, 21)
  ST.forEach(([k, , c, sp]) => {
    g.drawImage(sp(), c * 32, 30)
    const l = light(k); if (l) { g.fillStyle = l === 'run' ? (Math.sin(t / 150) > 0 ? '#ffcc55' : '#aa7722') : l === 'done' ? '#6fd3a0' : '#e05050'; g.fillRect(c * 32 + 24, 32, 5, 5) }
  })
  if (tgt) { const dx = tgt[2] * 32 - x; if (Math.abs(dx) <= 3) { x = tgt[2] * 32; const k = tgt[0]; tgt = null; open(k) } else x += Math.sign(dx) * 3 }
  g.drawImage(tech(), x, 92 + (tgt ? Math.abs(Math.sin(t / 80)) * -2 : 0))
  requestAnimationFrame(frame)
}

ui.hud = () => { $('st').textContent = 'Tuần ' + S.week + ' · ' + dept().n + ' · Ngày ' + S.day + '/5 · ' + clock(); $('er').textContent = 'Lỗi ' + S.score.err + '  Trả ' + S.score.rep }
ui.render = () => {
  ui.hud()
  const v = view()
  $('bn').hidden = !bench.active(); $('sc').hidden = bench.active()
  const sb = $('stn'); sb.innerHTML = ''
  ST.forEach(s => {
    const b = document.createElement('button'); b.textContent = s[0] === 'an' ? dept().an.replace('Máy ', 'Máy\n') : s[1]; b.disabled = S.ph !== 'work' || !!tgt || bench.active()
    const n = badge(s[0]); if (n) { const i = document.createElement('i'); i.textContent = n; b.appendChild(i) }
    b.onclick = () => { tgt = s }; sb.appendChild(b)
  })
  $('log').textContent = v.text
  const bx = $('btns'); bx.innerHTML = ''
  v.btns.forEach(([t, f, d, on]) => { const b = document.createElement('button'); b.className = 'btn' + (on ? ' on' : ''); b.textContent = t; b.disabled = !!d; b.onclick = f; bx.appendChild(b) })
}

$('fx').onclick = () => { const c = exportcode(S); (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => alert('Đã chép mã lưu vào clipboard.')).catch(() => prompt('Chép mã lưu này:', c)) }
$('fi').onclick = () => { const s = importcode(prompt('Dán mã lưu:') || ''); s ? setstate(s) : alert('Mã lưu không hợp lệ.') }
$('fr').onclick = () => { if (confirm('Xoá dữ liệu và chơi lại từ đầu?')) { wipe(); newgame() } }

init()
setInterval(tick, 2000)
requestAnimationFrame(frame)
addEventListener('keydown', e => { const i = '12345'.indexOf(e.key); if (i < 0) return; const b = $('stn').children[i]; if (b && !b.disabled) b.click() })
