const KEY = 'xetnghiem_save_v1'

export function save(s) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, t: Date.now(), s })) } catch (e) {} }
export function load() { try { const r = JSON.parse(localStorage.getItem(KEY)); return r && r.v === 1 ? r.s : null } catch (e) { return null } }
export function wipe() { try { localStorage.removeItem(KEY) } catch (e) {} }
export function exportcode(s) { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))) }
export function importcode(c) {
  try { const s = JSON.parse(decodeURIComponent(escape(atob(String(c).trim())))); return s && s.q && s.ph ? s : null } catch (e) { return null }
}
// Sau này: pushcloud(s) / pullcloud() gọi API server của bạn (server nói chuyện với Neon).
