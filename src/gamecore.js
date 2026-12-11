import { save, load } from './savedata.js'
import { DEPTS, PPE, SPINSET, DEF, CLEAN, EVENTS } from './procedures.js'
import * as bench from './bench.js'

export const ui = { render() {}, hud() {} }
export let S
let pn = null // trạng thái bảng đang mở (không lưu, mở lại game sẽ đóng)
const R = (a, b) => a + Math.floor(Math.random() * (b - a))
const P = a => a[R(0, a.length)]
export const dept = () => DEPTS[(S.week - 1) % DEPTS.length]
const fin = () => { save(S); ui.render() }
const say = t => { S.log = t }
const vis = () => S.q.filter(s => s.at <= S.min)
const by = st => vis().filter(s => s.st === st).sort((a, b) => b.stat - a.stat || a.id - b.id)
const kn = s => dept().kinds.find(k => k.k === s.k).n
export const clock = () => (7 + Math.floor(S.min / 60)) + ':' + String(S.min % 60).padStart(2, '0')

export function init() { const s = load(); if (s) { S = s; ui.render() } else newgame() }
export function setstate(s) { S = s; pn = null; fin() }
export function newgame() { S = { week: 1, day: 1, min: 0, ph: 'ppe', score: {}, q: [], evt: [], cent: {}, an: {}, log: '', sum: '' }; startday() }

function startday() {
  const d = dept()
  S.min = 0; S.ph = 'ppe'; pn = null; S.score = { ok: 0, err: 0, late: 0, rep: 0 }
  S.cent = { st: 'idle', t: 0, dirty: 0, load: [] }; S.an = { st: 'idle', t: 0, dirty: 0, load: [] }
  S.q = Array.from({ length: 9 }, (_, i) => { const k = P(d.kinds); return { id: i + 1 + (S.day - 1) * 9, k: k.k, sp: k.spin, stat: Math.random() < .2 ? 1 : 0, def: Math.random() < .25 ? R(1, 4) : 0, at: i * 14 + R(0, 6), st: 'new' } })
  S.evt = [R(50, 90), R(130, 180)]
  say('Tuần ' + S.week + ' – khoa ' + d.n + ', ngày ' + S.day + '/5. Bắt đầu ca lúc 7:00.'); fin()
}
function nextday() { S.day++; if (S.day > 5) { S.week++; S.day = 1 } startday() }

function adv(m) {
  for (let i = 0; i < m; i++) { S.min++; for (const d of [S.cent, S.an]) if (d.st === 'run' && --d.t <= 0) d.st = 'done' }
  if (S.ph !== 'work') return
  if (S.min >= 240) { S.ph = 'hand'; pn = { t: 'hand', sel: [] }; say('Hết giờ ca. Làm bàn giao ca trước khi về.') }
  else if (S.evt.length && S.min >= S.evt[0]) { S.evt.shift(); pn = { t: 'ev', e: P(EVENTS) } }
}
const sig = () => [S.ph, S.cent.st, S.an.st, vis().length, pn && pn.t].join()
export function tick() {
  if (S.ph !== 'work') return
  const b = sig(); adv(1); save(S); ui.hud(); if (sig() !== b) ui.render()
}
export function badge(st) {
  if (st === 'recv') return by('new').length
  if (st === 'cent') return by('tospin').length
  if (st === 'an') return by('toan').length
  return 0
}
export function light(st) {
  if (st === 'cent' || st === 'an') { const d = S[st]; return d.st === 'run' ? 'run' : d.st === 'done' ? 'done' : d.dirty ? 'dirty' : '' }
  return st === 'recv' && by('new').length ? 'run' : ''
}

export function open(st) {
  if (S.ph !== 'work') return
  adv(1)
  if (S.ph !== 'work' || (pn && pn.t === 'ev')) return fin()
  if (st === 'recv') { const s = by('new')[0]; if (!s) { pn = null; say('Chưa có mẫu mới cần nhận.') } else { pn = { t: 'recv', id: s.id }; say('') } }
  else if (st === 'cent') { pn = { t: 'cent', step: S.cent.st === 'idle' ? 'pick' : S.cent.st === 'run' ? 'wait' : 'unload', sel: [], r: [0, 0, 0, 0, 0, 0] }; say('') }
  else if (st === 'an') { pn = { t: 'an', step: S.an.st === 'idle' ? 'load' : S.an.st === 'run' ? 'wait' : 'review', i: 0 }; say('') }
  else if (st === 'clean') { pn = { t: 'clean' }; say('') }
  else if (st === 'hand') { if (S.min < 150) { pn = null; say('Chưa đến lúc bàn giao ca (sau 9:30).') } else { S.ph = 'hand'; pn = { t: 'hand', sel: [] }; say('Bàn giao ca sớm.') } }
  fin()
}

function quiz(q, ok) {
  return q.o.map((l, i) => [l, () => {
    if (i === q.a) { S.score.ok++; adv(1); say('Đúng. ' + q.why); ok() }
    else { S.score.err++; adv(2); say('Chưa đúng. ' + q.why + '\n(Lỗi +1, mất thêm thời gian)') }
    fin()
  }])
}
const toggle = (a, v) => { const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1) }
const issues = () => {
  const o = [], n = S.q.filter(s => !['done', 'rej'].includes(s.st)).length, r = S.q.filter(s => s.st === 'rej').length
  if (n) o.push('Còn ' + n + ' mẫu chưa hoàn thành')
  if (r) o.push('Đã từ chối ' + r + ' mẫu, cần báo lại nơi lấy mẫu')
  if (S.cent.dirty) o.push('Máy ly tâm chưa vệ sinh')
  if (S.an.dirty) o.push(dept().an + ' chưa vệ sinh')
  if (S.cent.st !== 'idle' || S.an.st !== 'idle') o.push('Có máy đang chạy dở')
  return o
}
function endday(sel) {
  const is = issues(), c = S.score, hp = is.length ? Math.round(100 * sel.length / is.length) : 100
  const g = c.err <= 2 && c.late <= 1 && hp >= 80 ? 'A' : c.err <= 5 && c.late <= 3 && hp >= 50 ? 'B' : 'C'
  S.sum = 'Hết ca ngày ' + S.day + '/5 (' + dept().n + ')\nĐã trả: ' + c.rep + ' mẫu · Lỗi: ' + c.err + ' · Trả trễ: ' + c.late + '\nBàn giao đầy đủ: ' + hp + '%\nXếp loại: ' + g
  S.ph = 'sum'; pn = null; say(''); fin()
}

const byid = id => S.q.find(s => s.id === id)
const kd = s => dept().kinds.find(k => k.k === s.k)
const tspec = s => ({ id: s.id, cap: kd(s).cap, need: kd(s).need || 0, spun: s.sp && s.st !== 'tospin' ? 1 : 0 })
const cb = {
  err(m) { S.score.err++; adv(1); say(m + ' (Lỗi +1)'); fin() },
  chg() { if (pn && pn.t === 'cent' && pn.step === 'unload' && !bench.placed()) unloaded(); else fin() }
}
function unloaded() { const c = S.cent; S.q.forEach(s => { if (c.load.includes(s.id)) s.st = 'toan' }); c.st = 'idle'; c.dirty = 1; adv(1); say('Đã lấy hết ống ra. Nhớ vệ sinh máy ly tâm trước khi về.'); pn = null; bench.clear(); fin() }
function rebuild(k) {
  if (bench.active()) return
  if (k === 'cent') {
    const c = S.cent, ids = c.load.slice()
    const sp = c.r.map((v, i) => v === 1 ? { ...tspec(byid(ids.shift())), spun: 1, slot: i } : v === 2 ? { id: 'ĐT', cap: '#888888', cw: 1, slot: i } : null).filter(Boolean)
    bench.setup('cent', sp, { cb, lid: c.st === 'run' ? 1 : 0, run: c.st === 'run' ? 1 : 0 })
  } else bench.setup('an', S.an.load.map((id, i) => ({ ...tspec(S.q.find(s => s.id === id)), slot: i })), { cb, rin: 1, run: 1 })
}
const leave = () => { pn = null; bench.clear(); fin() }

export function view() {
  const B = []; let head = ''
  if (!pn || (pn.t !== 'cent' && pn.t !== 'an')) bench.clear()
  if (S.ph === 'ppe') return { text: PPE.q + '\n\n' + S.log, btns: quiz(PPE, () => { S.ph = 'work'; say('Vào ca. Mẫu sẽ về dần, chọn trạm để bắt đầu.') }) }
  if (S.ph === 'sum') return { text: S.sum, btns: [[S.day >= 5 ? 'Sang tuần mới: khoa ' + DEPTS[S.week % DEPTS.length].n : 'Sang ngày mai', nextday]] }
  if (S.ph === 'hand' && !(pn && pn.t === 'hand')) pn = { t: 'hand', sel: [] }
  const d = dept()
  if (pn && pn.t === 'ev') { head = pn.e.q; B.push(...quiz(pn.e, () => { pn = null })) }
  else if (pn && pn.t === 'recv') {
    const s = S.q.find(x => x.id === pn.id)
    head = 'Mẫu #' + s.id + ' – ' + kn(s) + (s.stat ? ' (CẤP CỨU)' : '') + '\n' + (s.def ? DEF[s.def - 1][0] : 'Ống đúng loại, nhãn rõ, đủ thể tích.')
    const next = () => { pn = null }
    B.push(['Nhận mẫu', () => {
      adv(1); s.st = s.sp ? 'tospin' : 'toan'
      if (s.def) { S.score.err++; s.bad = 1; say('Lẽ ra phải từ chối: ' + DEF[s.def - 1][1] + '. (Lỗi +1)') } else { S.score.ok++; say('Đã nhận mẫu #' + s.id + '.') }
      next(); fin()
    }])
    B.push(['Từ chối mẫu (ghi lý do)', () => {
      adv(1); s.st = 'rej'
      if (s.def) { S.score.ok++; say('Đúng: ' + DEF[s.def - 1][1] + '. Báo lấy lại mẫu.') } else { S.score.err++; say('Mẫu này đạt, từ chối nhầm làm bệnh nhân phải lấy lại. (Lỗi +1)') }
      next(); fin()
    }])
  }
  else if (pn && pn.t === 'cent') {
    const c = S.cent
    if (pn.step === 'pick') {
      bench.clear()
      const L = by('tospin'); head = L.length ? 'Chọn tối đa 4 mẫu cần ly tâm:' : 'Chưa có mẫu cần ly tâm.'
      L.forEach(s => B.push([(pn.sel.includes(s.id) ? '✔ ' : '') + '#' + s.id + ' ' + kn(s) + (s.stat ? ' – CẤP CỨU' : ''), () => { if (pn.sel.includes(s.id) || pn.sel.length < 4) toggle(pn.sel, s.id); fin() }, 0, pn.sel.includes(s.id)]))
      if (pn.sel.length) B.push(['Ra bàn thao tác máy ly tâm (' + pn.sel.length + ' mẫu)', () => { bench.setup('cent', pn.sel.map(id => tspec(S.q.find(s => s.id === id))), { cb }); pn.step = 'bench'; say('Kéo ống từ khay vào ô rotor. Ống đối diện nhau (ô 1–4, 2–5, 3–6 theo vòng tròn) phải cân bằng: thiếu ống thì kéo ống đối trọng ở góc phải. Chạm vào ống để lấy ra.'); fin() }])
    } else if (pn.step === 'bench') {
      const n = pn.sel.length; head = 'Máy ly tâm – cần xếp ' + n + ' ống mẫu vào rotor.'
      B.push(['Đóng nắp', () => {
        const r = bench.inrotor(), ok1 = r.filter(v => v === 1).length === n, ok2 = [0, 1, 2].every(i => (r[i] > 0) === (r[i + 3] > 0))
        if (ok1 && ok2) { bench.setlid(1); pn.step = 'prog'; pn.rpm = 1000; pn.min = 5; pn.r = r; say('Rotor cân đối, đã đóng nắp.'); fin() }
        else cb.err(!ok1 ? 'Số ống mẫu trong rotor chưa khớp với các mẫu đã chọn.' : 'Rotor lệch: ống phải có ống đối diện (dùng ống đối trọng). Máy sẽ rung mạnh.')
      }])
      B.push(['Rời bàn thao tác', leave])
    } else if (pn.step === 'prog') {
      head = 'Bảng thông số dán trên máy: ' + SPINSET.txt + '\nĐang cài: ' + pn.rpm + ' vòng/phút – ' + pn.min + ' phút'
      B.push(['Tốc độ −500', () => { pn.rpm = Math.max(500, pn.rpm - 500); fin() }], ['Tốc độ +500', () => { pn.rpm = Math.min(6000, pn.rpm + 500); fin() }], ['Thời gian −1 phút', () => { pn.min = Math.max(1, pn.min - 1); fin() }], ['Thời gian +1 phút', () => { pn.min = Math.min(30, pn.min + 1); fin() }])
      B.push(['Bấm chạy', () => {
        if (pn.rpm === SPINSET.rpm && pn.min === SPINSET.min) { c.st = 'run'; c.t = SPINSET.min; c.load = pn.sel.slice(); c.r = pn.r; S.q.forEach(s => { if (pn.sel.includes(s.id)) s.st = 'spin' }); S.score.ok++; say('Máy đang chạy (' + SPINSET.min + ' phút). Làm việc khác trong lúc chờ.'); pn = null; bench.clear(); fin() }
        else cb.err('Chương trình không đúng bảng thông số.')
      }])
      B.push(['Mở nắp chỉnh lại ống', () => { bench.setlid(0); pn.step = 'bench'; fin() }])
    } else if (pn.step === 'wait') {
      rebuild('cent'); head = 'Rotor đang quay, còn khoảng ' + c.t + ' phút.'
      B.push(['Mở nắp ngay', () => { S.score.err++; say('NGUY HIỂM: không được mở nắp khi rotor còn quay. (Lỗi +1)'); fin() }]); B.push(['Để máy chạy, quay lại sau', leave])
    } else {
      rebuild('cent'); head = 'Rotor đã dừng hẳn, nắp đã mở. Chạm từng ống để lấy ra khỏi rotor (kể cả ống đối trọng).'
      B.push(['Rời bàn thao tác', leave])
    }
  }
  else if (pn && pn.t === 'an') {
    const a = S.an
    if (pn.step === 'load') {
      bench.clear(); const L = by('toan').slice(0, 4); head = L.length ? 'Lô mẫu sẵn sàng (' + L.length + '): ' + L.map(s => '#' + s.id).join(', ') : 'Chưa có mẫu sẵn sàng cho ' + d.an + '.'
      if (L.length) B.push(['Ra bàn thao tác nạp mẫu', () => {
        const sp = L.map(tspec); if (d.qc) sp.push({ id: 'QC', cap: '#554477', need: 0, spun: 1, qc: 1 })
        bench.setup('an', sp, { cb }); pn.step = 'bench'
        say((sp.some(x => x.need) ? 'Chạm vào ống EDTA để đảo nhẹ (cần đủ số lần) rồi mới cho vào giá. ' : '') + 'Kéo ống vào giá, rồi kéo giá vào khay nạp bên phải.'); fin()
      }])
    } else if (pn.step === 'bench') {
      const rk = bench.state().rack; head = d.an + ': ' + (d.qc ? 'cần có ống QC cùng giá mẫu. ' : '') + 'Kéo ống vào giá, kéo giá vào khay nạp.'
      B.push(['Đóng nắp và bấm chạy', () => {
        const ids = bench.rackids()
        if (!ids.length) return cb.err('Giá mẫu chưa có ống nào.')
        if (d.qc && !bench.hasqc()) return cb.err('Chưa chạy mẫu QC trước mẫu bệnh nhân.')
        a.st = 'run'; a.t = 8; a.load = ids; S.q.forEach(s => { if (ids.includes(s.id)) s.st = 'run' }); S.score.ok++; say('Máy đang chạy (8 phút).'); pn = null; bench.clear(); fin()
      }, !rk.in])
      B.push(['Rút giá mẫu ra', () => { bench.pull(); fin() }, !rk.in]); B.push(['Rời bàn thao tác', leave])
    } else if (pn.step === 'wait') { rebuild('an'); head = d.an + ' đang chạy, còn ' + a.t + ' phút.'; B.push(['Rời bàn thao tác', leave]) }
    else { bench.clear(); head = 'Có kết quả.\n' + d.review.q; B.push(...quiz({ ...d.review, q: '' }, () => { a.load.forEach(id => { const s = S.q.find(x => x.id === id); s.st = 'done'; S.score.rep++; if (s.bad) S.score.err++; if (S.min - s.at > (s.stat ? 60 : 150)) S.score.late++ }); a.st = 'idle'; a.dirty = 1; say('Đã duyệt và trả kết quả lô mẫu.'); pn = null })) }
  }
  else if (pn && pn.t === 'clean') {
    head = 'Chọn thiết bị cần vệ sinh:'
    ;[['cent', 'Máy ly tâm'], ['an', d.an]].forEach(([k, n]) => B.push(['Vệ sinh ' + n + (S[k].dirty ? '' : ' (đã sạch)'), () => { pn = { t: 'cq', k }; fin() }, !S[k].dirty || S[k].st !== 'idle']))
  }
  else if (pn && pn.t === 'cq') { head = CLEAN[pn.k].q; B.push(...quiz({ ...CLEAN[pn.k], q: '' }, () => { S[pn.k].dirty = 0; adv(4); pn = null })) }
  else if (pn && pn.t === 'hand') {
    const is = issues(); head = is.length ? 'Chọn những việc cần ghi vào sổ bàn giao ca:' : 'Không có tồn đọng. Ghi nhận bàn giao sạch.'
    is.forEach(t => B.push([(pn.sel.includes(t) ? '✔ ' : '') + t, () => { toggle(pn.sel, t); fin() }, 0, pn.sel.includes(t)]))
    B.push(['Hoàn tất bàn giao, kết thúc ca', () => endday(pn.sel)])
  }
  return { text: (head ? head + '\n\n' : '') + S.log, btns: B }
}
